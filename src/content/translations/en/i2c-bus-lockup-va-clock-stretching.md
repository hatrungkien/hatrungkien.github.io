---
title: 'I2C in the real world: pull-ups, clock stretching and stuck buses'
description: 'Why I2C works on the bench but fails in the product, how to size pull-ups, dealing with a slave holding SDA low, and a bus recovery procedure.'
---

I2C looks simple: two wires, one master, many slaves. But it is a shared open-drain bus, and a single misbehaving device can freeze it entirely. These are the lessons I took from many rounds of debugging I2C in real products.

## An I2C transaction

```mermaid
sequenceDiagram
  participant M as Master
  participant S as Slave 0x48
  M->>S: START
  M->>S: Address 0x48 + W
  S-->>M: ACK
  M->>S: Register 0x01
  S-->>M: ACK
  M->>S: Repeated START
  M->>S: Address 0x48 + R
  S-->>M: ACK
  S->>M: Data byte 1
  M-->>S: ACK
  S->>M: Data byte 2
  M-->>S: NACK (last byte)
  M->>S: STOP
```

## Pull-ups: not always 4.7 kΩ

SDA and SCL are open-drain: devices only pull low, and the pull-up resistor pulls high. The rise time depends on **R × bus capacitance**:

- R too large → slow rising edges that exceed the rise-time limit (1000 ns at 100 kHz, 300 ns at 400 kHz), so bits are misread.
- R too small → the sink current exceeds what the pin can handle (often 3 mA), and the low level is not low enough.

```text
R_min = (Vdd - V_OL_max) / I_OL = (3.3 - 0.4) / 3 mA ≈ 1 kΩ
R_max = t_r / (0.8473 × C_bus)  = 300 ns / (0.8473 × 200 pF) ≈ 1.8 kΩ  (400 kHz, 200 pF bus)
```

Long buses, many devices or connectors increase capacitance quickly. **Measure the rising edge with an oscilloscope** rather than guessing.

## Clock stretching

A slave may hold SCL low to say "wait a moment" (for example while an ADC conversion runs). The master must read SCL back and wait. The problems:

- Some I2C controllers (and many bit-banged drivers) **do not support** clock stretching → they read wrong data without reporting an error.
- A slave holding SCL too long → the driver times out. Set the timeout according to the slave's datasheet.

## Stuck bus: SDA held low

The classic scenario: the master is reset (watchdog, OTA, debugger) **in the middle of a read**. The slave is still sending a 0 bit and holds SDA low, waiting for the next clock pulse — forever. The master restarts, sees the bus busy and cannot generate a START.

```mermaid
flowchart TD
  A["Initialise I2C"] --> B{"Is SDA high?"}
  B -- yes --> OK["Bus ready"]
  B -- no --> C["Switch SCL to GPIO"]
  C --> D["Clock out up to 9 SCL pulses"]
  D --> E{"Has SDA gone high?"}
  E -- not yet --> D
  E -- yes --> F["Generate a STOP manually"]
  F --> G["Return the pins to I2C, re-initialise the controller"]
  G --> OK
  D -- "more than 9 pulses" --> H["Power-cycle the slave via a load switch if available, log the error"]
```

Run this recovery **every time the bus is initialised**, not only when an error is detected. If the hardware design allows it, add a load switch to cut power to the slave — the last resort that always works.

## Other common mistakes

- **7-bit vs 8-bit addresses:** a datasheet listing `0x90`/`0x91` means the 7-bit address `0x48`. This confusion causes a great many "slave does not ACK" reports.
- **Two devices with the same address** on one bus: you need address-select pins or an I2C mux.
- **Noise on long wires** (for example a sensor tens of centimetres from the main board): lower the speed, add small filter capacitors, or use a bus buffer/extender.
- **Different voltage levels:** a 1.8 V sensor and a 3.3 V MCU need a level shifter suitable for open-drain.

## Debugging I2C efficiently

1. **Logic analyzer** with an I2C decoder: addresses, ACK/NACK and data at a glance. See also [debugging UART, I2C and SPI with a logic analyzer](/en/posts/logic-analyzer-debug-uart-i2c-spi/).
2. **Oscilloscope** to check signal quality: rising edges, low level, noise.
3. `i2cdetect -y 1` on Linux to scan addresses; `i2cget`/`i2cset` to try reading and writing registers.
4. Count NACKs and timeouts per device and include them in diagnostic logs.

## Wrapping up

I2C assumes every device behaves. Real products do not: there are unexpected resets, long wires, noise and faulty slaves. Good firmware **assumes the bus can get stuck** and always has a way to recover.
