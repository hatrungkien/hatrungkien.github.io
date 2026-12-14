---
title: 'BLE GATT for firmware developers: services, characteristics and notifications'
description: 'Advertising, connections, GATT server/client, designing services for a product, MTU and throughput, pairing/bonding, and common pitfalls when working with mobile apps.'
---

Bluetooth Low Energy is the most common way for a small device to talk to a phone: initial setup, close-range control, reading sensors. Understanding the GATT model properly helps you design a clean data interface that saves battery and is easy for the app team to work with.

## Lifecycle of a connection

```mermaid
sequenceDiagram
  participant D as Device (Peripheral, GATT server)
  participant P as Phone (Central, GATT client)
  D-->>P: Advertising (name, service UUID, manufacturer data)
  P->>D: Connect request
  P->>D: MTU exchange (e.g. 247 bytes)
  P->>D: Discover services & characteristics
  P->>D: Write CCCD = 0x0001 (enable notifications)
  loop sensor data
    D-->>P: Notification
  end
  P->>D: Write (control command)
  D-->>P: Write response
  P->>D: Disconnect
```

## The GATT model

```mermaid
flowchart TD
  S["Service: Device Control (custom 128-bit UUID)"]
  S --> C1["Characteristic: Status (Read, Notify)"]
  C1 --> D1["CCCD descriptor (enable/disable notify)"]
  S --> C2["Characteristic: Command (Write)"]
  S --> C3["Characteristic: Config (Read, Write, encryption required)"]
  S2["Service: Device Information (0x180A, standard)"]
  S2 --> C4["Firmware Revision (Read)"]
  S2 --> C5["Model Number (Read)"]
```

- A **service** groups related characteristics. Use Bluetooth SIG standard services where they exist (Battery 0x180F, Device Information 0x180A).
- A **characteristic** is a value with properties: Read, Write, Write Without Response, Notify, Indicate.
- The **CCCD** is the descriptor the client writes to enable notify/indicate.

## Designing services for a product

- **One characteristic per clear purpose**; do not cram everything into one shared "pipe" unless you deliberately build your own protocol.
- **A versioned binary format** (first byte is the version) instead of long JSON strings — it saves bandwidth and energy.
- **Notify** for frequently changing data (no acknowledgement needed); **Indicate** when the client must confirm receipt.
- Document **endianness, units and value ranges** in a spec shared with the app team.

## MTU, connection interval and throughput

BLE throughput depends on more parameters than "Bluetooth speed":

| Parameter | Effect |
|---|---|
| ATT MTU | Payload bytes per packet (default 23 → only 20 bytes of data) |
| Data Length Extension | Larger link-layer packets (up to 251 bytes) |
| Connection interval | 7.5 ms – 4 s: short is fast, long saves battery |
| PHY | 1M, 2M (twice as fast), Coded (longer range, slower) |
| Packets per connection event | Depends on the stack and the phone |

For firmware updates over BLE, a larger MTU, the 2M PHY and a short connection interval can speed things up many times over the defaults. Once done, **request a long interval again** to save battery.

## Security: pairing and bonding

- **Just Works** does not protect against man-in-the-middle attacks. If the device has a display or a button, use Passkey or Numeric Comparison.
- **Bonding** stores keys so you do not need to pair again. You need a strategy for when bond storage is full and when the user "forgets the device" on the phone.
- Put sensitive characteristics (Wi-Fi configuration, keys) behind a permission that **requires an encrypted connection**.
- Do not rely on a "secret UUID" for protection — anyone can scan GATT.

## Common pitfalls with mobile apps

- **GATT caching on the phone**: after changing the service layout, the phone keeps using the old one. Use the *Service Changed* characteristic and bump the version.
- **Android and iOS differ** in default MTU, connection timing and limits on simultaneous connections — test on both, across many phone generations.
- **Back-to-back writes without waiting for responses** overflow the stack's queue.
- **Sparse advertising** makes the app find the device slowly; dense advertising drains the battery. Advertise fast for the first 30 seconds after a button press, then slow down.

## Wrapping up

BLE makes it easy to get a working demo but hard to get a product that connects reliably with hundreds of phone models. A clear GATT design, a documented data format, MTU/interval tuning for each phase and testing on many real phones are what make the difference.
