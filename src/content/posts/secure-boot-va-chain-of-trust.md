---
title: 'Secure boot và chain of trust: chỉ chạy firmware của chính mình'
description: 'Từ public key hash trong eFuse đến dm-verity: cách mỗi tầng boot xác minh tầng kế tiếp, chống rollback, và những sai lầm không thể sửa sau khi đốt fuse.'
date: 2026-05-31
tags: ['security', 'embedded-linux', 'ota']
---

Ký firmware khi OTA là cần thiết, nhưng chưa đủ. Nếu kẻ tấn công có thiết bị trong tay, họ có thể bỏ qua quy trình OTA và **ghi thẳng** image đã sửa vào flash. Secure boot trả lời câu hỏi: *làm sao để chip từ chối chạy bất kỳ code nào không do mình ký?*

## Chain of trust

Ý tưởng: mỗi tầng chỉ chạy tầng kế tiếp sau khi đã xác minh chữ ký của nó. Gốc của chuỗi phải là thứ **không sửa được**.

```text
Boot ROM (trong silicon, không sửa được)
   │  xác minh bằng hash public key trong eFuse/OTP
   ▼
SPL / bootloader tầng 1
   │  xác minh
   ▼
U-Boot / bootloader chính
   │  xác minh FIT image (kernel + DTB + initramfs)
   ▼
Linux kernel
   │  dm-verity xác minh rootfs khi đọc từng block
   ▼
Rootfs (read-only) → ứng dụng
```

Chỉ cần một mắt xích không xác minh, cả chuỗi vô nghĩa.

```mermaid
flowchart LR
  ROM["Boot ROM (bất biến)"] -->|"xác minh bằng hash khoá trong eFuse"| SPL["SPL / BL2"]
  SPL -->|"xác minh chữ ký"| UB["U-Boot"]
  UB -->|"FIT image có chữ ký"| K["Kernel + DTB + initramfs"]
  K -->|"dm-verity"| RFS["Rootfs read-only"]
  RFS -->|"chữ ký ứng dụng / IMA"| APP["Ứng dụng"]
```


## Root of trust: eFuse / OTP

Boot ROM của SoC đọc **hash của public key** đã được đốt vào eFuse (one-time programmable). Lưu hash thay vì cả key để tiết kiệm fuse; public key thật đi kèm image và được so khớp với hash.

Sau khi đốt fuse và bật chế độ secure boot:

- Chip chỉ chạy bootloader được ký bằng private key tương ứng.
- Thường đồng thời khoá luôn JTAG và các boot mode cho phép nạp code tuỳ ý qua USB/UART.

> **Đốt eFuse là không đảo ngược.** Sai hash = cả lô thiết bị không bao giờ boot được nữa. Quy trình nhà máy phải được thử trên số lượng nhỏ, có kiểm tra lại trước bước "bật enforce".

## Tầng bootloader: FIT image có chữ ký

Với U-Boot, gói kernel + device tree + initramfs vào một FIT image và ký:

```text
/ {
    images {
        kernel-1 { data = /incbin/("Image"); hash-1 { algo = "sha256"; }; };
        fdt-1    { data = /incbin/("board.dtb"); hash-1 { algo = "sha256"; }; };
    };
    configurations {
        default = "conf-1";
        conf-1 {
            kernel = "kernel-1"; fdt = "fdt-1";
            signature-1 { algo = "sha256,rsa2048"; key-name-hint = "dev"; sign-images = "kernel", "fdt"; };
        };
    };
};
```

```bash
mkimage -f image.its -k keys/ -K u-boot.dtb -r image.itb
```

`-K` nhúng public key vào device tree của U-Boot; `-r` đánh dấu key là *required* — thiếu chữ ký hợp lệ thì không boot.

Đừng quên: **U-Boot console** và biến môi trường cũng là bề mặt tấn công. Ai sửa được `bootcmd` hoặc gõ lệnh trong console là bỏ qua được xác minh. Production cần tắt console, khoá env (hoặc dùng env tích hợp trong image đã ký).

## Tầng rootfs: dm-verity

Rootfs vài trăm MB không thể xác minh toàn bộ mỗi lần boot. **dm-verity** xây một cây hash (Merkle tree) của mọi block; kernel chỉ cần tin **root hash** (nằm trong cmdline hoặc initramfs đã được ký). Mỗi block được kiểm tra khi đọc — block bị sửa sẽ trả lỗi I/O.

Hệ quả thiết kế: rootfs phải **read-only**. Dữ liệu ghi được đặt ở phân vùng riêng (có thể mã hoá bằng dm-crypt với khoá gắn với thiết bị).

## Chống rollback

Chữ ký hợp lệ chưa đủ: firmware **cũ** cũng có chữ ký hợp lệ — kể cả bản có lỗ hổng đã biết. Chống rollback bằng **version counter** đơn điệu tăng lưu ở nơi không thể ghi lùi:

- eFuse (mỗi version đốt thêm một bit — số lần giới hạn, dùng cho các bản vá bảo mật quan trọng).
- RPMB của eMMC.
- Vùng bảo vệ của secure element / TrustZone.

Bootloader từ chối image có security version thấp hơn counter.

```mermaid
sequenceDiagram
  participant BL as Bootloader
  participant OTP as Bộ đếm version (OTP / RPMB)
  participant IMG as Image
  BL->>IMG: Đọc security version trong header (v5)
  BL->>OTP: Đọc version tối thiểu (v4)
  alt v5 >= v4
    BL->>IMG: Cho boot
    BL->>OTP: Cập nhật tối thiểu = v5 sau khi bản mới được xác nhận khoẻ
  else image cũ hơn
    BL->>BL: Từ chối boot
  end
```


## Trên MCU: MCUboot

Với MCU chạy Zephyr hoặc bare-metal, **MCUboot** làm vai trò tương tự: xác minh chữ ký ảnh ứng dụng (ECDSA P-256, Ed25519, RSA), hỗ trợ swap A/B, revert khi ảnh mới không xác nhận, và chống downgrade. Gốc tin cậy là bản thân MCUboot — cần bảo vệ vùng flash chứa nó (write protection, readout protection).

## Quản lý khoá — phần khó nhất

- Private key ký firmware **không bao giờ** nằm trên máy dev hay trong repo. Dùng HSM hoặc dịch vụ ký có kiểm soát truy cập và log.
- Tách khoá dev và khoá production. Thiết bị dev chưa đốt fuse.
- Có kế hoạch nếu khoá bị lộ: nhiều SoC cho phép đốt sẵn nhiều hash key và **thu hồi** key bị lộ.

## Kết

Secure boot là một trong số ít tính năng mà sai sót có thể biến hàng nghìn thiết bị thành cục gạch, và bỏ qua nó có thể biến chúng thành công cụ của kẻ tấn công. Hãy thiết kế nó từ đầu dự án, cùng với [OTA](/posts/thiet-ke-ota-cho-embedded-linux/) và quy trình nhà máy — không phải ở tuần cuối trước khi ra mắt.
