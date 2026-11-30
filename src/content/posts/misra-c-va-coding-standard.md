---
title: 'MISRA C và coding standard: viết C an toàn hơn cho thiết bị nhúng'
description: 'MISRA C là gì, các nhóm quy tắc quan trọng nhất, cách áp dụng cho project có sẵn bằng static analysis và deviation, và những quy tắc mình thấy đáng giá kể cả khi không bắt buộc.'
date: 2026-06-21
tags: ['c-cpp', 'tools', 'security']
---

C cho phép bạn làm gần như mọi thứ — kể cả rất nhiều thứ không nên làm. Với firmware trong ô tô, thiết bị y tế hay thiết bị gia dụng có yêu cầu an toàn, các team dùng **MISRA C** để giới hạn ngôn ngữ vào một tập con dễ dự đoán hơn. Ngay cả khi sản phẩm của bạn không bắt buộc, nhiều quy tắc của nó vẫn đáng học.

## MISRA C là gì

- Bộ hướng dẫn cho C trong hệ thống quan trọng về an toàn, phiên bản hiện hành là MISRA C:2012 cùng các bản sửa đổi và bản 2023.
- Gồm **directive** (yêu cầu ở mức quy trình) và **rule** (kiểm tra được trên code).
- Mỗi rule được phân loại **Mandatory**, **Required** hoặc **Advisory**.
- Mục tiêu: tránh **undefined behavior**, hành vi phụ thuộc compiler và các lỗi lập trình phổ biến.

```mermaid
pie title Phân loại rule (minh hoạ tỉ lệ)
  "Required" : 60
  "Advisory" : 30
  "Mandatory" : 10
```

## Những nhóm quy tắc đáng chú ý nhất

**1. Kiểu dữ liệu và chuyển đổi ngầm định.** MISRA định nghĩa "essential type" và cấm trộn lẫn tuỳ tiện:

```c
uint8_t  a = 200, b = 100;
uint16_t s = a + b;          /* a, b được promote lên int: OK ở đây, nhưng... */
uint8_t  d = a - b - 150;    /* kết quả âm bị cắt về uint8_t: lỗi âm thầm */

int32_t  t = -1;
uint32_t u = 1;
if (t < u) { /* KHÔNG chạy: t bị chuyển sang unsigned thành 4294967295 */ }
```

**2. Luồng điều khiển rõ ràng.** Mỗi `switch` có `default`, mỗi `if ... else if` kết thúc bằng `else`, không dùng `goto` nhảy ngược, vòng lặp có điều kiện dừng rõ.

**3. Con trỏ.** Hạn chế phép tính con trỏ, cấm ép kiểu giữa con trỏ tới các kiểu đối tượng khác nhau, không trả về địa chỉ biến cục bộ.

**4. Giá trị trả về.** Không bỏ qua giá trị trả về của hàm (hoặc ép rõ về `(void)`).

**5. Cấp phát động.** Không dùng `malloc`/`free` trong các phần quan trọng — phù hợp với bài [memory leak và phân mảnh heap](/posts/memory-leak-va-phan-manh-heap/).

## Áp dụng cho project có sẵn

```mermaid
flowchart LR
  A["Chạy công cụ trên toàn bộ code"] --> B["Baseline: hàng nghìn cảnh báo"]
  B --> C["Chặn cảnh báo MỚI trong CI"]
  C --> D["Sửa dần theo module, ưu tiên Mandatory/Required"]
  D --> E["Deviation có lý do cho trường hợp không thể tuân thủ"]
  E --> F["Báo cáo tuân thủ theo bản phát hành"]
```

- **Đừng sửa tất cả cùng lúc** — dễ tạo ra bug mới. Bắt đầu bằng việc không cho thêm vi phạm mới.
- **Deviation** là hợp lệ: ghi rõ rule nào, vì sao, rủi ro được kiểm soát thế nào (ví dụ truy cập thanh ghi MMIO bắt buộc phải ép kiểu số nguyên thành con trỏ).
- **Code của hãng và thư viện bên thứ ba** thường tách riêng khỏi phạm vi kiểm tra, nhưng phải đánh giá và ghi nhận.

## Công cụ

- Thương mại: PC-lint Plus, Polyspace, Parasoft, Helix QAC, các công cụ đi kèm IDE của hãng.
- Mã nguồn mở: **cppcheck** với addon MISRA (cần văn bản rule do bạn mua), **clang-tidy** cho nhiều kiểm tra tương tự (`bugprone-*`, `cert-*`).
- Compiler: `-Wall -Wextra -Wconversion -Wsign-conversion -Wshadow -Werror` bắt được một phần lớn lỗi chuyển đổi kiểu miễn phí.

## Những quy tắc mình áp dụng kể cả khi không bắt buộc

1. Dùng kiểu có kích thước rõ (`uint32_t`) thay vì `int`/`long` cho dữ liệu phần cứng và giao thức.
2. Bật `-Wconversion` và sửa cảnh báo, không tắt nó đi.
3. Mọi `switch` trên enum đều xử lý đủ case, có `default` ghi log.
4. Không bỏ qua giá trị trả về, đặc biệt của các hàm I/O.
5. Không cấp phát động sau khi khởi tạo xong ở phần firmware MCU.
6. Mỗi hàm một nhiệm vụ, ngắn, độ phức tạp thấp — dễ review và dễ test.

## Kết

MISRA C đôi khi bị xem là bộ luật cứng nhắc, nhưng phần lớn quy tắc của nó chỉ là kinh nghiệm xương máu được viết ra: những chỗ C dễ làm bạn ngã nhất. Áp dụng dần, có công cụ tự động và có deviation rõ ràng, nó giúp code firmware dễ đoán hơn mà không làm chậm team.
