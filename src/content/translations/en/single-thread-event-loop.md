---
title: 'Single thread and an event loop: when one thread is enough — and better'
description: 'Why many of the most stable embedded daemons have only one thread, and how to structure non-blocking code with epoll and state machines.'
---

When a service has to do many things at once — read the UART from a Zigbee radio, keep an MQTT connection alive, run timers for automations, accept commands over a Unix socket — the first reflex is often "one thread per job". After a few years of debugging race conditions, deadlocks and crashes that happen once a week, I lean the other way: **start with one thread, and only add threads when measurements show they are needed**.

## The trouble with many threads

- All shared data needs synchronisation. Miss one place and you have a data race — undefined behaviour in C/C++.
- Taking several mutexes in different orders → deadlock.
- Timing-dependent bugs: they cannot be reproduced in a debugger and only happen in the field.
- Every thread costs stack (typically 8 MB virtual on Linux, a few real KB on an MCU).

## The event loop: one thread, many event sources

The idea: a single loop **waits** on many event sources, and when an event arrives it calls the matching handler. On Linux, the tool is `epoll`:

```c
int ep = epoll_create1(EPOLL_CLOEXEC);
add_fd(ep, uart_fd, on_uart);
add_fd(ep, mqtt_fd, on_mqtt);
add_fd(ep, timer_fd, on_timer);     // timerfd_create()
add_fd(ep, signal_fd, on_signal);   // signalfd() for SIGTERM

for (;;) {
    struct epoll_event ev[16];
    int n = epoll_wait(ep, ev, 16, -1);
    for (int i = 0; i < n; i++) {
        struct handler *h = ev[i].data.ptr;
        h->fn(h, ev[i].events);
    }
}
```

Everything is a file descriptor: timers (`timerfd`), signals (`signalfd`), events between threads (`eventfd`). Libraries such as libuv, libevent, sd-event, Boost.Asio and the GLib main loop are all built on the same idea.

```mermaid
flowchart TD
  subgraph Sources["Event sources (file descriptors)"]
    S1["MQTT socket"]
    S2["Zigbee radio UART"]
    S3["timerfd"]
    S4["signalfd"]
    S5["eventfd from a worker thread"]
  end
  Sources --> EP{{"epoll_wait()"}}
  EP --> H["Call the matching handler"]
  H --> EP
```


## The one rule: never block

A long-running handler delays **every** other event. So:

- Every fd is in `O_NONBLOCK` mode.
- Process whatever has been read; if a packet is incomplete, keep it in a buffer and wait for the next time.
- No `sleep()`. If you need to wait, create a timer.
- Truly CPU-heavy work (compression, large crypto, image processing) goes to a **worker thread**, with results returned through an `eventfd` or a pipe.

```mermaid
sequenceDiagram
  participant L as Event loop
  participant W as Worker thread
  L->>W: Hand over slow work (compress logs, hash a file)
  L->>L: Keep handling other events
  W->>W: Do the slow work
  W->>L: eventfd: done
  L->>L: The handler receives the result
```


## State machines instead of sequential code

Sequential code like "send a command → wait for the reply → send the next command" cannot be written in an event loop. Instead, the state is stored explicitly:

```c
enum join_state { IDLE, WAIT_ANNOUNCE, WAIT_DESCRIPTOR, CONFIGURING, DONE };

void on_zigbee_frame(struct dev *d, const frame_t *f) {
    switch (d->state) {
    case WAIT_ANNOUNCE:
        if (f->type == DEVICE_ANNOUNCE) { request_descriptor(d); d->state = WAIT_DESCRIPTOR; arm_timeout(d, 5000); }
        break;
    case WAIT_DESCRIPTOR:
        if (f->type == SIMPLE_DESC_RSP) { configure_reporting(d); d->state = CONFIGURING; }
        break;
    /* ... */
    }
}
```

A big side benefit: log every state transition, and when a device in the field gets "stuck", you know which step it is stuck at.

## On MCUs: the superloop is the simplest event loop

```c
for (;;) {
    if (flags & EV_UART_RX) { flags &= ~EV_UART_RX; protocol_process(); }
    if (flags & EV_TICK)    { flags &= ~EV_TICK;    app_tick(); }
    wdt_kick();
    __WFI();
}
```

ISRs only set flags or push data into a ring buffer. All logic runs in the main loop — no mutexes needed for data only the main loop touches. (Note: clearing flags shared with ISRs must be atomic or done in a critical section.)

## When do you really need another thread?

- Heavy computation delays the event loop beyond what is acceptable (measure the time per loop iteration).
- A third-party library only has a blocking API.
- You need to use several cores for throughput.

Even then, keep the principle: **threads communicate through messages, not shared variables**. Each thread owns its own data.

## Wrapping up

Simple does not mean crude. A carefully designed event loop removes a whole class of bugs (races, deadlocks), is easy to debug and to read logs from, and is fast enough for most daemons on embedded devices. That is why many well-known pieces of system software — from nginx to Redis — chose this model.
