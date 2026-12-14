---
title: 'A lock-free ring buffer between an ISR and the main loop'
description: 'The most important data structure in firmware: how to write a correct SPSC ring buffer with atomics, and the subtle bugs when it is written wrong.'
---

If I had to pick one data structure every embedded engineer should be able to write and understand to the core, I would pick the **ring buffer** (circular buffer). It is the bridge between ISRs and the main code: the UART receives bytes in an interrupt, and the main loop takes them out to process. Written correctly, it needs no disabling of interrupts and no mutex.

## The condition: one producer, one consumer

The simplest and safest lock-free version is **SPSC** (single producer, single consumer):

- Only the ISR writes (`head`).
- Only the main loop reads (`tail`).
- Each side only **writes** its own variable and only **reads** the other side's.

## The design

```c
#include <stdatomic.h>
#include <stdint.h>
#include <stdbool.h>

#define RB_SIZE 256                     /* a power of 2 */
_Static_assert((RB_SIZE & (RB_SIZE - 1)) == 0, "RB_SIZE must be power of 2");

typedef struct {
    uint8_t buf[RB_SIZE];
    _Atomic uint32_t head;              /* written by the producer */
    _Atomic uint32_t tail;              /* written by the consumer */
} ringbuf_t;

/* called from the ISR */
bool rb_put(ringbuf_t *rb, uint8_t b) {
    uint32_t h = atomic_load_explicit(&rb->head, memory_order_relaxed);
    uint32_t t = atomic_load_explicit(&rb->tail, memory_order_acquire);
    if (h - t == RB_SIZE) return false;                 /* full */
    rb->buf[h & (RB_SIZE - 1)] = b;
    atomic_store_explicit(&rb->head, h + 1, memory_order_release);
    return true;
}

/* called from the main loop */
bool rb_get(ringbuf_t *rb, uint8_t *out) {
    uint32_t t = atomic_load_explicit(&rb->tail, memory_order_relaxed);
    uint32_t h = atomic_load_explicit(&rb->head, memory_order_acquire);
    if (h == t) return false;                           /* empty */
    *out = rb->buf[t & (RB_SIZE - 1)];
    atomic_store_explicit(&rb->tail, t + 1, memory_order_release);
    return true;
}
```

```mermaid
flowchart LR
  ISR["ISR (producer): writes only head"] -->|"buf[head & MASK] = x; head++"| RB[("Ring buffer N = 2^k")]
  RB -->|"x = buf[tail & MASK]; tail++"| TASK["Task (consumer): writes only tail"]
  NOTE["Empty: head == tail · Full: head - tail == N"]
```


## Three details that make it correct

### 1. Free-running indexes, masked only on access

`head` and `tail` keep increasing and wrap around naturally (unsigned overflow is well defined). The number of elements is always `head - tail`, even after wrapping. This distinguishes **full** (`== SIZE`) from **empty** (`== 0`) without sacrificing a slot as in the "head == tail means empty, head+1 == tail means full" implementation.

Condition: the size must be a power of 2 so masking with `&` works and the subtraction stays correct across wraparound.

### 2. Write order: data first, index second

The producer must write the byte into `buf` **first**, and only then publish the new `head`. If the compiler or the CPU reorders them, the consumer may see `head` advance and read a slot that **has not been written yet**.

- `memory_order_release` when writing `head` ensures every write before it completes first.
- `memory_order_acquire` when the consumer reads `head` ensures the following read of `buf` sees the new data.

On a single-core Cortex-M the hardware rarely reorders, but **the compiler does**. `volatile` stops the compiler from dropping reads/writes, but does not guarantee ordering relative to non-volatile variables such as `buf`. Atomics with memory orders express the intent correctly.

### 3. Index reads/writes must be atomic

On a 32-bit MCU, reading/writing an aligned `uint32_t` is atomic in hardware. On an 8-bit MCU (AVR), reading a 16-bit variable takes two instructions — an ISR can slip in between and you read half old, half new. Use `_Atomic` and let the compiler handle it, or limit the indexes to 8 bits.

```mermaid
sequenceDiagram
  participant P as Producer (ISR)
  participant M as Memory
  participant C as Consumer (task)
  P->>M: 1. Write the data into buf[head]
  P->>M: 2. Memory barrier (release)
  P->>M: 3. Update head
  C->>M: 4. Read head (acquire)
  C->>M: 5. Read buf[tail]: guaranteed to see the new data
```


## Common mistakes

- **Two producers**: the UART ISR and another task both call `rb_put` → data loss. SPSC is only correct with exactly one writer.
- **Silently full buffers**: `rb_put` returns `false` and nobody counts it. Always have an overflow counter and log it — it is the sign that the main loop is too slow.
- **ISRs at different priorities**: if two ISRs with different priorities are both producers, the higher one can preempt the lower one midway.
- **A size that is not a power of 2**, yet still masked.

## Extensions

- Read/write in blocks (two `memcpy`s when wrapping past the end of the buffer) to speed things up with DMA.
- In Linux user space between two threads, the same design works well; add padding so `head` and `tail` live in different cache lines and avoid false sharing.
- Need several producers/consumers → use a locked queue or a proven library. Lock-free MPMC is far harder.

A ring buffer is only about 30 lines of code, but writing it correctly requires understanding the compiler, the memory model and interrupts. That is why I like using it as an interview question.
