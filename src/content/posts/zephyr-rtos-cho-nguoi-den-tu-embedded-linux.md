---
title: 'Zephyr RTOS cho người đến từ Embedded Linux'
description: 'Devicetree, Kconfig, west, workqueue — những khái niệm quen thuộc của Linux xuất hiện trên MCU, và những chỗ khác biệt dễ vấp.'
date: 2026-11-22
tags: ['rtos', 'zephyr']
---

Nếu bạn đã quen Embedded Linux, lần đầu mở một project Zephyr sẽ thấy rất "quen mà lạ": có devicetree, có Kconfig, có `menuconfig`, có subsystem logging và shell. Nhưng bên dưới là một RTOS chạy trên MCU vài trăm KB RAM, không MMU, không process. Bài này ghi lại những điểm mình thấy quan trọng nhất khi chuyển đổi tư duy.

## 1. Workspace và west

Zephyr dùng `west` để quản lý nhiều repo (Zephyr, HAL của hãng chip, module như MCUboot, mbedTLS) — giống `repo` của Android hay layer của Yocto.

```bash
west init -m https://github.com/zephyrproject-rtos/zephyr zp
cd zp && west update
west build -b nrf52840dk/nrf52840 zephyr/samples/basic/blinky -p
west flash
```

Với sản phẩm thật, nên tạo **manifest repo riêng** chứa `west.yml` pin version Zephyr và module. Ứng dụng của bạn là repo chính, Zephyr chỉ là dependency.

## 2. Devicetree: giống Linux, nhưng xử lý lúc build

Đây là khác biệt lớn nhất. Trên Linux, kernel đọc DTB lúc boot và tìm driver khớp `compatible`. Trên Zephyr, devicetree được **biên dịch thành macro C** trong lúc build. Không có parse lúc chạy, không tốn RAM.

```dts
/* app.overlay */
&i2c0 {
    status = "okay";
    bme280: bme280@76 {
        compatible = "bosch,bme280";
        reg = <0x76>;
    };
};
```

```c
static const struct device *dev = DEVICE_DT_GET(DT_NODELABEL(bme280));

if (!device_is_ready(dev)) {
    LOG_ERR("sensor not ready");
    return -ENODEV;
}
```

Hệ quả: lỗi sai devicetree thường hiện ra dưới dạng **lỗi biên dịch khó đọc** kiểu `__device_dts_ord_42 undeclared`. Khi gặp, mở `build/zephyr/zephyr.dts` (devicetree cuối cùng sau khi gộp overlay) và `devicetree_generated.h` để xem node có thực sự `okay` không.

```mermaid
flowchart LR
  DTS["board.dts + overlay của app"] --> GEN["Script build: sinh devicetree_generated.h"]
  YAML["Bindings YAML"] --> GEN
  GEN --> MAC["Macro DT_NODELABEL, DEVICE_DT_GET"]
  MAC --> CODE["Code C: thiết bị được xác định lúc biên dịch"]
```


## 3. Kconfig: bật tính năng, không phải bật driver

`prj.conf` chứa các option Kconfig:

```ini
CONFIG_GPIO=y
CONFIG_I2C=y
CONFIG_SENSOR=y
CONFIG_LOG=y
CONFIG_SHELL=y
```

Nhiều driver tự bật khi node devicetree tương ứng có `status = "okay"` và subsystem cha được bật. Dùng `west build -t menuconfig` để xem phụ thuộc, và `west build -t guiconfig` khi cần tìm option.

## 4. Thread, workqueue và "bottom half"

Zephyr có thread với priority; số **âm** là cooperative (không bị thread khác preempt), số **dương** là preemptible.

Mẫu quen thuộc với dân Linux là workqueue — thay cho bottom-half/tasklet:

```c
static void process_work(struct k_work *w) {
    /* chạy trong ngữ cảnh thread: được sleep, được log */
}
K_WORK_DEFINE(rx_work, process_work);

void uart_isr(const struct device *dev, void *user) {
    /* đọc dữ liệu vào ring buffer, rồi: */
    k_work_submit(&rx_work);
}
```

Quy tắc giống hệt Linux: ISR làm ít nhất có thể, phần còn lại đẩy sang thread.

```mermaid
sequenceDiagram
  participant ISR
  participant WQ as System workqueue
  participant TH as Thread ứng dụng
  ISR->>WQ: k_work_submit(&work)
  ISR-->>ISR: Thoát nhanh
  WQ->>WQ: Chạy work handler (ngữ cảnh thread)
  WQ->>TH: k_msgq_put / k_sem_give
  TH->>TH: Xử lý logic chính
```


## 5. Những subsystem nên dùng ngay từ đầu

- **Logging** với deferred mode: log được đưa vào buffer và in sau, không làm chậm ISR.
- **Shell** qua UART: gõ lệnh đọc sensor, xem thread (`kernel threads`), xem stack (`kernel stacks`) ngay trên thiết bị.
- **Settings + NVS/ZMS**: lưu cấu hình bền vững trên flash, chịu được mất điện.
- **MCUboot + mcumgr**: bootloader có kiểm tra chữ ký và swap ảnh cho OTA.

## 6. Những chỗ dễ vấp

1. **Stack size**: mặc định thường nhỏ. Thread dùng `printf`/log định dạng phức tạp dễ tràn stack. Bật `CONFIG_THREAD_ANALYZER` để đo.
2. **Không có heap mặc định** cho `malloc` lớn — cấu hình `CONFIG_HEAP_MEM_POOL_SIZE` hoặc dùng cấp phát tĩnh (khuyên dùng).
3. **API thay đổi giữa các bản** — pin version và đọc migration guide khi nâng cấp.
4. **Board name** theo hardware model v2 có dạng `board/soc` — sample cũ trên mạng có thể dùng tên cũ.

## Kết

Zephyr mang lại cho MCU những thứ dân Linux đã quen: mô tả phần cứng tách khỏi code, cấu hình tập trung, subsystem chuẩn, và một cộng đồng lớn. Cái giá là learning curve và thời gian build dài hơn so với một project bare-metal. Với sản phẩm cần BLE, networking, OTA an toàn và hỗ trợ nhiều dòng chip, đó là cái giá đáng trả.
