---
title: 'Device tree và platform driver: từ một node DTS đến /dev của bạn'
description: 'Viết một platform driver Linux nhỏ lấy GPIO, IRQ và thanh ghi từ device tree, dùng devm_* và expose qua sysfs — kèm cách debug khi probe không chạy.'
date: 2026-05-03
tags: ['embedded-linux', 'kernel']
---

Khi port Linux lên board mới, phần lớn công việc không phải viết driver mà là **mô tả phần cứng** trong device tree để driver có sẵn tìm thấy nó. Nhưng sớm muộn bạn sẽ gặp một chip hoặc khối logic riêng của sản phẩm mà kernel không có driver. Bài này đi qua toàn bộ con đường từ node DTS đến driver chạy được.

## Device tree: mô tả, không phải cấu hình

Device tree trả lời câu hỏi *"trên board này có gì và nối vào đâu?"*. Ví dụ một khối điều khiển LED có thanh ghi riêng, một chân GPIO enable và một ngắt:

```dts
/ {
    status_led: led-controller@ff100000 {
        compatible = "mycompany,status-led";
        reg = <0x0 0xff100000 0x0 0x1000>;
        interrupts = <GIC_SPI 42 IRQ_TYPE_LEVEL_HIGH>;
        enable-gpios = <&gpio1 5 GPIO_ACTIVE_HIGH>;
        mycompany,default-brightness = <128>;
        status = "okay";
    };
};
```

- `compatible`: chuỗi để kernel tìm driver khớp. Quy ước `"vendor,device"`.
- `reg`: vùng thanh ghi (số ô địa chỉ/kích thước theo `#address-cells`/`#size-cells` của node cha).
- `*-gpios`, `interrupts`, `clocks`: tài nguyên, tham chiếu tới controller qua phandle.
- Thuộc tính riêng của vendor có tiền tố `vendor,`.

Viết **binding** (file YAML trong `Documentation/devicetree/bindings`) nếu bạn định upstream hoặc muốn `dt_binding_check` kiểm tra DTS.

```mermaid
flowchart LR
  DTS["board.dts + .dtsi"] --> DTC["dtc"]
  DTC --> DTB["board.dtb"]
  DTB --> UB["Bootloader nạp DTB"]
  UB --> K["Kernel tạo platform device"]
  K --> M{"compatible khớp driver?"}
  M -->|"có"| PR["probe() chạy"]
  M -->|"không"| W["Thiết bị chờ driver"]
```


## Platform driver tối giản

```c
#include <linux/module.h>
#include <linux/platform_device.h>
#include <linux/of.h>
#include <linux/io.h>
#include <linux/gpio/consumer.h>
#include <linux/interrupt.h>

struct sled {
    void __iomem *base;
    struct gpio_desc *en;
    u32 brightness;
};

static irqreturn_t sled_irq(int irq, void *data)
{
    struct sled *s = data;
    writel(0x1, s->base + 0x08);          /* ack */
    return IRQ_HANDLED;
}

static ssize_t brightness_show(struct device *dev, struct device_attribute *a, char *buf)
{
    struct sled *s = dev_get_drvdata(dev);
    return sysfs_emit(buf, "%u\n", s->brightness);
}

static ssize_t brightness_store(struct device *dev, struct device_attribute *a,
                                const char *buf, size_t len)
{
    struct sled *s = dev_get_drvdata(dev);
    u32 v;
    if (kstrtou32(buf, 0, &v) || v > 255)
        return -EINVAL;
    s->brightness = v;
    writel(v, s->base + 0x04);
    return len;
}
static DEVICE_ATTR_RW(brightness);

static struct attribute *sled_attrs[] = { &dev_attr_brightness.attr, NULL };
ATTRIBUTE_GROUPS(sled);

static int sled_probe(struct platform_device *pdev)
{
    struct device *dev = &pdev->dev;
    struct sled *s;
    int irq, ret;

    s = devm_kzalloc(dev, sizeof(*s), GFP_KERNEL);
    if (!s)
        return -ENOMEM;

    s->base = devm_platform_ioremap_resource(pdev, 0);
    if (IS_ERR(s->base))
        return PTR_ERR(s->base);

    s->en = devm_gpiod_get(dev, "enable", GPIOD_OUT_HIGH);
    if (IS_ERR(s->en))
        return dev_err_probe(dev, PTR_ERR(s->en), "enable gpio\n");

    irq = platform_get_irq(pdev, 0);
    if (irq < 0)
        return irq;
    ret = devm_request_irq(dev, irq, sled_irq, 0, dev_name(dev), s);
    if (ret)
        return ret;

    s->brightness = 128;
    of_property_read_u32(dev->of_node, "mycompany,default-brightness", &s->brightness);
    writel(s->brightness, s->base + 0x04);

    platform_set_drvdata(pdev, s);
    return 0;
}

static const struct of_device_id sled_of_match[] = {
    { .compatible = "mycompany,status-led" },
    { }
};
MODULE_DEVICE_TABLE(of, sled_of_match);

static struct platform_driver sled_driver = {
    .probe = sled_probe,
    .driver = {
        .name = "status-led",
        .of_match_table = sled_of_match,
        .dev_groups = sled_groups,
    },
};
module_platform_driver(sled_driver);
MODULE_LICENSE("GPL");
```

