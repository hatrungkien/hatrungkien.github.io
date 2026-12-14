---
title: 'volatile, atomics and memory barriers: three things often confused in embedded C'
description: 'volatile does not make a variable thread-safe. When you need volatile, when you need atomics, when you need DMB/DSB — with concrete examples on Cortex-M.'
---

In firmware code reviews, two mistakes come up again and again: **missing `volatile`** where it is needed, and **believing `volatile` solves every concurrency problem**. This post separates three concepts that often get mixed up.

## 1. volatile: "don't optimise this access"

The compiler may assume a variable only changes when the program (in the current thread) changes it. So with this code:

```c
bool data_ready = false;           /* set to true by the ISR */

void wait(void) {
    while (!data_ready) { }        /* -O2: may become an infinite loop */
}
```

the compiler sees that the loop does not modify `data_ready`, reads it once into a register and loops forever. Adding `volatile` forces the compiler to **read it from memory every time**.

`volatile` is needed for:

- **Hardware registers** (memory-mapped I/O) — their values change because of the hardware, and every read/write may have side effects.
- Variables shared between an **ISR and main** on a single-core system (with the caveats below).
- Variables modified across `setjmp/longjmp`.

```c
#define UART_SR  (*(volatile uint32_t *)0x40011000u)
#define UART_DR  (*(volatile uint32_t *)0x40011004u)

while (!(UART_SR & TXE)) { }
UART_DR = byte;
```

## 2. volatile does NOT guarantee atomicity

```c
volatile uint32_t counter;

void ISR(void)  { counter++; }      /* read - add - write */
void main_loop(void) { counter++; } /* also read - add - write */
```

`counter++` is three operations. If the ISR cuts in between main's read and write, one increment is lost. `volatile` does not change that.

The right ways:

- Disable interrupts around the modification (a critical section) — as short as possible.
- Or use hardware atomic instructions: C11 `atomic_fetch_add` (on Cortex-M3+ the compiler generates LDREX/STREX).
- Or design so each variable has **only one writer** (like an [SPSC ring buffer](/en/posts/ring-buffer-lock-free-isr/)).

Another subtle case: **64-bit** variables on a 32-bit MCU. Reading a `uint64_t` takes two instructions — an ISR can update it in between, and you read half old, half new. The classic example: a 64-bit time counter incremented in a timer ISR.

```mermaid
sequenceDiagram
  participant T as Task
  participant M as counter = 5
  participant I as ISR
  T->>M: LDR r0 = 5
  I->>M: Interrupt: counter++ → 6
  T->>T: ADD r0 = 6
  T->>M: STR 6 (the ISR's increment is lost)
```


## 3. volatile does NOT guarantee ordering with other variables

```c
uint8_t buf[64];
volatile bool ready;

/* producer */
fill(buf);
ready = true;
```

The compiler may move the (non-volatile) writes to `buf` **after** the write to `ready`. The consumer sees `ready == true` but reads an incomplete `buf`. On multi-core CPUs or CPUs with write buffers, the hardware may reorder too.

The way to express the intent correctly is **release/acquire**:

```c
#include <stdatomic.h>
atomic_bool ready;

fill(buf);
atomic_store_explicit(&ready, true, memory_order_release);   /* every earlier write completes first */

/* consumer */
if (atomic_load_explicit(&ready, memory_order_acquire)) {    /* every later read sees the new data */
    use(buf);
}
```

## 4. Hardware memory barriers on ARM

Sometimes ordering has to be guaranteed with respect to **the hardware**, not just other code. ARM provides:

- **DMB** (Data Memory Barrier): memory accesses before it are observed before the accesses after it.
- **DSB** (Data Synchronization Barrier): waits until every memory access before it has **completed** before running the next instruction.
- **ISB** (Instruction Synchronization Barrier): flushes the pipeline; used after changing system configuration (MPU, vector table, CONTROL).

Real examples:

```c
/* Clear an interrupt flag in a peripheral behind a slow bus, then leave the ISR.
   If the write has not reached the peripheral when the ISR ends, the interrupt may fire again immediately. */
TIM2->SR = ~TIM_SR_UIF;
__DSB();

/* Enable the MPU */
MPU->CTRL = MPU_CTRL_ENABLE_Msk | MPU_CTRL_PRIVDEFENA_Msk;
__DSB();
__ISB();

/* Before starting a DMA that reads data the CPU just wrote (after cleaning the cache) */
SCB_CleanDCache_by_Addr(buf, len);
__DSB();
DMA1_Stream0->CR |= DMA_SxCR_EN;
```

In the Linux kernel, use the corresponding macros: `mb()`, `rmb()`, `wmb()`, `smp_*` for synchronisation between CPUs, and `readl()/writel()` (which include barriers) for device registers.

```mermaid
flowchart LR
  A["Write the DMA descriptor"] --> DMB["DMB: enforce memory access order"]
  DMB --> B["Write the DMA start register"]
  C["Write MPU/VTOR configuration registers"] --> DSB["DSB: wait for every access to complete"]
  DSB --> ISB["ISB: flush the instruction pipeline"]
  ISB --> D["The next instruction sees the new configuration"]
```


## Summary table

| Problem | volatile | atomic (C11) | Hardware barrier |
|---|---|---|---|
| The compiler drops/merges accesses | ✅ | ✅ | — |
| Read-modify-write without interruption | ❌ | ✅ | ❌ |
| Ordering between variables (compiler + CPU) | ❌ | ✅ (with memory orders) | ✅ |
| Accessing device registers | ✅ required | not used | sometimes needed |
| Completion before the hardware acts | ❌ | ❌ | ✅ (DSB) |

## Wrapping up

`volatile` is a tool for **hardware**, atomics are a tool for **concurrency**, barriers are a tool for **ordering with respect to hardware and other cores**. Use the right tool for the right problem, and when unsure, ask: *"Who else can read or write this memory, and in what order do they need to see it?"*
