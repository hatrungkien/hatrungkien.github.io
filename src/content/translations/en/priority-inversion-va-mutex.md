---
title: 'Priority inversion: when a high-priority task waits for a low-priority one'
description: 'The classic priority inversion scenario, why a semaphore will not save you, how priority inheritance works, and design rules to avoid the problem.'
---

An RTOS promises that the highest-priority ready task always runs. But when tasks share resources, that promise can be broken in a way that is very hard to reproduce: the most important task gets delayed indefinitely by a much less important one.

## The scenario

Three tasks: **H** (high), **M** (medium), **L** (low). H and L share a resource protected by a lock.

```mermaid
sequenceDiagram
  participant L as Task L (low)
  participant M as Task M (medium)
  participant H as Task H (high)
  L->>L: Takes the lock, starts using the resource
  H->>H: Wakes up, needs the lock → blocked
  M->>M: Wakes up, does not need the lock → preempts L
  Note over L,H: L cannot run → cannot release the lock → H waits for M
  M->>M: Runs for a long time...
  M-->>L: M sleeps, L continues
  L->>H: Releases the lock
  H->>H: Finally runs
```

H's waiting time no longer depends on L's short critical section, but on **every task with a priority in between**. That is unbounded priority inversion.

## Priority inheritance

When H is blocked on a lock held by L, the kernel **temporarily raises L's priority to H's**. M can no longer cut in. L finishes its critical section, releases the lock, drops back to its original priority, and H runs immediately.

```mermaid
sequenceDiagram
  participant L as Task L
  participant M as Task M
  participant H as Task H
  L->>L: Takes the mutex
  H->>H: Needs the mutex → blocked
  Note over L: Kernel raises L to H's priority
  M->>M: Wakes up, but now has lower priority than L → waits
  L->>H: Releases the mutex, L returns to its old priority
  H->>H: Runs immediately
  M->>M: Runs after H
```

The key point: **only mutexes have priority inheritance**. In FreeRTOS, `xSemaphoreCreateMutex()` has it; a binary semaphore (`xSemaphoreCreateBinary()`) does not. Using a binary semaphore as a lock is a common design mistake.

| Mechanism | Used for | Priority inheritance |
|---|---|---|
| Mutex | Protecting a shared resource | Yes |
| Binary semaphore | Signalling an event (ISR → task) | No |
| Counting semaphore | Counting resources/events | No |
| Disabling interrupts / scheduler | Very short critical sections | Not needed |

## Design rules

1. **Critical sections must be short and time-bounded.** No slow I/O, no `printf`, no waiting on another lock inside.
2. **Use mutexes for resources and semaphores for events.** Do not swap their roles.
3. **A fixed lock order** across the whole system to avoid deadlock when several locks are needed.
4. **Avoid sharing; use ownership instead:** a single task owns the resource (for example the I2C bus) and other tasks send requests through a queue. No lock, no inversion. This is also the spirit of the [single-threaded event loop](/en/posts/single-thread-event-loop/).
5. **Measure in practice:** use tracing (SEGGER SystemView, Tracealyzer, Zephyr tracing) to see lock wait times and each task's effective priority.

## Priority ceiling

Another approach is **priority ceiling**: when a task takes a lock, its priority is raised immediately to the highest priority of any task that may use that lock. This also avoids deadlock between multiple locks, but you must know in advance which tasks use which lock — a good fit for statically analysed safety systems.

## Wrapping up

Priority inversion does not make a system fail immediately; it makes the system **miss deadlines occasionally**, right when load is highest. Choosing the right primitive, keeping critical sections short and preferring the "single owner + queue" model removes most of the risk.
