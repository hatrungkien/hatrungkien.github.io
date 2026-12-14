---
title: 'Unit testing firmware: run most of your code on a PC'
description: 'Separating logic from hardware, faking and mocking the HAL, testing state machines and parsers on the host, measuring coverage, and what still has to be tested on the real board.'
---

"Firmware can't be unit tested because it depends on hardware" — I used to believe that. In reality only a small part of the code touches registers directly; the rest is logic: parsers, state machines, calculations, error handling. That part can be tested on a PC, hundreds of times faster than flashing a board.

## The test pyramid for embedded devices

```mermaid
flowchart TD
  E["System tests on real devices (few, slow, expensive)"]
  H["Hardware-in-the-loop: real firmware + simulated peripherals"]
  I["Integration tests on the host: several modules + fake HAL"]
  U["Unit tests on the host (many, fast, cheap)"]
  E --- H --- I --- U
```

The goal: catch most bugs at the bottom layer, where they run in seconds on every commit.

## An architecture that allows testing

```mermaid
flowchart LR
  subgraph Core["core/ (plain C, no chip vendor headers)"]
    P["protocol parser"]
    S["state machine"]
    R["rule engine"]
  end
  HAL["hal/include: uart.h, gpio.h, clock.h"]
  Core --> HAL
  HAL --> REAL["hal/stm32: real registers"]
  HAL --> FAKE["hal/fake: used in tests"]
```

A simple rule: **the `core/` directory must not include chip vendor headers**. Enforce it in CI (with grep or a separate include path). The CMake layout is covered in [cross-compiling with CMake](/en/posts/cross-compile-toolchain-cmake/).

## Faking time: the key to testing timeouts

```c
/* hal/clock.h */
uint32_t clock_ms(void);

/* hal/fake/clock_fake.c */
static uint32_t now;
uint32_t clock_ms(void) { return now; }
void fake_clock_advance(uint32_t ms) { now += ms; }
```

```c
TEST(conn_fsm, retries_after_backoff)
{
    conn_t c; conn_init(&c);
    conn_handle(&c, EV_HAS_CONFIG);
    conn_handle(&c, EV_FAILED);
    ASSERT_EQ(c.state, ST_BACKOFF);

    fake_clock_advance(4999); conn_tick(&c);
    ASSERT_EQ(c.state, ST_BACKOFF);           /* 5 s not yet elapsed */

    fake_clock_advance(1);    conn_tick(&c);
    ASSERT_EQ(c.state, ST_CONNECTING);
}
```

A 5-second timeout test runs in microseconds and always gives the same result — impossible with a real `sleep()`.

## Fakes and mocks

- **Fake**: a simple but working implementation (a UART that writes into a buffer, flash that is an array in RAM). Use it for most tests.
- **Mock**: checks *how* a module calls its dependency ("must call `gpio_write(LED, 1)` exactly once"). Useful but makes tests brittle — use sparingly.
- Tools: Unity/CMock/Ceedling for plain C, GoogleTest/GoogleMock if you use C++ on the host, and the lightweight `fff` (fake function framework) for C.

## Test what is most worth testing

1. **Parsers and protocols**: valid frames, corrupted frames, lengths over the limit, random data. Combine with **fuzzing** (libFuzzer) — the fastest way to find crashes in parsers.
2. **State machines**: every transition, and invalid events in each state.
3. **Arithmetic**: overflow, division by zero, fixed-point, boundary values.
4. **Error paths**: make fakes return errors (flash write fails, malloc returns NULL) to make sure the code does not crash or leak.

## Coverage: a measure, not a goal

```bash
cmake --preset host-test -DCMAKE_C_FLAGS="--coverage"
ctest --test-dir build/host
gcovr -r . --html-details coverage.html
```

Coverage tells you **which lines have never run** in a test — especially useful for spotting neglected error-handling branches. But 100% coverage does not mean there are no bugs.

## What still has to be tested on the board

- Real timing, interrupts, DMA, caches.
- Drivers and interaction with external hardware.
- Power consumption, temperature, noise.
- Power loss, OTA and long-running scenarios.

That is the job of HIL and system tests — see [CI/CD for firmware](/en/posts/ci-cd-cho-firmware/).

## Wrapping up

Unit testing firmware does not need a complex framework; it needs an **architecture that separates logic from hardware**. Once you have that, you will be surprised how much of the code can run on a PC.
