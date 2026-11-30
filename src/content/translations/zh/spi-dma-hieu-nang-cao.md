---
title: '用 DMA 实现高速 SPI：从轮询到双缓冲'
description: 'SPI 的四种模式、正确处理片选、为什么在几十 MHz 下轮询不够用，以及如何用 DMA 加双缓冲让 CPU 几乎完全空闲。'
---

SPI 是大多数 MCU 上最快的总线：显示屏、NOR Flash、高速 ADC、射频模块都在用它。在几十 MHz 的速率下，你驱动 SPI 的方式决定了 CPU 还有没有时间做其他事情。

## SPI 的四种模式

**CPOL**（时钟空闲电平）和 **CPHA**（在第一个还是第二个边沿采样）两个参数组合出 4 种模式。模式选错是最常见的错误：读回的数据偏移一位或者完全是乱码。

| 模式 | CPOL | CPHA | 时钟空闲 | 采样边沿 |
|---|---|---|---|---|
| 0 | 0 | 0 | 低 | 上升沿 |
| 1 | 0 | 1 | 低 | 下降沿 |
| 2 | 1 | 0 | 高 | 下降沿 |
| 3 | 1 | 1 | 高 | 上升沿 |

一定要对照从机数据手册中的时序图，并用[逻辑分析仪](/zh/posts/logic-analyzer-debug-uart-i2c-spi/)确认——不要相信示例代码里的模式名称。

## 三种传输方式

```mermaid
flowchart LR
  subgraph P["轮询"]
    P1["CPU 写一个字节"] --> P2["CPU 等待 TXE/RXNE 标志"] --> P1
  end
  subgraph I["中断"]
    I1["每个字节一次中断"] --> I2["ISR 读写寄存器"]
  end
  subgraph D["DMA"]
    D1["CPU 配置一次"] --> D2["DMA 传输 N 字节"] --> D3["完成时产生中断"]
  end
```

在 24 MHz 下，一个字节大约需要 330 ns。每个字节一次中断意味着每秒上百万次中断——CPU 什么别的都做不了。对于超过几十字节的数据块，**DMA 是默认选择**。

```mermaid
xychart-beta
  title "以 24 MHz 发送 4 KB 时 CPU 占用（估计，%）"
  x-axis ["轮询", "每字节中断", "DMA"]
  y-axis "% CPU" 0 --> 100
  bar [100, 85, 3]
```

## 片选：小细节，大问题

- 很多从机要求在**整条多字节命令期间** CS 保持低电平。某些 MCU 的硬件 NSS 会在字节之间释放 CS——改用 GPIO 手动控制。
- 拉高 CS 之前，要同时等待 DMA **和** SPI 的 BUSY 标志结束；"DMA 完成"中断可能在最后一个字节离开移位寄存器之前就到来。
- 遵守数据手册中 CS 的建立/保持时间（例如第一个时钟沿前 50 ns）。

## 连续数据流的双缓冲

对于连续 ADC 采样或音频流，使用 **circular（循环）**模式的 DMA，并把缓冲区分成两半：

```mermaid
sequenceDiagram
  participant DMA
  participant BA as 缓冲区 A
  participant BB as 缓冲区 B
  participant CPU
  DMA->>BA: 写前半部分
  DMA-->>CPU: 半传输中断
  par
    DMA->>BB: 写后半部分
  and
    CPU->>BA: 处理前半部分
  end
  DMA-->>CPU: 传输完成中断
  par
    DMA->>BA: 覆盖前半部分
  and
    CPU->>BB: 处理后半部分
  end
```

硬性条件：**CPU 必须在 DMA 回来覆盖之前处理完那一半**。用 GPIO 翻转加示波器测量处理时间，并留出安全余量。

## SPI 配合 DMA 的陷阱

- **缓存：**在带 D-cache 的 MCU（Cortex-M7）上，DMA 读取缓冲区前要 clean cache，DMA 写入后要 invalidate。详见《[DMA 与缓存一致性](/zh/posts/dma-va-cache-coherency/)》。
- **对齐与内存区域：**某些 DMA 无法访问所有 RAM 区域（例如 DTCM）。
- **全双工：**SPI 发送时总是同时接收。即使只发送，也要处理接收数据（或关闭 RX），以免溢出。
- **零长度与栈上的缓冲区：**DMA 缓冲区放在一个已经返回的函数的栈上，是非常难查的 bug。

## 进一步优化

- 在从机允许时，把多条小命令合并成一次大传输。
- 外部 Flash 使用 **Quad-SPI / Octo-SPI**，配合内存映射模式让 CPU 直接读取。
- 逐步提高时钟频率，并在真实板子上检查信号质量——长导线、连接器和探头都会让边沿变形。

## 结语

SPI 容易跑起来，却很难跑得又快又稳。选对模式、控制好片选、大块数据用 DMA、为每个缓冲区计算好处理时间——这四件事解决了我遇到的大部分 SPI 性能问题。
