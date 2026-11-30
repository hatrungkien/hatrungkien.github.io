---
title: 'CI/CD cho firmware: từ commit đến bản build đã ký sẵn sàng OTA'
description: 'Một pipeline thực tế cho firmware: build nhiều target, unit test, static analysis, kiểm tra kích thước, hardware-in-the-loop, ký image và phát hành theo đợt.'
date: 2026-03-15
tags: ['tools', 'ota', 'architecture']
---

Với web, CI/CD là chuyện hiển nhiên. Với firmware, nhiều team vẫn build trên máy một kỹ sư, copy file qua USB và gửi qua chat. Kết quả: không ai chắc bản đang chạy trên thiết bị được build từ commit nào. Một pipeline tốt giải quyết chuyện đó, và còn hơn thế.

## Pipeline tổng thể

```mermaid
flowchart LR
  C["Commit / Merge request"] --> B["Build mọi target (Docker image cố định)"]
  B --> U["Unit test + sanitizer trên host"]
  B --> SA["Static analysis (cppcheck, clang-tidy, MISRA)"]
  B --> SZ["Kiểm tra kích thước Flash/RAM"]
  U & SA & SZ --> HIL["Hardware-in-the-loop trên board thật"]
  HIL --> SIGN["Ký image (HSM / key server)"]
  SIGN --> ART["Lưu artifact + symbol + SBOM"]
  ART --> REL["Phát hành theo đợt qua OTA"]
```

## Build tái lập được

- **Docker image** chứa toolchain và SDK với version cố định. Máy dev và CI dùng cùng một image.
- **Không có bước thủ công**: một lệnh duy nhất từ source đến image.
- **Nhúng thông tin build** vào firmware: git commit, ngày build, version. Thiết bị báo cáo thông tin này qua telemetry.
- **Lưu file ELF có symbol** cho mỗi bản phát hành — cần để giải mã crash dump sau này.

## Kiểm tra kích thước

```mermaid
xychart-beta
  title "Flash sử dụng qua các bản build (KB, giới hạn 480)"
  x-axis ["v1.0", "v1.1", "v1.2", "v1.3", "v1.4", "v1.5"]
  y-axis "KB" 300 --> 500
  bar [342, 351, 356, 389, 392, 401]
  line [480, 480, 480, 480, 480, 480]
```

CI so sánh kích thước với nhánh chính và **cảnh báo khi một merge request làm tăng quá X KB**. Bước nhảy ở v1.3 trong biểu đồ trên sẽ bị phát hiện ngay trong review, thay vì vài tháng sau khi Flash đã hết.

## Hardware-in-the-loop (HIL)

```mermaid
sequenceDiagram
  participant CI as CI runner
  participant R as Rack test (relay nguồn, USB hub)
  participant DUT as Board thật
  CI->>R: Cấp nguồn, nạp firmware (SWD / USB)
  R->>DUT: Boot
  CI->>DUT: Chạy kịch bản test qua UART/MQTT
  DUT-->>CI: Kết quả + log
  CI->>R: Cắt nguồn ngẫu nhiên giữa lúc ghi
  R->>DUT: Bật lại
  CI->>DUT: Kiểm tra dữ liệu toàn vẹn, OTA rollback
  CI-->>CI: Lưu log, báo pass/fail
```

Một rack HIL đơn giản chỉ cần vài board, relay điều khiển nguồn, debugger và một máy chạy CI runner. Những thứ nên tự động hoá ở đây:

- Smoke test: boot, kết nối, chức năng chính.
- **OTA từ bản trước lên bản mới**, và rollback khi bản mới lỗi.
- Cắt điện ngẫu nhiên — xem bài [ghi dữ liệu an toàn khi mất điện](/posts/ghi-du-lieu-an-toan-khi-mat-dien/).
- Test chạy dài qua đêm (nightly), theo dõi heap và số lần reset.

## Ký image và quản lý khoá

- Khoá ký **không bao giờ nằm trên máy dev hay trong repo**. Dùng HSM hoặc dịch vụ ký riêng, CI gửi hash lên để ký.
- Tách khoá cho bản dev và bản production; thiết bị production chỉ tin khoá production.
- Ghi lại ai/khi nào/commit nào được ký production.

Chuỗi tin cậy phía thiết bị được mô tả trong bài [secure boot và chain of trust](/posts/secure-boot-va-chain-of-trust/).

## Phát hành theo đợt

1. Thiết bị nội bộ của team.
2. 1% thiết bị ngoài hiện trường, theo dõi tỉ lệ crash, reset, lỗi kết nối.
3. 10% → 50% → 100%, có nút dừng khẩn cấp ở mỗi bước.

Tiêu chí tiến/lùi phải là **số liệu tự động** (tỉ lệ cập nhật thành công, tỉ lệ crash so với bản cũ), không phải cảm giác.

## Kết

CI/CD cho firmware tốn công dựng ban đầu, nhất là phần HIL. Nhưng nó biến việc phát hành từ một sự kiện căng thẳng thành một quy trình nhàm chán — và với thiết bị nằm trong nhà khách hàng, nhàm chán là điều tốt nhất có thể.
