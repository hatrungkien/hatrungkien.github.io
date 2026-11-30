---
title: 'BLE GATT cho lập trình viên firmware: service, characteristic và notify'
description: 'Advertising, kết nối, GATT server/client, thiết kế service cho sản phẩm, MTU và throughput, pairing/bonding, và những lỗi hay gặp khi làm việc với app di động.'
date: 2026-03-22
tags: ['iot', 'hardware']
---

Bluetooth Low Energy là cách phổ biến nhất để một thiết bị nhỏ nói chuyện với điện thoại: cài đặt ban đầu, điều khiển gần, đọc cảm biến. Hiểu đúng mô hình GATT giúp bạn thiết kế giao diện dữ liệu gọn gàng, tiết kiệm pin và dễ làm việc với team app.

## Vòng đời một kết nối

```mermaid
sequenceDiagram
  participant D as Thiết bị (Peripheral, GATT server)
  participant P as Điện thoại (Central, GATT client)
  D-->>P: Advertising (tên, UUID service, dữ liệu nhà sản xuất)
  P->>D: Connect request
  P->>D: Trao đổi MTU (ví dụ 247 byte)
  P->>D: Discover services & characteristics
  P->>D: Ghi CCCD = 0x0001 (bật notify)
  loop dữ liệu cảm biến
    D-->>P: Notification
  end
  P->>D: Write (lệnh điều khiển)
  D-->>P: Write response
  P->>D: Disconnect
```

## Mô hình GATT

```mermaid
flowchart TD
  S["Service: Device Control (UUID 128-bit riêng)"]
  S --> C1["Characteristic: Status (Read, Notify)"]
  C1 --> D1["CCCD descriptor (bật/tắt notify)"]
  S --> C2["Characteristic: Command (Write)"]
  S --> C3["Characteristic: Config (Read, Write, cần mã hoá)"]
  S2["Service: Device Information (0x180A, chuẩn)"]
  S2 --> C4["Firmware Revision (Read)"]
  S2 --> C5["Model Number (Read)"]
```

- **Service** gom các characteristic liên quan. Dùng service chuẩn của Bluetooth SIG khi có (Battery 0x180F, Device Information 0x180A).
- **Characteristic** là một giá trị có thuộc tính: Read, Write, Write Without Response, Notify, Indicate.
- **CCCD** là descriptor mà client ghi vào để bật notify/indicate.

## Thiết kế service cho sản phẩm

- **Một characteristic cho một mục đích rõ ràng**, đừng nhồi mọi thứ vào một "pipe" chung trừ khi bạn cố ý làm giao thức riêng.
- **Định dạng nhị phân có version** (byte đầu là version) thay vì chuỗi JSON dài — tiết kiệm băng thông và năng lượng.
- **Notify** cho dữ liệu thay đổi thường xuyên (không cần xác nhận); **Indicate** khi cần client xác nhận đã nhận.
- Ghi rõ **endianness, đơn vị, khoảng giá trị** trong tài liệu dùng chung với team app.

## MTU, connection interval và throughput

Throughput BLE phụ thuộc vào nhiều tham số hơn là "tốc độ Bluetooth":

| Tham số | Ảnh hưởng |
|---|---|
| ATT MTU | Số byte payload mỗi gói (mặc định 23 → chỉ 20 byte dữ liệu) |
| Data Length Extension | Gói link layer lớn hơn (tới 251 byte) |
| Connection interval | 7.5 ms – 4 s: ngắn thì nhanh, dài thì tiết kiệm pin |
| PHY | 1M, 2M (nhanh gấp đôi), Coded (xa hơn, chậm hơn) |
| Số gói mỗi connection event | Phụ thuộc stack và điện thoại |

Với cập nhật firmware qua BLE, tăng MTU, dùng 2M PHY và connection interval ngắn có thể tăng tốc độ gấp nhiều lần so với mặc định. Sau khi xong, **yêu cầu interval dài lại** để tiết kiệm pin.

## Bảo mật: pairing và bonding

- **Just Works** không chống được tấn công man-in-the-middle. Nếu thiết bị có màn hình hoặc nút, dùng Passkey hoặc Numeric Comparison.
- **Bonding** lưu khoá để lần sau không phải pairing lại. Cần chiến lược khi bộ nhớ bond đầy và khi người dùng "quên thiết bị" trên điện thoại.
- Characteristic nhạy cảm (cấu hình Wi-Fi, khoá) đặt quyền **yêu cầu kết nối đã mã hoá**.
- Đừng dựa vào việc "UUID bí mật" để bảo vệ — mọi người đều có thể quét GATT.

## Những lỗi hay gặp với app di động

- **Cache GATT trên điện thoại**: sau khi đổi cấu trúc service, điện thoại vẫn dùng bản cũ. Dùng characteristic *Service Changed* và tăng version.
- **Android và iOS khác nhau** về MTU mặc định, thời gian kết nối, giới hạn số kết nối đồng thời — test trên cả hai, nhiều đời máy.
- **Ghi liên tiếp không chờ response** làm tràn queue của stack.
- **Advertising quá thưa** khiến app tìm thiết bị rất chậm; quá dày thì tốn pin. Dùng advertising nhanh trong 30 giây đầu sau khi nhấn nút, rồi chậm lại.

## Kết

BLE dễ để có một demo chạy được, nhưng khó để có một sản phẩm kết nối ổn định trên hàng trăm mẫu điện thoại. Thiết kế GATT rõ ràng, tài liệu hoá định dạng dữ liệu, tối ưu MTU/interval theo từng giai đoạn và test trên nhiều thiết bị thật là những việc tạo ra khác biệt.
