---
title: 'systemd on embedded devices: services, watchdogs and boot order'
description: 'Writing unit files for product services, Restart and rate limiting, watchdog integration with sd_notify, cgroup resource limits and measuring boot time.'
---

On a smart home hub or gateway running Linux, the product's applications are processes that live for the whole life of the device. systemd gives you what used to require hand-written shell scripts: dependency-ordered startup, automatic restart on crash, a software watchdog, RAM/CPU limits and centralised logging.

## Boot order through dependencies

```mermaid
flowchart LR
  A["local-fs.target"] --> B["data.mount (data partition)"]
  B --> C["config-migrate.service (oneshot)"]
  N["network-online.target"] --> E["mqtt-bridge.service"]
  C --> D["device-manager.service"]
  D --> E
  D --> F["automation.service"]
  E --> G["multi-user.target"]
  F --> G
```

- `After=` sets ordering; `Requires=`/`Wants=` set dependencies. They are different things and usually go together.
- The configuration migration service is `Type=oneshot`; the other services start only if it succeeds.

## A unit file for a product service

```ini
# /lib/systemd/system/device-manager.service
[Unit]
Description=Device manager (Zigbee/BLE)
Requires=config-migrate.service
After=config-migrate.service data.mount

[Service]
Type=notify
ExecStart=/usr/bin/device-manager --config /data/dm.json
Restart=on-failure
RestartSec=2
WatchdogSec=30
User=dm
Group=dm
SupplementaryGroups=dialout
MemoryMax=64M
CPUQuota=40%
ProtectSystem=strict
ReadWritePaths=/data/dm
NoNewPrivileges=yes

[Install]
WantedBy=multi-user.target
```

A few important points:

- **`Type=notify`**: the service reports "ready" itself with `sd_notify(READY=1)`, so dependent services start only when it really is ready.
- **`User=`, `ProtectSystem=`, `NoNewPrivileges=`**: do not run everything as root. A vulnerability in one service then has a limited blast radius.
- **`MemoryMax=`**: a leaking service gets killed and restarted instead of dragging the whole system into OOM.

## Restart and rate limiting

```ini
[Unit]
StartLimitIntervalSec=300
StartLimitBurst=5
OnFailure=collect-crash@%n.service
```

If the service crashes 5 times within 5 minutes, systemd stops retrying and triggers a crash-report collection service. Without this limit, a service that crashes on startup loops forever, logging constantly and wearing out the flash.

## Software watchdog with sd_notify

```mermaid
sequenceDiagram
  participant S as systemd
  participant D as device-manager
  participant HW as Hardware watchdog
  D->>S: READY=1
  loop every 10 s (≤ WatchdogSec/2)
    D->>D: check event loop, queues, radio connection
    D->>S: WATCHDOG=1
  end
  Note over D: event loop hangs
  S->>S: no WATCHDOG=1 for more than 30 s
  S->>D: SIGABRT → core dump → restart
  S->>HW: systemd itself kicks /dev/watchdog (RuntimeWatchdogSec)
```

As I wrote in [designing a watchdog properly](/en/posts/thiet-ke-watchdog-dung-cach/): only send `WATCHDOG=1` when **the important components really are healthy**, not from a separate thread just to "keep systemd happy".

One level down, `RuntimeWatchdogSec=` in `/etc/systemd/system.conf` makes systemd kick the hardware watchdog — if systemd itself (PID 1) hangs, the board resets.

## Logs: journald on flash

- `Storage=volatile`, or cap `SystemMaxUse=`, so logs do not fill the data partition.
- Send important logs (crashes, connection errors) to a server instead of keeping everything on the device.
- `journalctl -u device-manager -b -1` shows the logs of the previous boot — very useful when investigating an unexpected reset.

## Measuring and optimising boot time

```bash
systemd-analyze                     # total time: firmware, loader, kernel, userspace
systemd-analyze blame               # which services are slowest
systemd-analyze critical-chain      # the dependency chain that determines boot time
systemd-analyze plot > boot.svg     # timeline chart of every unit
```

Good ways to shorten boot: remove unused services, move non-urgent work after `multi-user.target` (or onto a timer), and avoid `network-online.target` for services that do not really need the network.

## Wrapping up

systemd does a lot of what Linux firmware needs: ordered startup, self-healing, isolation and resource limits. Taking the time to write careful unit files is one of the cheapest investments in product stability.
