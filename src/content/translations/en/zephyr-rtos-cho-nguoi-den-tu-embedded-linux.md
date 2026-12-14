---
title: 'Zephyr RTOS for people coming from Embedded Linux'
description: 'Devicetree, Kconfig, west, workqueues — familiar Linux concepts showing up on MCUs, and the differences that are easy to trip over.'
---

If you are used to Embedded Linux, opening a Zephyr project for the first time feels "familiar yet strange": there is a devicetree, Kconfig, `menuconfig`, a logging subsystem and a shell. But underneath is an RTOS running on an MCU with a few hundred KB of RAM, no MMU and no processes. This post records the points I found most important when switching mindsets.

## 1. The workspace and west

Zephyr uses `west` to manage several repos (Zephyr, the chip vendors' HALs, modules such as MCUboot and mbedTLS) — similar to Android's `repo` or Yocto layers.

```bash
west init -m https://github.com/zephyrproject-rtos/zephyr zp
cd zp && west update
west build -b nrf52840dk/nrf52840 zephyr/samples/basic/blinky -p
west flash
```

For a real product, create **your own manifest repo** with a `west.yml` that pins the Zephyr and module versions. Your application is the main repo; Zephyr is just a dependency.

## 2. Devicetree: like Linux, but processed at build time

This is the biggest difference. On Linux, the kernel reads the DTB at boot and looks for a driver matching `compatible`. On Zephyr, the devicetree is **compiled into C macros** during the build. No runtime parsing, no RAM cost.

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

The consequence: devicetree mistakes usually show up as **cryptic compile errors** such as `__device_dts_ord_42 undeclared`. When that happens, open `build/zephyr/zephyr.dts` (the final devicetree after merging overlays) and `devicetree_generated.h` to see whether the node is really `okay`.

```mermaid
flowchart LR
  DTS["board.dts + the app's overlay"] --> GEN["Build scripts: generate devicetree_generated.h"]
  YAML["YAML bindings"] --> GEN
  GEN --> MAC["Macros DT_NODELABEL, DEVICE_DT_GET"]
  MAC --> CODE["C code: devices resolved at compile time"]
```


## 3. Kconfig: enabling features, not drivers

`prj.conf` holds Kconfig options:

```ini
CONFIG_GPIO=y
CONFIG_I2C=y
CONFIG_SENSOR=y
CONFIG_LOG=y
CONFIG_SHELL=y
```

Many drivers enable themselves when the matching devicetree node has `status = "okay"` and the parent subsystem is enabled. Use `west build -t menuconfig` to see dependencies, and `west build -t guiconfig` when you need to search for an option.

## 4. Threads, workqueues and the "bottom half"

Zephyr has threads with priorities; **negative** numbers are cooperative (not preempted by other threads), **positive** numbers are preemptible.

The pattern familiar to Linux people is the workqueue — in place of bottom halves/tasklets:

```c
static void process_work(struct k_work *w) {
    /* runs in thread context: may sleep, may log */
}
K_WORK_DEFINE(rx_work, process_work);

void uart_isr(const struct device *dev, void *user) {
    /* read data into a ring buffer, then: */
    k_work_submit(&rx_work);
}
```

The rule is exactly the same as on Linux: the ISR does as little as possible and pushes the rest to a thread.

```mermaid
sequenceDiagram
  participant ISR
  participant WQ as System workqueue
  participant TH as Application thread
  ISR->>WQ: k_work_submit(&work)
  ISR-->>ISR: Return quickly
  WQ->>WQ: Run the work handler (thread context)
  WQ->>TH: k_msgq_put / k_sem_give
  TH->>TH: Main logic
```


## 5. Subsystems worth using from day one

- **Logging** in deferred mode: log messages go into a buffer and are printed later, without slowing ISRs.
- **Shell** over UART: type commands to read sensors, list threads (`kernel threads`) and check stacks (`kernel stacks`) right on the device.
- **Settings + NVS/ZMS**: persistent configuration in flash that survives power loss.
- **MCUboot + mcumgr**: a bootloader with signature checks and image swapping for OTA.

## 6. Easy places to trip

1. **Stack sizes**: the defaults are often small. Threads using `printf`/complex formatted logging easily overflow their stacks. Enable `CONFIG_THREAD_ANALYZER` to measure.
2. **No default heap** for large `malloc`s — configure `CONFIG_HEAP_MEM_POOL_SIZE` or use static allocation (recommended).
3. **APIs change between releases** — pin the version and read the migration guide when upgrading.
4. **Board names** under hardware model v2 look like `board/soc` — older samples online may use the old names.

## Wrapping up

Zephyr brings MCUs what Linux people are used to: hardware descriptions separate from code, centralised configuration, standard subsystems and a large community. The price is a learning curve and longer builds than a bare-metal project. For products that need BLE, networking, secure OTA and support for several chip families, it is a price worth paying.
