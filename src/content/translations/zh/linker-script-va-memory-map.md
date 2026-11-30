---
title: '链接脚本与 map 文件：准确知道你的代码放在哪里'
description: 'MEMORY、SECTIONS、VMA 与 LMA、把函数放进 RAM、为 bootloader 预留空间，以及如何阅读 map 文件找出谁吃掉了 Flash。'
---

当 Flash 只剩 2 KB，或者需要把一个函数放进 RAM 以便在写 Flash 时运行，你就再也绕不开链接脚本了。在我看来，这是嵌入式工具链中最值得学习的部分：行数不多，却完全掌控内存布局。

## 从源文件到镜像

```mermaid
flowchart LR
  C1["main.c"] --> O1["main.o"]
  C2["uart.c"] --> O2["uart.o"]
  S["startup.s"] --> O3["startup.o"]
  O1 & O2 & O3 --> L{{"ld + 链接脚本"}}
  LIB["libc.a、libm.a"] --> L
  L --> ELF["firmware.elf"]
  L --> MAP["firmware.map"]
  ELF --> BIN["firmware.bin / .hex"]
```

编译器在目标文件中生成各个**段**（`.text`、`.data`、`.bss`、`.rodata`）。链接器把所有文件中同类的段收集起来，按链接脚本的指示放到内存区域中。

## MEMORY：描述硬件

```ld
MEMORY
{
  BOOT  (rx)  : ORIGIN = 0x08000000, LENGTH = 32K
  FLASH (rx)  : ORIGIN = 0x08008000, LENGTH = 480K
  RAM   (rwx) : ORIGIN = 0x20000000, LENGTH = 128K
  NOINIT (rw) : ORIGIN = 0x2001FC00, LENGTH = 1K
}
```

这里应用程序从为 bootloader 预留的 32 KB 之后开始，RAM 最后的 1 KB 在启动时不会被清零——用来保存崩溃原因，复位后再读取。

## SECTIONS：VMA 与 LMA

每个段都有两个地址：

- **LMA**（加载地址）：数据在镜像（Flash）中的位置。
- **VMA**（运行地址）：程序运行时使用它的位置。

```ld
.data :
{
  _sdata = .;
  *(.data*)
  *(.ramfunc*)          /* 需要在 RAM 中运行的函数 */
  _edata = .;
} > RAM AT> FLASH       /* VMA 在 RAM，LMA 在 Flash */
_sidata = LOADADDR(.data);

.noinit (NOLOAD) :
{
  *(.noinit*)
} > NOINIT
```

启动代码把 `.data` 从 `_sidata`（LMA）复制到 `_sdata`（VMA），详见《[MCU 是如何启动的](/zh/posts/mcu-khoi-dong-the-nao/)》。

## 把函数和变量放到特殊位置

```c
/* 在 RAM 中运行：擦写 Flash 时 CPU 无法同时从 Flash 取指 */
__attribute__((section(".ramfunc"), noinline))
void flash_program_word(uint32_t addr, uint32_t val);

/* 软复位后不被清除：保存崩溃信息 */
__attribute__((section(".noinit")))
struct crash_info g_crash;

/* 位于不可缓存 RAM 区域的 DMA 缓冲区（适用于带 D-cache 的 MCU） */
__attribute__((section(".dma_buffer"), aligned(32)))
uint8_t rx_buf[512];
```

## 阅读 map 文件：谁吃掉了 Flash？

开启 `-Wl,-Map=firmware.map`，查看 "Memory Configuration" 部分和符号列表。更快的方法：

```bash
arm-none-eabi-size -A firmware.elf
arm-none-eabi-nm --size-sort -S -C firmware.elf | tail -20
```

一个中等规模固件的典型 Flash 分布：

```mermaid
pie showData
  title Flash 占用（KB）
  "应用程序" : 142
  "网络协议栈" : 96
  "加密" : 48
  "libc / printf" : 38
  "常量表、字体" : 30
  "剩余" : 126
```

常见元凶：支持浮点的 `printf`、本应是 `const` 却放在 RAM 里的大查找表、使用异常/RTTI 的 C++ 代码，以及在多处被重复展开的内联函数。

## 实用技巧

- **`-ffunction-sections -fdata-sections` + `-Wl,--gc-sections`**：去掉未使用的函数。
- 在链接脚本中使用 **`ASSERT`** 让构建尽早失败：`ASSERT(_estack - _ebss >= 4K, "栈空间不足")`。
- 对向量表和被间接引用的表使用 **`KEEP()`**，否则 `--gc-sections` 会把它们删掉。
- 在 CI 中跟踪 Flash/RAM 大小，突然增长时报错。

## 结语

链接脚本是软件与芯片内存布局之间的契约。理解它，你就能以可控的方式完成那些看似"黑科技"的事情——在 RAM 中运行代码、跨复位保留数据、为 bootloader 划分 Flash。
