---
title: 'Debugging MCUs with JTAG/SWD, OpenOCD and GDB: more than setting breakpoints'
description: 'Watchpoints, reading peripheral registers, analysing HardFaults from CFSR, logging over RTT/SWO — the on-chip debugging skills a firmware engineer should master.'
---

Many people use a debugger only to set breakpoints and press "step". But the on-chip debug interface (JTAG, or SWD on ARM) can do much more: stop when a variable is overwritten, read peripheral state at the moment of failure, and tell you exactly which instruction caused a HardFault.

## Setup

- **Probe**: ST-Link, J-Link, CMSIS-DAP (DAPLink, the Pico debug probe...).
- **GDB server**: OpenOCD (versatile, open source), pyOCD, or the J-Link GDB Server.
- **GDB**: `arm-none-eabi-gdb` or `gdb-multiarch`.

```bash
openocd -f interface/stlink.cfg -f target/stm32f4x.cfg
```

```bash
arm-none-eabi-gdb build/app.elf
(gdb) target extended-remote :3333
(gdb) monitor reset halt
(gdb) load
(gdb) break main
(gdb) continue
```

SWD needs only 2 wires (SWDIO, SWCLK) + ground + (ideally) reset — make sure the board design includes a header.

```mermaid
flowchart LR
  GDB["arm-none-eabi-gdb"] -- "TCP :3333" --> OCD["OpenOCD"]
  OCD -- "USB" --> PROBE["Debug probe (ST-Link, J-Link, CMSIS-DAP)"]
  PROBE -- "SWDIO, SWCLK, GND, VTref" --> MCU["MCU: Debug Access Port"]
  IDE["IDE / VS Code"] --> GDB
```


## Watchpoints: who overwrote my variable?

A global variable occasionally changes value unexpectedly — maybe a buffer overflow in a neighbouring variable, or a corrupt pointer. Instead of guessing:

```text
(gdb) watch g_config.mode
(gdb) continue
Hardware watchpoint 2: g_config.mode
Old value = 1
New value = 0
uart_rx_handler () at uart.c:88
88        rx_buf[rx_len++] = byte;     <- rx_buf overflows into g_config
```

Cortex-M has a few hardware comparators (DWT) for watchpoints — they do not slow the program down. You can also use `rwatch` (reads) and `awatch` (reads + writes).

## Reading peripheral registers

With the chip's SVD file, IDEs (VS Code + Cortex-Debug, CLion, STM32CubeIDE) show peripheral registers by field name. Without an SVD, GDB can still read them:

```text
(gdb) x/4wx 0x40011000          # UART status, data, BRR, CR1
```

Careful: **reading some registers has side effects** (for example, reading a UART data register clears the RXNE flag). A debugger reading "on your behalf" can make the firmware lose bytes.

## Analysing a HardFault

When a Cortex-M hits an error (invalid address access, division by zero with the trap enabled, an invalid instruction...), it jumps to HardFault and **pushes registers onto the stack**. This small handler gets them out:

```c
__attribute__((naked)) void HardFault_Handler(void) {
    __asm volatile(
        "tst lr, #4      \n"
        "ite eq          \n"
        "mrseq r0, msp   \n"
        "mrsne r0, psp   \n"
        "b hardfault_c   \n");
}

void hardfault_c(uint32_t *sp) {
    volatile uint32_t pc  = sp[6];          /* faulting instruction (or the next one) */
    volatile uint32_t lr  = sp[5];
    volatile uint32_t cfsr = SCB->CFSR;     /* detailed cause */
    volatile uint32_t bfar = SCB->BFAR;     /* bus fault address (if valid) */
    volatile uint32_t mmfar = SCB->MMFAR;
    (void)pc; (void)lr; (void)cfsr; (void)bfar; (void)mmfar;
    __BKPT(0);                               /* stop in the debugger */
    for (;;) {}
}
```

Then:

```text
(gdb) info line *0x08001a3c
Line 142 of "sensor.c" starts at address 0x08001a38 <sensor_parse+24>
```

Read **CFSR**: bits such as `PRECISERR` (precise bus fault, BFAR valid), `IMPRECISERR` (a write through the write buffer — the PC may be inaccurate), `UNDEFINSTR`, `INVSTATE` (usually from calling a function pointer without the Thumb bit), `DIVBYZERO`, `UNALIGNED`, `STKOF` (Cortex-M33 and later).

In a real product, save these values to `.noinit` RAM or flash and reset — the next boot sends them to the server. That is the MCU's "core dump".

```mermaid
flowchart TD
  HF["HardFault"] --> CF{"Read SCB->CFSR"}
  CF --> UF["UsageFault: invalid instruction, divide by 0, unaligned"]
  CF --> BF["BusFault: bad address → see BFAR"]
  CF --> MM["MemManage: MPU violation → see MMFAR"]
  UF & BF & MM --> PC["Get PC, LR from the stack frame"]
  PC --> A2L["addr2line / disassembly"]
  A2L --> FIX["Find the faulting line of code"]
```


## Fast logging without a UART

- **SEGGER RTT**: logs go into a ring buffer in RAM and the J-Link reads them over SWD while the chip runs. Almost no CPU time.
- **SWO/ITM**: a single-wire trace pin, `printf` through an ITM port; useful for profiling with PC sampling.

Neither changes timing as much as UART `printf` — important when debugging timing bugs.

## GDB commands I use a lot

```text
bt                      # call stack
info registers          # CPU registers
p/x *huart1             # print a struct in hex
x/32xb buf              # dump 32 bytes
monitor reset halt      # reset and stop at the reset vector (OpenOCD)
set var g_debug = 1     # change a variable while halted
display/x SCB->CFSR     # print automatically at every stop
```

## When the debugger "makes the bug disappear"

- Halting the CPU while timers, watchdogs and peripherals keep running → different behaviour. Configure **DBGMCU freeze** for timers/watchdogs on halt.
- Low-power modes can drop the debug connection — enable the option that keeps debug alive in sleep during development.
- A bug that only happens at `-O2`: debug with `-Og`, or learn to read assembly (`disassemble /s`).

## Wrapping up

An on-chip debugger is not just a "run line by line" tool. Watchpoints, reading fault registers and tracing are the skills that turn a "random crash" into a specific line of code. And remember: production devices should **lock the debug port** — see the post on [secure boot](/en/posts/secure-boot-va-chain-of-trust/).
