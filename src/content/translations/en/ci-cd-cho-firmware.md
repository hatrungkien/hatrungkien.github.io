---
title: 'CI/CD for firmware: from commit to a signed build ready for OTA'
description: 'A practical firmware pipeline: building every target, unit tests, static analysis, size checks, hardware-in-the-loop, image signing and staged releases.'
---

On the web, CI/CD is a given. In firmware, many teams still build on one engineer's machine, copy the file over USB and send it through chat. The result: nobody is sure which commit the firmware on a device was built from. A good pipeline solves that, and more.

## The overall pipeline

```mermaid
flowchart LR
  C["Commit / Merge request"] --> B["Build every target (pinned Docker image)"]
  B --> U["Unit tests + sanitizers on the host"]
  B --> SA["Static analysis (cppcheck, clang-tidy, MISRA)"]
  B --> SZ["Flash/RAM size check"]
  U & SA & SZ --> HIL["Hardware-in-the-loop on real boards"]
  HIL --> SIGN["Sign the image (HSM / key server)"]
  SIGN --> ART["Store artifact + symbols + SBOM"]
  ART --> REL["Staged release over OTA"]
```

## Reproducible builds

- A **Docker image** with pinned toolchain and SDK versions. Developer machines and CI use the same image.
- **No manual steps**: a single command from source to image.
- **Embed build information** in the firmware: git commit, build date, version. Devices report it through telemetry.
- **Keep the ELF file with symbols** for every release — you need it to decode crash dumps later.

## Size checks

```mermaid
xychart-beta
  title "Flash used across builds (KB, limit 480)"
  x-axis ["v1.0", "v1.1", "v1.2", "v1.3", "v1.4", "v1.5"]
  y-axis "KB" 300 --> 500
  bar [342, 351, 356, 389, 392, 401]
  line [480, 480, 480, 480, 480, 480]
```

CI compares the size with the main branch and **warns when a merge request adds more than X KB**. The jump at v1.3 in the chart would be caught in review instead of months later when Flash has run out.

## Hardware-in-the-loop (HIL)

```mermaid
sequenceDiagram
  participant CI as CI runner
  participant R as Test rack (power relays, USB hub)
  participant DUT as Real board
  CI->>R: Power on, flash the firmware (SWD / USB)
  R->>DUT: Boot
  CI->>DUT: Run test scenarios over UART/MQTT
  DUT-->>CI: Results + logs
  CI->>R: Cut power at a random moment during a write
  R->>DUT: Power back on
  CI->>DUT: Check data integrity, OTA rollback
  CI-->>CI: Store logs, report pass/fail
```

A simple HIL rack needs only a few boards, power relays, a debugger and a machine running a CI runner. Things worth automating there:

- Smoke tests: boot, connect, main features.
- **OTA from the previous version to the new one**, and rollback when the new one fails.
- Random power cuts — see [writing data safely across power loss](/en/posts/ghi-du-lieu-an-toan-khi-mat-dien/).
- Nightly long-running tests, tracking heap and reset counts.

## Image signing and key management

- The signing key **never lives on a developer machine or in the repo**. Use an HSM or a dedicated signing service; CI sends the hash to be signed.
- Separate keys for development and production builds; production devices trust only the production key.
- Record who signed which commit for production, and when.

The device side of the chain of trust is covered in [secure boot and the chain of trust](/en/posts/secure-boot-va-chain-of-trust/).

## Staged releases

1. The team's internal devices.
2. 1% of field devices, watching crash, reset and connection-error rates.
3. 10% → 50% → 100%, with an emergency stop at every step.

The criteria to move forward or roll back must be **automatic metrics** (update success rate, crash rate compared with the previous version), not gut feeling.

## Wrapping up

CI/CD for firmware takes effort to set up, especially the HIL part. But it turns a release from a stressful event into a boring routine — and for devices sitting in customers' homes, boring is the best thing it can be.
