---
title: 'Debug MCU với JTAG/SWD, OpenOCD và GDB: hơn cả đặt breakpoint'
description: 'Watchpoint, đọc thanh ghi ngoại vi, phân tích HardFault từ CFSR, log qua RTT/SWO — bộ kỹ năng debug on-chip mà kỹ sư firmware nên thành thạo.'
date: 2026-04-05
tags: ['debugging', 'hardware', 'tools']
---

Nhiều người dùng debugger chỉ để đặt breakpoint và bấm "step". Nhưng giao diện debug on-chip (JTAG hoặc SWD trên ARM) cho phép nhiều hơn thế: dừng khi một biến bị ghi đè, đọc trạng thái ngoại vi lúc lỗi xảy ra, và biết chính xác lệnh nào gây ra HardFault.

## Thiết lập

- **Probe**: ST-Link, J-Link, CMSIS-DAP (DAPLink, Pico debug probe...).
- **GDB server**: OpenOCD (đa năng, mã nguồn mở), pyOCD, hoặc J-Link GDB Server.
- **GDB**: `arm-none-eabi-gdb` hoặc `gdb-multiarch`.

```bash
openocd -f interface/stlink.cfg -f target/stm32f4x.cfg
```

```bash
arm-none-eabi-gdb build/app.elf
(gdb) target extended-remote :3333
(gdb) monitor reset halt
(gdb) load
(gdb) break main
(gdb) continue
```

SWD chỉ cần 2 dây (SWDIO, SWCLK) + mass + (nên có) reset — hãy chắc rằng board thiết kế có sẵn header.

```mermaid
flowchart LR
  GDB["arm-none-eabi-gdb"] -- "TCP :3333" --> OCD["OpenOCD"]
  OCD -- "USB" --> PROBE["Debug probe (ST-Link, J-Link, CMSIS-DAP)"]
  PROBE -- "SWDIO, SWCLK, GND, VTref" --> MCU["MCU: Debug Access Port"]
  IDE["IDE / VS Code"] --> GDB
```


## Watchpoint: ai đã ghi đè biến của tôi?

Một biến toàn cục thỉnh thoảng bị đổi giá trị bất thường — có thể do buffer overflow ở biến nằm cạnh, hoặc con trỏ hỏng. Thay vì đoán:

```text
(gdb) watch g_config.mode
(gdb) continue
Hardware watchpoint 2: g_config.mode
Old value = 1
New value = 0
uart_rx_handler () at uart.c:88
88        rx_buf[rx_len++] = byte;     <- tràn rx_buf, ghi sang g_config
```

Cortex-M có vài comparator phần cứng (DWT) cho watchpoint — không làm chậm chương trình. Có thể dùng `rwatch` (đọc) và `awatch` (đọc + ghi).

## Đọc thanh ghi ngoại vi

Với file SVD của chip, IDE (VS Code + Cortex-Debug, CLion, STM32CubeIDE) hiển thị thanh ghi ngoại vi theo tên trường. Không có SVD, vẫn đọc được bằng GDB:

```text
(gdb) x/4wx 0x40011000          # UART status, data, BRR, CR1
```

Cẩn thận: **đọc một số thanh ghi có side-effect** (ví dụ đọc data register của UART xoá cờ RXNE). Debugger đọc "giúp" bạn có thể làm firmware mất byte.

## Phân tích HardFault

Khi Cortex-M gặp lỗi (truy cập địa chỉ không hợp lệ, chia cho 0 khi bật trap, lệnh không hợp lệ...), nó nhảy vào HardFault và **đẩy các thanh ghi lên stack**. Handler nhỏ sau giúp lấy chúng ra:

```c
__attribute__((naked)) void HardFault_Handler(void) {
    __asm volatile(
        "tst lr, #4      \n"
        "ite eq          \n"
        "mrseq r0, msp   \n"
        "mrsne r0, psp   \n"
        "b hardfault_c   \n");
}

void hardfault_c(uint32_t *sp) {
    volatile uint32_t pc  = sp[6];          /* lệnh gây lỗi (hoặc ngay sau) */
    volatile uint32_t lr  = sp[5];
    volatile uint32_t cfsr = SCB->CFSR;     /* nguyên nhân chi tiết */
    volatile uint32_t bfar = SCB->BFAR;     /* địa chỉ gây bus fault (nếu hợp lệ) */
    volatile uint32_t mmfar = SCB->MMFAR;
    (void)pc; (void)lr; (void)cfsr; (void)bfar; (void)mmfar;
    __BKPT(0);                               /* dừng trong debugger */
    for (;;) {}
}
```

Rồi:

```text
(gdb) info line *0x08001a3c
Line 142 of "sensor.c" starts at address 0x08001a38 <sensor_parse+24>
```

Đọc **CFSR**: các bit như `PRECISERR` (bus fault chính xác, BFAR hợp lệ), `IMPRECISERR` (ghi qua write buffer — PC có thể không chính xác), `UNDEFINSTR`, `INVSTATE` (thường do gọi con trỏ hàm không có bit Thumb), `DIVBYZERO`, `UNALIGNED`, `STKOF` (Cortex-M33 trở lên).

Với sản phẩm thật, lưu các giá trị này vào RAM `.noinit` hoặc flash rồi reset — lần boot sau gửi về server. Đó là "core dump" của MCU.

```mermaid
flowchart TD
  HF["HardFault"] --> CF{"Đọc SCB->CFSR"}
  CF --> UF["UsageFault: lệnh không hợp lệ, chia 0, unaligned"]
  CF --> BF["BusFault: địa chỉ sai → xem BFAR"]
  CF --> MM["MemManage: vi phạm MPU → xem MMFAR"]
  UF & BF & MM --> PC["Lấy PC, LR từ stack frame"]
  PC --> A2L["addr2line / disassembly"]
  A2L --> FIX["Tìm dòng code gây lỗi"]
```


## Log tốc độ cao không cần UART

- **SEGGER RTT**: ghi log vào ring buffer trong RAM, J-Link đọc qua SWD trong lúc chip chạy. Gần như không tốn thời gian CPU.
- **SWO/ITM**: chân trace một dây, `printf` qua ITM port; hữu ích để profiling bằng PC sampling.

Cả hai không thay đổi timing nhiều như UART `printf` — quan trọng khi debug lỗi timing.

## Những lệnh GDB hay dùng

```text
bt                      # call stack
info registers          # thanh ghi CPU
p/x *huart1             # in struct dưới dạng hex
x/32xb buf              # dump 32 byte
monitor reset halt      # reset và dừng ở reset vector (OpenOCD)
set var g_debug = 1     # sửa biến khi đang dừng
display/x SCB->CFSR     # tự in mỗi lần dừng
```

## Khi debugger "làm mất lỗi"

- Dừng CPU làm timer, watchdog, ngoại vi vẫn chạy → hành vi khác. Cấu hình **DBGMCU freeze** cho timer/watchdog khi halt.
- Low-power mode có thể ngắt kết nối debug — bật tuỳ chọn giữ debug trong sleep khi phát triển.
- Lỗi chỉ xảy ra ở `-O2`: debug với `-Og`, hoặc học đọc assembly (`disassemble /s`).

## Kết

Debugger on-chip không chỉ là công cụ "chạy từng dòng". Watchpoint, đọc thanh ghi lỗi và trace là những kỹ năng giúp biến lỗi "crash ngẫu nhiên" thành một dòng code cụ thể. Và nhớ: production nên **khoá cổng debug** — xem bài về [secure boot](/posts/secure-boot-va-chain-of-trust/).
