---
title: 'How an MCU boots: from the reset vector to main()'
description: 'Vector table, Reset_Handler, copying .data, zeroing .bss, clock setup — what runs before main() and why you need to understand it when debugging.'
---

Many firmware developers start writing code at `main()` and treat everything before it as "IDE magic". Until the day the board hangs before reaching `main`, a global variable holds garbage, or a C++ `static` constructor never runs. Understanding the boot sequence lets you debug those problems in minutes instead of days.

## The big picture

```mermaid
flowchart TD
  R["Reset (power-on, NRST, watchdog)"] --> V["CPU reads the vector table at 0x0000_0000"]
  V --> SP["Load MSP = value at word 0"]
  SP --> PC["Jump to Reset_Handler (word 1)"]
  PC --> SYS["SystemInit(): clocks, flash wait states, FPU"]
  SYS --> DATA["Copy .data from Flash to RAM"]
  DATA --> BSS["Zero .bss"]
  BSS --> CTOR["__libc_init_array(): C++ constructors"]
  CTOR --> MAIN["main()"]
```

## The vector table: the first thing the CPU reads

On Cortex-M, after reset the CPU reads the **first two words** of the boot memory region:

| Offset | Contents |
|---|---|
| `0x00` | Initial stack pointer value (MSP) |
| `0x04` | Address of `Reset_Handler` |
| `0x08` | `NMI_Handler` |
| `0x0C` | `HardFault_Handler` |
| ... | Other exceptions and peripheral IRQs |

```c
__attribute__((section(".isr_vector"), used))
const void *const vector_table[] = {
    &_estack,            /* top of stack, defined by the linker script */
    Reset_Handler,
    NMI_Handler,
    HardFault_Handler,
    /* ... */
};
```

If a bootloader jumps to the application but forgets to update **VTOR** (Vector Table Offset Register), the application's first interrupt runs the bootloader's handler — a classic bug.

## What Reset_Handler does

```c
void Reset_Handler(void)
{
    SystemInit();                                   /* clocks, FPU, flash latency */

    /* .data: initialised globals live in Flash and must be copied to RAM */
    uint32_t *src = &_sidata, *dst = &_sdata;
    while (dst < &_edata) *dst++ = *src++;

    /* .bss: uninitialised globals, which C guarantees are zero */
    for (uint32_t *p = &_sbss; p < &_ebss; ) *p++ = 0;

    __libc_init_array();                            /* C++ constructors, __attribute__((constructor)) */
    main();
    for (;;) { }                                    /* main must never return */
}
```

```mermaid
flowchart LR
  subgraph FLASH["Flash"]
    T[".text (code)"]
    RO[".rodata (constants)"]
    DI[".data (initial values)"]
  end
  subgraph RAM["RAM"]
    D[".data (runtime copy)"]
    B[".bss (= 0)"]
    H["heap ↑"]
    S["stack ↓"]
  end
  DI -- "copied at startup" --> D
```

## Common failures before main()

- **Hangs right after reset:** the external clock (HSE) never starts but `SystemInit` waits forever. Always use a timeout and fall back to the internal oscillator.
- **Wrong flash wait states:** raising the CPU frequency before raising wait states → instructions are fetched incorrectly and random HardFaults follow.
- **Globals contain garbage:** the linker script places `_sidata` wrongly, or the bootloader jumps straight into the application's `main` instead of its `Reset_Handler`.
- **Stack overflowing into .bss:** nothing reports it, data just gets silently overwritten. Put the stack at the end of RAM and paint a "stack canary" to measure peak usage.
- **C++ constructors never run:** a hand-written startup file forgot to call `__libc_init_array`.

## Debugging the boot phase

1. Halt the debugger at `Reset_Handler` (`monitor reset halt` in OpenOCD) and single-step.
2. Check `SCB->VTOR`, `MSP` and the reset cause register (`RCC->CSR` on STM32) to learn why the chip restarted.
3. Read the **map file**: are `.data` and `.bss` where you expect, and how much RAM is left for the stack?
4. Toggle a GPIO at the very start of `Reset_Handler` and measure it with an oscilloscope: you get the exact time from reset to `main`.

## Wrapping up

The code before `main()` is only a few dozen lines, but it decides whether your program gets a proper "C world" at all. Read your project's startup file and linker script at least once — they are less complicated than they look, and the next time the board hangs before `main`, you will know where to start.
