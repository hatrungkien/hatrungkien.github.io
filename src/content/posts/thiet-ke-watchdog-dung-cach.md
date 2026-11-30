---
title: 'Thiết kế watchdog đúng cách: đừng kick nó trong timer interrupt'
description: 'Watchdog chỉ có ích khi nó phát hiện được hệ thống thực sự bị treo. Cách giám sát nhiều task, watchdog cho systemd service, và ghi lại lý do reset.'
date: 2026-04-19
tags: ['rtos', 'embedded-linux', 'architecture']
---

Watchdog là lưới an toàn cuối cùng: nếu phần mềm không "báo còn sống" trong một khoảng thời gian, phần cứng reset chip. Với thiết bị nằm trong nhà khách hàng — không ai bấm nút reset — đây là khác biệt giữa "tự hồi phục sau vài giây" và "phải gọi bảo hành".

Nhưng watchdog cũng là tính năng dễ cài đặt **sai mà vẫn tưởng là đúng**.

## Sai lầm phổ biến nhất

```c
void SysTick_Handler(void) {
    tick++;
    IWDG->KR = 0xAAAA;      /* kick watchdog mỗi 1 ms */
}
```

Timer interrupt vẫn chạy đều đặn ngay cả khi main loop bị kẹt trong vòng lặp vô hạn, deadlock, hay chờ một I2C không bao giờ trả lời. Watchdog không bao giờ hết giờ, và vô dụng.

Quy tắc: **chỉ kick watchdog ở nơi chứng minh được rằng phần việc quan trọng đang tiến triển.**

## Superloop: kick ở cuối vòng lặp

Với firmware single-thread, nơi tự nhiên nhất là cuối main loop — nếu bất kỳ hàm nào trong vòng lặp bị kẹt, watchdog không được kick.

Kết hợp thêm kiểm tra logic: mỗi module cập nhật một "dấu hiệu sống" và chỉ kick khi tất cả đều ổn.

## Nhiều task: watchdog phần mềm có checkin

Với RTOS, task nào cũng có thể bị kẹt độc lập. Mẫu thiết kế mình hay dùng:

```c
enum { WD_SENSOR, WD_COMM, WD_CONTROL, WD_COUNT };
static atomic_uint wd_flags;

void wd_checkin(int id) { atomic_fetch_or(&wd_flags, 1u << id); }

/* task giám sát, ưu tiên thấp, chạy mỗi 500 ms */
void wd_task(void *arg) {
    for (;;) {
        k_sleep(K_MSEC(500));
        unsigned f = atomic_exchange(&wd_flags, 0);
        if (f == (1u << WD_COUNT) - 1) {
            hw_wdt_feed();
        } else {
            LOG_ERR("task not alive: mask=0x%x", f);
            save_reset_reason(RESET_WD_TASK, f);   /* trước khi phần cứng reset */
        }
    }
}
```

- Mỗi task quan trọng gọi `wd_checkin()` trong vòng lặp chính của nó.
- Task giám sát chỉ feed watchdog phần cứng khi **tất cả** đều đã check-in.
- Task giám sát ưu tiên **thấp**: nếu một task ưu tiên cao chiếm hết CPU, chính task giám sát không chạy được → watchdog phần cứng reset. Đó là điều ta muốn.
- Ghi lại task nào không check-in — thông tin quý giá để debug.

```mermaid
sequenceDiagram
  participant S as Task sensor
  participant C as Task comm
  participant K as Task control
  participant W as Task watchdog
  participant HW as Watchdog phần cứng
  S->>W: checkin(SENSOR)
  C->>W: checkin(COMM)
  K->>W: checkin(CONTROL)
  W->>W: Đủ 3 cờ trong 500 ms?
  W->>HW: feed()
  Note over C: Task comm bị kẹt
  S->>W: checkin(SENSOR)
  K->>W: checkin(CONTROL)
  W->>W: Thiếu COMM → lưu lý do, không feed
  HW-->>HW: Hết timeout → reset
```


## Chọn timeout

- Đủ dài để không reset nhầm trong các thao tác hợp lệ chậm nhất (xoá flash sector, ghi OTA, khởi động modem).
- Đủ ngắn để người dùng không nhận thấy thiết bị "đơ" lâu.
- Thao tác dài bất thường (xoá chip flash): chia nhỏ và check-in giữa các bước, thay vì tăng timeout cho cả hệ thống.

Dùng **independent watchdog** (chạy bằng clock riêng) thay vì window watchdog chạy chung clock hệ thống, nếu mục tiêu là bắt được cả lỗi cấu hình clock. Window watchdog lại hữu ích khi muốn bắt cả trường hợp kick **quá sớm** (code chạy vòng ngắn bất thường).

## Trên Embedded Linux: hai tầng

### Tầng 1: hardware watchdog do systemd giữ

```ini
# /etc/systemd/system.conf
RuntimeWatchdogSec=30s
RebootWatchdogSec=10min
```

systemd mở `/dev/watchdog` và feed nó. Nếu kernel hoặc systemd treo, phần cứng reset.

### Tầng 2: watchdog cho từng service

```ini
[Service]
Type=notify
WatchdogSec=20s
Restart=on-watchdog
```

Service gọi `sd_notify(0, "WATCHDOG=1")` định kỳ — từ **event loop chính** của nó, không phải từ một thread phụ chỉ để ping. Nếu service ngừng báo, systemd kill và khởi động lại nó mà không phải reboot cả thiết bị.

Thêm `StartLimitIntervalSec`/`StartLimitBurst` và một hành động cuối (`FailureAction=reboot`) cho service sống còn.

```mermaid
flowchart TD
  HW["Watchdog phần cứng /dev/watchdog"] --> SD["systemd (PID 1): RuntimeWatchdogSec"]
  SD --> S1["service A: WatchdogSec + sd_notify"]
  SD --> S2["service B: WatchdogSec + sd_notify"]
  S1 --> C1["Chỉ notify khi event loop, queue, kết nối đều khoẻ"]
```


## Ghi lại lý do reset

Watchdog chỉ cứu thiết bị; nó không cho bạn biết **vì sao** phải cứu. Sau mỗi lần khởi động:

- MCU: đọc thanh ghi nguyên nhân reset (ví dụ `RCC->CSR` trên STM32: IWDG, WWDG, brown-out, pin, software), rồi xoá cờ.
- Lưu thêm thông tin trước khi reset vào vùng RAM không bị xoá (`.noinit`) — task nào không check-in, PC lúc HardFault.
- Linux: `/sys/class/watchdog/watchdog0/bootstatus`, cùng với pstore.
- Gửi tất cả về server: tỉ lệ reset do watchdog theo phiên bản firmware là một chỉ số chất lượng rất tốt.

## Kết

Một watchdog được kick vô điều kiện chỉ tạo cảm giác an toàn. Watchdog tốt phải **giám sát đúng thứ quan trọng**, có timeout hợp lý, và để lại dấu vết mỗi lần nó phải ra tay.
