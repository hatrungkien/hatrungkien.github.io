---
title: 'USB gadget trên Embedded Linux: serial, network và mass storage qua một sợi cáp'
description: 'Biến board Linux thành USB device với configfs: CDC-ACM cho console, ECM/RNDIS cho mạng, MSC cho cập nhật — và những lỗi enumeration hay gặp.'
date: 2026-07-12
tags: ['usb', 'embedded-linux']
---

Một cổng USB OTG trên board Linux có thể làm được nhiều việc hơn bạn nghĩ. Chỉ với một sợi cáp, thiết bị có thể xuất hiện trên PC như **cổng serial** (debug console), **card mạng** (SSH, tải file), và **ổ đĩa** (copy firmware) — cùng lúc. Đây là công cụ cực kỳ tiện cho phát triển, bảo hành và cả tính năng sản phẩm.

## Nhắc lại vài khái niệm USB

- **Host** (PC) luôn chủ động; **device** (board của bạn) chỉ trả lời.
- Khi cắm vào, host thực hiện **enumeration**: đọc device descriptor, configuration descriptor, interface, endpoint, string.
- Mỗi **function** (serial, network, storage) là một hoặc nhiều interface với endpoint riêng.
- Nhiều function trên một thiết bị = **composite device**.

Trên Linux, phía device được gọi là **gadget**. Phần cứng là UDC (USB Device Controller), ví dụ `dwc2`, `dwc3`, `musb`. Chân OTG phải được cấu hình là `peripheral` hoặc `otg` trong device tree (`dr_mode`).

```mermaid
flowchart TD
  DEV["USB device"] --> CFG["Configuration"]
  CFG --> IF1["Interface 0: CDC ACM (serial)"]
  CFG --> IF2["Interface 1-2: RNDIS / ECM (network)"]
  CFG --> IF3["Interface 3: Mass storage"]
  IF1 --> EP1["Endpoint IN / OUT / interrupt"]
  IF3 --> EP3["Endpoint bulk IN / OUT"]
```


## configfs: cách hiện đại để tạo gadget

Các module cũ kiểu `g_serial`, `g_ether` chỉ cho một function cố định. **configfs** (`libcomposite`) cho phép ghép tuỳ ý từ userspace.

```bash
#!/bin/sh
set -e
modprobe libcomposite
G=/sys/kernel/config/usb_gadget/g1
mkdir -p $G && cd $G

echo 0x1d6b > idVendor          # Linux Foundation (chỉ dùng để thử nghiệm)
echo 0x0104 > idProduct         # Multifunction Composite Gadget
echo 0x0100 > bcdDevice
echo 0x0200 > bcdUSB

mkdir -p strings/0x409
echo "SN0001"     > strings/0x409/serialnumber
echo "MyCompany"  > strings/0x409/manufacturer
echo "Dev Board"  > strings/0x409/product

mkdir -p configs/c.1/strings/0x409
echo "ACM+ECM" > configs/c.1/strings/0x409/configuration
echo 250 > configs/c.1/MaxPower

# Function 1: serial
mkdir -p functions/acm.usb0
ln -s functions/acm.usb0 configs/c.1/

# Function 2: network
mkdir -p functions/ecm.usb0
echo "02:00:00:00:00:01" > functions/ecm.usb0/host_addr
echo "02:00:00:00:00:02" > functions/ecm.usb0/dev_addr
ln -s functions/ecm.usb0 configs/c.1/

# Gắn vào UDC -> bắt đầu enumeration
ls /sys/class/udc > UDC
```

Sau đó trên board:

```bash
# console qua USB
systemctl start serial-getty@ttyGS0
# mạng qua USB
ip addr add 192.168.7.2/24 dev usb0 && ip link set usb0 up
```

PC sẽ thấy `/dev/ttyACM0` và một interface mạng mới. Gỡ gadget: `echo "" > UDC`, xoá symlink rồi xoá thư mục theo thứ tự ngược.

> Với sản phẩm thật, phải dùng **VID/PID của công ty bạn** — không dùng VID của Linux Foundation.

```mermaid
flowchart LR
  A["mkdir gadget trong configfs"] --> B["Ghi idVendor, idProduct, strings"]
  B --> C["Tạo functions: acm.usb0, ecm.usb0"]
  C --> D["Tạo config c.1, link functions vào"]
  D --> E["Ghi tên UDC vào file UDC"]
  E --> F["Host nhận thiết bị"]
```


## Chọn function nào?

| Function | Thấy trên PC như | Ghi chú |
|---|---|---|
| `acm` | Cổng serial | Không cần driver trên Linux/macOS/Windows 10+ |
| `ecm` | Card mạng | Linux/macOS tốt; Windows cần driver |
| `ncm` | Card mạng | Hiệu năng tốt hơn ECM; Windows 11 hỗ trợ sẵn |
| `rndis` | Card mạng | Cho Windows cũ; cần thêm OS descriptor |
| `mass_storage` | Ổ đĩa | Trỏ tới file image hoặc block device |
| `hid` | Bàn phím/chuột | Cần report descriptor |
| `ffs` (FunctionFS) | Tuỳ ý | Tự viết function trong userspace |

## Mass storage: cẩn thận với dữ liệu

```bash
mkdir -p functions/mass_storage.usb0
echo /data/share.img > functions/mass_storage.usb0/lun.0/file
echo 1 > functions/mass_storage.usb0/lun.0/removable
```

Khi PC đang mount image, **board không được mount cùng image đó** để ghi — hai bên cùng ghi một filesystem là cách nhanh nhất để hỏng dữ liệu. Thiết kế quy trình: board unmount → expose cho PC → PC eject → board mount lại và xử lý.

## Lỗi hay gặp

- **PC không thấy gì**: UDC chưa có (`ls /sys/class/udc` rỗng) → kiểm tra `dr_mode` trong device tree và driver của controller; cáp chỉ có dây sạc.
- **Device descriptor request failed** (trên PC): nguồn yếu, tín hiệu kém, hoặc board reset trong lúc enumeration.
- **Windows nhận nhưng báo lỗi driver**: dùng RNDIS hoặc NCM cho mạng; composite device có thể cần IAD (configfs tự xử lý với phần lớn function).
- **Tốc độ thấp**: kiểm tra kết nối có lên High Speed không (`dmesg` trên PC); USB 2.0 Full Speed chỉ 12 Mbit/s.

## Ứng dụng thực tế

- **Phát triển**: console + SSH qua một cáp, không cần UART adapter.
- **Nhà máy**: kết nối test jig qua USB để nạp serial number, chạy test cuối dây chuyền.
- **Bảo hành**: kỹ thuật viên lấy log qua USB khi thiết bị mất mạng.
- **Cập nhật offline**: người dùng copy file firmware vào "ổ đĩa" của thiết bị.

USB có tiếng là phức tạp, nhưng với configfs, phần lớn độ phức tạp đã được kernel lo. Thứ bạn cần nắm là mô hình descriptor/function — và luôn nhớ ai là host, ai là device.
