---
title: 'Đọc datasheet và schematic: kỹ năng bị đánh giá thấp nhất của lập trình viên nhúng'
description: 'Datasheet, reference manual, errata khác nhau thế nào; đọc gì trước, đọc gì sau; và những gì cần tìm trên schematic trước khi viết dòng driver đầu tiên.'
date: 2025-10-26
tags: ['hardware', 'career']
---

Khi một ngoại vi "không chạy", người mới thường tìm code mẫu trên mạng và thử đi thử lại. Người có kinh nghiệm mở datasheet và schematic. Sau vài năm, mình tin rằng kỹ năng đọc tài liệu phần cứng là một trong những khác biệt lớn nhất giữa lập trình viên nhúng trung bình và giỏi — và nó hoàn toàn học được.

## Ba loại tài liệu, ba mục đích

| Tài liệu | Trả lời câu hỏi | Ví dụ nội dung |
|---|---|---|
| **Datasheet** | Chip này *là gì* về mặt điện và vật lý? | Sơ đồ chân, điện áp, dòng, timing, nhiệt độ, package |
| **Reference manual** | Lập trình chip *như thế nào*? | Mô tả từng ngoại vi, thanh ghi, bit, trình tự khởi tạo |
| **Errata** | Chip này *sai ở đâu*? | Lỗi silicon đã biết và cách workaround |

Ngoài ra còn **application note** (cách làm một việc cụ thể, ví dụ thiết kế nguồn, tối ưu ADC) và **programming manual** của lõi CPU (Cortex-M, RISC-V).

> **Luôn đọc errata.** Mình đã thấy nhiều ngày debug kết thúc bằng một dòng trong errata: "Ngoại vi X có thể không hoạt động khi bật cùng lúc với Y — workaround: ...".

## Đọc datasheet của một chip ngoài (sensor, driver, memory)

Thứ tự mình hay dùng:

1. **Trang đầu & block diagram**: chip làm gì, có những khối nào, giao tiếp qua bus nào.
2. **Pin description**: chân nào là input/output, chân nào cần pull-up, chân nào chọn địa chỉ I2C/mode SPI, chân nào phải nối cố định.
3. **Electrical characteristics**: điện áp hoạt động, mức logic (V<sub>IH</sub>/V<sub>IL</sub>) — chip 1.8V nối trực tiếp với MCU 3.3V có thể hỏng hoặc không nhận mức logic.
4. **Timing diagram** của giao tiếp: tần số tối đa, setup/hold time, cạnh lấy mẫu, thời gian chờ giữa hai lệnh, thời gian khởi động sau khi cấp nguồn.
5. **Trình tự khởi tạo / power-up sequence**: nhiều chip cần chờ vài mili-giây sau khi cấp nguồn, hoặc cần reset theo trình tự nhất định.
6. **Register map**: cuối cùng mới đọc chi tiết từng thanh ghi.

**Absolute maximum ratings** là giới hạn phá hủy, *không phải* điều kiện hoạt động. Thiết kế phải nằm trong **recommended operating conditions**.

```mermaid
flowchart TD
  A["Trang đầu + block diagram"] --> B["Pin description"]
  B --> C["Electrical characteristics"]
  C --> D["Timing diagram"]
  D --> E["Power-up sequence"]
  E --> F["Register map"]
  F --> G["Errata"]
```


## Đọc reference manual của MCU

Với một ngoại vi mới, ví dụ ADC:

1. Đọc phần **giới thiệu và block diagram** của ngoại vi.
2. Tìm phần **"how to"/functional description**: thường có trình tự khởi tạo từng bước — làm đúng theo thứ tự đó.
3. Kiểm tra **clock**: ngoại vi lấy clock từ đâu, bật ở thanh ghi nào (RCC trên STM32). "Ngoại vi không chạy" một nửa số lần là do quên bật clock.
4. Kiểm tra **chân**: alternate function nào, cấu hình GPIO ra sao.
5. Kiểm tra **ngắt và DMA**: request nào, kênh nào.
6. Đọc **từng bit** của các thanh ghi bạn sẽ ghi — đặc biệt các bit "reserved, must be kept at reset value".

## Đọc schematic: tìm gì trước khi viết driver

Bạn không cần thiết kế mạch, nhưng cần trả lời được những câu sau từ schematic:

- **Nguồn**: chip được cấp từ rail nào? Rail đó có được bật bởi một GPIO (load switch) mà firmware phải điều khiển không?
- **Mức điện áp** của từng bus: có level shifter không? Level shifter tự động hai chiều đôi khi không chạy tốt với tốc độ cao hoặc với tín hiệu push-pull.
- **Pull-up/pull-down**: I2C có pull-up chưa, giá trị bao nhiêu? Chân reset của chip ngoài có pull-up không, hay phụ thuộc firmware?
- **Chân strap/boot mode**: một số chân được đọc lúc reset để chọn chế độ khởi động — firmware không được lái chúng sai trong lúc boot.
- **Chân ngắt**: active-low hay active-high, open-drain (cần pull-up) hay push-pull.
- **Test point và header debug**: có SWD, UART console không? Nếu thiếu, đề nghị thêm ngay ở revision sau.

## Dịch tài liệu thành code

Một thói quen giúp ích nhiều: **đặt tham chiếu tài liệu ngay trong code**.

```c
/* BME280 datasheet rev 1.6, mục 5.4.5: ctrl_hum phải ghi TRƯỚC ctrl_meas
   thì thay đổi mới có hiệu lực. */
write_reg(BME280_CTRL_HUM, osrs_h);
write_reg(BME280_CTRL_MEAS, (osrs_t << 5) | (osrs_p << 2) | MODE_NORMAL);
```

Người đọc code sau (kể cả chính bạn sau 6 tháng) biết **vì sao** thứ tự lại quan trọng, và biết tra ở đâu.

## Khi tài liệu và thực tế khác nhau

Xảy ra nhiều hơn bạn nghĩ. Khi đó:

1. Kiểm tra lại **phiên bản tài liệu** và **revision của chip** (in trên package).
2. Đọc errata và forum của nhà sản xuất.
3. Đo bằng [logic analyzer](/posts/logic-analyzer-debug-uart-i2c-spi/) hoặc [oscilloscope](/posts/oscilloscope-cho-lap-trinh-vien-firmware/) để có bằng chứng.
4. Hỏi FAE (field application engineer) của nhà phân phối — kèm bằng chứng đo được, bạn sẽ nhận câu trả lời nhanh hơn nhiều.

```mermaid
flowchart LR
  A["Hành vi khác tài liệu"] --> B["Kiểm tra version tài liệu + revision chip"]
  B --> C["Đọc errata, forum"]
  C --> D["Đo bằng logic analyzer / oscilloscope"]
  D --> E["Hỏi FAE kèm bằng chứng"]
```


## Kết

Datasheet dày hàng trăm trang trông đáng sợ, nhưng bạn hiếm khi phải đọc hết. Biết **đọc gì, theo thứ tự nào, và tìm gì trên schematic** giúp bạn tiết kiệm nhiều ngày thử-sai — và giúp bạn trao đổi với kỹ sư phần cứng như một đồng nghiệp thực thụ.
