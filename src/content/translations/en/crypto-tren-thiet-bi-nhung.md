---
title: 'Crypto on embedded devices: choosing the right algorithm and avoiding the classic mistakes'
description: 'Which AES mode, when you need HMAC, ECC or RSA, where random numbers come from — a practical guide for firmware engineers who are not cryptographers.'
---

I studied Information Technology at the Academy of Cryptography Techniques, and one of the first lessons was: **don't invent your own encryption algorithm**. Working in industry, I would add: *and don't combine standard algorithms in whatever way you think is right*. Most crypto vulnerabilities on devices are not in AES or SHA but in how they are used.

## The big picture

| Goal | Tool |
|---|---|
| Keep data secret | Symmetric encryption (AES, ChaCha20) |
| Detect modification + identify the creator (shared key) | MAC (HMAC-SHA256, or AEAD) |
| Prove origin without sharing a secret key | Digital signatures (ECDSA, Ed25519, RSA) |
| Agree on a key over an insecure channel | Key exchange (ECDH, X25519) |
| Check integrity (no attacker) | Hash (SHA-256) or CRC |

```mermaid
flowchart TD
  Q{"What do you need?"}
  Q --> C["Confidentiality + integrity"] --> AEAD["AES-GCM / ChaCha20-Poly1305"]
  Q --> I["Integrity only, shared key"] --> MAC["HMAC-SHA256"]
  Q --> S["Prove origin (firmware, commands)"] --> SIG["ECDSA / Ed25519"]
  Q --> K["Agree on a session key"] --> ECDH["ECDH (X25519, P-256) + HKDF"]
  Q --> H["Fingerprint of data"] --> SHA["SHA-256"]
```


## Symmetric encryption: use AEAD

**AEAD** (Authenticated Encryption with Associated Data) both encrypts and authenticates. Two default choices:

- **AES-GCM** — fast when the chip has hardware AES.
- **ChaCha20-Poly1305** — fast on MCUs without hardware AES, and easy to implement in constant time.

Modes to avoid, or to use with great care:

- **ECB**: identical blocks give identical ciphertext → the structure leaks. Don't use it.
- **CBC / CTR without a MAC**: an attacker can modify the ciphertext without being detected (bit flipping, padding oracles).

### The life-or-death rule of GCM: never repeat a nonce

With the same key, **a nonce must never be reused**. Repeating a nonce in GCM leaks the XOR of two plaintexts and allows tag forgery. On embedded devices the risk comes from:

- A nonce counter kept in RAM that resets to 0 on every boot.
- A counter stored in flash, but power is lost before it is written.

Solutions: nonce = (device ID or a random value at boot) + counter; or use a fresh session key for every connection.

## Hashes, MACs and a comparison bug

A CRC detects random errors but does **not** prevent forgery — anyone can recompute a CRC. The same goes for SHA-256 without a secret. To prove "this data was created by someone holding the key", use **HMAC**.

When checking a MAC, don't use `memcmp`:

```c
/* memcmp stops at the first differing byte -> timing leaks information */
int ct_equal(const uint8_t *a, const uint8_t *b, size_t n) {
    uint8_t d = 0;
    for (size_t i = 0; i < n; i++) d |= a[i] ^ b[i];
    return d == 0;
}
```

Every crypto library has such a function (`mbedtls_ct_memcmp`, `CRYPTO_memcmp`) — use the library's.

## Asymmetric: ECC is usually the better choice on MCUs

- **ECDSA P-256** or **Ed25519** for signatures: 32-byte keys, signing and verification many times faster than RSA-2048 on an MCU, small signatures.
- **RSA** is still common for compatibility (many SoC ROM bootloaders only support RSA). RSA verification is fast, signing is slow.
- **X25519 / ECDH** for key exchange.

The most typical application: **firmware signing**. The private key lives on the signing server (ideally in an HSM) and the device only holds the public key — leaking the firmware does not leak the ability to sign.

## Where do keys come from? Separate keys by purpose

One root key for everything is a bad design. Use **HKDF** to derive child keys per purpose:

```text
k_storage = HKDF(master, info="storage-v1")
k_cloud   = HKDF(master, info="cloud-auth-v1")
```

And more importantly: **a separate key for every device**. One key shared across a product line means opening one device exposes all of them.

```mermaid
flowchart TD
  ROOT["Device root key (OTP / secure element)"] --> KDF{{"HKDF with different labels"}}
  KDF --> K1["Stored-data encryption key"]
  KDF --> K2["Cloud authentication key"]
  KDF --> K3["Diagnostic log signing key"]
```


## Random numbers: the weakest link

- Never use `rand()` / `random()` for any security purpose.
- On Linux: `getrandom()`. On MCUs: a hardware TRNG, through a library (mbedTLS `ctr_drbg` seeded from the TRNG).
- A freshly booted device has very little entropy. Generating long-term keys on the very first boot on the production line is risky — check the entropy source, or inject keys from the factory system.

## Libraries and hardware

- **mbedTLS** (now TF-PSA-Crypto / the PSA Crypto API), **wolfSSL**, **libsodium** / **Monocypher** (compact, with APIs that are hard to misuse), **OpenSSL** on Linux.
- Use the chip's **hardware AES/SHA/PKA**: faster, more power-efficient, and usually less prone to side-channel leaks than software versions.
- A **secure element** (for example ATECC608, SE050) keeps private keys that never leave the chip.

## Crypto code review checklist

- [ ] Is AEAD used? If not, is the MAC checked **before** decrypting?
- [ ] Can a nonce/IV ever repeat with the same key, including after reboots and power loss?
- [ ] Are MAC/tag comparisons constant-time?
- [ ] Are keys unique per device and per purpose?
- [ ] Where do random numbers come from?
- [ ] Where are the keys stored, and who can read them with a device in hand?

The last question leads to the topic of the next post: [secure boot and the chain of trust](/en/posts/secure-boot-va-chain-of-trust/).
