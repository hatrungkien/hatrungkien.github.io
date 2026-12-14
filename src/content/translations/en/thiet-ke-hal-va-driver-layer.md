---
title: 'Designing a HAL and driver layer: change chips without rewriting the application'
description: 'Layering firmware, a C HAL interface, drivers for external chips built on a bus interface, per-board configuration, and the mistakes that turn a HAL into a burden.'
---

Chip shortages have hit almost every hardware team. When you have to change the MCU or a sensor midway, a team with well-layered firmware rewrites one thin layer; a team without it edits code everywhere. This is how I organise the HAL and drivers.

## Layers

```mermaid
flowchart TD
  APP["Application: product logic, state machines"]
  SVC["Services: temperature sensing, config storage, connectivity"]
  DRV["External chip drivers: SHT40, W25Q128, LIS3DH"]
  HAL["HAL: i2c, spi, gpio, uart, timer, flash"]
  VEN["Chip vendor SDK / registers"]
  APP --> SVC --> DRV --> HAL --> VEN
  SVC --> HAL
```

The dependency rule: **each layer only calls downwards**, never upwards (it reports upwards through callbacks or events). The application never includes chip vendor headers.

## A HAL interface in C

```c
/* hal/i2c.h */
typedef struct hal_i2c hal_i2c_t;          /* opaque type: details live in the implementation */

int hal_i2c_write_read(hal_i2c_t *bus, uint8_t addr,
                       const uint8_t *tx, size_t tx_len,
                       uint8_t *rx, size_t rx_len,
                       uint32_t timeout_ms);
```

Traits of a good interface:

- **Small but sufficient:** a single `write_read` covers almost every I2C operation.
- **Timeouts and clear error codes** (`-ETIMEDOUT`, `-EIO`, `-ENXIO` when the slave does not ACK).
- **No vendor details leaking out** (no `I2C_HandleTypeDef` in the header).
- **Documented calling context:** can it be called from an ISR? Does it block? Is it thread-safe?

## External chip drivers depend on the interface, not on the MCU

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
    /* ... conversion ... */
    return 0;
}
```

This driver runs on any MCU that implements `hal_i2c`, and **runs in unit tests** with a fake I2C returning canned data — see [unit testing firmware](/en/posts/unit-test-cho-firmware/).

## Per-board configuration

```mermaid
flowchart LR
  B1["board/rev_a.c: I2C1 on PB6/PB7, SHT40 @0x44"] --> INIT["board_init()"]
  B2["board/rev_b.c: I2C2 on PA8/PC9, SHT40 @0x45"] --> INIT
  INIT --> DEVS["Device list: bus + address + interrupt pin"]
  DEVS --> SVC["Services use devices by name/ID"]
```

Every "which pin, which bus, which address" detail lives in **a single board file** (or a device tree with Zephyr/Linux). A hardware revision only changes that file.

## Mistakes that make a HAL a burden

- **Wrapping registers one by one:** the HAL is just the vendor SDK renamed and abstracts nothing.
- **An over-general HAL:** trying to support every feature of every chip makes the interface bloated and awkward. Abstract only what the product needs.
- **Undocumented chip-specific behaviour** (for example which context an interrupt callback runs in), so a new implementation behaves differently from the old one.
- **Ignoring performance:** a HAL that goes through several layers of function pointers per byte. Design block-based (buffer) APIs, not per-byte ones.

## When to use an existing HAL

Zephyr, ESP-IDF, mbed and Linux already have complete driver models. If you use them, write drivers in the **framework's model** instead of putting another HAL of your own on top — see [Zephyr for people coming from Embedded Linux](/en/posts/zephyr-rtos-cho-nguoi-den-tu-embedded-linux/).

## Wrapping up

A good HAL is a thin, stable, documented layer that abstracts only what the product needs. Investing in it up front costs a few days; the first time you have to change chips, it pays back weeks.
