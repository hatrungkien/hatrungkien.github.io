---
title: 'Priority inversion: khi task ưu tiên cao phải chờ task ưu tiên thấp'
description: 'Kịch bản kinh điển của priority inversion, vì sao semaphore không cứu được bạn, priority inheritance hoạt động ra sao, và các quy tắc thiết kế để tránh nó.'
date: 2025-12-14
tags: ['rtos', 'c-cpp']
---

RTOS hứa hẹn: task có độ ưu tiên cao nhất đang sẵn sàng sẽ luôn được chạy. Nhưng khi các task chia sẻ tài nguyên, lời hứa đó có thể bị phá vỡ theo cách rất khó tái hiện: task quan trọng nhất bị trễ không giới hạn vì một task ít quan trọng hơn nhiều.

## Kịch bản

Ba task: **H** (cao), **M** (trung bình), **L** (thấp). H và L dùng chung một tài nguyên được bảo vệ bằng khoá.

```mermaid
sequenceDiagram
  participant L as Task L (thấp)
  participant M as Task M (trung bình)
  participant H as Task H (cao)
  L->>L: Lấy khoá, bắt đầu dùng tài nguyên
  H->>H: Thức dậy, cần khoá → bị chặn
  M->>M: Thức dậy, không cần khoá → chiếm CPU của L
  Note over L,H: L không chạy được → không nhả khoá → H chờ M
  M->>M: Chạy rất lâu...
  M-->>L: M ngủ, L chạy tiếp
  L->>H: Nhả khoá
  H->>H: Cuối cùng cũng chạy
```

Thời gian H phải chờ không còn phụ thuộc vào đoạn critical section ngắn của L, mà phụ thuộc vào **mọi task có ưu tiên ở giữa**. Đó là priority inversion không giới hạn (unbounded).

## Priority inheritance

Khi H bị chặn bởi khoá mà L đang giữ, kernel **tạm nâng ưu tiên của L lên bằng H**. M không thể chen vào nữa. L chạy xong critical section, nhả khoá, trở về ưu tiên cũ, H chạy ngay.

```mermaid
sequenceDiagram
  participant L as Task L
  participant M as Task M
  participant H as Task H
  L->>L: Lấy mutex
  H->>H: Cần mutex → bị chặn
  Note over L: Kernel nâng L lên ưu tiên của H
  M->>M: Thức dậy, nhưng ưu tiên thấp hơn L lúc này → chờ
  L->>H: Nhả mutex, L về ưu tiên cũ
  H->>H: Chạy ngay
  M->>M: Chạy sau H
```

Điểm mấu chốt: **chỉ mutex có priority inheritance**. Trong FreeRTOS, `xSemaphoreCreateMutex()` có, còn binary semaphore (`xSemaphoreCreateBinary()`) thì không. Dùng binary semaphore làm khoá là một lỗi thiết kế phổ biến.

| Cơ chế | Dùng để | Priority inheritance |
|---|---|---|
| Mutex | Bảo vệ tài nguyên dùng chung | Có |
| Binary semaphore | Báo hiệu sự kiện (ISR → task) | Không |
| Counting semaphore | Đếm tài nguyên/sự kiện | Không |
| Tắt ngắt / tắt scheduler | Critical section cực ngắn | Không cần |

## Quy tắc thiết kế

1. **Critical section phải ngắn và có giới hạn thời gian.** Không gọi I/O chậm, không `printf`, không chờ một khoá khác bên trong.
2. **Dùng mutex cho tài nguyên, semaphore cho sự kiện.** Đừng đổi vai.
3. **Thứ tự lấy khoá cố định** trong toàn hệ thống để tránh deadlock khi cần nhiều khoá.
4. **Tránh chia sẻ, thay bằng sở hữu:** một task duy nhất sở hữu tài nguyên (ví dụ bus I2C), các task khác gửi yêu cầu qua queue. Không có khoá thì không có inversion. Đây cũng là tinh thần của [event loop đơn luồng](/posts/single-thread-event-loop/).
5. **Đo trong thực tế:** dùng trace (SEGGER SystemView, Tracealyzer, Zephyr tracing) để thấy thời gian chờ khoá và ưu tiên thực tế của từng task.

## Priority ceiling

Một cách khác là **priority ceiling**: khi task lấy khoá, ưu tiên của nó được nâng ngay lên mức cao nhất trong số các task có thể dùng khoá đó. Cách này tránh cả deadlock giữa nhiều khoá, nhưng phải biết trước task nào dùng khoá nào — phù hợp với hệ thống an toàn được phân tích tĩnh.

## Kết

Priority inversion không làm hệ thống sai ngay lập tức; nó làm hệ thống **trễ hạn thỉnh thoảng**, đúng lúc tải cao nhất. Chọn đúng primitive, giữ critical section ngắn và ưu tiên mô hình "một chủ sở hữu + queue" sẽ loại bỏ phần lớn nguy cơ.
