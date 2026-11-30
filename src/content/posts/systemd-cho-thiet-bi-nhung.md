---
title: 'systemd trên thiết bị nhúng: service, watchdog và thứ tự khởi động'
description: 'Viết unit file cho service của sản phẩm, Restart và rate limit, tích hợp watchdog với sd_notify, giới hạn tài nguyên bằng cgroup và đo thời gian boot.'
date: 2026-01-25
tags: ['embedded-linux', 'architecture']
---

Trên một smart home hub hay gateway chạy Linux, các ứng dụng của sản phẩm là những tiến trình chạy suốt đời thiết bị. systemd cho bạn sẵn những thứ mà trước đây phải tự viết bằng shell script: khởi động theo thứ tự phụ thuộc, tự khởi động lại khi crash, watchdog phần mềm, giới hạn RAM/CPU và log tập trung.

## Thứ tự khởi động bằng phụ thuộc

```mermaid
flowchart LR
  A["local-fs.target"] --> B["data.mount (phân vùng dữ liệu)"]
  B --> C["config-migrate.service (oneshot)"]
  N["network-online.target"] --> E["mqtt-bridge.service"]
  C --> D["device-manager.service"]
  D --> E
  D --> F["automation.service"]
  E --> G["multi-user.target"]
  F --> G
```

- `After=` chỉ định thứ tự; `Requires=`/`Wants=` chỉ định phụ thuộc. Hai thứ khác nhau và thường đi cùng nhau.
- Service migrate cấu hình là `Type=oneshot`, các service khác chỉ chạy khi nó thành công.

## Unit file cho một service của sản phẩm

```ini
# /lib/systemd/system/device-manager.service
[Unit]
Description=Device manager (Zigbee/BLE)
Requires=config-migrate.service
After=config-migrate.service data.mount

[Service]
Type=notify
ExecStart=/usr/bin/device-manager --config /data/dm.json
Restart=on-failure
RestartSec=2
WatchdogSec=30
User=dm
Group=dm
SupplementaryGroups=dialout
MemoryMax=64M
CPUQuota=40%
ProtectSystem=strict
ReadWritePaths=/data/dm
NoNewPrivileges=yes

[Install]
WantedBy=multi-user.target
```

Vài điểm quan trọng:

- **`Type=notify`**: service tự báo "đã sẵn sàng" bằng `sd_notify(READY=1)`, nên các service phụ thuộc chỉ khởi động khi nó thật sự sẵn sàng.
- **`User=`, `ProtectSystem=`, `NoNewPrivileges=`**: không chạy mọi thứ bằng root. Một lỗ hổng trong service sẽ bị giới hạn phạm vi.
- **`MemoryMax=`**: service rò rỉ bộ nhớ bị kill và khởi động lại, thay vì kéo cả hệ thống vào OOM.

## Restart và rate limit

```ini
[Unit]
StartLimitIntervalSec=300
StartLimitBurst=5
OnFailure=collect-crash@%n.service
```

Nếu service crash 5 lần trong 5 phút, systemd ngừng thử và kích hoạt service thu thập crash report. Không có giới hạn này, một service crash ngay khi khởi động sẽ lặp vô hạn, ghi log liên tục và mài mòn flash.

## Watchdog phần mềm với sd_notify

```mermaid
sequenceDiagram
  participant S as systemd
  participant D as device-manager
  participant HW as Watchdog phần cứng
  D->>S: READY=1
  loop mỗi 10 s (≤ WatchdogSec/2)
    D->>D: kiểm tra event loop, queue, kết nối radio
    D->>S: WATCHDOG=1
  end
  Note over D: event loop bị treo
  S->>S: quá 30 s không có WATCHDOG=1
  S->>D: SIGABRT → core dump → restart
  S->>HW: systemd tự kick /dev/watchdog (RuntimeWatchdogSec)
```

Như mình viết trong bài [thiết kế watchdog đúng cách](/posts/thiet-ke-watchdog-dung-cach/): chỉ gửi `WATCHDOG=1` khi **các thành phần quan trọng thật sự khoẻ**, không gửi từ một thread riêng chỉ để "giữ cho systemd vui".

Ở tầng thấp hơn, `RuntimeWatchdogSec=` trong `/etc/systemd/system.conf` cho systemd tự kick watchdog phần cứng — nếu chính systemd (PID 1) treo, board reset.

## Log: journald trên flash

- `Storage=volatile` hoặc giới hạn `SystemMaxUse=` để log không ăn hết phân vùng dữ liệu.
- Chuyển log quan trọng (crash, lỗi kết nối) lên server thay vì giữ hết trên thiết bị.
- `journalctl -u device-manager -b -1` xem log của lần boot trước — rất hữu ích khi điều tra một lần reset bất thường.

## Đo và tối ưu thời gian khởi động

```bash
systemd-analyze                     # tổng thời gian: firmware, loader, kernel, userspace
systemd-analyze blame               # service nào chậm nhất
systemd-analyze critical-chain      # chuỗi phụ thuộc quyết định thời gian boot
systemd-analyze plot > boot.svg     # biểu đồ thời gian từng unit
```

Những cách hay rút ngắn thời gian boot: bỏ service không dùng, chuyển việc không gấp sang sau `multi-user.target` (hoặc timer), tránh `network-online.target` cho service không thật sự cần mạng.

## Kết

systemd làm được rất nhiều việc mà firmware Linux cần: khởi động có thứ tự, tự phục hồi, cô lập, giới hạn tài nguyên. Dành thời gian viết unit file cẩn thận là một trong những khoản đầu tư rẻ nhất cho độ ổn định của sản phẩm.
