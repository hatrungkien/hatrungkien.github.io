---
title: 'Debugging kernel panics and eMMC failures on embedded devices'
description: 'When a device dies after days of running and leaves no logs behind — how I gather evidence and track down the cause.'
---

The hardest bugs in embedded work are usually not the ones that crash right at boot. They are the ones that **happen after a few days of running, only on some devices, and leave no trace** because the device has already rebooted itself.

I have helped handle a kernel panic incident on a smart home controller and analysed eMMC failures on an AI camera hub. Here is the process I took away from them.

## Step 1: Make the device able to "tell the story"

Without logs, every hypothesis is just a guess. Things that should be in place **before** an incident happens:

- **pstore / ramoops**: keeps the kernel log in a RAM region that survives a warm reboot. After rebooting, read it from `/sys/fs/pstore/`.
- **A hardware watchdog**: a hung device reboots itself instead of sitting there until the user pulls the plug.
- **Bounded logs** sent to the server: the last reboot reason, uptime, firmware version.

```bash
# Check the log of the previous panic
ls /sys/fs/pstore/
cat /sys/fs/pstore/dmesg-ramoops-0
```

```mermaid
flowchart LR
  P["Kernel panic"] --> RO["ramoops / pstore writes the log to reserved RAM"]
  RO --> RB["Watchdog reset"]
  RB --> BOOT["Reboot"]
  BOOT --> PS["Read /sys/fs/pstore"]
  PS --> UP["Send the log to the server"]
```


## Step 2: Read the call trace systematically

A kernel oops usually tells you:

- The function and offset where the error happened (`PC is at ...`).
- The call trace leading there.
- Which modules are loaded.

Use the `vmlinux` from **exactly** that build (so keep the artifacts of every release) to turn addresses into lines of code:

```bash
./scripts/decode_stacktrace.sh vmlinux < panic.log
# or
aarch64-linux-gnu-addr2line -e vmlinux -f 0xffffff8008123abc
```

## Step 3: Suspect the hardware — but with evidence

Not every panic is caused by code. Some causes I often check:

| Symptom | Suspect |
|-------------|----------|
| I/O errors, filesystem remounted read-only | eMMC worn out or faulty |
| Random panics in many different places | Unstable power / RAM |
| Only happens when hot | Temperature, cooling |
| Always in the same driver | The driver (often third-party) |

## eMMC: the silent device killer

eMMC has a limited number of write cycles. On a device running 24/7, habits that are "harmless" on a PC become very dangerous:

- Continuously writing logs to files.
- SQLite calling `fsync` for every small change.
- Writing temporary files, swap.

Check the wear level:

```bash
mmc extcsd read /dev/mmcblk0 | grep -iE 'life|eol'
```

The two fields to watch are **Device life time estimation** (type A/B) and **Pre EOL information**. If the values climb quickly on a device only a few months old, the software is writing too much.

Ways of reducing writes that I have applied:

1. Log to `tmpfs` or a ring buffer, and only flush to flash when needed.
2. Mount with `noatime`; keep the rootfs read-only.
3. Group many DB writes into a single transaction, and enable WAL.
4. Write important files as *write a temporary file → fsync → rename* so they are not corrupted by power loss.

```mermaid
flowchart TD
  S["Symptoms: I/O error, mmc timeout, read-only filesystem"] --> H{"Read EXT_CSD"}
  H -->|"High life time estimate"| W["Worn flash: reduce writes"]
  H -->|"Pre-EOL warning"| R["Plan a replacement"]
  H -->|"Healthy"| O["Check power, temperature, bus signals"]
```


## Lessons

> Time spent making the device collect its own evidence is always cheaper than guessing after an incident has already happened in the field.

When I face a "cannot reproduce" bug, the first question I ask is no longer "where is the bug?" but **"what information am I missing to know where the bug is?"**.
