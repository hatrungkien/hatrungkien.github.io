---
title: 'Wi-Fi provisioning: đưa thiết bị IoT lên mạng mà người dùng không bỏ cuộc'
description: 'So sánh SoftAP, BLE provisioning và QR code; luồng claim thiết bị với cloud; xử lý sai mật khẩu, mạng 5 GHz, và những bước giúp tỉ lệ cài đặt thành công cao hơn.'
date: 2026-03-29
tags: ['iot', 'architecture', 'security']
---

Với người dùng, trải nghiệm đầu tiên với một thiết bị smart home là màn hình cài đặt. Nếu bước đưa thiết bị lên Wi-Fi thất bại, mọi tính năng còn lại đều vô nghĩa. Provisioning là bài toán của firmware, app và cloud cùng lúc.

## Ba cách phổ biến

| Cách | Ưu điểm | Nhược điểm |
|---|---|---|
| **SoftAP** — thiết bị phát Wi-Fi riêng, điện thoại kết nối vào | Không cần BLE | Người dùng phải đổi mạng Wi-Fi trên điện thoại; iOS/Android hay tự quay lại mạng cũ |
| **BLE** — app gửi cấu hình qua BLE | Mượt nhất, thiết bị báo được trạng thái theo thời gian thực | Thiết bị cần radio BLE |
| **QR code / mã cài đặt** — kết hợp với một trong hai cách trên | Nhận dạng thiết bị và khoá ban đầu an toàn | Cần in nhãn trong dây chuyền sản xuất |

## Luồng BLE provisioning

```mermaid
sequenceDiagram
  participant U as Người dùng
  participant A as App
  participant D as Thiết bị
  participant C as Cloud
  U->>A: Quét QR trên thiết bị
  A->>D: Kết nối BLE, xác thực bằng mã trong QR
  D-->>A: Danh sách mạng Wi-Fi quét được
  U->>A: Chọn mạng, nhập mật khẩu
  A->>D: SSID + mật khẩu (mã hoá)
  D->>D: Kết nối Wi-Fi
  D-->>A: Tiến trình: kết nối AP → nhận IP → tới cloud
  A->>C: Xin claim token cho tài khoản
  C-->>A: Token
  A->>D: Token
  D->>C: Đăng ký bằng chứng chỉ thiết bị + token
  C-->>A: Thiết bị đã thuộc tài khoản
```

Hai điểm giúp trải nghiệm tốt hơn hẳn:

- **Thiết bị quét Wi-Fi và gửi danh sách** cho app, thay vì người dùng gõ tên mạng.
- **Báo tiến trình chi tiết** từng bước, để app hiện thông báo lỗi cụ thể thay vì "Thất bại, thử lại".

## Trạng thái của thiết bị trong lúc provisioning

```mermaid
stateDiagram-v2
  [*] --> Unprovisioned
  Unprovisioned --> Advertising: nhấn nút / lần đầu bật
  Advertising --> Receiving: app kết nối, xác thực OK
  Receiving --> Joining: nhận SSID + mật khẩu
  Joining --> Receiving: sai mật khẩu / không thấy AP (báo lỗi cụ thể)
  Joining --> Claiming: có IP, tới được cloud
  Claiming --> Provisioned: cloud xác nhận
  Claiming --> Receiving: token hết hạn
  Advertising --> Unprovisioned: hết 10 phút
  Provisioned --> [*]
```

## Lỗi hay gặp và cách xử lý

- **Sai mật khẩu**: phân biệt được lỗi xác thực (4-way handshake thất bại) với không tìm thấy AP — hai thông báo khác nhau cho người dùng.
- **Mạng 5 GHz**: nhiều module chỉ hỗ trợ 2.4 GHz. Chỉ hiển thị mạng thiết bị thấy được, và giải thích khi người dùng chỉ có mạng 5 GHz.
- **Captive portal, mạng doanh nghiệp (WPA2-Enterprise)**: nói rõ là không hỗ trợ thay vì im lặng thất bại.
- **DHCP chậm, DNS lỗi, router chặn cổng**: thiết bị cần timeout hợp lý cho từng bước và báo lỗi ở bước đó.
- **Giờ hệ thống sai** làm TLS thất bại (chứng chỉ "chưa có hiệu lực"): đồng bộ NTP trước khi kết nối cloud, hoặc chấp nhận sai lệch hợp lý.

## Bảo mật

- **Mã hoá thông tin Wi-Fi** khi truyền qua BLE/SoftAP, dùng khoá dẫn xuất từ mã trong QR (ví dụ qua giao thức PAKE như SPAKE2+, mô hình mà Matter cũng dùng).
- **Lưu mật khẩu Wi-Fi** ở vùng lưu trữ được bảo vệ, không in ra log.
- **Claim token ngắn hạn** để thiết bị không bị gán nhầm vào tài khoản người khác.
- Có cách **reset về trạng thái chưa cài đặt** rõ ràng (nhấn giữ nút), xoá sạch cấu hình và liên kết tài khoản.

## Đo để cải thiện

Thu thập (ẩn danh) kết quả từng bước provisioning: bao nhiêu phần trăm thất bại ở bước kết nối AP, ở DHCP, ở cloud. Một biểu đồ phễu từ dữ liệu thật sẽ chỉ ra bước cần cải thiện tốt hơn mọi cuộc tranh luận.

## Kết

Provisioning chỉ diễn ra một lần với mỗi thiết bị, nhưng nó quyết định ấn tượng đầu tiên và số cuộc gọi tới bộ phận hỗ trợ. Hãy đối xử với nó như một tính năng chính: có state machine rõ ràng, thông báo lỗi cụ thể và số liệu để cải thiện.
