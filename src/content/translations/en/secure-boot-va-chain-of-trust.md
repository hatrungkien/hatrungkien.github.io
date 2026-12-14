---
title: 'Secure boot and the chain of trust: run only your own firmware'
description: 'From the public key hash in eFuses to dm-verity: how each boot stage verifies the next, anti-rollback, and the mistakes you cannot fix once the fuses are blown.'
---

Signing firmware for OTA is necessary but not sufficient. If attackers have the device in hand, they can skip the OTA process and **write a modified image straight** into flash. Secure boot answers the question: *how do you make the chip refuse to run any code you did not sign?*

## The chain of trust

The idea: each stage only runs the next one after verifying its signature. The root of the chain must be something that **cannot be modified**.

```text
Boot ROM (in silicon, cannot be modified)
   │  verifies using the public key hash in eFuse/OTP
   ▼
SPL / first-stage bootloader
   │  verifies
   ▼
U-Boot / main bootloader
   │  verifies the FIT image (kernel + DTB + initramfs)
   ▼
Linux kernel
   │  dm-verity verifies the rootfs block by block as it is read
   ▼
Rootfs (read-only) → applications
```

If a single link does not verify, the whole chain is meaningless.

```mermaid
flowchart LR
  ROM["Boot ROM (immutable)"] -->|"verify with the key hash in eFuse"| SPL["SPL / BL2"]
  SPL -->|"verify signature"| UB["U-Boot"]
  UB -->|"signed FIT image"| K["Kernel + DTB + initramfs"]
  K -->|"dm-verity"| RFS["Read-only rootfs"]
  RFS -->|"application signatures / IMA"| APP["Applications"]
```


## The root of trust: eFuse / OTP

The SoC's boot ROM reads the **hash of the public key** burned into eFuses (one-time programmable). A hash is stored instead of the whole key to save fuses; the actual public key ships with the image and is checked against the hash.

Once the fuses are burned and secure boot mode is enabled:

- The chip only runs a bootloader signed with the matching private key.
- Usually JTAG and the boot modes that allow loading arbitrary code over USB/UART are locked at the same time.

> **Burning eFuses is irreversible.** A wrong hash = a whole batch of devices that will never boot again. The factory process must be tried on a small number of units, with a re-check before the "enable enforcement" step.

## The bootloader stage: signed FIT images

With U-Boot, package the kernel + device tree + initramfs into a FIT image and sign it:

```text
/ {
    images {
        kernel-1 { data = /incbin/("Image"); hash-1 { algo = "sha256"; }; };
        fdt-1    { data = /incbin/("board.dtb"); hash-1 { algo = "sha256"; }; };
    };
    configurations {
        default = "conf-1";
        conf-1 {
            kernel = "kernel-1"; fdt = "fdt-1";
            signature-1 { algo = "sha256,rsa2048"; key-name-hint = "dev"; sign-images = "kernel", "fdt"; };
        };
    };
};
```

```bash
mkimage -f image.its -k keys/ -K u-boot.dtb -r image.itb
```

`-K` embeds the public key in U-Boot's device tree; `-r` marks the key as *required* — no valid signature, no boot.

Don't forget: the **U-Boot console** and environment variables are attack surfaces too. Anyone who can edit `bootcmd` or type commands in the console can bypass verification. Production needs the console disabled and the env locked (or an env built into the signed image).

## The rootfs stage: dm-verity

A rootfs of several hundred MB cannot be fully verified on every boot. **dm-verity** builds a hash tree (Merkle tree) over every block; the kernel only needs to trust the **root hash** (in the cmdline or a signed initramfs). Each block is checked when read — a modified block returns an I/O error.

The design consequence: the rootfs must be **read-only**. Writable data goes in a separate partition (which can be encrypted with dm-crypt using a device-bound key).

## Anti-rollback

A valid signature is not enough: **old** firmware also carries a valid signature — including versions with known vulnerabilities. Prevent rollback with a monotonically increasing **version counter** stored somewhere that cannot be written backwards:

- eFuses (each version burns one more bit — a limited number of times, used for important security fixes).
- The eMMC's RPMB.
- A protected area in a secure element / TrustZone.

The bootloader refuses images whose security version is lower than the counter.

```mermaid
sequenceDiagram
  participant BL as Bootloader
  participant OTP as Version counter (OTP / RPMB)
  participant IMG as Image
  BL->>IMG: Read the security version in the header (v5)
  BL->>OTP: Read the minimum version (v4)
  alt v5 >= v4
    BL->>IMG: Allow boot
    BL->>OTP: Raise the minimum to v5 once the new version is confirmed healthy
  else older image
    BL->>BL: Refuse to boot
  end
```


## On MCUs: MCUboot

For MCUs running Zephyr or bare metal, **MCUboot** plays the same role: verifying the application image signature (ECDSA P-256, Ed25519, RSA), supporting A/B swaps, reverting when a new image is not confirmed, and preventing downgrades. The root of trust is MCUboot itself — protect the flash region that holds it (write protection, readout protection).

## Key management — the hardest part

- The firmware signing private key **never** lives on a developer machine or in a repo. Use an HSM or a signing service with access control and logging.
- Separate development keys from production keys. Development devices don't have their fuses burned.
- Have a plan for a leaked key: many SoCs let you burn several key hashes in advance and **revoke** a leaked one.

## Wrapping up

Secure boot is one of the few features where a mistake can turn thousands of devices into bricks, and skipping it can turn them into an attacker's tools. Design it from the start of the project, together with [OTA](/en/posts/thiet-ke-ota-cho-embedded-linux/) and the factory process — not in the last week before launch.
