---
title: '基于 UART 设计通信协议：帧格式、CRC、ACK 与重传'
description: 'UART 只传输字节，不传输消息。如何封装帧、使用 COBS 或字节填充、CRC-16 和序列号，以及接收端的状态机。'
---

同一块板子上的两个处理器——比如控制电机的 MCU 和运行 Linux 的 SoC，或者主机和射频模块——经常通过 UART 通信。UART 只保证传输**单个字节**；它不知道一条消息从哪里开始、到哪里结束，也不知道哪个字节被噪声破坏了。协议是你必须自己设计的部分。

## 帧结构

```mermaid
flowchart LR
  A["SOF 0x7E"] --- B["LEN（2B）"] --- C["SEQ（1B）"] --- D["TYPE（1B）"] --- E["PAYLOAD（0..N）"] --- F["CRC-16（2B）"]
```

- **SOF**（帧起始）：标记帧开始的字节，丢失字节后可以借此重新同步。
- **LEN**：负载长度——继续读取之前先检查上限。
- **SEQ**：序列号，用于在重传时识别重复帧。
- **TYPE**：消息类型（命令、响应、事件、ACK）。
- **CRC-16**：覆盖整个帧头和负载。

## 问题：负载中出现 SOF 字节

如果负载包含 `0x7E`，接收方会以为新的一帧开始了。常见的两种解决方法：

1. **字节填充**（HDLC/SLIP 风格）：把 `0x7E` 替换为 `0x7D 0x5E`，把 `0x7D` 替换为 `0x7D 0x5D`。简单，但最坏情况下帧长度会翻倍。
2. **COBS**（Consistent Overhead Byte Stuffing）：对数据编码使其不含 `0x00`，用 `0x00` 作为帧结束符。开销最多约为每 254 字节 1 字节。

在高速链路上我更喜欢 COBS：开销固定，缓冲区大小容易预估。

## 接收端状态机

```mermaid
stateDiagram-v2
  [*] --> WAIT_SOF
  WAIT_SOF --> HEADER: 收到 SOF
  HEADER --> PAYLOAD: 帧头完整，LEN 合法
  HEADER --> WAIT_SOF: LEN 超出上限
  PAYLOAD --> CHECK: 收齐 LEN 字节 + CRC
  CHECK --> DISPATCH: CRC 正确
  CHECK --> WAIT_SOF: CRC 错误（计数）
  DISPATCH --> WAIT_SOF
  HEADER --> WAIT_SOF: 字节间超时
  PAYLOAD --> WAIT_SOF: 字节间超时
```

两个经常被忽略的细节：

- **字节间超时（inter-byte timeout）：**如果一帧在中途被截断，解析器不能永远卡在 `PAYLOAD` 状态。
- **LEN 上限：**永远不要不经检查就相信对方发来的长度，必须和缓冲区大小比较。

## ACK、重传与重复

```mermaid
sequenceDiagram
  participant H as 主机
  participant D as 设备
  H->>D: CMD seq=5
  Note over D: 噪声破坏了 ACK
  D--xH: ACK seq=5
  H->>D: CMD seq=5（超时后重发）
  D->>D: seq=5 已处理 → 不再执行命令
  D->>H: ACK seq=5
```

接收方必须记住最近处理过的命令的 SEQ；再次收到相同 SEQ 时**只重发 ACK**，不重复执行命令。这对"启动电机""扣减数量"这类有副作用的命令尤其重要。

## CRC：选择与测试

- 几百字节的帧用 **CRC-16/CCITT** 就够了；大帧用 **CRC-32**。
- 使用 256 项查找表，或 MCU 的硬件 CRC 模块。
- 在协议文档中写清参数（多项式、初值、反射、异或输出），并**提供测试向量**——两边实现了不同的"CRC-16"是非常常见的事。

## UART 硬件同样重要

- 高波特率下用 **DMA + 空闲线中断**接收，而不是每个字节一次中断。
- 如果接收方可能忙碌，开启**硬件流控**（RTS/CTS）。
- 选择合适的波特率，使双方时钟误差之和足够小（通常 < 2%）。
- 统计并上报帧错误、溢出和 CRC 错误——它们是链路的健康指标。

## 结语

一个好的 UART 协议只需几百行代码，但必须回答所有问题：消息从哪里开始、到哪里结束、是否损坏、是否重复，以及一方在中途重启时会发生什么。先把这些答案写进协议文档，再写代码。
