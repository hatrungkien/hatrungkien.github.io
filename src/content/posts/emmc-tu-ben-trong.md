---
title: 'eMMC từ bên trong: phân vùng boot/RPMB, EXT_CSD và tuổi thọ'
description: 'Hiểu eMMC không chỉ là "một ổ đĩa": FTL, write amplification, các phân vùng phần cứng, và cách đo xem phần mềm đang làm mòn nó nhanh tới đâu.'
date: 2026-07-27
tags: ['storage', 'embedded-linux']
---

Trên phần lớn thiết bị Embedded Linux, eMMC là nơi chứa mọi thứ: bootloader, kernel, rootfs, dữ liệu người dùng. Từ góc nhìn của Linux, nó chỉ là `/dev/mmcblk0`. Nhưng coi nó như ổ cứng PC là cách nhanh nhất để thiết bị chết sau một hai năm. Bài viết bổ sung cho bài [debug kernel panic và lỗi eMMC](/posts/debug-kernel-panic-va-loi-emmc/), đi sâu hơn vào bên trong con chip.

## eMMC = NAND flash + controller

Bên trong là NAND flash và một controller nhỏ chạy firmware **FTL** (Flash Translation Layer). FTL lo những thứ mà raw NAND bắt phần mềm tự làm:

- Ánh xạ địa chỉ logic → vị trí vật lý.
- **Wear leveling**: phân tán ghi để không có block nào mòn trước.
- Quản lý bad block, ECC, garbage collection.

Đặc tính của NAND: **ghi theo trang** (vài KB đến 16 KB), **xoá theo block** (vài trăm KB đến vài MB), mỗi block chịu được một số chu kỳ xoá giới hạn (TLC ít hơn MLC, MLC ít hơn SLC).

### Write amplification

Ghi 100 byte cập nhật vào một file không có nghĩa là flash chỉ ghi 100 byte. Filesystem ghi journal + metadata, FTL có thể phải chép lại cả trang và sau đó garbage collect cả block. Tỉ lệ "byte ghi thật trên NAND / byte ứng dụng ghi" có thể rất lớn với **ghi nhỏ, ngẫu nhiên, có fsync**.

```mermaid
flowchart LR
  HOST["SoC: MMC host controller"] -- "CMD, CLK, DAT0-7" --> CTRL
  subgraph EMMC["Chip eMMC"]
    CTRL["Controller: FTL, ECC, wear leveling, bad block"] --> NAND["NAND flash"]
  end
```


## Các phân vùng phần cứng

eMMC có nhiều vùng tách biệt ở mức phần cứng, không phải bảng phân vùng GPT:

| Vùng | Dùng cho |
|---|---|
| `mmcblk0boot0`, `mmcblk0boot1` | Bootloader; có thể khoá ghi vĩnh viễn hoặc tới lần power cycle |
| `mmcblk0rpmb` | Replay Protected Memory Block — ghi/đọc xác thực bằng khoá HMAC |
| User area (`mmcblk0`) | GPT/MBR thông thường: rootfs A/B, data... |
| General purpose (tuỳ chọn) | Vùng riêng, có thể cấu hình enhanced |

```bash
# Linux bảo vệ boot partition read-only mặc định
echo 0 > /sys/block/mmcblk0boot0/force_ro
dd if=u-boot.img of=/dev/mmcblk0boot0
echo 1 > /sys/block/mmcblk0boot0/force_ro

# Chọn boot từ boot0, bật ACK
mmc bootpart enable 1 1 /dev/mmcblk0
```

**RPMB** đặc biệt hữu ích cho bảo mật: lưu version counter chống rollback firmware hoặc dữ liệu cần chống ghi đè — mỗi lần ghi kèm counter và HMAC, kẻ tấn công không thể "ghi lại giá trị cũ". Thường được truy cập qua OP-TEE.

> Lưu ý: việc lập trình khoá RPMB và cấu hình enhanced area là **one-time** — chỉ làm trong quy trình nhà máy đã được kiểm chứng.

```mermaid
flowchart LR
  subgraph EMMC["eMMC"]
    B1["boot0"]
    B2["boot1"]
    R["RPMB (xác thực, chống replay)"]
    U["User area: GPT, rootfs A/B, data"]
  end
```


## Đọc sức khoẻ qua EXT_CSD

```bash
mmc extcsd read /dev/mmcblk0 | grep -iE 'life|eol'
```

- `DEVICE_LIFE_TIME_EST_TYP_A` / `TYP_B`: ước lượng tuổi thọ đã dùng của hai loại vùng nhớ (thường SLC và MLC/TLC). `0x01` = 0–10%, `0x02` = 10–20%, ..., `0x0A` = 90–100%, `0x0B` = đã vượt.
- `PRE_EOL_INFO`: `0x01` bình thường, `0x02` cảnh báo (đã dùng nhiều block dự phòng), `0x03` nguy cấp.

Đây là dữ liệu telemetry vô giá: gửi định kỳ về server, so sánh giữa các phiên bản firmware. Nếu sau một bản cập nhật, tốc độ tăng của life time tăng vọt, bạn biết ngay có thứ gì đang ghi quá nhiều.

## Đo lượng ghi thực tế

```bash
# cột thứ 7 (sectors written) trong /sys/block/mmcblk0/stat, mỗi sector 512 byte
awk '{print $7*512/1024/1024 " MiB written"}' /sys/block/mmcblk0/stat

# process nào đang ghi
iotop -o -a
```

Đo trong 24 giờ hoạt động bình thường, nhân với số năm sản phẩm cần sống, so với TBW (total bytes written) mà nhà sản xuất eMMC công bố — có biên an toàn lớn vì write amplification.

## Những thay đổi giúp eMMC sống lâu

1. **Rootfs read-only** (squashfs) — không bao giờ mòn, và bonus: chống hỏng do mất điện.
2. **Log vào RAM** (tmpfs, journald `Storage=volatile`), chỉ đẩy ra flash khi có lỗi hoặc gửi về server.
3. **`noatime`** cho mọi phân vùng ghi được.
4. **Gom ghi database**: SQLite WAL, gộp nhiều thay đổi vào một transaction, không ghi trạng thái thiết bị mỗi lần nó đổi.
5. **Không swap** trên eMMC.
6. **Ghi file theo mẫu an toàn** — xem bài [ghi dữ liệu an toàn khi mất điện](/posts/ghi-du-lieu-an-toan-khi-mat-dien/).

## Khi eMMC đã có dấu hiệu lỗi

Triệu chứng: `mmc0: timeout waiting for hardware interrupt`, I/O error trong `dmesg`, ext4 tự remount read-only, boot chậm bất thường. Lúc này phần mềm có thể làm gì?

- Chuyển sang chế độ "giảm ghi tối đa" và báo về server.
- Ưu tiên giữ được khả năng nhận OTA và gửi log.
- Với lỗi do tín hiệu (không phải mòn), thử giảm mode tốc độ bus (HS200 → HS52) trong device tree để kiểm tra.

## Kết

eMMC là linh kiện có **tuổi thọ tính bằng byte ghi**. Kỹ sư phần mềm nhúng chịu trách nhiệm về con số đó nhiều hơn bất kỳ ai khác trong dự án.
