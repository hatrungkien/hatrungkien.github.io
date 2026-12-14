---
title: 'Designing OTA for Embedded Linux devices: things I wish I had known sooner'
description: 'A/B partitions, firmware signing, rollback, staged rollout — principles for updating thousands of devices in the field without turning them into bricks.'
---

While building the OTA system for the smart home hub at Lumi, I realised something: **OTA is not a "download a file and overwrite" feature**. It is the only way to fix bugs on devices already sitting in customers' homes. If that path itself breaks, every other bug becomes permanent.

This post collects the principles I took away.

## 1. Assume power loss will happen at the worst possible step

Users pull the plug, breakers trip, 4G drops out halfway — all of it will happen, and always at the moment you least want it. So the design must answer: *"If power is lost right at this line, can the device still boot?"*

The most common and safest approach is **A/B partitions**:

```text
+--------+-----------+-----------+--------+
| boot   | rootfs A  | rootfs B  | data   |
+--------+-----------+-----------+--------+
            ^ running     ^ new version written here
```

1. The device is running from slot A.
2. The new version is written to slot B (the unused slot); A stays intact.
3. After verification, the bootloader is told "try B on the next boot".
4. If B fails to boot several times in a row → the bootloader goes back to A by itself.

As a result, power loss at any step leads to only two outcomes: running the old version or running the new one. There is no "half old, half new" state.

```mermaid
flowchart LR
  subgraph Disk["eMMC"]
    A["Slot A: running rootfs"]
    B["Slot B: new version written"]
    D["Data: user data"]
  end
  DL["Download + verify signature"] --> B
  B --> SW["Switch boot slot to B"]
  SW --> TRY["Trial boot of B"]
  TRY -->|"healthy"| OK["Commit B"]
  TRY -->|"error / out of attempts"| RB["Fall back to A"]
```


## 2. Only "commit" the new version when the system is really healthy

Booting the kernel does not mean the update succeeded. I use a **health check** step after boot:

- The important services (the Zigbee/Z-Wave radio, automations, the cloud connection) are all up.
- The device can reach the server.
- No service is restarting in a loop.

Only when everything passes does the agent mark the new slot as "good". Otherwise the device reboots back into the old version and reports the error to the server. This safeguard has saved me from quite a few sleepless nights.

```mermaid
stateDiagram-v2
  [*] --> Downloading
  Downloading --> Verifying: download complete
  Verifying --> Installing: valid signature
  Verifying --> Failed: bad signature
  Installing --> Rebooting: slot B written
  Rebooting --> Trial: boot B, bootcount++
  Trial --> Committed: health check OK
  Trial --> RolledBack: bootcount over the limit
  Committed --> [*]
  RolledBack --> [*]
  Failed --> [*]
```


## 3. Sign the firmware — no exceptions

An internet-connected device that accepts unsigned firmware lets anyone install software on it. The minimum process:

- The build server signs the update package with a private key (kept off developer machines).
- The device holds the public key in a read-only partition.
- Check the **signature** first, then the **checksum** of each part, and only then write.

## 4. Downloads must be resumable

For devices on 4G or weak WiFi, restarting the download from scratch every time the network drops is the fastest way to never finish updating. Use HTTP Range requests, store the downloaded offset, and check the hash of each chunk.

## 5. Staged rollout: don't update everything at once

However thorough the testing, devices in the field always have configurations you have never seen. I roll out in groups:

| Stage | Share of devices | Condition to continue |
|-----------|----------------|----------------------|
| Internal  | the team's devices | runs fine for a few days |
| Canary    | ~1%            | no increase in crashes/rollbacks |
| Expanded  | ~10%           | metrics still fine   |
| Everyone  | 100%           | —                    |

Along with that, a **stop rollout** button on the server — for when rollbacks rise abnormally.

```mermaid
xychart-beta
  title "Share of devices receiving the new version by day (%)"
  x-axis ["Day 1", "Day 2", "Day 4", "Day 7", "Day 10", "Day 14"]
  y-axis "%" 0 --> 100
  line [1, 1, 10, 25, 50, 100]
```


## 6. User data must never be lost

The rootfs can be replaced, but device configuration, automation rules and schedules cannot. Keep them in a separate `data` partition, and have every new firmware version ship a database **schema migration** that can run several times without damage (idempotent).

## Summary

The short checklist I use whenever I review an OTA design:

- [ ] Power loss at any step → the device still boots.
- [ ] Automatic rollback when the new version is not healthy.
- [ ] Firmware is signed and verified before writing.
- [ ] Downloads are resumable.
- [ ] Staged rollout, with a stop button.
- [ ] User data is kept separate and migrated.

When all the boxes are ticked, OTA becomes a tool that helps the team ship features faster — instead of the button nobody dares to press.
