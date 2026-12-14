---
title: 'Designing a watchdog properly: don''t kick it in a timer interrupt'
description: 'A watchdog only helps if it detects that the system is really stuck. How to supervise several tasks, watchdogs for systemd services, and recording the reset reason.'
---

The watchdog is the last safety net: if the software does not "report that it is alive" within a certain time, the hardware resets the chip. For devices in customers' homes — where nobody presses a reset button — it is the difference between "recovers by itself in a few seconds" and "needs a warranty call".

But the watchdog is also a feature that is easy to implement **wrongly while believing it is right**.

## The most common mistake

```c
void SysTick_Handler(void) {
    tick++;
    IWDG->KR = 0xAAAA;      /* kick the watchdog every 1 ms */
}
```

The timer interrupt keeps running regularly even when the main loop is stuck in an infinite loop, deadlocked, or waiting for an I2C device that never answers. The watchdog never expires, and is useless.

The rule: **only kick the watchdog where you can prove that the important work is making progress.**

## Superloop: kick at the end of the loop

In single-threaded firmware, the natural place is the end of the main loop — if any function in the loop gets stuck, the watchdog is not kicked.

Add a logical check too: each module updates a "sign of life", and the watchdog is only kicked when all of them are fine.

## Many tasks: a software watchdog with check-ins

With an RTOS, any task can get stuck independently. The pattern I often use:

```c
enum { WD_SENSOR, WD_COMM, WD_CONTROL, WD_COUNT };
static atomic_uint wd_flags;

void wd_checkin(int id) { atomic_fetch_or(&wd_flags, 1u << id); }

/* supervisor task, low priority, runs every 500 ms */
void wd_task(void *arg) {
    for (;;) {
        k_sleep(K_MSEC(500));
        unsigned f = atomic_exchange(&wd_flags, 0);
        if (f == (1u << WD_COUNT) - 1) {
            hw_wdt_feed();
        } else {
            LOG_ERR("task not alive: mask=0x%x", f);
            save_reset_reason(RESET_WD_TASK, f);   /* before the hardware resets */
        }
    }
}
```

- Each important task calls `wd_checkin()` in its main loop.
- The supervisor only feeds the hardware watchdog when **all** of them have checked in.
- The supervisor has a **low** priority: if a high-priority task hogs the CPU, the supervisor itself cannot run → the hardware watchdog resets. That is exactly what we want.
- Record which task failed to check in — valuable information for debugging.

```mermaid
sequenceDiagram
  participant S as Sensor task
  participant C as Comm task
  participant K as Control task
  participant W as Watchdog task
  participant HW as Hardware watchdog
  S->>W: checkin(SENSOR)
  C->>W: checkin(COMM)
  K->>W: checkin(CONTROL)
  W->>W: All 3 flags within 500 ms?
  W->>HW: feed()
  Note over C: The comm task gets stuck
  S->>W: checkin(SENSOR)
  K->>W: checkin(CONTROL)
  W->>W: COMM missing → save the reason, don't feed
  HW-->>HW: Timeout expires → reset
```


## Choosing the timeout

- Long enough not to reset by mistake during the slowest legitimate operations (erasing a flash sector, writing an OTA image, starting a modem).
- Short enough that users don't notice the device "freezing" for long.
- Abnormally long operations (a full chip erase): split them up and check in between steps, instead of raising the timeout for the whole system.

Use an **independent watchdog** (running on its own clock) rather than a window watchdog sharing the system clock, if the goal includes catching clock configuration errors. A window watchdog, on the other hand, is useful when you also want to catch kicks that come **too early** (code running an abnormally short loop).

## On Embedded Linux: two layers

### Layer 1: the hardware watchdog held by systemd

```ini
# /etc/systemd/system.conf
RuntimeWatchdogSec=30s
RebootWatchdogSec=10min
```

systemd opens `/dev/watchdog` and feeds it. If the kernel or systemd hangs, the hardware resets.

### Layer 2: a watchdog per service

```ini
[Service]
Type=notify
WatchdogSec=20s
Restart=on-watchdog
```

The service calls `sd_notify(0, "WATCHDOG=1")` periodically — from its **main event loop**, not from a side thread that exists only to ping. If the service stops reporting, systemd kills and restarts it without rebooting the whole device.

Add `StartLimitIntervalSec`/`StartLimitBurst` and a final action (`FailureAction=reboot`) for critical services.

```mermaid
flowchart TD
  HW["Hardware watchdog /dev/watchdog"] --> SD["systemd (PID 1): RuntimeWatchdogSec"]
  SD --> S1["service A: WatchdogSec + sd_notify"]
  SD --> S2["service B: WatchdogSec + sd_notify"]
  S1 --> C1["Only notify when the event loop, queues and connections are all healthy"]
```


## Record the reset reason

A watchdog only rescues the device; it does not tell you **why** it had to. After every boot:

- MCU: read the reset cause register (for example `RCC->CSR` on STM32: IWDG, WWDG, brown-out, pin, software), then clear the flags.
- Save extra information before the reset into RAM that is not cleared (`.noinit`) — which task failed to check in, the PC at a HardFault.
- Linux: `/sys/class/watchdog/watchdog0/bootstatus`, together with pstore.
- Send all of it to the server: the rate of watchdog resets per firmware version is a very good quality metric.

## Wrapping up

A watchdog kicked unconditionally only gives a feeling of safety. A good watchdog **supervises what actually matters**, has a sensible timeout, and leaves a trace every time it has to step in.
