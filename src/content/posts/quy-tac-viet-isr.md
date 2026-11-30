---
title: '7 quy tắc viết interrupt handler mà mình áp dụng trong mọi dự án'
description: 'ISR ngắn, không block, không cấp phát, xoá cờ đúng lúc, cấu hình priority đúng với RTOS — và cách đo để chứng minh ISR đủ nhanh.'
date: 2026-02-22
tags: ['rtos', 'c-cpp', 'hardware']
---

Interrupt Service Routine (ISR) chạy ở ngữ cảnh đặc biệt: nó chen ngang mọi thứ, chặn các ngắt ưu tiên thấp hơn, và lỗi ở đây thường biểu hiện ở **chỗ khác** — một task bị trễ, một byte UART bị mất, một hệ thống treo ngẫu nhiên. Đây là những quy tắc mình áp dụng, gom lại từ nhiều lần debug đau đớn.

## 1. Ngắn nhất có thể: ghi nhận, rồi thoát

ISR chỉ nên làm ba việc: đọc dữ liệu/trạng thái từ phần cứng, đưa nó vào nơi an toàn (ring buffer, queue), và báo cho task/main loop.

```c
void USART1_IRQHandler(void) {
    uint32_t sr = USART1->SR;
    if (sr & USART_SR_RXNE) {
        uint8_t b = (uint8_t)USART1->DR;   /* đọc DR xoá RXNE */
        if (!rb_put(&uart_rx, b)) uart_overflow++;
    }
    if (sr & USART_SR_ORE) {
        (void)USART1->DR;                  /* xoá overrun */
        uart_overrun++;
    }
}
```

Parse giao thức, tính CRC, cập nhật state machine — để main loop hoặc task làm.

```mermaid
sequenceDiagram
  participant HW as Ngoại vi
  participant ISR
  participant Q as Queue / ring buffer
  participant T as Task
  HW->>ISR: Ngắt
  ISR->>ISR: Đọc dữ liệu, xoá cờ (vài µs)
  ISR->>Q: Đẩy dữ liệu
  ISR->>T: Báo hiệu (semaphore / event)
  T->>Q: Lấy dữ liệu
  T->>T: Xử lý nặng: parse, log, gửi mạng
```


## 2. Không block, không chờ

Không `delay`, không chờ cờ trong vòng lặp, không lấy mutex. Trong RTOS, chỉ gọi các API được thiết kế cho ISR:

- FreeRTOS: hàm có hậu tố `FromISR`, và gọi `portYIELD_FROM_ISR(xHigherPriorityTaskWoken)` ở cuối.
- Zephyr: `k_sem_give`, `k_msgq_put` với `K_NO_WAIT`, `k_work_submit` — các API có thể block không được gọi với timeout khác `K_NO_WAIT`.

## 3. Không cấp phát, không printf

`malloc` không reentrant với main loop (trừ khi được bảo vệ), có thể chậm và không xác định. `printf` thường dùng heap, chạy rất lâu, và nếu output qua UART bằng polling thì ISR sẽ chờ hàng mili-giây. Cần log trong ISR: dùng logging **deferred** (Zephyr `CONFIG_LOG_MODE_DEFERRED`), RTT, hoặc chỉ tăng một bộ đếm.

## 4. Xoá cờ ngắt đúng cách — và đảm bảo nó đã được xoá

- Đọc kỹ reference manual: có cờ xoá bằng ghi 1, có cờ xoá bằng ghi 0, có cờ xoá bằng cách đọc thanh ghi khác.
- Với ngoại vi nằm sau bus chậm, lệnh ghi xoá cờ có thể chưa tới nơi khi CPU thoát ISR → ngắt **kích hoạt lại ngay** (tail-chaining vào chính nó). Thêm `__DSB()` hoặc đọc lại thanh ghi sau khi xoá.
- Ngắt level-triggered (ví dụ chân ngắt của chip ngoài): phải xử lý nguyên nhân ở chip ngoài, không chỉ xoá cờ ở MCU.

## 5. Dữ liệu chia sẻ: volatile + đúng một bên ghi, hoặc critical section

Biến dùng chung giữa ISR và main:

- Khai báo `volatile` (hoặc dùng atomic) để compiler không cache.
- Nếu cả hai bên đều ghi, hoặc biến lớn hơn kích thước word của CPU, bảo vệ bằng critical section **ngắn**:

```c
uint32_t primask = __get_PRIMASK();
__disable_irq();
uint64_t t = g_uptime_us;      /* biến 64-bit, ISR timer cập nhật */
__set_PRIMASK(primask);        /* khôi phục trạng thái cũ, không bật bừa */
```

Xem thêm [volatile, atomic và memory barrier](/posts/volatile-va-memory-barrier-trong-c/).

## 6. Cấu hình priority có chủ đích

- Trên Cortex-M, **số nhỏ hơn = ưu tiên cao hơn**, và chỉ các bit cao của trường priority được cài đặt (ví dụ 4 bit trên nhiều STM32). Thư viện CMSIS `NVIC_SetPriority` xử lý việc dịch bit.
- Với FreeRTOS: ISR nào gọi API của RTOS phải có priority **thấp hơn hoặc bằng** `configMAX_SYSCALL_INTERRUPT_PRIORITY` (về mặt số: lớn hơn hoặc bằng). ISR ưu tiên cao hơn mức đó không bao giờ bị RTOS che, nhưng **tuyệt đối không được gọi API RTOS**. Vi phạm quy tắc này gây ra những lỗi hỏng kernel rất khó tìm — `configASSERT` giúp bắt nó.
- Ngắt có deadline gắt nhất (motor control, sampling) ưu tiên cao nhất; ngắt chỉ báo hiệu (nút bấm) ưu tiên thấp.

```mermaid
flowchart TD
  P0["Ưu tiên cao nhất: lỗi an toàn, motor control"] --> P1["Giao tiếp tốc độ cao: SPI/UART DMA"]
  P1 --> P2["Timer hệ thống, RTOS tick"]
  P2 --> P3["Nút bấm, cảm biến chậm"]
  N["Lưu ý: ISR gọi API RTOS phải có priority thấp hơn configMAX_SYSCALL_INTERRUPT_PRIORITY"]
```


## 7. Đo, đừng đoán

Toggle một GPIO ở đầu và cuối ISR, đo bằng oscilloscope hoặc logic analyzer:

- Độ rộng xung = thời gian thực thi.
- Khoảng cách từ sự kiện phần cứng tới cạnh lên = latency.
- Chế độ persistence cho thấy jitter và trường hợp xấu nhất.

Một ISR chạy 2 µs trung bình nhưng 300 µs trong trường hợp xấu nhất (do một nhánh hiếm) là quả bom hẹn giờ. Bạn chỉ thấy nó khi đo.

## Bonus: ngắt trên Linux

Trong kernel driver, chia tương tự: **hard IRQ handler** chỉ ack phần cứng và trả `IRQ_WAKE_THREAD`, còn xử lý nặng đặt trong **threaded IRQ** (`devm_request_threaded_irq`) — được sleep, được lấy mutex. Với PREEMPT_RT, hầu hết IRQ handler mặc định chạy dạng thread.

## Kết

Một ISR tốt thì "nhàm chán": ngắn, dự đoán được, và không ai phải nghĩ về nó. Mọi sự sáng tạo nên nằm ở main loop hoặc task, nơi có thể debug, log và test dễ dàng.
