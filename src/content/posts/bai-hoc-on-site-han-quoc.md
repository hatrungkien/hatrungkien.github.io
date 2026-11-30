---
title: 'Hai đợt on-site ở Seoul và Changwon: bài học khi làm việc trong môi trường R&D toàn cầu'
description: 'Không chỉ là code — cách giao tiếp, tài liệu và tích hợp giữa team Việt Nam và Hàn Quốc khi làm sản phẩm sản xuất hàng loạt.'
date: 2025-11-20
tags: ['career', 'teamwork']
---

Trong thời gian làm Senior Research Engineer ở LG Electronics, mình làm phần mềm nhúng cho máy giặt và máy sấy — những sản phẩm sản xuất hàng loạt và dùng trong rất nhiều gia đình. Mình có hai đợt on-site tại Hàn Quốc: ở Seoul và ở Changwon, để hỗ trợ bàn giao sản phẩm và tích hợp giữa các team.

Đây là những điều mình học được, ngoài phần kỹ thuật.

## 1. Viết ra, đừng chỉ nói

Khi hai bên đều không dùng tiếng mẹ đẻ để trao đổi, lời nói dễ bị hiểu sai. Mình tập thói quen:

- Sau mỗi cuộc họp gửi lại **tóm tắt quyết định** và việc cần làm.
- Câu hỏi kỹ thuật đi kèm **ví dụ cụ thể**: log, ảnh chụp, đoạn code.
- Dùng sơ đồ (UML, sequence diagram) thay cho đoạn văn dài.

Tài liệu rõ ràng tiết kiệm thời gian hơn nhiều so với một vòng hỏi lại.

## 2. Gặp trực tiếp giúp tích hợp nhanh hơn hẳn

Có những vấn đề trao đổi qua email cả tuần không xong, nhưng ngồi cạnh nhau trước một chiếc máy thật thì giải quyết trong một buổi chiều. On-site giúp mình:

- Hiểu bối cảnh sử dụng và quy trình kiểm tra của team bên kia.
- Biết nên hỏi ai cho từng loại vấn đề.
- Xây dựng sự tin tưởng — điều khiến các lần làm việc từ xa sau đó suôn sẻ hơn nhiều.

```mermaid
sequenceDiagram
  participant VN as Team Việt Nam
  participant KR as Team Hàn Quốc
  Note over VN,KR: Làm việc từ xa
  VN->>KR: Email câu hỏi về interface
  KR-->>VN: Trả lời có khi mất cả ngày (múi giờ, ngôn ngữ)
  VN->>KR: Hỏi lại chi tiết
  KR-->>VN: Thêm một vòng hỏi đáp
  Note over VN,KR: On-site, ngồi cạnh nhau
  VN->>KR: Hỏi trực tiếp, vẽ lên bảng
  KR-->>VN: Thống nhất nhanh, thử ngay trên board
```


## 3. Chất lượng trong sản phẩm sản xuất hàng loạt

Một lỗi nhỏ trên sản phẩm sản xuất hàng loạt bị nhân lên với số lượng thiết bị đã bán. Vì vậy quy trình được tôn trọng rất chặt: phân tích yêu cầu → triển khai → tự kiểm tra → debug → xử lý issue từ QA/QC. Mình học cách coi **self-test là một phần của việc code**, không phải bước của người khác.

```mermaid
flowchart LR
  A["Thiết kế"] --> B["Code + review"]
  B --> C["Test trên board"]
  C --> D["Test độ bền, nhiệt độ, nhiễu"]
  D --> E["Pilot production"]
  E --> F["Sản xuất hàng loạt"]
  F --> G["Phản hồi từ hiện trường"]
  G --> A
```


## 4. Refactor là khoản đầu tư, phải chứng minh được

Mình dẫn dắt việc refactor codebase sang một ngôn ngữ lập trình mới. Để thuyết phục được, cần đưa ra con số: phát triển tính năng nhanh hơn, tốc độ cập nhật OTA tốt hơn, ít lỗi hơn, chi phí test và triển khai thấp hơn. Refactor mà không đo lường thì rất khó được chấp nhận trong môi trường sản xuất.

## 5. Một style guide chung giúp hai team "viết cùng một giọng"

Khi nhiều team ở nhiều nước cùng sửa một codebase, style guide không còn là chuyện sở thích. Mình đề xuất và xây dựng coding style guide cho ngôn ngữ script nội bộ. Bài học khi làm việc này:

- Mỗi luật phải có **lý do** và **ví dụ**.
- Bắt đầu với ít luật nhưng quan trọng.
- Tự động hóa phần kiểm tra được, để review tập trung vào logic.

## Kết

Kỹ năng kỹ thuật giúp mình viết được code đúng. Nhưng giao tiếp rõ ràng, tài liệu tốt và sự tin tưởng giữa các team mới là thứ đưa sản phẩm tới tay người dùng đúng hạn.
