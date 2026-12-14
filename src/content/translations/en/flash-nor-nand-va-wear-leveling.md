---
title: 'NOR, NAND and wear leveling: understand flash so you do not kill it'
description: 'The differences between NOR and NAND, why flash must be erased before writing, bad blocks and ECC, how wear leveling works, and how to estimate the lifetime for your device.'
---

Flash is the storage of almost every embedded device, but its rules are very different from RAM: it must be erased before it is written, it is erased in large blocks, and each block survives only a limited number of erases. Firmware that ignores these rules will wear the flash out before the product's warranty ends.

## NOR and NAND

| | NOR flash | NAND flash |
|---|---|---|
| Access | Random, byte-addressable; code can run in place (XIP) | By page (2–16 KB) |
| Typical capacity | A few MB – a few hundred MB | Hundreds of MB – hundreds of GB |
| Erase endurance | 100,000 cycles | 3,000 – 100,000 (depending on SLC/MLC/TLC) |
| Bad blocks | Practically none | Present from the factory, increasing over time |
| ECC | Usually not needed | Mandatory |
| Used for | Bootloaders, MCU firmware, configuration | Rootfs, data, logs |

eMMC and SD cards are NAND **plus a controller** that handles ECC, bad blocks and wear leveling — see [eMMC from the inside](/en/posts/emmc-tu-ben-trong/). With raw NAND, the operating system (UBI/UBIFS) has to do it.

## The rule: erase whole blocks, write by page

```mermaid
flowchart LR
  subgraph BLK["Erase block 128 KB"]
    P0["Page 0"]
    P1["Page 1"]
    P2["..."]
    P63["Page 63"]
  end
  W["Write: only flips bits 1 → 0, by page"] --> P1
  E["Erase: sets every bit to 1, whole block"] --> BLK
```

To change one byte that has already been written you would in theory have to read the whole block into RAM, erase the block and write everything back. Do that for every update of a configuration variable and that block dies quickly — and a power cut halfway through loses the whole block.

## Wear leveling

The idea: instead of overwriting in place, **write the new data somewhere free** and update a mapping table. All blocks wear evenly.

```mermaid
xychart-beta
  title "Erase count per block after 1 year"
  x-axis ["B0", "B1", "B2", "B3", "B4", "B5", "B6", "B7"]
  y-axis "Erase count" 0 --> 100000
  bar [98000, 1200, 900, 800, 1100, 700, 1000, 950]
  bar [13100, 12900, 13000, 13200, 12800, 13050, 12950, 13000]
```

First series: without wear leveling, the block holding the configuration (B0) is close to the 100,000 limit while the others are nearly new. Second series: the same amount of writing spread evenly — almost 8 times the lifetime.

- **Dynamic wear leveling:** only rotates the blocks being written.
- **Static wear leveling:** also moves rarely-changing data to free up "young" blocks — more effective, more complex.

## Bad blocks and ECC on NAND

- NAND ships with bad blocks marked in the spare area. **Never erase those markers.**
- On every read, ECC (BCH, LDPC) corrects bit errors. When the number of corrected bits nears the limit, the data must be copied to another block (**scrubbing**).
- **Read disturb** and **data retention**: reading too often, or storing data for a long time at high temperature, also increases bit errors.

## Estimating lifetime

```text
Lifetime (years) ≈ (Capacity × Erase cycles) / (Data written per day × WAF × 365)

Example: 64 MB SLC NAND data area, 50,000 cycles, 200 MB written per day, WAF = 3
       = (64 MB × 50,000) / (200 MB × 3 × 365) ≈ 14.6 years
```

**WAF** (write amplification factor) is how many bytes are actually written to flash for each byte the application writes. Small scattered writes, constant `fsync` calls and logs written line by line all push WAF up sharply.

## Practices for firmware

- Use a **filesystem made for flash**: LittleFS (MCU), UBIFS (raw NAND), f2fs or ext4 on eMMC.
- **Batch writes:** buffer logs and configuration in RAM and write periodically or on important changes.
- **Read-only rootfs**, with only the data partition being written.
- **Measure the real amount written** (`/proc/diskstats`, eMMC statistics via `mmc extcsd read`) in long tests, then compute the lifetime.

## Wrapping up

Flash lasts if you respect it: do not overwrite in place, spread writes evenly and batch small writes. Computing the lifetime from measured write volume should be a mandatory step before you finalise a product's storage design.
