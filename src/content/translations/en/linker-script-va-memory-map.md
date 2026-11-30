---
title: 'Linker scripts and map files: know exactly where your code lives'
description: 'MEMORY, SECTIONS, VMA vs LMA, placing functions in RAM, reserving space for a bootloader, and reading the map file to find out what is eating your Flash.'
---

When only 2 KB of Flash is left, or when you need to put a function in RAM so it can run while Flash is being written, you can no longer avoid the linker script. To me it is the most rewarding part of the embedded toolchain to learn: few lines, but complete control over memory layout.

## From source files to an image

```mermaid
flowchart LR
  C1["main.c"] --> O1["main.o"]
  C2["uart.c"] --> O2["uart.o"]
  S["startup.s"] --> O3["startup.o"]
  O1 & O2 & O3 --> L{{"ld + linker script"}}
  LIB["libc.a, libm.a"] --> L
  L --> ELF["firmware.elf"]
  L --> MAP["firmware.map"]
  ELF --> BIN["firmware.bin / .hex"]
```

The compiler emits **sections** in each object file (`.text`, `.data`, `.bss`, `.rodata`). The linker gathers sections of the same kind from every file and places them in memory regions as the linker script instructs.

## MEMORY: describing the hardware

```ld
MEMORY
{
  BOOT  (rx)  : ORIGIN = 0x08000000, LENGTH = 32K
  FLASH (rx)  : ORIGIN = 0x08008000, LENGTH = 480K
  RAM   (rwx) : ORIGIN = 0x20000000, LENGTH = 128K
  NOINIT (rw) : ORIGIN = 0x2001FC00, LENGTH = 1K
}
```

Here the application starts after 32 KB reserved for the bootloader, and the last 1 KB of RAM is not cleared at startup — a place to store the crash reason so it can be read after reset.

## SECTIONS: VMA and LMA

Every section has two addresses:

- **LMA** (load address): where the data sits in the image (Flash).
- **VMA** (virtual/run address): where the program uses it at run time.

```ld
.data :
{
  _sdata = .;
  *(.data*)
  *(.ramfunc*)          /* functions that must run from RAM */
  _edata = .;
} > RAM AT> FLASH       /* VMA in RAM, LMA in Flash */
_sidata = LOADADDR(.data);

.noinit (NOLOAD) :
{
  *(.noinit*)
} > NOINIT
```

The startup code copies `.data` from `_sidata` (LMA) to `_sdata` (VMA), as described in [How an MCU boots](/en/posts/mcu-khoi-dong-the-nao/).

## Putting functions and variables in special places

```c
/* Run from RAM: needed while erasing/programming Flash, when the CPU cannot fetch from Flash at the same time */
__attribute__((section(".ramfunc"), noinline))
void flash_program_word(uint32_t addr, uint32_t val);

/* Survives a soft reset: store crash information */
__attribute__((section(".noinit")))
struct crash_info g_crash;

/* DMA buffer in a non-cacheable RAM region (on MCUs with a D-cache) */
__attribute__((section(".dma_buffer"), aligned(32)))
uint8_t rx_buf[512];
```

## Reading the map file: who is eating all the Flash?

Enable `-Wl,-Map=firmware.map` and read the "Memory Configuration" part and the symbol list. Even faster:

```bash
arm-none-eabi-size -A firmware.elf
arm-none-eabi-nm --size-sort -S -C firmware.elf | tail -20
```

A typical Flash breakdown for a medium-sized firmware:

```mermaid
pie showData
  title Flash usage (KB)
  "Application" : 142
  "Network stack" : 96
  "Crypto" : 48
  "libc / printf" : 38
  "Constant tables, fonts" : 30
  "Free" : 126
```

Usual suspects: `printf` with float support, large lookup tables kept in RAM instead of `const`, C++ code using exceptions/RTTI, and inline functions duplicated in many places.

## Practical tips

- **`-ffunction-sections -fdata-sections` + `-Wl,--gc-sections`**: drop unused functions.
- **`ASSERT`** in the linker script to fail the build early: `ASSERT(_estack - _ebss >= 4K, "Not enough RAM for the stack")`.
- **`KEEP()`** for the vector table and tables referenced indirectly, otherwise `--gc-sections` removes them.
- Track Flash/RAM size in CI and fail on sudden jumps.

## Wrapping up

The linker script is the contract between your software and the chip's memory layout. Understanding it lets you do things that look like hacks — running code from RAM, keeping data across reset, splitting Flash for a bootloader — in a controlled way.
