---
title: 'Linker script và map file: biết chính xác code của bạn nằm ở đâu'
description: 'MEMORY, SECTIONS, VMA và LMA, đặt hàm vào RAM, dành vùng cho bootloader, và cách đọc map file để tìm ai đang ăn hết Flash.'
date: 2025-10-05
tags: ['hardware', 'tools', 'c-cpp']
---

Khi Flash chỉ còn 2 KB, hay khi cần đặt một hàm vào RAM để chạy trong lúc ghi Flash, bạn không thể né linker script được nữa. Đây là phần mình thấy đáng học nhất của toolchain nhúng: ít dòng, nhưng kiểm soát toàn bộ bố cục bộ nhớ.

## Từ file nguồn đến image

```mermaid
flowchart LR
  C1["main.c"] --> O1["main.o"]
  C2["uart.c"] --> O2["uart.o"]
  S["startup.s"] --> O3["startup.o"]
  O1 & O2 & O3 --> L{{"ld + linker script"}}
  LIB["libc.a, libm.a"] --> L
  L --> ELF["firmware.elf"]
  L --> MAP["firmware.map"]
  ELF --> BIN["firmware.bin / .hex"]
```

Compiler sinh các **section** trong file object (`.text`, `.data`, `.bss`, `.rodata`). Linker gom section cùng loại từ mọi file và đặt chúng vào vùng nhớ theo chỉ dẫn của linker script.

## MEMORY: mô tả phần cứng

```ld
MEMORY
{
  BOOT  (rx)  : ORIGIN = 0x08000000, LENGTH = 32K
  FLASH (rx)  : ORIGIN = 0x08008000, LENGTH = 480K
  RAM   (rwx) : ORIGIN = 0x20000000, LENGTH = 128K
  NOINIT (rw) : ORIGIN = 0x2001FC00, LENGTH = 1K
}
```

Ở đây ứng dụng bắt đầu sau 32 KB dành cho bootloader, và 1 KB cuối RAM không bị xoá khi khởi động — nơi lưu lý do crash để đọc sau reset.

## SECTIONS: VMA và LMA

Mỗi section có hai địa chỉ:

- **LMA** (load address): nơi dữ liệu nằm trong image (Flash).
- **VMA** (virtual/run address): nơi chương trình dùng nó lúc chạy.

```ld
.data :
{
  _sdata = .;
  *(.data*)
  *(.ramfunc*)          /* hàm cần chạy từ RAM */
  _edata = .;
} > RAM AT> FLASH       /* VMA trong RAM, LMA trong Flash */
_sidata = LOADADDR(.data);

.noinit (NOLOAD) :
{
  *(.noinit*)
} > NOINIT
```

Startup code chép `.data` từ `_sidata` (LMA) sang `_sdata` (VMA), như mình viết trong bài [MCU khởi động thế nào](/posts/mcu-khoi-dong-the-nao/).

## Đặt hàm và biến vào chỗ đặc biệt

```c
/* Chạy từ RAM: cần khi xoá/ghi Flash mà CPU không thể đọc lệnh từ Flash cùng lúc */
__attribute__((section(".ramfunc"), noinline))
void flash_program_word(uint32_t addr, uint32_t val);

/* Không bị xoá khi reset mềm: lưu thông tin crash */
__attribute__((section(".noinit")))
struct crash_info g_crash;

/* Buffer DMA trong vùng RAM không cache (trên MCU có D-cache) */
__attribute__((section(".dma_buffer"), aligned(32)))
uint8_t rx_buf[512];
```

## Đọc map file: ai đang ăn hết Flash?

Bật `-Wl,-Map=firmware.map` và đọc phần "Memory Configuration" và danh sách symbol. Nhanh hơn nữa:

```bash
arm-none-eabi-size -A firmware.elf
arm-none-eabi-nm --size-sort -S -C firmware.elf | tail -20
```

Một ví dụ phân bổ Flash điển hình của một firmware cỡ trung:

```mermaid
pie showData
  title Phân bổ Flash (KB)
  "Ứng dụng" : 142
  "Stack mạng" : 96
  "Crypto" : 48
  "libc / printf" : 38
  "Bảng hằng, font" : 30
  "Còn trống" : 126
```

Những thủ phạm hay gặp: `printf` với hỗ trợ float, bảng tra cứu lớn để trong RAM thay vì `const`, code C++ dùng exception/RTTI, và hàm inline bị nhân bản ở nhiều nơi.

## Mẹo thực tế

- **`-ffunction-sections -fdata-sections` + `-Wl,--gc-sections`**: loại bỏ hàm không dùng tới.
- **`ASSERT`** trong linker script để fail build sớm: `ASSERT(_estack - _ebss >= 4K, "Không đủ RAM cho stack")`.
- **`KEEP()`** cho vector table và bảng được tham chiếu gián tiếp, nếu không `--gc-sections` sẽ xoá mất.
- Theo dõi kích thước Flash/RAM trong CI, báo lỗi khi tăng đột biến.

## Kết

Linker script là bản hợp đồng giữa phần mềm và bố cục bộ nhớ của chip. Hiểu nó giúp bạn làm những việc tưởng là "hack" — chạy code từ RAM, giữ dữ liệu qua reset, chia Flash cho bootloader — một cách có kiểm soát.
