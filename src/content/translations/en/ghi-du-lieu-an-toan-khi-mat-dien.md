---
title: 'Writing data safely across power loss: write-temp, fsync, rename and more'
description: 'Why config files get corrupted after a power cut, the atomic write pattern on Linux, SQLite WAL, and how to store configuration in MCU flash.'
---

Home appliances and smart home devices have no "Shut down" button. Users pull the plug, breakers trip, the neighbourhood loses power — at any moment, including while software is writing a config file. A corrupted config file can stop the device from booting or wipe all of the user's settings. These are the patterns I use to keep that from happening.

## Why do files get corrupted?

```c
FILE *f = fopen("/data/config.json", "w");   /* the file is truncated to 0 bytes RIGHT HERE */
fwrite(json, 1, len, f);                    /* the data sits in libc's buffer */
fclose(f);                                  /* the data is in the kernel page cache, not yet on flash */
```

A power cut at any point after `fopen` can leave an empty file, or a file with partial data. Even after `fclose`, the data may stay in RAM for several seconds.

## The standard pattern: write temp → fsync → rename → fsync the directory

```c
int save_atomic(const char *dir, const char *name, const void *buf, size_t len)
{
    char tmp[256], dst[256];
    snprintf(tmp, sizeof tmp, "%s/.%s.tmp", dir, name);
    snprintf(dst, sizeof dst, "%s/%s", dir, name);

    int fd = open(tmp, O_WRONLY | O_CREAT | O_TRUNC | O_CLOEXEC, 0644);
    if (fd < 0) return -1;
    if (write_all(fd, buf, len) < 0 || fsync(fd) < 0) { close(fd); unlink(tmp); return -1; }
    close(fd);

    if (rename(tmp, dst) < 0) { unlink(tmp); return -1; }   /* atomic on the same filesystem */

    int dfd = open(dir, O_RDONLY | O_DIRECTORY | O_CLOEXEC);
    if (dfd >= 0) { fsync(dfd); close(dfd); }              /* make the rename durable */
    return 0;
}
```

- `rename()` replaces the target file **atomically**: after a power cut you see either the intact old file or the intact new file, never half of each.
- `fsync(fd)` before `rename` ensures the new file's content has reached storage before it "becomes" the real file.
- `fsync` on the directory ensures the rename itself is durable.
- The temporary file must be on the **same filesystem** as the target.

```mermaid
sequenceDiagram
  participant App
  participant FS as Filesystem
  participant Flash
  App->>FS: write(config.tmp)
  App->>FS: fsync(config.tmp)
  FS->>Flash: New file data
  App->>FS: rename(config.tmp → config.json)
  App->>FS: fsync(directory)
  FS->>Flash: Metadata (rename)
  Note over App,Flash: Power lost at any step: the old file or the new one survives, never a half-written one
```


## One more layer: checksums and a backup copy

Storage hardware can be wrong too (failing flash, bit errors). For critical data:

- Store a **CRC32 or SHA-256** and a format **version** in the file.
- Keep **two copies** (`config.json` and `config.json.bak`). When reading: try the main copy; if the checksum is wrong, use the backup and rewrite the main copy.
- Have **safe defaults** for when both are corrupted — the device still boots and lets the user reconfigure it.

## SQLite: use the right mode

SQLite is designed to survive power loss, *if* you don't switch off its protections:

```sql
PRAGMA journal_mode = WAL;
PRAGMA synchronous = NORMAL;   -- with WAL: durable up to the checkpoint, a good balance with flash lifetime
```

- **WAL** allows concurrent reads and writes, and needs fewer fsyncs than rollback journal mode.
- `synchronous = OFF` is faster but can corrupt the database on power loss — don't use it for important data.
- Group many changes into **one transaction**: safer, and it greatly reduces flash writes.

## Filesystems and mount options

- Data partitions use a **journaling** filesystem (ext4) or one designed for flash (f2fs, UBIFS on raw NAND).
- A **read-only** rootfs (squashfs) cannot be corrupted by power loss because it is never written.
- ext4's default (`data=ordered`) ensures metadata never points at garbage data, but it does **not** replace the application's fsync.

## On MCUs: internal flash with no filesystem

MCU flash is erased by sector and has a limited number of erase cycles. Overwriting configuration in place is a double risk: power lost while erasing the sector = everything gone.

Solutions:

- **Two alternating sectors** (A/B): write the new copy to the other sector with a sequence number and a CRC, and only mark it valid once fully written. At boot, pick the valid copy with the highest sequence number.
- **Log-structured key-value storage**: append new records, and when full, compact into a new sector. Zephyr **NVS/ZMS**, ESP-IDF **NVS** and **LittleFS** all do this and are proven — use them instead of writing your own.

```mermaid
flowchart LR
  subgraph A["Sector A"]
    A1["Record seq=41, CRC OK"]
  end
  subgraph B["Sector B"]
    B1["Record seq=42, CRC OK"]
  end
  BOOT["Boot"] --> CHK{"Pick the valid copy with the highest seq"}
  A --> CHK
  B --> CHK
  CHK --> USE["Use seq=42; the next write goes to Sector A"]
```


## Hardware can help

- A brown-out detection circuit (power-fail interrupt) + a capacitor big enough for a few tens of milliseconds: enough to finish a write in progress or save minimal state.
- A sensible brown-out reset threshold: the chip does not keep writing once the voltage is too low.

## Verify by really cutting the power

Theory is not enough. Build a test:

1. A relay controls the device's power, and a script on a PC drives the relay.
2. The device writes config/database continuously.
3. Cut power at a random moment, turn it back on, check integrity over UART/SSH.
4. Repeat **thousands of times**, overnight.

Rare failures (1 in 2,000) only show up this way — and for a product with tens of thousands of devices, 1 in 2,000 happens every day.

## Wrapping up

Power loss is not an exceptional case — it is a normal operating state for an embedded device. Design every write with the question: *"If the power goes off right after this line, what will the next boot see?"*
