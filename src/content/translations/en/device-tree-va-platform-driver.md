---
title: 'Device tree and platform drivers: from a DTS node to your /dev'
description: 'Writing a small Linux platform driver that takes its GPIO, IRQ and registers from the device tree, using devm_* and exposing itself through sysfs — plus how to debug when probe never runs.'
---

When porting Linux to a new board, most of the work is not writing drivers but **describing the hardware** in the device tree so existing drivers can find it. Sooner or later, though, you will meet a chip or a product-specific logic block that the kernel has no driver for. This post walks the whole path from a DTS node to a working driver.

## Device tree: a description, not configuration

The device tree answers *"what is on this board and where is it connected?"*. For example, an LED controller block with its own registers, an enable GPIO and an interrupt:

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

- `compatible`: the string the kernel uses to find a matching driver. Convention: `"vendor,device"`.
- `reg`: the register region (the number of address/size cells follows the parent node's `#address-cells`/`#size-cells`).
- `*-gpios`, `interrupts`, `clocks`: resources, referring to their controllers by phandle.
- Vendor-specific properties carry a `vendor,` prefix.

Write a **binding** (a YAML file in `Documentation/devicetree/bindings`) if you intend to upstream, or want `dt_binding_check` to validate your DTS.

```mermaid
flowchart LR
  DTS["board.dts + .dtsi"] --> DTC["dtc"]
  DTC --> DTB["board.dtb"]
  DTB --> UB["Bootloader loads the DTB"]
  UB --> K["Kernel creates a platform device"]
  K --> M{"compatible matches a driver?"}
  M -->|"yes"| PR["probe() runs"]
  M -->|"no"| W["Device waits for a driver"]
```


## A minimal platform driver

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

Points worth noting:

- **`devm_*`**: resources are released automatically when probe fails or the driver is removed — no hand-written cleanup paths, and far fewer leaks.
- **`dev_err_probe`**: handles `-EPROBE_DEFER` correctly (when the GPIO controller is not ready yet, the kernel retries probe later) and does not spam the log.
- **`.dev_groups`**: creates the sysfs attributes together with the device, avoiding a race with udev.
- Prefer an **existing subsystem** when it fits: in practice this example should register with the LED subsystem (`devm_led_classdev_register`) to get a standard `/sys/class/leds/...`. I use raw sysfs here only for illustration.

## When probe does not run

1. Is the node really in the DTB that is running?
   ```bash
   ls /proc/device-tree/ | grep led-controller
   dtc -I fs -O dts /proc/device-tree 2>/dev/null | less
   ```
2. Has the device been created? `ls /sys/bus/platform/devices/ | grep ff100000`
3. Is the driver loaded, and does `compatible` match? `ls /sys/bus/platform/drivers/status-led/`
4. Is probe deferred? `cat /sys/kernel/debug/devices_deferred`
5. Turn on the driver's logs at runtime:
   ```bash
   echo 'module status_led +p' > /sys/kernel/debug/dynamic_debug/control
   ```

The most common mistakes I have seen: editing the `.dts` while the bootloader still loads the **old DTB**; a typo in `compatible`; a parent node with `status = "disabled"`.

```mermaid
flowchart TD
  A["probe() does not run"] --> B{"Node has status = okay?"}
  B -->|"no"| B1["Fix status in the DTS"]
  B -->|"yes"| C{"compatible matches of_match_table?"}
  C -->|"no"| C1["Fix the compatible string"]
  C -->|"yes"| D{"Driver built and loaded?"}
  D -->|"no"| D1["Check Kconfig, modprobe"]
  D -->|"yes"| E{"Deferred probe?"}
  E -->|"yes"| E1["See /sys/kernel/debug/devices_deferred"]
```


## Overlays for hardware variants

One mainboard, several variants (with or without a 4G module, different screens)? Use **device tree overlays** (`.dtbo`) that the bootloader applies to the base DTB based on a hardware ID, instead of maintaining several nearly identical DTS files.

## Wrapping up

The device tree separates *what the hardware is* from *what the driver does*. Master it and most board-porting work becomes editing descriptions — and when you do need to write a driver, the `platform_driver` + `devm_*` framework lets you focus on logic instead of resource management.
