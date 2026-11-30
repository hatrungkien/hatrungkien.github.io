---
title: 'Low power on MCUs: sleep modes, current measurement and silent battery killers'
description: 'Sleep modes, tickless idle, floating GPIOs, measuring microamps correctly, and estimating battery life from a current profile.'
---

For battery-powered devices such as door sensors, temperature sensors or remotes, the most important number is not CPU speed but **average current**. A device that sleeps at 2 µA but wakes up the wrong way can drain its battery in weeks instead of years.

## Current profile of a sensor device

Most of the time the device sleeps; occasionally it wakes up, measures and sends data.

```mermaid
xychart-beta
  title "Current over one cycle (mA)"
  x-axis ["sleep", "wake up", "measure", "radio TX", "radio RX", "sleep again"]
  y-axis "mA" 0 --> 20
  line [0.002, 3, 4, 18, 12, 0.002]
```

The average current is time-weighted:

```text
I_avg = Σ (I_i × t_i) / T

Example with a 60 s cycle:
  sleep    : 0.002 mA × 59.95 s
  measure  : 4 mA     × 0.02 s
  radio TX : 18 mA    × 0.02 s
  radio RX : 12 mA    × 0.01 s
I_avg ≈ (0.1199 + 0.08 + 0.36 + 0.12) / 60 ≈ 0.0113 mA = 11.3 µA

CR2032 battery ~ 220 mAh → 220 / 0.0113 ≈ 19,500 hours ≈ 2.2 years (ignoring self-discharge and temperature)
```

Key observation: **the radio dominates energy use** even though it is on for only tens of milliseconds. Sending less often or batching data usually helps more than optimising code.

## Sleep modes

| Mode | Retains | Woken by | Typical current |
|---|---|---|---|
| Sleep | Everything, only the CPU stops | Any interrupt | mA |
| Stop / Deep sleep | RAM, registers | RTC, GPIO, some peripherals | µA |
| Standby / Shutdown | Only a few backup registers | RTC, wake-up pin, reset | < 1 µA |

The deeper the sleep, the **longer the wake-up time** and the more has to be re-initialised (clocks, peripherals). Choose the mode based on how often you wake up.

## Tickless idle in an RTOS

A 1 ms tick means the CPU wakes up 1000 times per second just to increment a counter. **Tickless idle** (FreeRTOS `configUSE_TICKLESS_IDLE`, the default in Zephyr) computes when the next task needs to run and programs a timer to wake up exactly then.

```mermaid
sequenceDiagram
  participant K as Kernel
  participant T as Low-power timer
  participant C as CPU
  K->>K: Idle task: next task due in 5 s
  K->>T: Schedule wake-up in 5 s
  K->>C: Enter Stop mode (WFI)
  T-->>C: Interrupt after 5 s
  C->>K: Compensate the slept ticks, run the task
```

## Silent battery killers

- **Floating GPIOs:** an input pin with no pull-up/down toggles with noise and makes the input stage draw current. Configure every unused pin as analog or with a pull.
- **A pull-up on a line held low:** 10 kΩ at 3.3 V is 330 µA — a hundred times the sleep current.
- **Debug interface:** keeping SWD/a debugger attached can prevent the chip from entering real deep sleep.
- **Peripherals left on:** ADC, timers, UART with their clocks enabled.
- **Status LEDs** and **sensors not put into their own sleep mode**.
- **Regulators** with a quiescent current larger than the MCU itself.

## Measuring current correctly

A regular multimeter is not enough: current swings from µA to tens of mA within milliseconds.

- Use a dedicated **power profiler** (wide dynamic range, fast sampling) or a shunt resistor plus an oscilloscope.
- Measure **on the real board**, with the real supply and at realistic temperatures — leakage rises sharply when warm.
- Record long periods to catch unexpected wake-ups (a forgotten polling task, endless connection retries).

## Wrapping up

Low power is a system problem: hardware, firmware and the radio protocol together decide battery life. Start by **measuring the current profile**, compute the average, then optimise whatever consumes the most energy — usually not where you would guess.
