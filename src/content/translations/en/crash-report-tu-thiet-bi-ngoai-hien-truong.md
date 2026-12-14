---
title: 'Crash reports from devices in the field: know about bugs before customers call'
description: 'Recording reset causes, a HardFault handler that saves registers, core dumps on Linux, symbolizing with the saved ELF file, and grouping crashes by signature to prioritise fixes.'
---

The hardest bugs are the ones that only happen in the field: one device in a few thousand, after a few weeks, on an unusual network setup. You cannot attach a debugger inside a customer's home. What you can do is have the device **record the crime scene itself** and send it back.

## The overall flow

```mermaid
flowchart LR
  F["Failure: HardFault, panic, assert, watchdog"] --> S["Save minimal information in a region that is not cleared"]
  S --> R["Reset"]
  R --> B["Next boot: detect the crash record"]
  B --> U["Upload to the server when online"]
  U --> SY["Server: symbolize with the ELF of the right version"]
  SY --> G["Group by signature (PC + call stack)"]
  G --> D["Dashboard: device count, versions, trends"]
```

## On an MCU: a useful HardFault handler

When a Cortex-M faults, the hardware has already pushed the registers onto the stack. The handler only needs to pick them up and save them:

```c
__attribute__((section(".noinit"))) struct crash_info g_crash;

void hardfault_c(uint32_t *sp)
{
    g_crash.magic = CRASH_MAGIC;
    g_crash.pc    = sp[6];                 /* faulting instruction */
    g_crash.lr    = sp[5];                 /* caller */
    g_crash.psr   = sp[7];
    g_crash.cfsr  = SCB->CFSR;             /* fault type: bus, usage, memmanage */
    g_crash.bfar  = SCB->BFAR;             /* address of the access that caused a bus fault */
    g_crash.fw_version = FW_VERSION;
    capture_stack_words(sp, g_crash.stack, 16);  /* a bit of stack to rebuild the call stack */
    NVIC_SystemReset();
}
```

The `.noinit` region (see the [linker script](/en/posts/linker-script-va-memory-map/) post) is not cleared by a soft reset, so the next boot can read `g_crash`, check `magic`, copy it to flash and clear it.

Do not forget other reset sources: **watchdog, brown-out, the NRST pin**. Read the reset-cause register on every boot and record it — a rising rate of watchdog resets is an early warning sign.

## On Linux: controlled core dumps

```bash
# Limit the size, compress, keep only the most recent few
echo '|/usr/sbin/crash-collector %e %p %s %t' > /proc/sys/kernel/core_pattern
```

- `systemd-coredump` or your own collector receives the core through a pipe, compresses it and stores it in the data partition with a size cap.
- A full core dump of a large process can be tens of MB. On devices with little flash, use a **minidump** (only thread stacks, registers and the library list) — Breakpad/Crashpad do this.
- For **kernel panics**, `pstore`/`ramoops` keeps the panic log in reserved RAM to read on the next boot — see [debugging kernel panics and eMMC errors](/en/posts/debug-kernel-panic-va-loi-emmc/).

## Symbolizing: from addresses to lines of code

```bash
arm-none-eabi-addr2line -e firmware-v1.4.2.elf -f -C 0x0800a3f4 0x08009c12
# → uart_rx_handler  src/drivers/uart.c:214
#   proto_feed       src/core/proto.c:88
```

The hard requirement: **keep the ELF file (or a separate symbol file) of every released build**, tied to the version the device reports. CI does this automatically — see [CI/CD for firmware](/en/posts/ci-cd-cho-firmware/). Lose the ELF and crash reports become meaningless numbers.

## Grouping and prioritising

```mermaid
pie title Crashes by signature (30 days)
  "proto_feed: buffer overflow" : 46
  "wifi_reconnect: NULL pointer" : 27
  "Watchdog: slow flash_write" : 15
  "Other" : 12
```

- **Signature** = the function containing the PC plus the first few frames of the call stack. Thousands of reports collapse into a handful of groups.
- Prioritise by **the number of affected devices**, not the number of reports (one device failing repeatedly can send hundreds).
- Track by **firmware version**: a new crash group appearing right after a release is a sign to halt the rollout.

## Privacy

Crash reports should contain technical information only. Do not include Wi-Fi passwords, tokens or user data; filter carefully before sending, and state this clearly in the product's policy.

## Wrapping up

A simple crash-report system — save registers, upload, symbolize, group — turns "the device restarts itself now and then" into a concrete list of bugs backed by data. It is one of the most rewarding investments for a product already on the market.
