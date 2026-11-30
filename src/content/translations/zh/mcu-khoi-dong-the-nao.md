---
title: 'MCU 是如何启动的：从复位向量到 main()'
description: '向量表、Reset_Handler、复制 .data、清零 .bss、初始化时钟——main() 之前运行了什么，以及为什么调试时需要理解它们。'
---

很多固件开发者从 `main()` 开始写代码，把之前的一切都当作"IDE 的魔法"。直到有一天，板子在进入 `main` 之前就卡死了，全局变量里是垃圾值，或者某个 C++ `static` 构造函数从未执行。理解启动流程，能让你在几分钟而不是几天内定位这类问题。

## 全景

```mermaid
flowchart TD
  R["复位（上电、NRST、看门狗）"] --> V["CPU 读取 0x0000_0000 处的向量表"]
  V --> SP["加载 MSP = 第 0 个字的值"]
  SP --> PC["跳转到 Reset_Handler（第 1 个字）"]
  PC --> SYS["SystemInit()：时钟、Flash 等待周期、FPU"]
  SYS --> DATA["把 .data 从 Flash 复制到 RAM"]
  DATA --> BSS["将 .bss 清零"]
  BSS --> CTOR["__libc_init_array()：C++ 构造函数"]
  CTOR --> MAIN["main()"]
```

## 向量表：CPU 读取的第一张表

在 Cortex-M 上，复位后 CPU 读取启动存储区的**前两个字**：

| 偏移 | 内容 |
|---|---|
| `0x00` | 栈指针（MSP）初始值 |
| `0x04` | `Reset_Handler` 的地址 |
| `0x08` | `NMI_Handler` |
| `0x0C` | `HardFault_Handler` |
| ... | 其他异常和外设中断 |

```c
__attribute__((section(".isr_vector"), used))
const void *const vector_table[] = {
    &_estack,            /* 栈顶，由链接脚本定义 */
    Reset_Handler,
    NMI_Handler,
    HardFault_Handler,
    /* ... */
};
```

如果 bootloader 跳转到应用程序时忘记重新设置 **VTOR**（向量表偏移寄存器），应用的第一个中断就会跑进 bootloader 的处理函数——这是一个经典 bug。

## Reset_Handler 做了什么

```c
void Reset_Handler(void)
{
    SystemInit();                                   /* 时钟、FPU、Flash 延迟 */

    /* .data：有初始值的全局变量存放在 Flash，需要复制到 RAM */
    uint32_t *src = &_sidata, *dst = &_sdata;
    while (dst < &_edata) *dst++ = *src++;

    /* .bss：未初始化的全局变量，C 语言保证其为 0 */
    for (uint32_t *p = &_sbss; p < &_ebss; ) *p++ = 0;

    __libc_init_array();                            /* C++ 构造函数、__attribute__((constructor)) */
    main();
    for (;;) { }                                    /* main 永远不应返回 */
}
```

```mermaid
flowchart LR
  subgraph FLASH["Flash"]
    T[".text（代码）"]
    RO[".rodata（常量）"]
    DI[".data（初始值原件）"]
  end
  subgraph RAM["RAM"]
    D[".data（运行时副本）"]
    B[".bss（= 0）"]
    H["heap ↑"]
    S["stack ↓"]
  end
  DI -- "启动时复制" --> D
```

## main() 之前的常见故障

- **复位后立即卡死：**外部时钟（HSE）没有起振，而 `SystemInit` 无限等待。一定要加超时，并能回退到内部时钟。
- **Flash 等待周期设置错误：**先提高 CPU 频率再增加等待周期 → 取指错误，随机出现 HardFault。
- **全局变量是垃圾值：**链接脚本中 `_sidata` 位置错误，或者 bootloader 直接跳进应用的 `main` 而不是 `Reset_Handler`。
- **栈溢出到 .bss：**没有任何报错，只有数据被悄悄覆盖。把栈放在 RAM 末尾，并填充"栈金丝雀"来测量最大用量。
- **C++ 构造函数没有执行：**自己写的启动代码忘了调用 `__libc_init_array`。

## 调试启动阶段

1. 用调试器停在 `Reset_Handler`（OpenOCD 中用 `monitor reset halt`），然后单步执行。
2. 检查 `SCB->VTOR`、`MSP` 以及复位原因寄存器（STM32 上的 `RCC->CSR`），了解芯片为什么重启。
3. 阅读 **map 文件**：`.data` 和 `.bss` 是否在正确的位置，栈还剩多少 RAM。
4. 在 `Reset_Handler` 一开始翻转一个 GPIO，用示波器测量：就能准确知道从复位到 `main` 用了多长时间。

## 结语

`main()` 之前的代码只有几十行，却决定了你的程序是否拥有一个真正的"C 语言世界"。至少把项目的启动文件和链接脚本读一遍——它们并不复杂，下次板子在 `main` 之前卡死时，你就知道该从哪里入手。
