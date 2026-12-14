---
title: 'Mutual TLS for IoT devices: one identity per device'
description: 'Why a shared username/password is not enough, how two-way TLS handshakes work, issuing certificates in production, storing private keys safely and rotating certificates.'
---

Many early IoT products connected to the cloud with a single shared username/password embedded in the firmware. One person extracting the firmware from one device was enough to impersonate every device. Mutual TLS (mTLS) solves this: **each device has its own certificate and private key**, and the cloud authenticates the device just as the device authenticates the cloud.

## The two-way handshake

```mermaid
sequenceDiagram
  participant D as Device
  participant S as Cloud (MQTT broker)
  D->>S: ClientHello
  S-->>D: ServerHello + server certificate
  D->>D: Verify the server certificate with the embedded Root CA
  S-->>D: CertificateRequest
  D->>S: Device certificate
  D->>S: CertificateVerify (signed with the device private key)
  S->>S: Verify the device certificate chain + signature
  D->>S: Finished
  S-->>D: Finished
  Note over D,S: Encrypted channel, and both sides are sure of each other's identity
```

The device's private key **never leaves the device**; it is only used to sign in the CertificateVerify step.

## The certificate tree

```mermaid
flowchart TD
  ROOT["Root CA (offline, in a safe / HSM)"]
  ROOT --> ICA1["Intermediate CA: production line 1"]
  ROOT --> ICA2["Intermediate CA: production line 2"]
  ICA1 --> D1["Device certificate SN 000123"]
  ICA1 --> D2["Device certificate SN 000124"]
  ICA2 --> D3["Device certificate SN 100001"]
```

- The **Root CA** stays offline; it is only used to sign intermediate CAs.
- **Intermediate CAs** per production line or factory: if one factory's key leaks, only that intermediate needs to be revoked.
- The device certificate contains the **serial number / device ID** in the Subject or SAN, so the cloud can map a connection to a device in its database.

## Issuing certificates in production

1. The device generates its key pair **on the chip itself** (ideally inside a secure element or the SoC's secure area).
2. The production station reads a **CSR** (certificate signing request) from the device.
3. The CSR goes to a signing service (with an HSM); the certificate is written back to the device.
4. The serial ↔ certificate link is recorded in the device management system.

This way the private key never appears on a computer in the factory.

## Storing the private key safely

| Where | Protection level |
|---|---|
| A file in the filesystem | Low: readable with root access or by desoldering the flash |
| A partition encrypted with an SoC key | Medium |
| TrustZone / TEE | High |
| Secure element (ATECC608, SE050...) or TPM | Very high: the key cannot be extracted |

With a secure element, the TLS library (mbedTLS, OpenSSL via an engine/provider) asks the chip to sign instead of reading the key into RAM. See also [cryptography on embedded devices](/en/posts/crypto-tren-thiet-bi-nhung/).

## Long-term operations

- **Certificate lifetime:** a device lives 10 years; the certificate must last that long or be renewed automatically over an authenticated channel.
- **Revocation:** the cloud keeps a list of blocked devices (stolen, returned) and refuses their connections, rather than relying on CRL/OCSP on the device.
- **Rotating the server's Root CA:** embed more than one Root CA in the firmware so you can switch without every device losing its connection.
- **System clock:** TLS needs the correct time to check certificate validity; handle a freshly powered device that has no NTP yet.

## Cost on small devices

- A handshake with ECDSA P-256 is much faster and lighter than RSA 2048 on an MCU.
- **Session resumption** lets a device reconnect after a network drop without a full handshake.
- Configure mbedTLS to enable only the cipher suites you use, to save Flash and RAM.

## Wrapping up

mTLS turns every device into a distinct identity that can be verified, tracked and revoked. The hard part is not the TLS code but the **process**: generating keys in production, protecting the CA, and planning certificate operations for the whole product lifetime.
