---
title: '7 rules for writing interrupt handlers that I apply in every project'
description: 'Short ISRs, no blocking, no allocation, clearing flags at the right moment, priorities configured correctly for the RTOS — and how to measure to prove an ISR is fast enough.'
---

An Interrupt Service Routine (ISR) runs in a special context: it cuts in front of everything, blocks lower-priority interrupts, and bugs here usually show up **somewhere else** — a delayed task, a lost UART byte, a system that hangs at random. These are the rules I apply, collected from many painful debugging sessions.

## 1. As short as possible: record, then leave

An ISR should do three things only: read the data/status from the hardware, put it somewhere safe (a ring buffer, a queue), and notify a task or the main loop.

```c
void USART1_IRQHandler(void) {
    uint32_t sr = USART1->SR;
    if (sr & USART_SR_RXNE) {
        uint8_t b = (uint8_t)USART1->DR;   /* reading DR clears RXNE */
        if (!rb_put(&uart_rx, b)) uart_overflow++;
    }
    if (sr & USART_SR_ORE) {
        (void)USART1->DR;                  /* clear the overrun */
        uart_overrun++;
    }
}
```

Parsing the protocol, computing CRCs, updating state machines — leave those to the main loop or a task.

```mermaid
sequenceDiagram
  participant HW as Peripheral
  participant ISR
  participant Q as Queue / ring buffer
  participant T as Task
  HW->>ISR: Interrupt
  ISR->>ISR: Read data, clear flags (a few µs)
  ISR->>Q: Push data
  ISR->>T: Signal (semaphore / event)
  T->>Q: Take data
  T->>T: Heavy work: parse, log, send over the network
```


## 2. No blocking, no waiting

No `delay`, no polling a flag in a loop, no taking a mutex. In an RTOS, only call APIs designed for ISRs:

- FreeRTOS: functions with the `FromISR` suffix, and call `portYIELD_FROM_ISR(xHigherPriorityTaskWoken)` at the end.
- Zephyr: `k_sem_give`, `k_msgq_put` with `K_NO_WAIT`, `k_work_submit` — APIs that can block must not be called with a timeout other than `K_NO_WAIT`.

## 3. No allocation, no printf

`malloc` is not reentrant with the main loop (unless protected), and can be slow and non-deterministic. `printf` often uses the heap, takes a long time, and if output goes through a polled UART the ISR waits for milliseconds. If you need logging in an ISR: use **deferred** logging (Zephyr `CONFIG_LOG_MODE_DEFERRED`), RTT, or just increment a counter.

## 4. Clear interrupt flags correctly — and make sure they are cleared

- Read the reference manual carefully: some flags are cleared by writing 1, some by writing 0, some by reading another register.
- For peripherals behind a slow bus, the write that clears the flag may not have arrived when the CPU leaves the ISR → the interrupt **fires again immediately** (tail-chaining into itself). Add `__DSB()` or read the register back after clearing.
- Level-triggered interrupts (for example an external chip's interrupt pin): you must handle the cause in the external chip, not just clear the flag in the MCU.

## 5. Shared data: volatile + exactly one writer, or a critical section

Variables shared between an ISR and main:

- Declare them `volatile` (or use atomics) so the compiler does not cache them.
- If both sides write, or the variable is larger than the CPU's word size, protect it with a **short** critical section:

```c
uint32_t primask = __get_PRIMASK();
__disable_irq();
uint64_t t = g_uptime_us;      /* 64-bit variable updated by the timer ISR */
__set_PRIMASK(primask);        /* restore the previous state, don't blindly re-enable */
```

See also [volatile, atomics and memory barriers](/en/posts/volatile-va-memory-barrier-trong-c/).

## 6. Configure priorities deliberately

- On Cortex-M, **a smaller number = higher priority**, and only the upper bits of the priority field are implemented (for example 4 bits on many STM32s). CMSIS `NVIC_SetPriority` handles the bit shifting.
- With FreeRTOS: any ISR that calls RTOS APIs must have a priority **lower than or equal to** `configMAX_SYSCALL_INTERRUPT_PRIORITY` (numerically: greater than or equal). ISRs above that level are never masked by the RTOS, but **must never call RTOS APIs**. Breaking this rule causes kernel corruption bugs that are very hard to find — `configASSERT` helps catch it.
- Interrupts with the tightest deadlines (motor control, sampling) get the highest priority; interrupts that only signal something (buttons) get a low priority.

```mermaid
flowchart TD
  P0["Highest priority: safety faults, motor control"] --> P1["High-speed communication: SPI/UART DMA"]
  P1 --> P2["System timer, RTOS tick"]
  P2 --> P3["Buttons, slow sensors"]
  N["Note: ISRs that call RTOS APIs must have a priority lower than configMAX_SYSCALL_INTERRUPT_PRIORITY"]
```


## 7. Measure, don't guess

Toggle a GPIO at the start and end of the ISR and measure it with an oscilloscope or logic analyzer:

- Pulse width = execution time.
- Distance from the hardware event to the rising edge = latency.
- Persistence mode shows jitter and the worst case.

An ISR that takes 2 µs on average but 300 µs in the worst case (because of a rare branch) is a time bomb. You only see it when you measure.

## Bonus: interrupts on Linux

In a kernel driver, split the work the same way: the **hard IRQ handler** only acks the hardware and returns `IRQ_WAKE_THREAD`, while heavy work goes in a **threaded IRQ** (`devm_request_threaded_irq`) — which may sleep and take mutexes. With PREEMPT_RT, most IRQ handlers run as threads by default.

## Wrapping up

A good ISR is "boring": short, predictable, and nobody has to think about it. All the creativity belongs in the main loop or in tasks, where it is easy to debug, log and test.
