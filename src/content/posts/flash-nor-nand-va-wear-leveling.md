---
title: 'NOR, NAND và wear leveling: hiểu flash để không giết nó'
description: 'Khác biệt giữa NOR và NAND, vì sao flash phải xoá trước khi ghi, bad block và ECC, wear leveling hoạt động ra sao, và cách ước tính tuổi thọ cho thiết bị của bạn.'
date: 2026-04-26
tags: ['storage', 'hardware']
---

Flash là bộ nhớ lưu trữ của gần như mọi thiết bị nhúng, nhưng nó có những quy tắc rất khác RAM: phải xoá trước khi ghi, xoá theo khối lớn, và mỗi khối chỉ chịu được một số lần xoá giới hạn. Firmware không tôn trọng các quy tắc này sẽ làm hỏng flash trước khi sản phẩm hết bảo hành.

## NOR và NAND

| | NOR flash | NAND flash |
|---|---|---|
| Truy cập | Ngẫu nhiên, theo byte; chạy code trực tiếp (XIP) | Theo page (2–16 KB) |
| Dung lượng điển hình | Vài MB – vài trăm MB | Hàng trăm MB – hàng trăm GB |
| Độ bền xoá | 100 000 chu kỳ | 3 000 – 100 000 (tuỳ SLC/MLC/TLC) |
| Bad block | Hầu như không | Có từ nhà máy, tăng dần theo thời gian |
| ECC | Thường không cần | Bắt buộc |
| Dùng cho | Bootloader, firmware MCU, cấu hình | Rootfs, dữ liệu, log |

eMMC và SD card là NAND **kèm bộ điều khiển** tự làm ECC, bad block và wear leveling — xem bài [eMMC từ bên trong](/posts/emmc-tu-ben-trong/). Raw NAND thì hệ điều hành (UBI/UBIFS) phải tự làm.

## Quy tắc: xoá cả khối, ghi theo page

```mermaid
flowchart LR
  subgraph BLK["Erase block 128 KB"]
    P0["Page 0"]
    P1["Page 1"]
    P2["..."]
    P63["Page 63"]
  end
  W["Ghi: chỉ đổi bit 1 → 0, theo page"] --> P1
  E["Xoá: đưa mọi bit về 1, cả block"] --> BLK
```

Muốn sửa một byte đã ghi, về lý thuyết phải: đọc cả block vào RAM, xoá block, ghi lại toàn bộ. Nếu làm vậy cho mỗi lần cập nhật một biến cấu hình, block đó sẽ chết rất nhanh — và mất điện giữa chừng là mất cả block.

## Wear leveling

Ý tưởng: thay vì ghi đè tại chỗ, **ghi dữ liệu mới vào chỗ trống khác** và cập nhật bảng ánh xạ. Mọi block được dùng đều nhau.

```mermaid
xychart-beta
  title "Số lần xoá mỗi block sau 1 năm"
  x-axis ["B0", "B1", "B2", "B3", "B4", "B5", "B6", "B7"]
  y-axis "Số lần xoá" 0 --> 100000
  bar [98000, 1200, 900, 800, 1100, 700, 1000, 950]
  bar [13100, 12900, 13000, 13200, 12800, 13050, 12950, 13000]
```

Cột đầu: không có wear leveling, block chứa cấu hình (B0) gần chạm giới hạn 100 000 trong khi các block khác gần như mới. Cột thứ hai: cùng lượng ghi nhưng được rải đều — tuổi thọ tăng gần 8 lần.

- **Dynamic wear leveling:** chỉ luân chuyển các block đang được ghi.
- **Static wear leveling:** di chuyển cả dữ liệu ít thay đổi để giải phóng các block "trẻ" — hiệu quả hơn, phức tạp hơn.

## Bad block và ECC trên NAND

- NAND xuất xưởng đã có bad block, được đánh dấu ở vùng spare. **Không bao giờ xoá dấu này.**
- Mỗi lần đọc, ECC (BCH, LDPC) sửa các bit lỗi. Khi số bit cần sửa tiến gần giới hạn, dữ liệu phải được chép sang block khác (**scrubbing**).
- **Read disturb** và **data retention**: đọc quá nhiều hoặc để lâu ở nhiệt độ cao cũng làm bit lỗi tăng.

## Ước tính tuổi thọ

```text
Tuổi thọ (năm) ≈ (Dung lượng × Số chu kỳ xoá) / (Lượng ghi mỗi ngày × WAF × 365)

Ví dụ: vùng dữ liệu 64 MB SLC NAND, 50 000 chu kỳ, ghi 200 MB/ngày, WAF = 3
       = (64 MB × 50 000) / (200 MB × 3 × 365) ≈ 14.6 năm
```

**WAF** (write amplification factor) là số byte thực sự ghi xuống flash cho mỗi byte ứng dụng ghi. Ghi nhỏ lẻ, `fsync` liên tục, log ghi từng dòng đều làm WAF tăng vọt.

## Thực hành cho firmware

- Dùng **filesystem cho flash**: LittleFS (MCU), UBIFS (raw NAND), f2fs hoặc ext4 trên eMMC.
- **Gom ghi:** buffer log và cấu hình trong RAM, ghi theo chu kỳ hoặc khi có thay đổi quan trọng.
- **Rootfs read-only**, chỉ phân vùng dữ liệu được ghi.
- **Đo lượng ghi thực tế** (`/proc/diskstats`, thống kê của eMMC qua `mmc extcsd read`) trong test dài ngày, rồi tính tuổi thọ.

## Kết

Flash bền nếu bạn tôn trọng nó: không ghi đè tại chỗ, phân bổ ghi đều, gom các lần ghi nhỏ. Tính tuổi thọ từ lượng ghi đo được nên là một bước bắt buộc trước khi chốt thiết kế lưu trữ của sản phẩm.
