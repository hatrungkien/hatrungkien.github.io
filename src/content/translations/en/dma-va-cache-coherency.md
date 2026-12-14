---
title: 'DMA: from the basics to the hardest-to-find cache coherency bugs'
description: 'Circular mode, double buffering, and why DMA data is "correct in RAM but wrong when the CPU reads it" on Cortex-M7 and Cortex-A.'
---

DMA (Direct Memory Access) is the unit that moves data between peripherals and memory without the CPU copying every byte. Used correctly, it frees the CPU and lets you receive data continuously without dropping samples. Used wrongly, it produces some of the hardest bugs to find: data that is *occasionally* wrong, in ways that look nothing like ordinary software bugs.

## The basics

A DMA channel needs to know:

- The **source** and **destination** (peripheral address, RAM address).
- The **number** of elements and the **width** of each (byte/half-word/word) at both ends.
- Whether to **increment the address** after each transfer (yes for RAM, no for a peripheral's data register).
- The **trigger**: which peripheral requests a transfer (UART RX not empty, ADC end of conversion, a timer...).

When it finishes (or is half done), the DMA raises an interrupt.

```mermaid
flowchart LR
  subgraph Polling["Without DMA"]
    CPU1["CPU"] -->|"reads every byte"| P1["Peripheral"]
    CPU1 -->|"writes every byte"| R1["RAM"]
  end
  subgraph WithDMA["With DMA"]
    CPU2["CPU: configure once, do other work"]
    P2["Peripheral"] -->|"request"| DMA["DMA controller"]
    DMA -->|"moves N bytes"| R2["RAM"]
    DMA -->|"interrupt when done"| CPU2
  end
```


## Circular mode and double buffering

For continuous data streams (ADC, audio, high-speed UART), configure DMA in **circular mode** over one buffer and enable the **half-transfer** and **transfer-complete** interrupts:

```c
#define N 512
static uint16_t adc_buf[2 * N];

void DMA_HalfCplt_IRQHandler(void) { process(&adc_buf[0], N); }   // first half is full
void DMA_Cplt_IRQHandler(void)     { process(&adc_buf[N], N); }   // second half is full
```

While the CPU processes the first half, the DMA is filling the second. The critical condition: **processing one half must finish before the DMA fills the other**, with a safety margin. Otherwise data is overwritten while being processed — and the bug only shows up when the CPU is busy.

Tip: toggle a GPIO in `process()` and measure it with an oscilloscope to see how much slack is left.

## UART RX with DMA + idle line

For protocols with variable-length packets, circular DMA plus the UART's **idle line** interrupt is the classic pair: idle line signals "the line has been quiet for one frame", and at that point you read how many bytes the DMA has received (`NDTR`) to know where the packet ends. No lost bytes, no interrupt per byte.

## The classic bug: cache coherency

On MCUs with a data cache (Cortex-M7) and every Cortex-A SoC, the CPU does not read RAM directly but through the cache. The DMA works directly with RAM. The two can see **two different versions** of the same memory.

| Direction | Problem | Fix |
|---|---|---|
| DMA writes → CPU reads (RX) | The CPU reads from the cache and sees stale data | **Invalidate** the buffer's cache lines before reading |
| CPU writes → DMA reads (TX) | New data is still in the cache, not yet in RAM | **Clean** (flush) the cache before starting the DMA |

```c
/* TX */
fill(tx_buf, len);
SCB_CleanDCache_by_Addr((uint32_t *)tx_buf, len);
start_dma_tx(tx_buf, len);

/* RX, in the completion callback */
SCB_InvalidateDCache_by_Addr((uint32_t *)rx_buf, len);
parse(rx_buf, len);
```

### The alignment trap

The cache works in **cache lines** (32 bytes on Cortex-M7). If a buffer does not start and end on cache line boundaries, an invalidate also throws away the data of **other variables sharing the line** — a completely unrelated variable suddenly "reverts to an old value". This is the kind of bug that takes days to find.

```c
#define CACHE_LINE 32
static uint8_t rx_buf[ROUND_UP(512, CACHE_LINE)] __attribute__((aligned(CACHE_LINE)));
```

### Another option: a non-cacheable region

Use the MPU to mark a RAM region as non-cacheable and put every DMA buffer there (through a linker section). Simpler, at the cost of slower CPU access to that region.

```mermaid
sequenceDiagram
  participant CPU
  participant Cache as D-cache
  participant RAM
  participant DMA
  CPU->>Cache: Write TX buffer (lands in the cache)
  CPU->>Cache: Clean the cache (push to RAM)
  Cache->>RAM: New data
  DMA->>RAM: Read the TX buffer, send it
  DMA->>RAM: Write the RX buffer
  CPU->>Cache: Invalidate the cache for the RX buffer
  CPU->>RAM: Read RX: sees what the DMA just wrote
```


## On Linux

Don't manage the cache yourself. Drivers use the **DMA API**:

- `dma_alloc_coherent()` for long-lived buffers (descriptor rings).
- `dma_map_single()` / `dma_unmap_single()` for streaming buffers — map/unmap clean/invalidate in the right direction for you.

User space that wants DMA goes through a driver or dma-buf, never touching physical addresses itself.

## Checklist when DMA "does not work"

1. Are the clocks for the DMA controller and the peripheral enabled?
2. Is the request/channel mapping right according to the table in the reference manual?
3. Is the buffer in a RAM region the DMA can reach (check the bus matrix)?
4. Do the data widths at both ends match?
5. Is there a cache? Have you cleaned/invalidated and aligned?
6. Is the DMA error interrupt (transfer error) enabled and handled?

DMA is where software meets the hardware architecture most directly. Understanding it is the step from "writing code that runs on an MCU" to "understanding what the MCU is doing".
