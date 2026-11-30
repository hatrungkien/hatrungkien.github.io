---
title: 'Code review cho firmware: những gì cần nhìn mà review web thường bỏ qua'
description: 'Checklist review cho code nhúng: ngữ cảnh ngắt, concurrency, timeout, tài nguyên, mất điện, tương thích ngược OTA; và cách review để học hỏi chứ không chỉ để bắt lỗi.'
date: 2026-07-05
tags: ['career', 'c-cpp', 'teamwork']
---

Code review trong firmware có những rủi ro riêng: một biến thiếu `volatile` hay một hàm blocking trong ISR có thể không gây lỗi trong test, nhưng làm treo thiết bị ngoài hiện trường. Review tốt là lớp phòng thủ rẻ nhất trước những lỗi đó, nếu người review biết phải nhìn vào đâu.

## Quy trình

```mermaid
flowchart LR
  A["Tác giả: MR nhỏ, mô tả rõ, đã tự review"] --> B["CI: build mọi target, test, static analysis, kích thước"]
  B --> C["Reviewer: đọc mô tả, rồi đọc code theo checklist"]
  C --> D{"Có vấn đề?"}
  D -- có --> E["Bình luận cụ thể, phân biệt bắt buộc và gợi ý"]
  E --> A
  D -- không --> F["Approve, merge"]
```

Máy làm việc của máy: format, cảnh báo compiler, MISRA, kích thước Flash. Người review tập trung vào những gì máy không thấy.

## Checklist mình dùng

**Ngữ cảnh thực thi**

- Hàm này có thể chạy trong ISR không? Nếu có: không blocking, không cấp phát, không `printf` — xem bài [quy tắc viết ISR](/posts/quy-tac-viet-isr/).
- Biến dùng chung giữa ISR và task có được bảo vệ đúng cách không (`volatile` đúng chỗ, critical section, hoặc cấu trúc lock-free)?

**Concurrency**

- Thứ tự lấy khoá có nhất quán không? Có gọi hàm có thể blocking khi đang giữ khoá không?
- Mutex hay semaphore — đúng loại cho mục đích chưa? (Xem [priority inversion](/posts/priority-inversion-va-mutex/).)

**Thời gian và lỗi**

- Mọi vòng chờ phần cứng có timeout không? Khi timeout thì chuyện gì xảy ra?
- Giá trị trả về có được kiểm tra không? Đường xử lý lỗi có giải phóng tài nguyên không?
- So sánh thời gian có an toàn khi bộ đếm tràn không (`(int32_t)(now - deadline) >= 0`)?

**Tài nguyên**

- Stack của task có đủ cho mảng cục bộ mới thêm không?
- Buffer có kiểm tra giới hạn không? Độ dài từ bên ngoài có được tin tưởng mù quáng không?
- Flash/RAM tăng bao nhiêu? Có ghi flash thường xuyên không cần thiết không?

**Hiện trường**

- Nếu mất điện ngay sau dòng này, lần boot tới thấy gì?
- Thay đổi định dạng dữ liệu lưu trữ hoặc giao thức có **tương thích với bản cũ** không? Thiết bị được OTA từ version cũ lên có đọc được cấu hình cũ không?
- Log có đủ để debug khi lỗi xảy ra ngoài hiện trường không? Có lộ thông tin nhạy cảm không?

## Ví dụ một bình luận tốt

```c
while (!(SPI1->SR & SPI_SR_TXE)) { }      /* reviewer: vòng chờ không có timeout */
```

> **[Bắt buộc]** Vòng chờ này không có timeout. Nếu clock SPI bị tắt (ví dụ sau khi vào low power), task sẽ treo vĩnh viễn và chỉ watchdog cứu được. Đề xuất dùng `spi_wait_flag(SPI_SR_TXE, 2 /* ms */)` đã có trong `hal/spi.c` và trả `-ETIMEDOUT` lên trên.

Một bình luận tốt nói **vấn đề**, **hậu quả cụ thể** và **đề xuất**, đồng thời ghi rõ mức độ (bắt buộc hay gợi ý).

## Kích thước MR quan trọng hơn bạn nghĩ

```mermaid
xychart-beta
  title "Số vấn đề tìm được trên 100 dòng (minh hoạ xu hướng)"
  x-axis ["< 100 dòng", "100–400", "400–1000", "> 1000"]
  y-axis "vấn đề / 100 dòng" 0 --> 6
  bar [5.2, 3.8, 1.9, 0.6]
```

Merge request càng lớn, người review càng lướt nhanh. Chia nhỏ theo bước logic (refactor riêng, tính năng riêng), mỗi MR có mô tả ngắn: vấn đề, cách giải quyết, cách đã test.

## Review để cả team giỏi lên

- **Hỏi thay vì ra lệnh** khi không chắc: "Hàm này có được gọi từ ISR không?" thường mở ra thảo luận tốt hơn "Sai rồi".
- **Khen những gì làm tốt** — một cách xử lý lỗi gọn, một test hay.
- **Người mới cũng nên review code người cũ**: đó là cách học codebase nhanh nhất, và câu hỏi "ngây thơ" thường tìm ra giả định sai.
- **Ghi lại các lỗi lặp lại** thành mục trong checklist hoặc thành rule của static analysis.

## Kết

Code review firmware hiệu quả cần một checklist hướng vào những rủi ro đặc thù — ngắt, concurrency, timeout, tài nguyên, mất điện, tương thích OTA — cộng với văn hoá review tôn trọng. Để máy lo phần máy làm được, và dành sự chú ý của con người cho những câu hỏi khó.
