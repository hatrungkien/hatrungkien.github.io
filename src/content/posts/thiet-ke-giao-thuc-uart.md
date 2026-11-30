---
title: 'Thiết kế giao thức qua UART: framing, CRC, ACK và retry'
description: 'UART chỉ truyền byte, không truyền bản tin. Cách đóng gói frame, dùng COBS hoặc byte stuffing, CRC-16, sequence number và state machine phía nhận.'
date: 2025-11-02
tags: ['hardware', 'c-cpp', 'architecture']
---

Hai vi xử lý trên cùng một board — ví dụ MCU điều khiển động cơ và SoC chạy Linux, hoặc host và module radio — thường nói chuyện qua UART. UART chỉ đảm bảo truyền **từng byte**; nó không biết bản tin bắt đầu và kết thúc ở đâu, cũng không biết byte nào bị nhiễu. Giao thức là phần bạn phải tự thiết kế.

## Cấu trúc frame

```mermaid
flowchart LR
  A["SOF 0x7E"] --- B["LEN (2B)"] --- C["SEQ (1B)"] --- D["TYPE (1B)"] --- E["PAYLOAD (0..N)"] --- F["CRC-16 (2B)"]
```

- **SOF** (start of frame): byte đánh dấu bắt đầu, giúp đồng bộ lại sau khi mất byte.
- **LEN**: độ dài payload — kiểm tra giới hạn trước khi đọc tiếp.
- **SEQ**: số thứ tự, để phát hiện trùng lặp khi gửi lại.
- **TYPE**: loại bản tin (lệnh, phản hồi, sự kiện, ACK).
- **CRC-16** trên toàn bộ header + payload.

## Vấn đề: byte SOF xuất hiện trong payload

Nếu payload chứa `0x7E`, bên nhận sẽ tưởng một frame mới bắt đầu. Có hai cách giải quyết:

1. **Byte stuffing** (kiểu HDLC/SLIP): thay `0x7E` bằng `0x7D 0x5E`, và `0x7D` bằng `0x7D 0x5D`. Đơn giản, nhưng trường hợp xấu nhất frame dài gấp đôi.
2. **COBS** (Consistent Overhead Byte Stuffing): mã hoá sao cho dữ liệu không bao giờ chứa `0x00`, dùng `0x00` làm dấu kết thúc frame. Overhead tối đa chỉ khoảng 1 byte mỗi 254 byte.

Mình thích COBS cho các link tốc độ cao: overhead cố định, dễ dự đoán kích thước buffer.

## State machine phía nhận

```mermaid
stateDiagram-v2
  [*] --> WAIT_SOF
  WAIT_SOF --> HEADER: nhận SOF
  HEADER --> PAYLOAD: đủ header, LEN hợp lệ
  HEADER --> WAIT_SOF: LEN vượt giới hạn
  PAYLOAD --> CHECK: đủ LEN byte + CRC
  CHECK --> DISPATCH: CRC đúng
  CHECK --> WAIT_SOF: CRC sai (đếm lỗi)
  DISPATCH --> WAIT_SOF
  HEADER --> WAIT_SOF: timeout giữa hai byte
  PAYLOAD --> WAIT_SOF: timeout giữa hai byte
```

Hai chi tiết hay bị bỏ qua:

- **Timeout giữa hai byte (inter-byte timeout):** nếu frame bị cắt giữa chừng, parser không được kẹt mãi ở trạng thái `PAYLOAD`.
- **Giới hạn LEN:** không bao giờ tin độ dài từ bên kia mà không kiểm tra với kích thước buffer.

## ACK, retry và trùng lặp

```mermaid
sequenceDiagram
  participant H as Host
  participant D as Device
  H->>D: CMD seq=5
  Note over D: nhiễu làm hỏng ACK
  D--xH: ACK seq=5
  H->>D: CMD seq=5 (gửi lại sau timeout)
  D->>D: seq=5 đã xử lý → không chạy lại lệnh
  D->>H: ACK seq=5
```

Phía nhận phải nhớ SEQ của lệnh vừa xử lý; khi nhận lại cùng SEQ thì **chỉ gửi lại ACK**, không thực hiện lại lệnh. Điều này đặc biệt quan trọng với lệnh có tác dụng phụ như "bật động cơ" hay "trừ số lượng".

## CRC: chọn và kiểm thử

- **CRC-16/CCITT** đủ cho frame vài trăm byte; **CRC-32** cho frame lớn.
- Dùng bảng tra (256 phần tử) hoặc khối CRC phần cứng của MCU.
- Ghi rõ tham số (polynomial, init, reflect, xorout) trong tài liệu giao thức và **có test vector** — hai bên cài đặt "CRC-16" khác nhau là chuyện rất thường.

## Phần cứng UART cũng cần chú ý

- Nhận bằng **DMA + ngắt idle line** thay vì ngắt từng byte ở baud cao.
- Bật **hardware flow control** (RTS/CTS) nếu bên nhận có thể bận.
- Đặt baud rate sao cho sai số clock của cả hai bên đủ nhỏ (thường < 2%).
- Đếm và báo cáo lỗi framing, overrun, CRC — chúng là chỉ số sức khoẻ của đường truyền.

## Kết

Một giao thức UART tốt chỉ cần vài trăm dòng code, nhưng phải trả lời đủ các câu hỏi: bản tin bắt đầu ở đâu, kết thúc ở đâu, có bị hỏng không, có bị trùng không, và chuyện gì xảy ra khi một bên khởi động lại giữa chừng. Viết các câu trả lời đó vào tài liệu trước khi viết code.
