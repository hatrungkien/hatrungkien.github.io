---
title: 'Logic analyzers: debugging UART, I2C and SPI without guessing'
description: 'When the firmware says "sent" and the chip on the other side says "never received" — how to use a logic analyzer to find out who is right.'
---

A familiar situation: the I2C driver returns a NACK error, the sensor doesn't respond, and the whole team starts arguing — wrong address? Missing pull-ups? Sensor not powered? Wrong timing? After a few hours of trial and error, someone brings out a logic analyzer and the answer appears within 5 minutes.

This post is what I would like newcomers to know about this tool.

## What a logic analyzer does

It samples several digital signals (usually 8–16 channels) over time and, most importantly, **decodes protocols**: you see `START → 0x76 W → ACK → 0xD0 → ACK → RESTART → 0x76 R → 0x60 → NACK → STOP` instead of a string of high/low pulses.

Popular choices: Saleae Logic (excellent software), or cheap analyzers based on the FX2 chip with sigrok/PulseView — enough for UART, I2C and moderate-speed SPI.

```mermaid
flowchart LR
  BOARD["Board: UART, I2C, SPI, debug GPIO"] -- "probes + common GND" --> LA["Logic analyzer"]
  LA -- "USB" --> PC["Software on the PC"]
  PC --> DEC["Protocol decoders"]
  PC --> TIME["Timing between events"]
```


## Setting it up correctly

1. **Connect a common ground** between the analyzer and the board. No ground = garbage data.
2. **Sample rate ≥ 4–10 times** the signal frequency. I2C at 400 kHz → sample at least 4 MHz; SPI at 10 MHz → 50–100 MHz.
3. **Voltage threshold** matching the logic level (1.8 V vs 3.3 V). Some cheap analyzers cannot read 1.8 V reliably.
4. **Trigger** on the falling edge of CS (SPI), the START condition (I2C) or the start bit (UART) so you don't have to scroll through seconds of data.

## Reading the three common buses

### UART

- The analyzer measures bit widths itself → you know the actual baud rate. Measuring 115,942 instead of 115,200 (~0.6% off) is normal; 3–5% off most likely means a misconfigured clock.
- Scattered framing errors usually come from a wrong baud rate or wrong parity/stop bit settings.
- The data on the wire is correct but the firmware still loses bytes → the problem is on the receiving side (buffer overflow, delayed interrupts), not on the wire.

### I2C

- **NACK right after the address**: wrong address (mixing up 7-bit and 8-bit addresses is very common: `0x76` vs `0xEC`), the device is not powered, or it is resetting.
- **SDA held low forever**: the bus is stuck — a slave was reset mid-transaction and is still waiting for clocks. Fix: the master sends 9 SCL pulses and then a STOP.
- **Very slow rising edges** (the analyzer decodes intermittently wrong): pull-ups too weak or the bus too long. Now you need an oscilloscope to see the real waveform.

### SPI

- Configure the decoder with the right **CPOL/CPHA** and bit order. If it decodes "almost right" but shifted by a bit, the two sides are probably using different SPI modes.
- Check whether **CS stays low for the whole transaction**. Some chips require CS to stay asserted for multi-byte commands; a driver that toggles CS between bytes breaks the command.
- MISO all `0xFF`: the chip is not answering (not selected, not powered, or MISO not connected).

## The most valuable trick: a debug GPIO

Dedicate one channel to a **GPIO that the firmware toggles** at important points:

```c
#define DBG_HIGH() (GPIOB->BSRR = GPIO_PIN_5)
#define DBG_LOW()  (GPIOB->BSRR = GPIO_PIN_5 << 16)

void sensor_read(void) {
    DBG_HIGH();
    i2c_read(...);
    DBG_LOW();
}
```

Now you see **the code and the bus on the same time axis**: when a function starts, when the bus actually becomes active, when interrupts arrive, how long processing takes. Many "timing" bugs are solved just by looking at the gap between these two signals.

Toggling a GPIO by writing a register directly costs only a few cycles — it barely changes behaviour, unlike `printf`.

```mermaid
sequenceDiagram
  participant ISR as Debug GPIO 1 (ISR)
  participant TASK as Debug GPIO 2 (task)
  participant BUS as SPI bus
  ISR->>ISR: goes high on ISR entry
  ISR->>ISR: goes low on exit (measured 4 µs)
  TASK->>TASK: goes high when the task starts processing
  TASK->>BUS: SPI transaction
  TASK->>TASK: goes low when done (the ISR → task delay is visible on screen)
```


## Limitations

A logic analyzer only sees **0s and 1s** relative to a threshold. It does not see:

- Ringing, overshoot, slow edges.
- "In-between" voltage levels caused by two drivers fighting.
- Power supply noise, glitches shorter than the sampling period.

When the analyzer decodes intermittently even though the setup is correct, that is the signal to switch to an **oscilloscope**.

## Wrapping up

A logic analyzer turns the "firmware or hardware?" argument into a question with an answer. Every embedded engineer's desk should have one — and every new board design should have test points for the important buses.
