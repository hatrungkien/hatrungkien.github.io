---
title: 'High-speed SPI with DMA: from polling to double buffering'
description: 'The four SPI modes, handling chip select correctly, why polling falls short at tens of MHz, and how DMA with double buffering frees the CPU almost entirely.'
---

SPI is the fastest bus most MCUs have: displays, NOR flash, high-speed ADCs and radio modules all use it. At tens of MHz, how you drive SPI decides whether the CPU has any time left for other work.

## The four SPI modes

Two parameters, **CPOL** (clock idle level) and **CPHA** (sample on the first or second edge), give four modes. Getting the mode wrong is the most common mistake: data comes back shifted by one bit or as pure garbage.

| Mode | CPOL | CPHA | Clock idle | Sampled on |
|---|---|---|---|---|
| 0 | 0 | 0 | Low | Rising edge |
| 1 | 0 | 1 | Low | Falling edge |
| 2 | 1 | 0 | High | Falling edge |
| 3 | 1 | 1 | High | Rising edge |

Always confirm against the timing diagram in the slave's datasheet and with a [logic analyzer](/en/posts/logic-analyzer-debug-uart-i2c-spi/) — do not trust the mode name in sample code.

## Three ways to move data

```mermaid
flowchart LR
  subgraph P["Polling"]
    P1["CPU writes a byte"] --> P2["CPU waits for TXE/RXNE"] --> P1
  end
  subgraph I["Interrupts"]
    I1["Interrupt per byte"] --> I2["ISR reads/writes the register"]
  end
  subgraph D["DMA"]
    D1["CPU configures once"] --> D2["DMA moves N bytes"] --> D3["Interrupt when done"]
  end
```

At 24 MHz one byte takes about 330 ns. An interrupt per byte means millions of interrupts per second — the CPU can do nothing else. For blocks larger than a few dozen bytes, **DMA is the default choice**.

```mermaid
xychart-beta
  title "CPU busy time sending 4 KB at 24 MHz (estimate, %)"
  x-axis ["Polling", "Interrupt per byte", "DMA"]
  y-axis "% CPU" 0 --> 100
  bar [100, 85, 3]
```

## Chip select: a small detail, big bugs

- Many slaves require CS to **stay low for the whole multi-byte command**. The hardware NSS of some MCUs releases CS between bytes — drive it manually with a GPIO.
- Wait for both the DMA **and** the SPI BUSY flag before raising CS; the "DMA complete" interrupt can arrive before the last byte has left the shift register.
- Respect the CS setup/hold times in the datasheet (for example 50 ns before the first clock edge).

## Double buffering for continuous streams

For continuous ADC sampling or audio streaming, use DMA in **circular** mode with two buffer halves:

```mermaid
sequenceDiagram
  participant DMA
  participant BA as Buffer A
  participant BB as Buffer B
  participant CPU
  DMA->>BA: Fill the first half
  DMA-->>CPU: Half-transfer interrupt
  par
    DMA->>BB: Fill the second half
  and
    CPU->>BA: Process the first half
  end
  DMA-->>CPU: Transfer-complete interrupt
  par
    DMA->>BA: Overwrite the first half
  and
    CPU->>BB: Process the second half
  end
```

The hard requirement: **the CPU must finish one half before the DMA comes back to overwrite it**. Measure processing time with a GPIO toggle and an oscilloscope, and keep a safety margin.

## DMA pitfalls with SPI

- **Cache:** on MCUs with a D-cache (Cortex-M7), clean the cache before the DMA reads a buffer and invalidate it after the DMA writes. Details in [DMA and cache coherency](/en/posts/dma-va-cache-coherency/).
- **Alignment and memory regions:** some DMA controllers cannot reach every RAM region (DTCM, for example).
- **Full duplex:** SPI always receives while it sends. If you only transmit, you still have to handle (or disable) RX to avoid overruns.
- **Zero-length transfers and buffers on the stack:** a DMA buffer on the stack of a function that has already returned is a very hard bug to find.

## Further optimisation

- Combine many small commands into one large transaction when the slave allows it.
- Use **Quad-SPI / Octo-SPI** for external flash, with memory-mapped mode so the CPU can read it directly.
- Raise the clock frequency gradually and check signal quality on the real board — long wires, connectors and probes all distort edges.

## Wrapping up

SPI is easy to get working but hard to get fast and stable. Pick the right mode, control CS, use DMA for large blocks and budget the processing time for each buffer — those four things solve most SPI performance problems I have run into.
