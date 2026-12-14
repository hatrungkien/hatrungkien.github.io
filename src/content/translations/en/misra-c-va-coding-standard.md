---
title: 'MISRA C and coding standards: writing safer C for embedded devices'
description: 'What MISRA C is, the most important rule groups, how to apply it to an existing project with static analysis and deviations, and the rules I find worthwhile even when they are not required.'
---

C lets you do almost anything — including a lot of things you should not. For firmware in cars, medical devices or appliances with safety requirements, teams use **MISRA C** to restrict the language to a more predictable subset. Even if your product does not require it, many of its rules are worth learning.

## What MISRA C is

- A set of guidelines for C in safety-critical systems; the current edition is MISRA C:2012 with its amendments, plus the 2023 edition.
- It consists of **directives** (process-level requirements) and **rules** (checkable on the code).
- Each rule is classified as **Mandatory**, **Required** or **Advisory**.
- The goal: avoid **undefined behaviour**, compiler-dependent behaviour and common programming mistakes.

```mermaid
pie title Rule categories (illustrative proportions)
  "Required" : 60
  "Advisory" : 30
  "Mandatory" : 10
```

## The rule groups that matter most

**1. Data types and implicit conversions.** MISRA defines an "essential type" and forbids careless mixing:

```c
uint8_t  a = 200, b = 100;
uint16_t s = a + b;          /* a and b are promoted to int: fine here, but... */
uint8_t  d = a - b - 150;    /* the negative result is truncated to uint8_t: a silent bug */

int32_t  t = -1;
uint32_t u = 1;
if (t < u) { /* does NOT run: t is converted to unsigned and becomes 4294967295 */ }
```

**2. Clear control flow.** Every `switch` has a `default`, every `if ... else if` chain ends with an `else`, no backward `goto`, loops have a clear termination condition.

**3. Pointers.** Limited pointer arithmetic, no casts between pointers to different object types, never return the address of a local variable.

**4. Return values.** Do not ignore a function's return value (or cast it explicitly to `(void)`).

**5. Dynamic allocation.** No `malloc`/`free` in critical parts — consistent with [memory leaks and heap fragmentation](/en/posts/memory-leak-va-phan-manh-heap/).

## Applying it to an existing project

```mermaid
flowchart LR
  A["Run the tool on all the code"] --> B["Baseline: thousands of warnings"]
  B --> C["Block NEW warnings in CI"]
  C --> D["Fix module by module, Mandatory/Required first"]
  D --> E["Justified deviations where compliance is impossible"]
  E --> F["Compliance report per release"]
```

- **Do not fix everything at once** — it is easy to introduce new bugs. Start by not allowing new violations.
- **Deviations** are legitimate: state which rule, why, and how the risk is controlled (for example, MMIO register access requires casting an integer to a pointer).
- **Vendor code and third-party libraries** are usually kept out of scope, but must be assessed and recorded.

## Tools

- Commercial: PC-lint Plus, Polyspace, Parasoft, Helix QAC, and tools bundled with vendor IDEs.
- Open source: **cppcheck** with the MISRA addon (it needs the rule texts, which you buy), **clang-tidy** for many similar checks (`bugprone-*`, `cert-*`).
- Compiler: `-Wall -Wextra -Wconversion -Wsign-conversion -Wshadow -Werror` catches a large share of conversion bugs for free.

## Rules I follow even when not required

1. Use fixed-size types (`uint32_t`) instead of `int`/`long` for hardware and protocol data.
2. Enable `-Wconversion` and fix the warnings rather than turning it off.
3. Every `switch` on an enum handles every case and has a `default` that logs.
4. Never ignore return values, especially from I/O functions.
5. No dynamic allocation after initialisation in MCU firmware.
6. One job per function, short and with low complexity — easy to review and test.

## Wrapping up

MISRA C is sometimes seen as a rigid rulebook, but most of its rules are hard-won experience written down: the places where C trips you up most easily. Applied gradually, with automatic tooling and clear deviations, it makes firmware more predictable without slowing the team down.
