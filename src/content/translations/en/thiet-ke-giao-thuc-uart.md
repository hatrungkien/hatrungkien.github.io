---
title: 'Designing a protocol over UART: framing, CRC, ACK and retries'
description: 'UART carries bytes, not messages. How to frame packets, use COBS or byte stuffing, CRC-16 and sequence numbers, and build the receiver state machine.'
---

Two processors on the same board — say an MCU driving a motor and a Linux SoC, or a host and a radio module — often talk over UART. UART only guarantees delivery of **individual bytes**; it knows nothing about where a message starts or ends, or which byte was corrupted by noise. The protocol is the part you have to design yourself.

## Frame layout

```mermaid
flowchart LR
  A["SOF 0x7E"] --- B["LEN (2B)"] --- C["SEQ (1B)"] --- D["TYPE (1B)"] --- E["PAYLOAD (0..N)"] --- F["CRC-16 (2B)"]
```

- **SOF** (start of frame): a marker byte that lets the receiver resynchronise after losing bytes.
- **LEN**: payload length — check it against limits before reading further.
- **SEQ**: sequence number, to detect duplicates when a frame is resent.
- **TYPE**: message type (command, response, event, ACK).
- **CRC-16** over the whole header and payload.

## The problem: the SOF byte appears inside the payload

If the payload contains `0x7E`, the receiver will think a new frame has started. Two common solutions:

1. **Byte stuffing** (HDLC/SLIP style): replace `0x7E` with `0x7D 0x5E` and `0x7D` with `0x7D 0x5D`. Simple, but in the worst case the frame doubles in size.
2. **COBS** (Consistent Overhead Byte Stuffing): encode the data so it never contains `0x00`, and use `0x00` as the frame delimiter. The overhead is at most about 1 byte per 254 bytes.

I prefer COBS on high-speed links: the overhead is bounded, so buffer sizes are easy to predict.

## Receiver state machine

```mermaid
stateDiagram-v2
  [*] --> WAIT_SOF
  WAIT_SOF --> HEADER: SOF received
  HEADER --> PAYLOAD: header complete, LEN valid
  HEADER --> WAIT_SOF: LEN over limit
  PAYLOAD --> CHECK: LEN bytes + CRC received
  CHECK --> DISPATCH: CRC ok
  CHECK --> WAIT_SOF: CRC bad (count the error)
  DISPATCH --> WAIT_SOF
  HEADER --> WAIT_SOF: inter-byte timeout
  PAYLOAD --> WAIT_SOF: inter-byte timeout
```

Two details that often get skipped:

- **Inter-byte timeout:** if a frame is cut off halfway, the parser must not stay stuck in `PAYLOAD` forever.
- **LEN limit:** never trust a length from the other side without checking it against your buffer size.

## ACKs, retries and duplicates

```mermaid
sequenceDiagram
  participant H as Host
  participant D as Device
  H->>D: CMD seq=5
  Note over D: noise corrupts the ACK
  D--xH: ACK seq=5
  H->>D: CMD seq=5 (resent after timeout)
  D->>D: seq=5 already handled → do not run the command again
  D->>H: ACK seq=5
```

The receiver must remember the SEQ of the last command it handled; when the same SEQ arrives again it **only resends the ACK** and does not execute the command again. This matters especially for commands with side effects such as "start the motor" or "decrement a counter".

## CRC: choosing and testing

- **CRC-16/CCITT** is enough for frames of a few hundred bytes; use **CRC-32** for large frames.
- Use a 256-entry lookup table or the MCU's hardware CRC unit.
- Document the parameters (polynomial, init, reflect, xorout) in the protocol spec and **include test vectors** — two sides implementing different "CRC-16" variants is very common.

## The UART hardware matters too

- Receive with **DMA + idle-line interrupt** instead of one interrupt per byte at high baud rates.
- Enable **hardware flow control** (RTS/CTS) if the receiver can be busy.
- Choose a baud rate where the combined clock error of both sides is small enough (usually < 2%).
- Count and report framing, overrun and CRC errors — they are health metrics for the link.

## Wrapping up

A good UART protocol takes only a few hundred lines of code, but it has to answer every question: where does a message start, where does it end, is it corrupted, is it a duplicate, and what happens when one side reboots halfway through. Write those answers into the spec before writing the code.
