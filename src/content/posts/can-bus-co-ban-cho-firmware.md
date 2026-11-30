---
title: 'CAN bus cho lập trình viên firmware: arbitration, filter và bus-off'
description: 'Vì sao CAN được dùng trong ô tô và thiết bị công nghiệp, cách arbitration không phá dữ liệu, cấu hình bit timing, filter, và xử lý error passive/bus-off.'
date: 2025-12-07
tags: ['hardware', 'iot']
---

CAN (Controller Area Network) là bus hai dây vi sai, nhiều master, chịu nhiễu tốt, được dùng rộng rãi trong ô tô, máy công nghiệp và nhiều thiết bị có nhiều board điều khiển. Điểm thú vị nhất với lập trình viên: phần cứng đã làm giúp rất nhiều — nếu bạn hiểu cách nó hoạt động.

## Topology

```mermaid
flowchart LR
  T1["120 Ω"] --- BUS(("CAN_H / CAN_L"))
  BUS --- N1["Node A: MCU + CAN transceiver"]
  BUS --- N2["Node B"]
  BUS --- N3["Node C"]
  BUS --- T2["120 Ω"]
```

- Hai điện trở **120 Ω ở hai đầu bus** — thiếu hoặc thừa đều gây phản xạ tín hiệu.
- Mỗi node gồm CAN controller (thường có sẵn trong MCU) và **transceiver** chuyển sang tín hiệu vi sai.
- Không có địa chỉ node: mỗi frame mang một **ID** cho biết *loại dữ liệu* và *độ ưu tiên*.

## Arbitration: va chạm mà không mất dữ liệu

Bit 0 là **dominant** (thắng), bit 1 là **recessive**. Khi hai node cùng gửi, mỗi node vừa gửi vừa đọc lại bus. Node nào gửi 1 nhưng đọc thấy 0 thì biết mình thua và lập tức dừng, trở thành bên nhận.

```mermaid
sequenceDiagram
  participant A as Node A (ID 0x120)
  participant Bus
  participant B as Node B (ID 0x100)
  A->>Bus: SOF
  B->>Bus: SOF
  Note over A,B: Các bit ID giống nhau đến bit thứ 6
  A->>Bus: bit = 1 (recessive)
  B->>Bus: bit = 0 (dominant)
  Bus-->>A: đọc thấy 0 ≠ 1 → thua, dừng gửi
  B->>Bus: tiếp tục frame 0x100
  A->>A: thử lại sau khi bus rảnh
```

Hệ quả thiết kế: **ID nhỏ hơn có độ ưu tiên cao hơn**. Lệnh dừng khẩn cấp nên có ID nhỏ; dữ liệu log định kỳ dùng ID lớn.

## Bit timing

Mỗi bit được chia thành các **time quanta**: sync, propagation, phase 1, phase 2. Điểm lấy mẫu (sample point) thường đặt ở khoảng **75–87.5%** của bit.

- Mọi node phải có cùng baud rate và sample point tương thích.
- Dùng **thạch anh** cho clock CAN; dao động RC nội thường không đủ chính xác.
- Dùng công cụ tính bit timing của hãng thay vì tự đoán thanh ghi.

## Filter: đừng để CPU xử lý mọi frame

Một bus bận có thể có hàng nghìn frame mỗi giây. Cấu hình **hardware filter** (mask hoặc list) để controller chỉ đưa vào FIFO những ID node quan tâm.

```c
/* Chỉ nhận ID 0x100–0x10F: so khớp 7 bit cao */
filter.id   = 0x100 << 5;
filter.mask = 0x7F0 << 5;
```

## Xử lý lỗi: error counter và bus-off

```mermaid
stateDiagram-v2
  [*] --> ErrorActive
  ErrorActive --> ErrorPassive: TEC hoặc REC > 127
  ErrorPassive --> ErrorActive: cả hai ≤ 127
  ErrorPassive --> BusOff: TEC > 255
  BusOff --> ErrorActive: 128 × 11 bit recessive (recovery)
```

Mỗi node đếm lỗi truyền (TEC) và nhận (REC). Node lỗi nặng tự rút khỏi bus (**bus-off**) để không phá các node khác. Firmware nên:

- Bật ngắt báo lỗi và ghi log thay đổi trạng thái.
- Quyết định chính sách **tự phục hồi** (auto bus-off recovery) hay chờ ứng dụng cho phép — với hệ thống an toàn, phục hồi mù quáng có thể che giấu lỗi phần cứng.
- Theo dõi tỉ lệ lỗi như một chỉ số sức khoẻ (đầu nối lỏng, thiếu terminator, nhiễu motor).

## Tầng ứng dụng

CAN chỉ định nghĩa frame tối đa 8 byte (CAN FD: 64 byte). Bản tin dài hơn cần một giao thức tầng trên (ISO-TP, CANopen, J1939) hoặc giao thức riêng có phân mảnh. Viết rõ **bảng ID và định dạng payload** (thường là file DBC) và dùng chung cho mọi team.

## Debug CAN

- USB-CAN adapter + `candump`/`cansend` (SocketCAN trên Linux) hoặc phần mềm của hãng.
- Oscilloscope đo CAN_H/CAN_L để thấy phản xạ và nhiễu.
- Đo điện trở giữa CAN_H và CAN_L khi tắt nguồn: khoảng **60 Ω** nghĩa là hai terminator đúng.

## Kết

Sức mạnh của CAN nằm ở phần cứng: arbitration không mất dữ liệu, CRC, tự cô lập node lỗi. Việc của firmware là cấu hình đúng bit timing và filter, thiết kế bảng ID hợp lý, và xử lý trạng thái lỗi một cách có chủ đích.