Những điểm đáng chú ý:

- **`devm_*`**: tài nguyên tự giải phóng khi probe thất bại hoặc driver bị gỡ — không cần viết đường cleanup bằng tay, ít leak hơn hẳn.
- **`dev_err_probe`**: xử lý đúng `-EPROBE_DEFER` (khi GPIO controller chưa sẵn sàng, kernel sẽ thử probe lại sau) và không spam log.
- **`.dev_groups`**: tạo sysfs attribute cùng lúc với thiết bị, tránh race với udev.
- Ưu tiên **subsystem có sẵn** khi phù hợp: ví dụ này thực tế nên đăng ký với LED subsystem (`devm_led_classdev_register`) để có `/sys/class/leds/...` chuẩn. Mình dùng sysfs thô ở đây chỉ để minh hoạ.

## Khi probe không chạy

1. Node có thực sự trong DTB đang chạy không?
   ```bash
   ls /proc/device-tree/ | grep led-controller
   dtc -I fs -O dts /proc/device-tree 2>/dev/null | less
   ```
2. Thiết bị đã được tạo chưa? `ls /sys/bus/platform/devices/ | grep ff100000`
3. Driver đã được nạp chưa và có khớp `compatible` không? `ls /sys/bus/platform/drivers/status-led/`
4. Probe bị defer? `cat /sys/kernel/debug/devices_deferred`
5. Bật log của driver lúc chạy:
   ```bash
   echo 'module status_led +p' > /sys/kernel/debug/dynamic_debug/control
   ```

Lỗi hay gặp nhất mình từng thấy: sửa `.dts` nhưng bootloader vẫn nạp **DTB cũ**; sai chính tả `compatible`; node cha có `status = "disabled"`.

```mermaid
flowchart TD
  A["probe() không chạy"] --> B{"Node có status = okay?"}
  B -->|"không"| B1["Sửa status trong DTS"]
  B -->|"có"| C{"compatible khớp of_match_table?"}
  C -->|"không"| C1["Sửa chuỗi compatible"]
  C -->|"có"| D{"Driver được build và load?"}
  D -->|"không"| D1["Kiểm tra Kconfig, modprobe"]
  D -->|"có"| E{"Deferred probe?"}
  E -->|"có"| E1["Xem /sys/kernel/debug/devices_deferred"]
```


## Overlay cho biến thể phần cứng

Cùng một bo mạch chủ, nhiều biến thể (có/không có module 4G, khác loại màn hình)? Dùng **device tree overlay** (`.dtbo`) được bootloader áp lên DTB gốc dựa trên ID phần cứng, thay vì duy trì nhiều bản DTS gần giống nhau.

## Kết

Device tree tách *phần cứng là gì* khỏi *driver làm gì*. Nắm vững nó, phần lớn công việc port board trở thành chỉnh sửa mô tả — và khi cần viết driver, khung `platform_driver` + `devm_*` giúp bạn tập trung vào logic thay vì quản lý tài nguyên.
