---
title: 'Logic analyzer: debug UART, I2C, SPI mà không cần đoán'
description: 'Khi firmware nói "đã gửi" còn chip bên kia nói "không nhận được" — cách dùng logic analyzer để biết ai đúng.'
date: 2026-09-14
tags: ['debugging', 'hardware']
---

Một tình huống quen thuộc: driver I2C trả về lỗi NACK, sensor không phản hồi, và cả team bắt đầu tranh luận — địa chỉ sai? Pull-up thiếu? Sensor chưa được cấp nguồn? Timing sai? Sau vài giờ thử-sai, ai đó mang logic analyzer ra, và câu trả lời hiện lên trong 5 phút.

Bài này là những gì mình muốn người mới vào nghề biết về công cụ này.

## Logic analyzer làm gì

Nó lấy mẫu nhiều tín hiệu số (thường 8–16 kênh) theo thời gian, và quan trọng nhất là **giải mã giao thức**: bạn nhìn thấy `START → 0x76 W → ACK → 0xD0 → ACK → RESTART → 0x76 R → 0x60 → NACK → STOP` thay vì chuỗi xung cao/thấp.

Lựa chọn phổ biến: Saleae Logic (phần mềm rất tốt), hoặc analyzer giá rẻ dùng chip FX2 với sigrok/PulseView — đủ cho UART, I2C, SPI tốc độ vừa phải.

```mermaid
flowchart LR
  BOARD["Board: UART, I2C, SPI, GPIO debug"] -- "đầu đo + GND chung" --> LA["Logic analyzer"]
  LA -- "USB" --> PC["Phần mềm trên PC"]
  PC --> DEC["Decoder giao thức"]
  PC --> TIME["Đo thời gian giữa các sự kiện"]
```


## Thiết lập đúng

1. **Nối mass chung** giữa analyzer và board. Thiếu mass = dữ liệu rác.
2. **Tần số lấy mẫu ≥ 4–10 lần** tần số tín hiệu. I2C 400 kHz → lấy mẫu ít nhất 4 MHz; SPI 10 MHz → 50–100 MHz.
3. **Ngưỡng điện áp** phù hợp mức logic (1.8V vs 3.3V). Một số analyzer giá rẻ không đọc được 1.8V ổn định.
4. **Trigger** trên cạnh xuống của CS (SPI), START condition (I2C) hoặc start bit (UART) để không phải lướt qua hàng giây dữ liệu.

## Đọc ba bus phổ biến

### UART

- Analyzer tự đo được độ rộng bit → biết baudrate thực tế. Nếu đo ra 115 942 thay vì 115 200 (lệch ~0.6%) là bình thường; lệch 3–5% thì nhiều khả năng clock cấu hình sai.
- Framing error rải rác thường do sai baudrate hoặc sai cấu hình parity/stop bit.
- Thấy dữ liệu đúng trên dây nhưng firmware vẫn mất byte → vấn đề ở phía nhận (buffer tràn, ngắt bị trễ), không phải ở dây.

### I2C

- **NACK ngay sau địa chỉ**: sai địa chỉ (nhầm 7-bit và 8-bit là lỗi rất phổ biến: `0x76` vs `0xEC`), thiết bị chưa có nguồn, hoặc đang reset.
- **SDA bị giữ thấp mãi**: bus treo — một slave bị reset giữa giao dịch và vẫn đang chờ clock. Giải pháp: master phát 9 xung SCL rồi gửi STOP.
- **Cạnh lên rất chậm** (analyzer decode lỗi chập chờn): pull-up quá yếu hoặc bus quá dài. Lúc này cần oscilloscope để thấy dạng sóng thật.

### SPI

- Cấu hình decoder đúng **CPOL/CPHA** và thứ tự bit. Nếu decode ra dữ liệu "gần đúng" nhưng lệch một bit, nhiều khả năng mode SPI hai bên khác nhau.
- Kiểm tra **CS có giữ thấp suốt giao dịch** không. Một số chip yêu cầu CS liền mạch cho lệnh nhiều byte; driver toggle CS giữa mỗi byte sẽ làm hỏng lệnh.
- MISO toàn `0xFF`: chip không trả lời (chưa chọn, chưa có nguồn, hoặc MISO không được nối).

## Mẹo đắt giá nhất: GPIO debug

Dành một kênh cho một **GPIO mà firmware toggle** tại các điểm quan trọng:

```c
#define DBG_HIGH() (GPIOB->BSRR = GPIO_PIN_5)
#define DBG_LOW()  (GPIOB->BSRR = GPIO_PIN_5 << 16)

void sensor_read(void) {
    DBG_HIGH();
    i2c_read(...);
    DBG_LOW();
}
```

Bây giờ bạn thấy **code và bus trên cùng một trục thời gian**: hàm bắt đầu lúc nào, bus thực sự hoạt động lúc nào, ngắt vào lúc nào, xử lý mất bao lâu. Rất nhiều lỗi "timing" được giải quyết chỉ bằng cách nhìn khoảng trống giữa hai tín hiệu này.

Toggle GPIO bằng ghi thanh ghi trực tiếp chỉ tốn vài chu kỳ — gần như không làm thay đổi hành vi, khác hẳn với `printf`.

```mermaid
sequenceDiagram
  participant ISR as GPIO debug 1 (ISR)
  participant TASK as GPIO debug 2 (task)
  participant BUS as SPI bus
  ISR->>ISR: lên cao khi vào ISR
  ISR->>ISR: xuống khi thoát (đo được 4 µs)
  TASK->>TASK: lên cao khi task bắt đầu xử lý
  TASK->>BUS: giao dịch SPI
  TASK->>TASK: xuống khi xong (độ trễ ISR → task thấy ngay trên màn hình)
```


## Giới hạn

Logic analyzer chỉ thấy **0 và 1** theo ngưỡng. Nó không thấy:

- Ringing, overshoot, cạnh chậm.
- Mức điện áp "lưng chừng" do xung đột hai driver.
- Nhiễu nguồn, glitch ngắn hơn chu kỳ lấy mẫu.

Khi analyzer decode chập chờn mà cấu hình đã đúng, đó là tín hiệu để chuyển sang **oscilloscope**.

## Kết

Logic analyzer biến cuộc tranh luận "firmware hay phần cứng?" thành một câu hỏi có đáp án. Mỗi bàn làm việc của kỹ sư nhúng nên có một cái — và mỗi board thiết kế mới nên có sẵn test point cho các bus quan trọng.
