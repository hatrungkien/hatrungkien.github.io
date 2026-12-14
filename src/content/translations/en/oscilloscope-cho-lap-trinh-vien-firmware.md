---
title: 'The oscilloscope for firmware programmers: 6 measurements worth knowing'
description: 'You don''t need to be a hardware engineer — knowing triggers, probing correctly and these few measurements already solves a lot of "software" bugs.'
---

Many firmware programmers shy away from the oscilloscope, thinking it is the hardware engineer's job. In reality, a significant share of the bugs I have met that "looked like software bugs" — random resets, intermittently wrong SPI data, WiFi dropping when a motor runs — had their answer on an oscilloscope screen.

## Before measuring: probes and ground

- Set the probe to **x10** (high impedance, less loading of the circuit, better bandwidth than x1).
- **Compensate** the probe with the scope's reference square wave before measuring.
- **A long 15 cm ground clip** forms a small inductor and produces ringing that *isn't really there* on fast edges. For fast signals, use the short ground spring that comes with the probe.
- A bench oscilloscope's ground is usually connected to earth through the plug — **never clip ground to a point at a different potential from earth** (for example a non-isolated mains-connected circuit).

## Triggering is the key skill

The oscilloscope samples continuously; the trigger decides **which moment is kept** on screen.

- **Edge trigger**: stops on a rising/falling edge — used every day.
- **Single shot**: captures only once — for rare events such as resets.
- **Pulse width**: catches pulses shorter/longer than normal — for finding glitches.
- **Protocol trigger** (on scopes with decoding): stops when I2C sends address X.

```mermaid
flowchart TD
  Q{"What event do you want to catch?"}
  Q --> E["A specific edge"] --> T1["Edge trigger + single shot"]
  Q --> G["An abnormally short pulse (glitch)"] --> T2["Pulse width trigger: < 100 ns"]
  Q --> P["A specific byte on the bus"] --> T3["Protocol trigger (UART/I2C/SPI)"]
  Q --> R["A supply dip"] --> T4["Edge trigger on the power rail, AC coupling"]
```


## The 6 measurements I use most

### 1. Execution time and interrupt latency

Toggle a GPIO at the start/end of the ISR (or the function to measure). Channel 1: the signal that causes the interrupt; channel 2: the GPIO. The gap between the two edges = latency; the pulse width = execution time. **Persistence** mode also shows **jitter** — something logs will never show you.

### 2. Supply dips under heavy load

Put the probe on the 3.3 V rail (AC coupling, mV scale) and trigger when WiFi/4G starts transmitting or a motor/relay switches. If the voltage dips close to the brown-out threshold, that is the cause of the "random" resets. A 4G module can draw peaks of around 2 A during transmit bursts — the supply and capacitors must handle it.

### 3. Digital signal quality

Look at the rising/falling edges of the SPI or I2C clock:

- Large **ringing/overshoot** on high-speed SPI → lower the speed, add a ~22–33 Ω series resistor near the driver.
- **Slow RC-shaped rising edges** on I2C → pull-ups too large for the bus capacitance.
- **The low level doesn't get close to 0 V** → two devices are driving the same line.

### 4. Reset and start-up timing

Channel 1: power; channel 2: the reset pin; channel 3: a GPIO the firmware sets at the very start of `main()`. You see whether power rises monotonically, how long reset takes to release, and how long the firmware takes to reach `main()`.

### 5. PWM and control signals

Measure the actual frequency and duty cycle against the configuration. You immediately spot a timer with the wrong prescaler, or PWM that "jumps" when the firmware updates the duty cycle out of sync with the period.

### 6. Crosstalk between blocks

Two channels: the signal suspected of being disturbed and the suspected source (a motor, a relay, a clock line). If the glitch always appears at the same time as an edge of the other signal, you have found the culprit.

## Bandwidth and sample rate

Rule of thumb: bandwidth ≈ 0.35 / rise time. A signal with a 1 ns edge needs about 350 MHz to show its true shape. For most firmware work (UART, I2C, SPI at a few MHz, power rails), a 100–200 MHz scope is enough.

## Oscilloscope or logic analyzer?

| Question | Tool |
|---|---|
| Which bytes were sent? In what order? | Logic analyzer |
| Is the signal "clean"? What is the voltage? | Oscilloscope |
| Many channels, long captures | Logic analyzer |
| Glitches, supply noise, ringing | Oscilloscope |

The two complement each other. Many modern oscilloscopes add digital channels and protocol decoding — both in one instrument.

```mermaid
flowchart LR
  Q{"What is the question?"}
  Q -->|"Data and order of events"| LA["Logic analyzer: many channels, decoding, long captures"]
  Q -->|"Signal quality: edges, noise, voltage levels"| OSC["Oscilloscope: analog waveforms"]
  Q -->|"Both"| MSO["MSO: an oscilloscope with digital channels"]
```


## Wrapping up

You don't need to design circuits to use an oscilloscope. You only need to ask the right question: *"If my hypothesis is right, what should I see on the wire?"* — then measure to confirm or reject it.
