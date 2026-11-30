---
title: 'Mutual TLS cho thiết bị IoT: mỗi thiết bị một danh tính'
description: 'Vì sao username/password chung không đủ, TLS handshake hai chiều hoạt động thế nào, cấp chứng chỉ trong sản xuất, lưu private key an toàn và xoay vòng chứng chỉ.'
date: 2026-04-12
tags: ['security', 'iot']
---

Nhiều sản phẩm IoT đời đầu kết nối cloud bằng một username/password chung, nhúng trong firmware. Chỉ cần một người trích xuất firmware từ một thiết bị là có thể giả mạo mọi thiết bị. Mutual TLS (mTLS) giải quyết vấn đề này: **mỗi thiết bị có một chứng chỉ và private key riêng**, và cloud xác thực thiết bị giống như thiết bị xác thực cloud.

## Handshake hai chiều

```mermaid
sequenceDiagram
  participant D as Thiết bị
  participant S as Cloud (MQTT broker)
  D->>S: ClientHello
  S-->>D: ServerHello + chứng chỉ server
  D->>D: Xác minh chứng chỉ server bằng Root CA đã nhúng
  S-->>D: CertificateRequest
  D->>S: Chứng chỉ thiết bị
  D->>S: CertificateVerify (ký bằng private key của thiết bị)
  S->>S: Xác minh chuỗi chứng chỉ thiết bị + chữ ký
  D->>S: Finished
  S-->>D: Finished
  Note over D,S: Kênh mã hoá, hai bên đã biết chắc danh tính của nhau
```

Private key của thiết bị **không bao giờ rời khỏi thiết bị**; nó chỉ dùng để ký trong bước CertificateVerify.

## Cây chứng chỉ

```mermaid
flowchart TD
  ROOT["Root CA (offline, trong két / HSM)"]
  ROOT --> ICA1["Intermediate CA: dây chuyền sản xuất 1"]
  ROOT --> ICA2["Intermediate CA: dây chuyền sản xuất 2"]
  ICA1 --> D1["Chứng chỉ thiết bị SN 000123"]
  ICA1 --> D2["Chứng chỉ thiết bị SN 000124"]
  ICA2 --> D3["Chứng chỉ thiết bị SN 100001"]
```

- **Root CA** giữ offline; chỉ dùng để ký intermediate CA.
- **Intermediate CA** theo dây chuyền hoặc nhà máy: nếu một nhà máy bị lộ khoá, chỉ cần thu hồi intermediate đó.
- Chứng chỉ thiết bị chứa **số serial / device ID** trong Subject hoặc SAN, để cloud ánh xạ kết nối với thiết bị trong cơ sở dữ liệu.

## Cấp chứng chỉ trong sản xuất

1. Thiết bị tự sinh cặp khoá **ngay trên chip** (tốt nhất trong secure element hoặc vùng bảo mật của SoC).
2. Trạm sản xuất đọc **CSR** (certificate signing request) từ thiết bị.
3. CSR được gửi tới dịch vụ ký (có HSM); chứng chỉ được ghi ngược vào thiết bị.
4. Ghi lại liên kết serial ↔ chứng chỉ vào hệ thống quản lý thiết bị.

Cách này đảm bảo private key không bao giờ xuất hiện trên máy tính ở nhà máy.

## Lưu private key an toàn

| Nơi lưu | Mức bảo vệ |
|---|---|
| File trong filesystem | Thấp: đọc được nếu có quyền root hoặc tháo flash |
| Phân vùng mã hoá bằng khoá của SoC | Trung bình |
| TrustZone / TEE | Cao |
| Secure element (ATECC608, SE050...) hoặc TPM | Rất cao: khoá không thể trích xuất |

Với secure element, thư viện TLS (mbedTLS, OpenSSL qua engine/provider) gọi chip để ký thay vì đọc khoá ra RAM. Xem thêm bài [crypto trên thiết bị nhúng](/posts/crypto-tren-thiet-bi-nhung/).

## Vận hành dài hạn

- **Thời hạn chứng chỉ:** thiết bị sống 10 năm; chứng chỉ phải đủ dài hoặc có cơ chế gia hạn tự động qua kênh đã xác thực.
- **Thu hồi:** cloud giữ danh sách thiết bị bị chặn (bị đánh cắp, trả hàng) và từ chối kết nối, thay vì phụ thuộc CRL/OCSP trên thiết bị.
- **Xoay vòng Root CA của server:** nhúng nhiều hơn một Root CA trong firmware để có thể chuyển đổi mà không làm mất kết nối toàn bộ thiết bị.
- **Đồng hồ hệ thống:** TLS cần thời gian đúng để kiểm tra hiệu lực chứng chỉ; xử lý trường hợp thiết bị mới bật chưa có NTP.

## Chi phí trên thiết bị nhỏ

- Handshake với ECDSA P-256 nhanh và nhẹ hơn RSA 2048 rất nhiều trên MCU.
- **Session resumption** giúp kết nối lại sau khi mất mạng mà không phải làm full handshake.
- Cấu hình mbedTLS chỉ bật các cipher suite cần dùng để giảm Flash và RAM.

## Kết

mTLS biến mỗi thiết bị thành một danh tính riêng biệt có thể xác minh, theo dõi và thu hồi. Phần khó không nằm ở code TLS mà ở **quy trình**: sinh khoá trong sản xuất, bảo vệ CA, và kế hoạch vận hành chứng chỉ cho cả vòng đời sản phẩm.
