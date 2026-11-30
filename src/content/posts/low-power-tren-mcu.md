---
title: 'Low power trên MCU: sleep mode, đo dòng và những thứ âm thầm ăn pin'
description: 'Các chế độ ngủ, tickless idle, GPIO thả nổi, đo dòng micro-ampe đúng cách và cách tính tuổi thọ pin từ profile dòng tiêu thụ.'
date: 2025-10-12
tags: ['hardware', 'rtos']
---

Với thiết bị dùng pin như cảm biến cửa, cảm biến nhiệt độ hay remote, con số quan trọng nhất không phải tốc độ CPU mà là **dòng trung bình**. Một thiết bị ngủ ở 2 µA nhưng thức dậy sai cách có thể hết pin trong vài tuần thay vì vài năm.

## Profile dòng của một thiết bị cảm biến

Phần lớn thời gian thiết bị ngủ; thỉnh thoảng thức dậy đo và gửi dữ liệu.

```mermaid
xychart-beta
  title "Dòng tiêu thụ trong một chu kỳ (mA)"
  x-axis ["ngủ", "thức dậy", "đo", "radio TX", "radio RX", "ngủ lại"]
  y-axis "mA" 0 --> 20
  line [0.002, 3, 4, 18, 12, 0.002]
```

Dòng trung bình được tính theo trọng số thời gian:

```text
I_avg = Σ (I_i × t_i) / T

Ví dụ chu kỳ 60 s:
  ngủ      : 0.002 mA × 59.95 s
  đo       : 4 mA     × 0.02 s
  radio TX : 18 mA    × 0.02 s
  radio RX : 12 mA    × 0.01 s
I_avg ≈ (0.1199 + 0.08 + 0.36 + 0.12) / 60 ≈ 0.0113 mA = 11.3 µA

Pin CR2032 ~ 220 mAh → 220 / 0.0113 ≈ 19 500 giờ ≈ 2.2 năm (chưa tính tự xả, nhiệt độ)
```

Nhận xét quan trọng: **radio chiếm phần lớn năng lượng** dù chỉ bật vài chục mili-giây. Giảm số lần gửi hoặc gom dữ liệu thường hiệu quả hơn tối ưu code.

## Các chế độ ngủ

| Chế độ | Giữ lại | Đánh thức bằng | Dòng điển hình |
|---|---|---|---|
| Sleep | Mọi thứ, chỉ dừng CPU | Bất kỳ ngắt nào | mA |
| Stop / Deep sleep | RAM, thanh ghi | RTC, GPIO, một số ngoại vi | µA |
| Standby / Shutdown | Chỉ vài thanh ghi backup | RTC, chân wakeup, reset | < 1 µA |

Ngủ càng sâu thì **thời gian thức dậy càng dài** và càng nhiều thứ phải khởi tạo lại (clock, ngoại vi). Chọn chế độ dựa trên tần suất thức dậy.

## Tickless idle trong RTOS

Tick 1 ms nghĩa là CPU thức dậy 1000 lần mỗi giây chỉ để tăng một bộ đếm. **Tickless idle** (FreeRTOS `configUSE_TICKLESS_IDLE`, Zephyr mặc định) tính thời điểm task tiếp theo cần chạy và lập trình timer đánh thức đúng lúc đó.

```mermaid
sequenceDiagram
  participant K as Kernel
  participant T as Low-power timer
  participant C as CPU
  K->>K: Idle task: task kế tiếp sau 5 s
  K->>T: Hẹn đánh thức sau 5 s
  K->>C: Vào Stop mode (WFI)
  T-->>C: Ngắt sau 5 s
  C->>K: Bù số tick đã ngủ, chạy task
```

## Những thứ âm thầm ăn pin

- **GPIO thả nổi (floating):** chân input không có pull-up/down dao động theo nhiễu, làm tầng đầu vào tiêu thụ dòng. Cấu hình mọi chân không dùng thành analog hoặc có pull.
- **Pull-up trên đường đang kéo xuống:** 10 kΩ ở 3.3V là 330 µA — gấp trăm lần dòng ngủ.
- **Debug interface:** giữ SWD/debugger kết nối có thể ngăn chip vào deep sleep thật sự.
- **Ngoại vi quên tắt:** ADC, timer, UART đang bật clock.
- **LED báo trạng thái** và **sensor không được đưa vào chế độ ngủ** của chính nó.
- **Regulator** có dòng tĩnh (quiescent current) lớn hơn cả MCU.

## Đo dòng đúng cách

Đồng hồ vạn năng thông thường không đủ: dòng thay đổi từ µA đến hàng chục mA trong vài mili-giây.

- Dùng **power profiler** chuyên dụng (dải động rộng, lấy mẫu nhanh) hoặc điện trở shunt + oscilloscope.
- Đo **trên board thật**, nguồn thật, nhiệt độ thực tế — dòng rò tăng mạnh khi nóng.
- Đo cả chu kỳ dài để bắt các lần thức dậy bất thường (một task polling bị quên, retry kết nối liên tục).

## Kết

Low power là bài toán hệ thống: phần cứng, firmware và cả giao thức radio cùng quyết định tuổi thọ pin. Bắt đầu bằng việc **đo profile dòng**, tính dòng trung bình, rồi tối ưu phần chiếm nhiều năng lượng nhất — thường không phải chỗ bạn đoán.
