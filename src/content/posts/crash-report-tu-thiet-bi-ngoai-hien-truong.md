---
title: 'Crash report từ thiết bị ngoài hiện trường: biết lỗi trước khi khách hàng gọi'
description: 'Thu thập lý do reset, HardFault handler lưu thanh ghi, core dump trên Linux, symbolize bằng file ELF đã lưu, và gom nhóm crash theo chữ ký để ưu tiên sửa.'
date: 2026-05-10
tags: ['debugging', 'embedded-linux', 'architecture']
---

Lỗi khó nhất là lỗi chỉ xảy ra ngoài hiện trường: một thiết bị trong vài nghìn, sau vài tuần, trong một cấu hình mạng lạ. Bạn không thể gắn debugger vào nhà khách hàng. Điều bạn có thể làm là để thiết bị **tự ghi lại hiện trường vụ án** và gửi về.

## Luồng tổng thể

```mermaid
flowchart LR
  F["Lỗi xảy ra: HardFault, panic, assert, watchdog"] --> S["Lưu thông tin tối thiểu vào vùng không bị xoá"]
  S --> R["Reset"]
  R --> B["Lần boot sau: phát hiện crash record"]
  B --> U["Gửi lên server khi có mạng"]
  U --> SY["Server: symbolize bằng ELF đúng version"]
  SY --> G["Gom nhóm theo chữ ký (PC + call stack)"]
  G --> D["Dashboard: số thiết bị, version, xu hướng"]
```

## Trên MCU: HardFault handler hữu ích

Khi Cortex-M gặp lỗi, phần cứng đã tự đẩy các thanh ghi lên stack. Handler chỉ cần lấy chúng ra và lưu lại:

```c
__attribute__((section(".noinit"))) struct crash_info g_crash;

void hardfault_c(uint32_t *sp)
{
    g_crash.magic = CRASH_MAGIC;
    g_crash.pc    = sp[6];                 /* lệnh gây lỗi */
    g_crash.lr    = sp[5];                 /* nơi gọi hàm */
    g_crash.psr   = sp[7];
    g_crash.cfsr  = SCB->CFSR;             /* loại lỗi: bus, usage, memmanage */
    g_crash.bfar  = SCB->BFAR;             /* địa chỉ truy cập gây bus fault */
    g_crash.fw_version = FW_VERSION;
    capture_stack_words(sp, g_crash.stack, 16);  /* một ít stack để dựng lại call stack */
    NVIC_SystemReset();
}
```

Vùng `.noinit` (xem bài [linker script](/posts/linker-script-va-memory-map/)) không bị xoá khi reset mềm, nên lần boot sau đọc được `g_crash`, kiểm tra `magic`, chép vào flash và xoá.

Đừng quên các nguồn reset khác: **watchdog, brown-out, reset từ chân NRST**. Đọc thanh ghi nguyên nhân reset mỗi lần khởi động và ghi lại — tỉ lệ reset do watchdog tăng là tín hiệu sớm của vấn đề.

## Trên Linux: core dump có kiểm soát

```bash
# Giới hạn kích thước, nén, chỉ giữ vài bản gần nhất
echo '|/usr/sbin/crash-collector %e %p %s %t' > /proc/sys/kernel/core_pattern
```

- `systemd-coredump` hoặc một collector tự viết nhận core qua pipe, nén, lưu vào phân vùng dữ liệu với giới hạn dung lượng.
- Core dump đầy đủ của một tiến trình lớn có thể hàng chục MB. Với thiết bị flash nhỏ, dùng **minidump** (chỉ stack của các thread, thanh ghi, danh sách thư viện) — Breakpad/Crashpad làm việc này.
- Với **kernel panic**, `pstore`/`ramoops` lưu log panic vào RAM dành riêng để đọc ở lần boot sau — xem bài [debug kernel panic và lỗi eMMC](/posts/debug-kernel-panic-va-loi-emmc/).

## Symbolize: địa chỉ thành dòng code

```bash
arm-none-eabi-addr2line -e firmware-v1.4.2.elf -f -C 0x0800a3f4 0x08009c12
# → uart_rx_handler  src/drivers/uart.c:214
#   proto_feed       src/core/proto.c:88
```

Điều kiện bắt buộc: **lưu file ELF (hoặc file symbol tách riêng) của mọi bản đã phát hành**, gắn với version mà thiết bị báo lên. CI làm việc này tự động — xem bài [CI/CD cho firmware](/posts/ci-cd-cho-firmware/). Mất file ELF nghĩa là crash report chỉ còn là những con số vô nghĩa.

## Gom nhóm và ưu tiên

```mermaid
pie title Crash theo chữ ký (30 ngày)
  "proto_feed: tràn buffer" : 46
  "wifi_reconnect: NULL pointer" : 27
  "Watchdog: flash_write chậm" : 15
  "Khác" : 12
```

- **Chữ ký** = hàm chứa PC + vài frame đầu của call stack. Hàng nghìn report quy về một vài nhóm.
- Ưu tiên theo **số thiết bị bị ảnh hưởng**, không phải số report (một thiết bị lỗi liên tục có thể gửi hàng trăm report).
- Theo dõi theo **version firmware**: nhóm crash mới xuất hiện ngay sau một bản phát hành là dấu hiệu cần dừng rollout.

## Quyền riêng tư

Crash report chỉ nên chứa thông tin kỹ thuật. Không đưa vào mật khẩu Wi-Fi, token, dữ liệu người dùng; lọc kỹ trước khi gửi, và nói rõ trong chính sách sản phẩm.

## Kết

Một hệ thống crash report đơn giản — lưu thanh ghi, gửi về, symbolize, gom nhóm — biến "thỉnh thoảng thiết bị tự khởi động lại" thành một danh sách bug cụ thể có số liệu đi kèm. Đó là một trong những khoản đầu tư có lợi nhất cho sản phẩm đã ra thị trường.
