---
title: 'Ring buffer lock-free giữa ISR và main loop'
description: 'Cấu trúc dữ liệu quan trọng nhất trong firmware: cách viết SPSC ring buffer đúng với atomic, và những lỗi tinh vi khi viết sai.'
date: 2026-09-28
tags: ['c-cpp', 'rtos', 'hardware']
---

Nếu phải chọn một cấu trúc dữ liệu mà kỹ sư nhúng nào cũng nên tự viết được và hiểu tận gốc, mình chọn **ring buffer** (circular buffer). Nó là cầu nối giữa ISR và code chính: UART nhận byte trong ngắt, main loop lấy ra xử lý. Viết đúng thì không cần tắt ngắt, không cần mutex.

## Điều kiện: một producer, một consumer

Phiên bản lock-free đơn giản và an toàn nhất là **SPSC** (single producer, single consumer):

- Chỉ ISR ghi (`head`).
- Chỉ main loop đọc (`tail`).
- Mỗi bên chỉ **ghi** biến của mình và chỉ **đọc** biến của bên kia.

## Thiết kế

```c
#include <stdatomic.h>
#include <stdint.h>
#include <stdbool.h>

#define RB_SIZE 256                     /* lũy thừa của 2 */
_Static_assert((RB_SIZE & (RB_SIZE - 1)) == 0, "RB_SIZE must be power of 2");

typedef struct {
    uint8_t buf[RB_SIZE];
    _Atomic uint32_t head;              /* producer ghi */
    _Atomic uint32_t tail;              /* consumer ghi */
} ringbuf_t;

/* gọi từ ISR */
bool rb_put(ringbuf_t *rb, uint8_t b) {
    uint32_t h = atomic_load_explicit(&rb->head, memory_order_relaxed);
    uint32_t t = atomic_load_explicit(&rb->tail, memory_order_acquire);
    if (h - t == RB_SIZE) return false;                 /* đầy */
    rb->buf[h & (RB_SIZE - 1)] = b;
    atomic_store_explicit(&rb->head, h + 1, memory_order_release);
    return true;
}

/* gọi từ main loop */
bool rb_get(ringbuf_t *rb, uint8_t *out) {
    uint32_t t = atomic_load_explicit(&rb->tail, memory_order_relaxed);
    uint32_t h = atomic_load_explicit(&rb->head, memory_order_acquire);
    if (h == t) return false;                           /* rỗng */
    *out = rb->buf[t & (RB_SIZE - 1)];
    atomic_store_explicit(&rb->tail, t + 1, memory_order_release);
    return true;
}
```

```mermaid
flowchart LR
  ISR["ISR (producer): chỉ ghi head"] -->|"buf[head & MASK] = x; head++"| RB[("Ring buffer N = 2^k")]
  RB -->|"x = buf[tail & MASK]; tail++"| TASK["Task (consumer): chỉ ghi tail"]
  NOTE["Rỗng: head == tail · Đầy: head - tail == N"]
```


## Ba chi tiết làm nên sự đúng đắn

### 1. Index chạy tự do, chỉ mask khi truy cập

`head` và `tail` tăng mãi và để tràn tự nhiên (unsigned overflow là hợp lệ). Số phần tử luôn là `head - tail`, kể cả khi đã tràn. Nhờ vậy phân biệt được **đầy** (`== SIZE`) và **rỗng** (`== 0`) mà không phải hy sinh một ô như cách cài đặt "head == tail là rỗng, head+1 == tail là đầy".

Điều kiện: kích thước là lũy thừa của 2 để mask bằng `&` và để phép trừ đúng khi tràn.

### 2. Thứ tự ghi: dữ liệu trước, index sau

Producer phải ghi byte vào `buf` **trước**, rồi mới công bố `head` mới. Nếu compiler hoặc CPU đảo thứ tự, consumer có thể thấy `head` tăng và đọc một ô **chưa được ghi**.

- `memory_order_release` khi ghi `head` đảm bảo mọi lệnh ghi trước nó hoàn thành trước.
- `memory_order_acquire` khi đọc `head` ở consumer đảm bảo đọc `buf` sau đó thấy dữ liệu mới.

Trên Cortex-M đơn nhân, phần cứng ít khi đảo thứ tự, nhưng **compiler thì có**. `volatile` ngăn compiler bỏ qua lệnh đọc/ghi, nhưng không đảm bảo thứ tự với các biến không volatile như `buf`. Atomic với memory order là cách diễn đạt đúng ý đồ.

### 3. Đọc/ghi index phải atomic

Trên MCU 32-bit, đọc/ghi một `uint32_t` đã align là atomic về mặt phần cứng. Trên MCU 8-bit (AVR), đọc một biến 16-bit tốn hai lệnh — ISR có thể chen giữa và bạn đọc được nửa cũ nửa mới. Dùng `_Atomic` để compiler xử lý, hoặc giới hạn index ở 8-bit.

```mermaid
sequenceDiagram
  participant P as Producer (ISR)
  participant M as Bộ nhớ
  participant C as Consumer (task)
  P->>M: 1. Ghi dữ liệu vào buf[head]
  P->>M: 2. Memory barrier (release)
  P->>M: 3. Cập nhật head
  C->>M: 4. Đọc head (acquire)
  C->>M: 5. Đọc buf[tail]: chắc chắn thấy dữ liệu mới
```


## Lỗi hay gặp

- **Hai producer**: UART ISR và một task khác cùng `rb_put` → mất dữ liệu. SPSC chỉ đúng với đúng một bên ghi.
- **Buffer đầy âm thầm**: `rb_put` trả `false` mà không ai đếm. Luôn có bộ đếm overflow và log nó — đó là dấu hiệu main loop quá chậm.
- **Đọc trong ISR priority khác nhau**: nếu hai ISR khác priority cùng là producer, ISR cao có thể preempt ISR thấp giữa chừng.
- **Kích thước không phải lũy thừa của 2** mà vẫn dùng mask.

## Mở rộng

- Đọc/ghi theo khối (`memcpy` hai đoạn khi vòng qua cuối buffer) để tăng tốc với DMA.
- Trên Linux userspace giữa hai thread, cùng thiết kế này chạy tốt; thêm padding để `head` và `tail` nằm ở hai cache line khác nhau, tránh false sharing.
- Cần nhiều producer/consumer → dùng queue có khoá, hoặc thư viện đã được kiểm chứng. Lock-free MPMC khó hơn rất nhiều.

Ring buffer chỉ khoảng 30 dòng code, nhưng viết nó đúng đòi hỏi hiểu compiler, memory model và ngắt. Đó là lý do mình thích dùng nó làm câu hỏi phỏng vấn.
