---
title: 'Debug kernel panic và lỗi eMMC trên thiết bị nhúng'
description: 'Khi thiết bị chết sau nhiều ngày chạy và không để lại log — cách mình thu thập bằng chứng và lần ra nguyên nhân.'
date: 2026-08-24
tags: ['debugging', 'embedded-linux', 'kernel']
---

Lỗi khó nhất trong embedded thường không phải là lỗi crash ngay khi khởi động. Đó là lỗi **xảy ra sau vài ngày chạy, chỉ trên một số thiết bị, và không để lại dấu vết gì** vì thiết bị đã tự reboot.

Mình từng tham gia xử lý một sự cố kernel panic trên smart home controller và phân tích lỗi eMMC trên AI camera hub. Dưới đây là quy trình mình rút ra.

## Bước 1: Làm cho thiết bị "biết kể chuyện"

Không có log thì mọi giả thuyết đều chỉ là đoán. Những thứ nên có sẵn **trước khi** sự cố xảy ra:

- **pstore / ramoops**: giữ kernel log trong một vùng RAM không bị xóa khi warm reboot. Sau khi boot lại, đọc ở `/sys/fs/pstore/`.
- **Watchdog phần cứng**: thiết bị treo thì tự reboot, thay vì đứng im chờ người dùng rút điện.
- **Log có giới hạn** gửi về server: lý do reboot gần nhất, uptime, phiên bản firmware.

```bash
# Kiểm tra log của lần panic trước
ls /sys/fs/pstore/
cat /sys/fs/pstore/dmesg-ramoops-0
```

```mermaid
flowchart LR
  P["Kernel panic"] --> RO["ramoops / pstore ghi log vào RAM dành riêng"]
  RO --> RB["Watchdog reset"]
  RB --> BOOT["Boot lại"]
  BOOT --> PS["Đọc /sys/fs/pstore"]
  PS --> UP["Gửi log về server"]
```


## Bước 2: Đọc call trace một cách có hệ thống

Một kernel oops thường cho biết:

- Hàm và offset nơi lỗi xảy ra (`PC is at ...`).
- Call trace dẫn tới đó.
- Module nào đang được nạp.

Dùng `vmlinux` của **đúng** bản build đó (vì vậy hãy lưu artifact mỗi lần release) để chuyển địa chỉ thành dòng code:

```bash
./scripts/decode_stacktrace.sh vmlinux < panic.log
# hoặc
aarch64-linux-gnu-addr2line -e vmlinux -f 0xffffff8008123abc
```

## Bước 3: Nghi ngờ phần cứng — nhưng phải có bằng chứng

Không phải panic nào cũng do code. Một số nguyên nhân mình hay kiểm tra:

| Triệu chứng | Nghi ngờ |
|-------------|----------|
| Lỗi I/O, filesystem bị remount read-only | eMMC đã mòn hoặc lỗi |
| Panic ngẫu nhiên ở nhiều chỗ khác nhau | Nguồn điện / RAM không ổn định |
| Chỉ xảy ra khi nóng | Nhiệt độ, tản nhiệt |
| Luôn trong cùng một driver | Driver (thường là bên thứ ba) |

## eMMC: kẻ giết thiết bị âm thầm

eMMC có số lần ghi giới hạn. Trên thiết bị chạy 24/7, những thói quen "vô hại" trên PC lại rất nguy hiểm:

- Ghi log liên tục ra file.
- SQLite `fsync` cho mỗi thay đổi nhỏ.
- Ghi file tạm, swap.

Kiểm tra mức độ mòn:

```bash
mmc extcsd read /dev/mmcblk0 | grep -iE 'life|eol'
```

Hai trường cần để ý là **Device life time estimation** (type A/B) và **Pre EOL information**. Nếu thiết bị mới vài tháng mà chỉ số đã tăng nhanh, đó là dấu hiệu phần mềm đang ghi quá nhiều.

Những cách giảm ghi mình đã áp dụng:

1. Log vào `tmpfs` hoặc ring buffer, chỉ đẩy ra flash khi cần.
2. Mount với `noatime`; rootfs để read-only.
3. Gom nhiều thao tác ghi DB vào một transaction, bật WAL.
4. Ghi file quan trọng theo kiểu *ghi file tạm → fsync → rename* để không bị hỏng khi mất điện.

```mermaid
flowchart TD
  S["Triệu chứng: I/O error, mmc timeout, filesystem read-only"] --> H{"Đọc EXT_CSD"}
  H -->|"Life time estimate cao"| W["Flash mòn: giảm lượng ghi"]
  H -->|"Pre-EOL warning"| R["Lên kế hoạch thay thế"]
  H -->|"Sức khoẻ tốt"| O["Kiểm tra nguồn, nhiệt độ, tín hiệu bus"]
```


## Bài học

> Thời gian bỏ ra để thiết bị tự thu thập bằng chứng luôn rẻ hơn thời gian đoán mò khi sự cố đã xảy ra ngoài thực tế.

Khi gặp một lỗi "không tái hiện được", câu hỏi đầu tiên mình đặt ra không còn là "lỗi ở đâu?", mà là **"mình đang thiếu thông tin gì để biết lỗi ở đâu?"**.
