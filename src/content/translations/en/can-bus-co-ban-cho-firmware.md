---
title: 'CAN bus for firmware developers: arbitration, filters and bus-off'
description: 'Why CAN is used in cars and industrial equipment, how arbitration avoids corrupting data, configuring bit timing and filters, and handling error passive and bus-off.'
---

CAN (Controller Area Network) is a two-wire differential, multi-master bus with excellent noise immunity, widely used in cars, industrial machines and many devices with several control boards. The interesting part for developers: the hardware does a lot of the work for you — if you understand how it works.

## Topology

```mermaid
flowchart LR
  T1["120 Ω"] --- BUS(("CAN_H / CAN_L"))
  BUS --- N1["Node A: MCU + CAN transceiver"]
  BUS --- N2["Node B"]
  BUS --- N3["Node C"]
  BUS --- T2["120 Ω"]
```

- Two **120 Ω resistors, one at each end of the bus** — missing or extra terminators cause signal reflections.
- Each node has a CAN controller (often built into the MCU) and a **transceiver** that converts to the differential signal.
- There are no node addresses: each frame carries an **ID** that identifies the *type of data* and its *priority*.

## Arbitration: collisions without data loss

Bit 0 is **dominant** (wins), bit 1 is **recessive**. When two nodes transmit at the same time, each one reads the bus back while sending. A node that sends 1 but reads 0 knows it has lost, stops immediately and becomes a receiver.

```mermaid
sequenceDiagram
  participant A as Node A (ID 0x120)
  participant Bus
  participant B as Node B (ID 0x100)
  A->>Bus: SOF
  B->>Bus: SOF
  Note over A,B: ID bits identical up to bit 6
  A->>Bus: bit = 1 (recessive)
  B->>Bus: bit = 0 (dominant)
  Bus-->>A: reads 0 ≠ 1 → lost, stop sending
  B->>Bus: continues frame 0x100
  A->>A: retry when the bus is free
```

Design consequence: **a lower ID means a higher priority**. Emergency stop commands should have small IDs; periodic logging data uses large ones.

## Bit timing

Each bit is divided into **time quanta**: sync, propagation, phase 1 and phase 2. The sample point is usually placed at around **75–87.5%** of the bit.

- Every node must use the same baud rate and a compatible sample point.
- Use a **crystal** for the CAN clock; internal RC oscillators are usually not accurate enough.
- Use the vendor's bit-timing calculator instead of guessing register values.

## Filters: do not make the CPU handle every frame

A busy bus can carry thousands of frames per second. Configure **hardware filters** (mask or list) so the controller only puts IDs the node cares about into the FIFO.

```c
/* Accept only IDs 0x100–0x10F: match the top 7 bits */
filter.id   = 0x100 << 5;
filter.mask = 0x7F0 << 5;
```

## Error handling: error counters and bus-off

```mermaid
stateDiagram-v2
  [*] --> ErrorActive
  ErrorActive --> ErrorPassive: TEC or REC > 127
  ErrorPassive --> ErrorActive: both ≤ 127
  ErrorPassive --> BusOff: TEC > 255
  BusOff --> ErrorActive: 128 × 11 recessive bits (recovery)
```

Each node counts transmit (TEC) and receive (REC) errors. A badly faulty node removes itself from the bus (**bus-off**) so it does not disrupt the others. Firmware should:

- Enable error interrupts and log state changes.
- Decide on a policy of **automatic recovery** (auto bus-off recovery) or waiting for the application's permission — in safety systems, blind recovery can hide a hardware fault.
- Track the error rate as a health metric (loose connectors, missing terminators, motor noise).

## The application layer

CAN only defines frames of up to 8 bytes (CAN FD: 64 bytes). Longer messages need a higher-layer protocol (ISO-TP, CANopen, J1939) or your own protocol with fragmentation. Write down the **ID table and payload format** clearly (usually as a DBC file) and share it across all teams.

## Debugging CAN

- A USB-CAN adapter with `candump`/`cansend` (SocketCAN on Linux) or the vendor's software.
- An oscilloscope on CAN_H/CAN_L to see reflections and noise.
- Measure the resistance between CAN_H and CAN_L with power off: about **60 Ω** means both terminators are correct.

## Wrapping up

CAN's strength lies in the hardware: lossless arbitration, CRC, and automatic isolation of faulty nodes. The firmware's job is to configure bit timing and filters correctly, design a sensible ID table, and handle error states deliberately.
