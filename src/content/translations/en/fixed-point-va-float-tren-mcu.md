---
title: 'Fixed-point vs float on MCUs: when to use which'
description: 'The cost of float on MCUs with and without an FPU, Q formats, overflow-free multiplication and division, rounding, and tricks such as using smaller units instead of decimals.'
---

Reading a temperature sensor, PID control, filtering ADC signals — firmware is full of calculations with fractional parts. On a PC you use `double` without thinking. On an MCU, the choice between float and fixed-point affects speed, code size, precision and even correctness.

## The real cost of float

```mermaid
xychart-beta
  title "Cycles per multiplication (estimate, Cortex-M)"
  x-axis ["int32", "Q15/Q31", "float with FPU (M4F)", "float without FPU (M0)", "double without FPU"]
  y-axis "cycles" 0 --> 120
  bar [1, 2, 3, 50, 100]
```

- **MCUs with a single-precision FPU** (Cortex-M4F, M7, M33 with FPU): `float` is nearly as fast as integers. But `double` is still emulated in software (except on an M7 with a double-precision FPU).
- **MCUs without an FPU** (Cortex-M0/M0+/M3): every float operation calls a library function, tens of times slower and adding a few KB of code.
- A constant written as `0.1` (no `f`) is a `double` → it drags the whole calculation into double. Enable `-Wdouble-promotion` to catch this.

## Q formats

Fixed-point stores real numbers as integers with a **fixed binary point**. Q15 uses `int16_t` with 15 fractional bits, representing the range [-1, 1).

```mermaid
flowchart LR
  subgraph Q["Q16.16 in an int32_t"]
    S["sign bit"] --- I["15 integer bits"] --- F["16 fractional bits"]
  end
  X["real value = integer / 2^16"] --> Q
```

```c
typedef int32_t q16_t;                     /* Q16.16 */
#define Q16(x)      ((q16_t)((x) * 65536.0f + ((x) >= 0 ? 0.5f : -0.5f)))
#define Q16_TO_F(q) ((float)(q) / 65536.0f)

static inline q16_t q16_mul(q16_t a, q16_t b)
{
    return (q16_t)(((int64_t)a * b + (1 << 15)) >> 16);   /* 64-bit multiply, rounded */
}

static inline q16_t q16_div(q16_t a, q16_t b)
{
    return (q16_t)(((int64_t)a << 16) / b);
}
```

Three things to remember:

1. **Multiplying two Q16 numbers gives a Q32 result** → you need a 64-bit intermediate and a shift back, or it overflows.
2. **Round** (add half of the last bit) before shifting, otherwise the accumulated error always drifts in one direction.
3. **Saturate** instead of wrapping for control signals: an out-of-range value should clamp at the maximum, not jump to a negative number.

## A simpler option: change the unit

Many cases need no Q format at all, just **a smaller unit**:

| Instead of | Use |
|---|---|
| 23.45 °C (float) | 2345 centi-degrees (`int16_t`) |
| 3.3 V | 3300 mV |
| 1.5 seconds | 1500 ms |
| 12.5% | 125 per mille |

Communication protocols and storage should also use integers with explicit units — this avoids float format issues across platforms and is easier to read while debugging.

## Example: converting ADC readings to temperature

```c
/* Linearised NTC: T = (adc * 330 / 4095 - 50) °C, returned in centi-degrees */
int16_t adc_to_centi_celsius(uint16_t adc)
{
    int32_t mv_x100 = (int32_t)adc * 33000 / 4095;   /* voltage × 100, no int32 overflow */
    return (int16_t)(mv_x100 - 5000);
}
```

The order of operations matters: **multiply first, divide later** to keep precision, and check the largest possible intermediate product to be sure it cannot overflow.

## When float is the right choice

- The MCU has an FPU and the algorithm has a wide value range (Kalman filters, complex signal processing).
- Readable, verifiable code matters more than a few CPU cycles.
- You need complex math functions (`sinf`, `logf`) whose fixed-point versions would take a lot of effort.

Even when using float: use `float` rather than `double`, the `f` suffix on constants, and remember that float **does not accumulate exactly** — long-running time counters or total energy accumulators should use integers.

## Wrapping up

There is no universal answer: with an FPU, float is usually simple and fast enough; without one, or when results must be deterministic, fixed-point and integer units win. What matters is choosing deliberately and understanding overflow, rounding and the cost of each operation.
