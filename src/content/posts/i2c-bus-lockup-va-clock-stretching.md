---
title: 'I2C ngoài đời thực: pull-up, clock stretching và bus bị treo'
description: 'Vì sao I2C chạy tốt trên bàn nhưng lỗi trong sản phẩm, cách tính pull-up, xử lý slave giữ SDA ở mức thấp, và quy trình khôi phục bus.'
date: 2025-11-09
tags: ['hardware', 'debugging']
---

I2C trông đơn giản: hai dây, một master, nhiều slave. Nhưng nó là bus open-drain dùng chung, và chỉ cần một thiết bị cư xử sai là cả bus đứng im. Đây là những gì mình rút ra sau nhiều lần debug I2C trên sản phẩm thật.

## Một giao dịch I2C

```mermaid
sequenceDiagram
  participant M as Master
  participant S as Slave 0x48
  M->>S: START
  M->>S: Địa chỉ 0x48 + W
  S-->>M: ACK
  M->>S: Thanh ghi 0x01
  S-->>M: ACK
  M->>S: Repeated START
  M->>S: Địa chỉ 0x48 + R
  S-->>M: ACK
  S->>M: Byte dữ liệu 1
  M-->>S: ACK
  S->>M: Byte dữ liệu 2
  M-->>S: NACK (byte cuối)
  M->>S: STOP
```

## Pull-up: không phải lúc nào cũng 4.7 kΩ

SDA và SCL là open-drain: thiết bị chỉ kéo xuống, còn điện trở pull-up kéo lên. Thời gian cạnh lên phụ thuộc **R × C bus**:

- R quá lớn → cạnh lên chậm, vượt giới hạn rise time (1000 ns ở 100 kHz, 300 ns ở 400 kHz), bit bị đọc sai.
- R quá nhỏ → dòng kéo xuống vượt khả năng của chân (thường 3 mA), mức thấp không đủ thấp.

```text
R_min = (Vdd - V_OL_max) / I_OL = (3.3 - 0.4) / 3 mA ≈ 1 kΩ
R_max = t_r / (0.8473 × C_bus)  = 300 ns / (0.8473 × 200 pF) ≈ 1.8 kΩ  (400 kHz, bus 200 pF)
```

Bus dài, nhiều thiết bị hoặc đi qua connector thì điện dung tăng nhanh. Hãy **đo cạnh lên bằng oscilloscope** thay vì đoán.

## Clock stretching

Slave được phép giữ SCL ở mức thấp để báo "chờ tôi một chút" (ví dụ đang chuyển đổi ADC). Master phải đọc lại SCL và chờ. Vấn đề:

- Một số I2C controller (và nhiều driver bit-bang) **không hỗ trợ** clock stretching → đọc dữ liệu sai mà không báo lỗi.
- Slave giữ SCL quá lâu → driver timeout. Đặt timeout hợp lý theo datasheet của slave.

## Bus bị treo: SDA bị giữ ở mức thấp

Kịch bản kinh điển: master bị reset (watchdog, OTA, debugger) **giữa một lần đọc**. Slave vẫn đang gửi một bit 0 và giữ SDA ở mức thấp, chờ xung clock tiếp theo — mãi mãi. Master khởi động lại, thấy bus bận, không thể tạo START.

```mermaid
flowchart TD
  A["Khởi tạo I2C"] --> B{"SDA ở mức cao?"}
  B -- có --> OK["Bus sẵn sàng"]
  B -- không --> C["Chuyển SCL sang GPIO"]
  C --> D["Phát tối đa 9 xung SCL"]
  D --> E{"SDA đã lên cao?"}
  E -- chưa --> D
  E -- rồi --> F["Tạo điều kiện STOP thủ công"]
  F --> G["Trả chân về I2C, khởi tạo lại controller"]
  G --> OK
  D -- "quá 9 xung" --> H["Reset nguồn slave nếu có load switch, ghi log lỗi"]
```

Đoạn khôi phục này nên chạy **mỗi lần khởi tạo bus**, không chỉ khi phát hiện lỗi. Nếu thiết kế phần cứng cho phép, thêm load switch để cắt nguồn slave — phương án cuối cùng chắc chắn hiệu quả.

## Những lỗi khác hay gặp

- **Địa chỉ 7-bit và 8-bit:** datasheet ghi `0x90`/`0x91` nghĩa là địa chỉ 7-bit `0x48`. Nhầm lẫn này gây ra rất nhiều "slave không ACK".
- **Hai thiết bị trùng địa chỉ** trên cùng bus: cần chân chọn địa chỉ hoặc I2C mux.
- **Nhiễu từ dây dài** (ví dụ cảm biến cách board chính vài chục cm): giảm tốc độ, thêm tụ lọc nhỏ, hoặc dùng bus buffer/extender.
- **Mức điện áp khác nhau:** cảm biến 1.8V và MCU 3.3V cần level shifter phù hợp với open-drain.

## Debug I2C hiệu quả

1. **Logic analyzer** với decoder I2C: thấy ngay địa chỉ, ACK/NACK, dữ liệu. Xem thêm bài [debug UART, I2C, SPI bằng logic analyzer](/posts/logic-analyzer-debug-uart-i2c-spi/).
2. **Oscilloscope** để kiểm tra chất lượng tín hiệu: cạnh lên, mức thấp, nhiễu.
3. `i2cdetect -y 1` trên Linux để quét địa chỉ; `i2cget`/`i2cset` để thử đọc ghi thanh ghi.
4. Đếm lỗi NACK/timeout theo từng thiết bị và đưa vào log chẩn đoán.

## Kết

I2C tin rằng mọi thiết bị đều cư xử tốt. Sản phẩm thật thì không: có reset bất ngờ, dây dài, nhiễu và slave lỗi. Firmware tốt **giả định bus có thể treo** và luôn có đường khôi phục.
