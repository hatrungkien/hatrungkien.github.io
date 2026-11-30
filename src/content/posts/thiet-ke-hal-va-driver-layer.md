---
title: 'Thiết kế HAL và tầng driver: đổi chip mà không viết lại ứng dụng'
description: 'Phân tầng firmware, interface HAL bằng C, driver cho chip ngoài dùng interface bus, cấu hình theo board, và những sai lầm khiến HAL trở thành gánh nặng.'
date: 2026-06-07
tags: ['architecture', 'c-cpp', 'hardware']
---

Thiếu chip là chuyện đã xảy ra với gần như mọi team phần cứng. Khi phải đổi MCU hoặc cảm biến giữa chừng, team có firmware phân tầng tốt chỉ viết lại một lớp mỏng; team không có phải sửa khắp nơi. Đây là cách mình tổ chức HAL và driver.

## Phân tầng

```mermaid
flowchart TD
  APP["Ứng dụng: logic sản phẩm, state machine"]
  SVC["Service: cảm biến nhiệt độ, lưu cấu hình, kết nối"]
  DRV["Driver chip ngoài: SHT40, W25Q128, LIS3DH"]
  HAL["HAL: i2c, spi, gpio, uart, timer, flash"]
  VEN["SDK / thanh ghi của hãng chip"]
  APP --> SVC --> DRV --> HAL --> VEN
  SVC --> HAL
```

Quy tắc phụ thuộc: **mỗi tầng chỉ gọi xuống tầng dưới**, không gọi ngược lên (thông báo ngược lên bằng callback hoặc sự kiện). Ứng dụng không bao giờ include header của hãng chip.

## Interface HAL bằng C

```c
/* hal/i2c.h */
typedef struct hal_i2c hal_i2c_t;          /* kiểu mờ: chi tiết nằm trong cài đặt */

int hal_i2c_write_read(hal_i2c_t *bus, uint8_t addr,
                       const uint8_t *tx, size_t tx_len,
                       uint8_t *rx, size_t rx_len,
                       uint32_t timeout_ms);
```

Những đặc điểm của một interface tốt:

- **Nhỏ và đủ dùng:** một hàm `write_read` bao được hầu hết thao tác I2C.
- **Có timeout và mã lỗi rõ ràng** (`-ETIMEDOUT`, `-EIO`, `-ENXIO` khi slave không ACK).
- **Không lộ chi tiết của hãng** (không có `I2C_HandleTypeDef` trong header).
- **Có tài liệu về ngữ cảnh gọi:** gọi được từ ISR không? có blocking không? thread-safe không?

## Driver chip ngoài phụ thuộc vào interface, không phụ thuộc MCU

```c
typedef struct {
    hal_i2c_t *bus;
    uint8_t    addr;
} sht40_t;

int sht40_read(sht40_t *dev, int32_t *temp_mc, int32_t *rh_pm)
{
    uint8_t cmd = 0xFD, rx[6];
    int err = hal_i2c_write_read(dev->bus, dev->addr, &cmd, 1, NULL, 0, 10);
    if (err) return err;
    delay_ms(10);                                  /* datasheet: 8.3 ms max */
    err = hal_i2c_write_read(dev->bus, dev->addr, NULL, 0, rx, sizeof rx, 10);
    if (err) return err;
    if (crc8(rx, 2) != rx[2] || crc8(rx + 3, 2) != rx[5]) return -EBADMSG;
    /* ... chuyển đổi ... */
    return 0;
}
```

Driver này chạy được trên mọi MCU có cài đặt `hal_i2c`, và **chạy được trong unit test** với một I2C giả trả về dữ liệu có sẵn — xem bài [unit test cho firmware](/posts/unit-test-cho-firmware/).

## Cấu hình theo board

```mermaid
flowchart LR
  B1["board/rev_a.c: I2C1 trên PB6/PB7, SHT40 @0x44"] --> INIT["board_init()"]
  B2["board/rev_b.c: I2C2 trên PA8/PC9, SHT40 @0x45"] --> INIT
  INIT --> DEVS["Danh sách thiết bị: bus + địa chỉ + chân ngắt"]
  DEVS --> SVC["Service dùng thiết bị qua tên/ID"]
```

Mọi chi tiết "chân nào, bus nào, địa chỉ nào" nằm trong **một file board** duy nhất (hoặc device tree với Zephyr/Linux). Đổi revision phần cứng chỉ đổi file đó.

## Những sai lầm khiến HAL thành gánh nặng

- **Bọc từng thanh ghi một:** HAL chỉ là SDK của hãng đổi tên, không trừu tượng hoá gì cả.
- **HAL quá tổng quát:** cố hỗ trợ mọi tính năng của mọi chip, interface phình to và khó dùng. Chỉ trừu tượng hoá những gì sản phẩm cần.
- **Lộ hành vi đặc thù** (ví dụ ngắt chạy ở ngữ cảnh nào) mà không ghi trong tài liệu, cài đặt mới hoạt động khác cài đặt cũ.
- **Bỏ qua hiệu năng:** HAL gọi qua nhiều lớp con trỏ hàm cho mỗi byte. Thiết kế API theo khối (buffer), không theo byte.

## Khi nào dùng HAL có sẵn

Zephyr, ESP-IDF, mbed và Linux đã có mô hình driver hoàn chỉnh. Nếu bạn dùng chúng, hãy viết driver theo **mô hình của framework** thay vì đặt thêm một HAL riêng lên trên — xem bài [Zephyr cho người đến từ Embedded Linux](/posts/zephyr-rtos-cho-nguoi-den-tu-embedded-linux/).

## Kết

HAL tốt là một lớp mỏng, ổn định, có tài liệu, và chỉ trừu tượng hoá những gì sản phẩm cần. Đầu tư vào nó lúc đầu tốn vài ngày; lần đầu phải đổi chip, nó trả lại vài tuần.
