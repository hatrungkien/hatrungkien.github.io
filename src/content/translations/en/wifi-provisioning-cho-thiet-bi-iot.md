---
title: "Wi-Fi provisioning: getting an IoT device online before users give up"
description: 'Comparing SoftAP, BLE provisioning and QR codes; the device claim flow with the cloud; handling wrong passwords and 5 GHz networks; and steps that raise the setup success rate.'
---

For users, the first experience with a smart home device is the setup screen. If getting the device onto Wi-Fi fails, every other feature is meaningless. Provisioning is a problem for the firmware, the app and the cloud all at once.

## Three common approaches

| Approach | Pros | Cons |
|---|---|---|
| **SoftAP** — the device runs its own Wi-Fi network and the phone joins it | No BLE needed | Users must switch Wi-Fi networks on the phone; iOS/Android often switch back to the old network |
| **BLE** — the app sends the configuration over BLE | Smoothest; the device can report status in real time | The device needs a BLE radio |
| **QR code / setup code** — combined with one of the above | Identifies the device and carries an initial key securely | Labels must be printed on the production line |

## The BLE provisioning flow

```mermaid
sequenceDiagram
  participant U as User
  participant A as App
  participant D as Device
  participant C as Cloud
  U->>A: Scan the QR code on the device
  A->>D: Connect over BLE, authenticate with the code from the QR
  D-->>A: List of Wi-Fi networks it can see
  U->>A: Pick a network, enter the password
  A->>D: SSID + password (encrypted)
  D->>D: Join Wi-Fi
  D-->>A: Progress: joined AP → got IP → reached cloud
  A->>C: Request a claim token for the account
  C-->>A: Token
  A->>D: Token
  D->>C: Register with the device certificate + token
  C-->>A: The device now belongs to the account
```

Two things make the experience much better:

- **The device scans Wi-Fi and sends the list** to the app, instead of the user typing the network name.
- **Detailed progress reporting** for each step, so the app can show a specific error instead of "Failed, try again".

## Device states during provisioning

```mermaid
stateDiagram-v2
  [*] --> Unprovisioned
  Unprovisioned --> Advertising: button press / first power-on
  Advertising --> Receiving: app connected and authenticated
  Receiving --> Joining: SSID + password received
  Joining --> Receiving: wrong password / AP not found (specific error)
  Joining --> Claiming: got an IP, cloud reachable
  Claiming --> Provisioned: cloud confirms
  Claiming --> Receiving: token expired
  Advertising --> Unprovisioned: 10 minutes elapsed
  Provisioned --> [*]
```

## Common failures and how to handle them

- **Wrong password**: distinguish an authentication failure (the 4-way handshake fails) from not finding the AP — two different messages for the user.
- **5 GHz networks**: many modules support only 2.4 GHz. Show only networks the device can see, and explain when the user only has a 5 GHz network.
- **Captive portals and enterprise networks (WPA2-Enterprise)**: say clearly that they are not supported instead of failing silently.
- **Slow DHCP, broken DNS, routers blocking ports**: the device needs sensible timeouts for each step and reports which step failed.
- **Wrong system time** breaks TLS (certificate "not yet valid"): sync NTP before connecting to the cloud, or tolerate a reasonable skew.

## Security

- **Encrypt the Wi-Fi credentials** sent over BLE/SoftAP, using a key derived from the code in the QR (for example with a PAKE protocol such as SPAKE2+, the model Matter also uses).
- **Store the Wi-Fi password** in protected storage and never print it to logs.
- **Short-lived claim tokens** so a device cannot be assigned to someone else's account by mistake.
- Provide a clear **reset to unprovisioned** (hold the button), wiping configuration and the account link.

## Measure to improve

Collect (anonymously) the outcome of each provisioning step: what percentage fails at joining the AP, at DHCP, at the cloud. A funnel chart from real data points to the step that needs work better than any debate.

## Wrapping up

Provisioning happens only once per device, but it decides the first impression and the number of support calls. Treat it as a main feature: a clear state machine, specific error messages and data to improve it.
