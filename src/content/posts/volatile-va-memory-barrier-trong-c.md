---
title: 'volatile, atomic và memory barrier: ba thứ hay bị nhầm trong C nhúng'
description: 'volatile không làm biến trở nên thread-safe. Khi nào cần volatile, khi nào cần atomic, khi nào cần DMB/DSB — với ví dụ cụ thể trên Cortex-M.'
date: 2026-05-17
tags: ['c-cpp', 'hardware']
---

Trong code review firmware, có hai lỗi mình gặp thường xuyên: **thiếu `volatile`** ở chỗ cần, và **tin rằng `volatile` giải quyết được mọi vấn đề đồng thời**. Bài này tách bạch ba khái niệm hay bị trộn lẫn.

## 1. volatile: "đừng tối ưu truy cập này"

Compiler được phép giả định rằng biến chỉ thay đổi khi chương trình (trong luồng hiện tại) thay đổi nó. Vì vậy với code sau:

```c
bool data_ready = false;           /* ISR đặt true */

void wait(void) {
    while (!data_ready) { }        /* -O2: có thể thành vòng lặp vô hạn */
}
```

compiler thấy vòng lặp không sửa `data_ready`, đọc nó một lần vào thanh ghi và lặp mãi. Thêm `volatile` buộc compiler **đọc lại từ bộ nhớ mỗi lần**.

`volatile` cần cho:

- **Thanh ghi phần cứng** (memory-mapped I/O) — giá trị thay đổi do phần cứng, và mỗi lần đọc/ghi có thể có side-effect.
- Biến chia sẻ giữa **ISR và main** trên hệ đơn nhân (kèm lưu ý bên dưới).
- Biến bị thay đổi bởi `setjmp/longjmp`.

```c
#define UART_SR  (*(volatile uint32_t *)0x40011000u)
#define UART_DR  (*(volatile uint32_t *)0x40011004u)

while (!(UART_SR & TXE)) { }
UART_DR = byte;
```

## 2. volatile KHÔNG đảm bảo atomic

```c
volatile uint32_t counter;

void ISR(void)  { counter++; }      /* đọc - cộng - ghi */
void main_loop(void) { counter++; } /* cũng đọc - cộng - ghi */
```

`counter++` là ba thao tác. Nếu ISR chen vào giữa lệnh đọc và lệnh ghi của main, một lần tăng bị mất. `volatile` không thay đổi điều đó.

Cách đúng:

- Tắt ngắt quanh vùng sửa (critical section) — ngắn nhất có thể.
- Hoặc dùng lệnh atomic của phần cứng: C11 `atomic_fetch_add` (trên Cortex-M3+ compiler sinh LDREX/STREX).
- Hoặc thiết kế để mỗi biến chỉ có **một bên ghi** (như [ring buffer SPSC](/posts/ring-buffer-lock-free-isr/)).

Một trường hợp tinh vi khác: biến **64-bit** trên MCU 32-bit. Đọc một `uint64_t` tốn hai lệnh — ISR có thể cập nhật giữa chừng, bạn đọc được nửa cũ nửa mới. Ví dụ điển hình: bộ đếm thời gian 64-bit tăng trong ISR timer.

```mermaid
sequenceDiagram
  participant T as Task
  participant M as counter = 5
  participant I as ISR
  T->>M: LDR r0 = 5
  I->>M: Ngắt: counter++ → 6
  T->>T: ADD r0 = 6
  T->>M: STR 6 (mất lần tăng của ISR)
```


## 3. volatile KHÔNG đảm bảo thứ tự với biến khác

```c
uint8_t buf[64];
volatile bool ready;

/* producer */
fill(buf);
ready = true;
```

Compiler được phép đẩy các lệnh ghi `buf` (không volatile) ra **sau** lệnh ghi `ready`. Consumer thấy `ready == true` nhưng đọc `buf` chưa đầy đủ. Trên CPU đa nhân hoặc có write buffer, phần cứng cũng có thể đảo thứ tự.

Cách diễn đạt đúng ý đồ là **release/acquire**:

```c
#include <stdatomic.h>
atomic_bool ready;

fill(buf);
atomic_store_explicit(&ready, true, memory_order_release);   /* mọi ghi trước đó hoàn tất trước */

/* consumer */
if (atomic_load_explicit(&ready, memory_order_acquire)) {    /* mọi đọc sau đó thấy dữ liệu mới */
    use(buf);
}
```

## 4. Memory barrier phần cứng trên ARM

Có những trường hợp thứ tự phải được đảm bảo với **phần cứng**, không chỉ với code khác. ARM cung cấp:

- **DMB** (Data Memory Barrier): các truy cập bộ nhớ trước nó được quan sát trước các truy cập sau nó.
- **DSB** (Data Synchronization Barrier): chờ mọi truy cập bộ nhớ trước nó **hoàn tất** rồi mới chạy lệnh tiếp.
- **ISB** (Instruction Synchronization Barrier): xoá pipeline, dùng sau khi đổi cấu hình hệ thống (MPU, vector table, CONTROL).

Ví dụ thực tế:

```c
/* Xoá cờ ngắt ở ngoại vi nằm sau bus chậm, rồi thoát ISR.
   Nếu lệnh ghi chưa tới ngoại vi khi ISR kết thúc, ngắt có thể kích hoạt lại ngay. */
TIM2->SR = ~TIM_SR_UIF;
__DSB();

/* Bật MPU */
MPU->CTRL = MPU_CTRL_ENABLE_Msk | MPU_CTRL_PRIVDEFENA_Msk;
__DSB();
__ISB();

/* Trước khi bắt đầu DMA đọc dữ liệu CPU vừa ghi (sau khi clean cache) */
SCB_CleanDCache_by_Addr(buf, len);
__DSB();
DMA1_Stream0->CR |= DMA_SxCR_EN;
```

Trong Linux kernel, dùng các macro tương ứng: `mb()`, `rmb()`, `wmb()`, `smp_*` cho đồng bộ giữa CPU, và `readl()/writel()` (đã có barrier) cho thanh ghi thiết bị.

```mermaid
flowchart LR
  A["Ghi descriptor DMA"] --> DMB["DMB: đảm bảo thứ tự truy cập bộ nhớ"]
  DMB --> B["Ghi thanh ghi start DMA"]
  C["Ghi thanh ghi cấu hình MPU/VTOR"] --> DSB["DSB: chờ mọi truy cập hoàn tất"]
  DSB --> ISB["ISB: xoá pipeline lệnh"]
  ISB --> D["Lệnh tiếp theo thấy cấu hình mới"]
```


## Bảng tóm tắt

| Vấn đề | volatile | atomic (C11) | Barrier phần cứng |
|---|---|---|---|
| Compiler bỏ qua/gộp truy cập | ✅ | ✅ | — |
| Đọc-sửa-ghi không bị chen ngang | ❌ | ✅ | ❌ |
| Thứ tự giữa các biến (compiler + CPU) | ❌ | ✅ (với memory order) | ✅ |
| Truy cập thanh ghi thiết bị | ✅ cần | không dùng | đôi khi cần |
| Hoàn tất trước khi phần cứng hành động | ❌ | ❌ | ✅ (DSB) |

## Kết

`volatile` là công cụ cho **phần cứng**, atomic là công cụ cho **đồng thời**, barrier là công cụ cho **thứ tự với phần cứng và nhân khác**. Dùng đúng công cụ cho đúng vấn đề, và khi không chắc, hãy hỏi: *"Ai khác có thể đọc hoặc ghi vùng nhớ này, và họ cần thấy nó theo thứ tự nào?"*
