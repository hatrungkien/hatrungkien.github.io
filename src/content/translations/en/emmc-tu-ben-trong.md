---
title: 'eMMC from the inside: boot/RPMB partitions, EXT_CSD and lifetime'
description: 'eMMC is more than "a disk": the FTL, write amplification, hardware partitions, and how to measure how fast your software is wearing it out.'
---

On most Embedded Linux devices, the eMMC holds everything: bootloader, kernel, rootfs, user data. From Linux's point of view it is just `/dev/mmcblk0`. But treating it like a PC hard drive is the fastest way to have a device die after a year or two. This post complements [debugging kernel panics and eMMC failures](/en/posts/debug-kernel-panic-va-loi-emmc/), going deeper into the chip itself.

## eMMC = NAND flash + a controller

Inside there is NAND flash and a small controller running **FTL** (Flash Translation Layer) firmware. The FTL handles what raw NAND forces software to do itself:

- Mapping logical addresses → physical locations.
- **Wear leveling**: spreading writes so no block wears out first.
- Bad block management, ECC, garbage collection.

NAND characteristics: **written by page** (a few KB up to 16 KB), **erased by block** (hundreds of KB to a few MB), and each block survives a limited number of erase cycles (TLC fewer than MLC, MLC fewer than SLC).

### Write amplification

Writing a 100-byte update to a file does not mean the flash writes only 100 bytes. The filesystem writes a journal + metadata, and the FTL may have to copy a whole page and later garbage-collect a whole block. The ratio "bytes actually written to NAND / bytes written by the application" can be very large for **small, random writes with fsync**.

```mermaid
flowchart LR
  HOST["SoC: MMC host controller"] -- "CMD, CLK, DAT0-7" --> CTRL
  subgraph EMMC["eMMC chip"]
    CTRL["Controller: FTL, ECC, wear leveling, bad blocks"] --> NAND["NAND flash"]
  end
```


## Hardware partitions

eMMC has several areas separated at the hardware level, not by a GPT partition table:

| Area | Used for |
|---|---|
| `mmcblk0boot0`, `mmcblk0boot1` | Bootloader; can be write-locked permanently or until the next power cycle |
| `mmcblk0rpmb` | Replay Protected Memory Block — reads/writes authenticated with an HMAC key |
| User area (`mmcblk0`) | Regular GPT/MBR: rootfs A/B, data... |
| General purpose (optional) | Separate areas, can be configured as enhanced |

```bash
# Linux protects boot partitions as read-only by default
echo 0 > /sys/block/mmcblk0boot0/force_ro
dd if=u-boot.img of=/dev/mmcblk0boot0
echo 1 > /sys/block/mmcblk0boot0/force_ro

# Boot from boot0, enable ACK
mmc bootpart enable 1 1 /dev/mmcblk0
```

**RPMB** is particularly useful for security: storing a version counter for firmware anti-rollback, or data that must not be overwritten with an old copy — every write carries a counter and an HMAC, so an attacker cannot "write back an old value". It is usually accessed through OP-TEE.

> Note: programming the RPMB key and configuring the enhanced area are **one-time** operations — only do them in a verified factory process.

```mermaid
flowchart LR
  subgraph EMMC["eMMC"]
    B1["boot0"]
    B2["boot1"]
    R["RPMB (authenticated, replay-protected)"]
    U["User area: GPT, rootfs A/B, data"]
  end
```


## Reading health from EXT_CSD

```bash
mmc extcsd read /dev/mmcblk0 | grep -iE 'life|eol'
```

- `DEVICE_LIFE_TIME_EST_TYP_A` / `TYP_B`: estimated lifetime used for two kinds of memory area (usually SLC and MLC/TLC). `0x01` = 0–10%, `0x02` = 10–20%, ..., `0x0A` = 90–100%, `0x0B` = exceeded.
- `PRE_EOL_INFO`: `0x01` normal, `0x02` warning (many reserve blocks consumed), `0x03` urgent.

This is invaluable telemetry: send it to the server regularly and compare across firmware versions. If the lifetime figures start climbing much faster after an update, you know immediately that something is writing too much.

## Measuring actual writes

```bash
# column 7 (sectors written) in /sys/block/mmcblk0/stat, 512 bytes per sector
awk '{print $7*512/1024/1024 " MiB written"}' /sys/block/mmcblk0/stat

# which process is writing
iotop -o -a
```

Measure over 24 hours of normal operation, multiply by the number of years the product must live, and compare with the TBW (total bytes written) the eMMC manufacturer specifies — with a large safety margin because of write amplification.

## Changes that make eMMC last

1. **A read-only rootfs** (squashfs) — it never wears out, and as a bonus it cannot be corrupted by power loss.
2. **Log to RAM** (tmpfs, journald `Storage=volatile`), and only push to flash on errors or when sending to the server.
3. **`noatime`** on every writable partition.
4. **Batch database writes**: SQLite WAL, many changes in one transaction, and don't write device state every time it changes.
5. **No swap** on eMMC.
6. **Write files with a safe pattern** — see [writing data safely across power loss](/en/posts/ghi-du-lieu-an-toan-khi-mat-dien/).

## When the eMMC already shows signs of failure

Symptoms: `mmc0: timeout waiting for hardware interrupt`, I/O errors in `dmesg`, ext4 remounting itself read-only, unusually slow boots. What can software do at this point?

- Switch to a "minimal writes" mode and report to the server.
- Prioritise keeping the ability to receive OTA updates and send logs.
- For signal problems (not wear), try a lower bus speed mode (HS200 → HS52) in the device tree to check.

## Wrapping up

eMMC is a component whose **lifetime is measured in bytes written**. Embedded software engineers are responsible for that number more than anyone else on the project.
