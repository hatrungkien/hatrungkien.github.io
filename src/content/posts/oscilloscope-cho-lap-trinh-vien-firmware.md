---
title: 'Oscilloscope cho lập trình viên firmware: 6 phép đo nên biết'
description: 'Không cần là kỹ sư phần cứng — chỉ cần biết trigger, probe đúng cách và vài phép đo này là đã giải quyết được rất nhiều lỗi "phần mềm".'
date: 2026-08-10
tags: ['debugging', 'hardware']
---

Nhiều lập trình viên firmware ngại oscilloscope vì nghĩ đó là việc của kỹ sư phần cứng. Thực tế, một phần đáng kể các lỗi mình từng gặp mà "trông như lỗi phần mềm" — reset ngẫu nhiên, dữ liệu SPI sai chập chờn, WiFi rớt khi motor chạy — đều có câu trả lời trên màn hình oscilloscope.

## Trước khi đo: probe và mass

- Để probe ở **x10** (trở kháng cao, ít ảnh hưởng mạch, băng thông tốt hơn x1).
- **Compensate** probe bằng tín hiệu vuông chuẩn trên máy trước khi đo.
- **Dây kẹp mass dài** 15 cm tạo ra một cuộn cảm nhỏ, sinh ringing *không có thật* trên cạnh nhanh. Với tín hiệu nhanh, dùng lò xo mass ngắn kèm theo probe.
- Mass của oscilloscope để bàn thường nối đất qua phích cắm — **không kẹp mass vào điểm có điện thế khác đất** (ví dụ mạch không cách ly nối điện lưới).

## Trigger là kỹ năng chính

Oscilloscope liên tục lấy mẫu; trigger quyết định **khoảnh khắc nào được giữ lại** trên màn hình.

- **Edge trigger**: dừng tại cạnh lên/xuống — dùng hàng ngày.
- **Single shot**: chỉ chụp một lần — bắt sự kiện hiếm như reset.
- **Pulse width**: bắt xung ngắn hơn/dài hơn bình thường — tìm glitch.
- **Protocol trigger** (trên máy có decode): dừng khi I2C gửi đúng địa chỉ X.

```mermaid
flowchart TD
  Q{"Bạn muốn bắt sự kiện gì?"}
  Q --> E["Một cạnh xung cụ thể"] --> T1["Edge trigger + single shot"]
  Q --> G["Xung ngắn bất thường (glitch)"] --> T2["Pulse width trigger: < 100 ns"]
  Q --> P["Một byte cụ thể trên bus"] --> T3["Protocol trigger (UART/I2C/SPI)"]
  Q --> R["Sụt áp nguồn"] --> T4["Edge trigger trên rail nguồn, AC coupling"]
```


## 6 phép đo mình dùng nhiều nhất

### 1. Thời gian thực thi và latency ngắt

Toggle GPIO ở đầu/cuối ISR (hoặc hàm cần đo). Kênh 1: tín hiệu gây ngắt; kênh 2: GPIO. Khoảng cách giữa hai cạnh = latency; độ rộng xung = thời gian thực thi. Chế độ **persistence** cho thấy luôn **jitter** — điều mà log không bao giờ cho bạn thấy.

### 2. Sụt nguồn khi tải lớn

Đặt probe ở rail 3.3V (AC coupling, thang mV) và trigger khi WiFi/4G bắt đầu phát hoặc motor/relay đóng. Nếu điện áp sụt xuống gần ngưỡng brown-out, đó là nguyên nhân của những lần reset "ngẫu nhiên". Module 4G có thể kéo dòng đỉnh tới khoảng 2A trong các burst truyền — nguồn và tụ phải chịu được.

### 3. Chất lượng tín hiệu số

Nhìn cạnh lên/xuống của clock SPI hoặc I2C:

- **Ringing/overshoot** lớn trên SPI tốc độ cao → giảm tốc độ, thêm điện trở series ~22–33Ω gần nguồn phát.
- **Cạnh lên chậm** dạng RC trên I2C → pull-up quá lớn so với điện dung bus.
- **Mức thấp không về gần 0V** → hai thiết bị đang cùng lái một đường.

### 4. Thời điểm reset và khởi động

Kênh 1: nguồn; kênh 2: chân reset; kênh 3: một GPIO firmware bật ngay đầu `main()`. Bạn thấy được nguồn lên có đơn điệu không, reset nhả sau bao lâu, và firmware mất bao lâu để chạy tới `main()`.

### 5. PWM và tín hiệu điều khiển

Đo tần số, duty cycle thực tế so với cấu hình. Thấy ngay timer cấu hình sai prescaler, hoặc PWM bị "giật" khi firmware cập nhật duty không đồng bộ với chu kỳ.

### 6. Nhiễu xuyên giữa các khối

Hai kênh: tín hiệu nghi bị nhiễu và nguồn gây nhiễu (motor, relay, đường clock). Nếu glitch luôn xuất hiện đồng thời với một cạnh của nguồn kia, bạn đã tìm được thủ phạm.

## Băng thông và tốc độ lấy mẫu

Quy tắc kinh nghiệm: băng thông ≈ 0.35 / thời gian cạnh lên. Tín hiệu có cạnh 1 ns cần khoảng 350 MHz để thấy đúng hình dạng. Với phần lớn công việc firmware (UART, I2C, SPI vài MHz, nguồn), máy 100–200 MHz là đủ.

## Oscilloscope hay logic analyzer?

| Câu hỏi | Công cụ |
|---|---|
| Byte nào được gửi? Theo thứ tự nào? | Logic analyzer |
| Tín hiệu có "sạch" không? Điện áp bao nhiêu? | Oscilloscope |
| Nhiều kênh, thời gian dài | Logic analyzer |
| Glitch, nhiễu nguồn, ringing | Oscilloscope |

Hai công cụ bổ sung cho nhau. Nhiều oscilloscope hiện đại có thêm kênh số và decode giao thức — gộp cả hai vào một máy.

```mermaid
flowchart LR
  Q{"Câu hỏi là gì?"}
  Q -->|"Dữ liệu và thứ tự sự kiện"| LA["Logic analyzer: nhiều kênh, decode, ghi dài"]
  Q -->|"Chất lượng tín hiệu: cạnh, nhiễu, mức điện áp"| OSC["Oscilloscope: dạng sóng analog"]
  Q -->|"Cả hai"| MSO["MSO: oscilloscope có kênh digital"]
```


## Kết

Bạn không cần thiết kế mạch để dùng oscilloscope. Chỉ cần biết đặt câu hỏi đúng: *"Nếu giả thuyết của mình đúng, thì trên dây phải nhìn thấy gì?"* — rồi đo để xác nhận hoặc bác bỏ.
