---
title: 'MCU khởi động thế nào: từ reset vector đến hàm main()'
description: 'Vector table, Reset_Handler, copy .data, xoá .bss, khởi tạo clock — những gì chạy trước main() và vì sao bạn cần hiểu chúng khi debug.'
date: 2025-09-07
tags: ['hardware', 'c-cpp']
---

Nhiều lập trình viên firmware viết code bắt đầu từ `main()` và coi mọi thứ trước đó là "phép màu của IDE". Cho đến ngày board treo trước khi tới `main`, biến toàn cục mang giá trị rác, hoặc một hàm `static` constructor C++ không bao giờ chạy. Hiểu chuỗi khởi động giúp bạn debug những lỗi đó trong vài phút thay vì vài ngày.

## Toàn cảnh

```mermaid
flowchart TD
  R["Reset (cấp nguồn, NRST, watchdog)"] --> V["CPU đọc vector table tại 0x0000_0000"]
  V --> SP["Nạp MSP = giá trị ở word 0"]
  SP --> PC["Nhảy tới Reset_Handler (word 1)"]
  PC --> SYS["SystemInit(): clock, flash wait state, FPU"]
  SYS --> DATA["Copy .data từ Flash sang RAM"]
  DATA --> BSS["Xoá .bss về 0"]
  BSS --> CTOR["__libc_init_array(): constructor C++"]
  CTOR --> MAIN["main()"]
```

## Vector table: bảng đầu tiên CPU đọc

Trên Cortex-M, sau reset CPU đọc **hai word đầu tiên** của vùng nhớ khởi động:

| Offset | Nội dung |
|---|---|
| `0x00` | Giá trị ban đầu của stack pointer (MSP) |
| `0x04` | Địa chỉ `Reset_Handler` |
| `0x08` | `NMI_Handler` |
| `0x0C` | `HardFault_Handler` |
| ... | Các exception và IRQ của ngoại vi |

```c
__attribute__((section(".isr_vector"), used))
const void *const vector_table[] = {
    &_estack,            /* đỉnh stack, do linker script định nghĩa */
    Reset_Handler,
    NMI_Handler,
    HardFault_Handler,
    /* ... */
};
```

Nếu bootloader nhảy sang ứng dụng mà quên đặt lại **VTOR** (Vector Table Offset Register), ngắt đầu tiên của ứng dụng sẽ chạy vào handler của bootloader — một lỗi kinh điển.

## Reset_Handler làm gì

```c
void Reset_Handler(void)
{
    SystemInit();                                   /* clock, FPU, flash latency */

    /* .data: biến toàn cục có giá trị khởi tạo, nằm ở Flash, cần chép sang RAM */
    uint32_t *src = &_sidata, *dst = &_sdata;
    while (dst < &_edata) *dst++ = *src++;

    /* .bss: biến toàn cục không khởi tạo, C đảm bảo bằng 0 */
    for (uint32_t *p = &_sbss; p < &_ebss; ) *p++ = 0;

    __libc_init_array();                            /* constructor C++, __attribute__((constructor)) */
    main();
    for (;;) { }                                    /* main không bao giờ được return */
}
```

```mermaid
flowchart LR
  subgraph FLASH["Flash"]
    T[".text (code)"]
    RO[".rodata (hằng)"]
    DI[".data (bản gốc giá trị khởi tạo)"]
  end
  subgraph RAM["RAM"]
    D[".data (bản chạy)"]
    B[".bss (= 0)"]
    H["heap ↑"]
    S["stack ↓"]
  end
  DI -- "copy lúc khởi động" --> D
```

## Những lỗi thường gặp trước main()

- **Treo ngay sau reset:** clock ngoài (HSE) không lên nhưng `SystemInit` chờ vô hạn. Luôn có timeout và phương án dùng clock nội.
- **Flash wait state sai:** tăng tần số CPU trước khi tăng wait state → đọc lệnh sai, HardFault ngẫu nhiên.
- **Biến toàn cục mang giá trị rác:** linker script đặt sai `_sidata`, hoặc bootloader nhảy thẳng vào `main` của ứng dụng thay vì `Reset_Handler`.
- **Stack tràn vào .bss:** không có gì báo lỗi, chỉ có dữ liệu bị ghi đè âm thầm. Đặt stack ở cuối RAM, tô "stack canary" để đo mức dùng tối đa.
- **Constructor C++ không chạy:** startup tự viết quên gọi `__libc_init_array`.

## Debug giai đoạn khởi động

1. Dùng debugger dừng tại `Reset_Handler` (`monitor reset halt` trong OpenOCD) và step từng bước.
2. Kiểm tra `SCB->VTOR`, `MSP` và thanh ghi nguyên nhân reset (`RCC->CSR` trên STM32) để biết vì sao chip khởi động lại.
3. Đọc **map file**: `.data` và `.bss` nằm đúng chỗ chưa, còn bao nhiêu RAM cho stack.
4. Bật một GPIO ngay đầu `Reset_Handler` và đo bằng oscilloscope: biết chính xác thời gian từ reset tới `main`.

## Kết

Đoạn code trước `main()` chỉ vài chục dòng, nhưng nó quyết định chương trình của bạn có một "thế giới C" đúng nghĩa hay không. Đọc file startup và linker script của project ít nhất một lần — bạn sẽ thấy chúng không phức tạp, và lần tới board treo trước `main`, bạn sẽ biết bắt đầu từ đâu.
