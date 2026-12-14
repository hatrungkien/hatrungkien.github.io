---
title: 'Code review for firmware: what to look at that web reviews usually miss'
description: 'A review checklist for embedded code: interrupt context, concurrency, timeouts, resources, power loss, OTA backward compatibility; and reviewing to learn, not just to catch bugs.'
---

Code review in firmware has its own risks: a variable missing `volatile` or a blocking call inside an ISR may not fail any test but can hang a device in the field. A good review is the cheapest line of defence against those bugs — if the reviewer knows where to look.

## The process

```mermaid
flowchart LR
  A["Author: small MR, clear description, self-reviewed"] --> B["CI: build every target, tests, static analysis, size"]
  B --> C["Reviewer: read the description, then the code with a checklist"]
  C --> D{"Any issues?"}
  D -- yes --> E["Specific comments, required vs suggestion"]
  E --> A
  D -- no --> F["Approve, merge"]
```

Let machines do machine work: formatting, compiler warnings, MISRA, Flash size. Reviewers focus on what machines cannot see.

## The checklist I use

**Execution context**

- Can this function run in an ISR? If so: no blocking, no allocation, no `printf` — see [rules for writing ISRs](/en/posts/quy-tac-viet-isr/).
- Are variables shared between an ISR and a task protected correctly (`volatile` in the right place, a critical section, or a lock-free structure)?

**Concurrency**

- Is the lock order consistent? Is anything that may block called while holding a lock?
- Mutex or semaphore — the right kind for the purpose? (See [priority inversion](/en/posts/priority-inversion-va-mutex/).)

**Time and errors**

- Does every hardware wait loop have a timeout? What happens on timeout?
- Are return values checked? Do error paths release resources?
- Are time comparisons safe when the counter wraps (`(int32_t)(now - deadline) >= 0`)?

**Resources**

- Is the task's stack big enough for the newly added local array?
- Are buffers bounds-checked? Is a length from outside trusted blindly?
- How much do Flash/RAM grow? Are there unnecessary frequent flash writes?

**The field**

- If power is lost right after this line, what does the next boot see?
- Is a change to the storage format or the protocol **compatible with the previous version**? Can a device updated over OTA from an old version read its old configuration?
- Are the logs enough to debug a failure in the field? Do they leak sensitive information?

## An example of a good comment

```c
while (!(SPI1->SR & SPI_SR_TXE)) { }      /* reviewer: wait loop without a timeout */
```

> **[Required]** This wait loop has no timeout. If the SPI clock is gated (for example after entering low power), the task hangs forever and only the watchdog can save it. Suggest using `spi_wait_flag(SPI_SR_TXE, 2 /* ms */)`, which already exists in `hal/spi.c`, and returning `-ETIMEDOUT` to the caller.

A good comment states the **problem**, the **concrete consequence** and a **suggestion**, and says clearly how important it is (required or a suggestion).

## MR size matters more than you think

```mermaid
xychart-beta
  title "Issues found per 100 lines (illustrative trend)"
  x-axis ["< 100 lines", "100–400", "400–1000", "> 1000"]
  y-axis "issues / 100 lines" 0 --> 6
  bar [5.2, 3.8, 1.9, 0.6]
```

The bigger the merge request, the faster the reviewer skims. Split by logical step (refactor separately from features), with a short description for each MR: the problem, the solution, and how it was tested.

## Reviewing to make the whole team better

- **Ask rather than order** when unsure: "Is this function called from an ISR?" usually opens a better discussion than "This is wrong".
- **Praise what is done well** — a neat bit of error handling, a good test.
- **Newcomers should review senior engineers' code too**: it is the fastest way to learn the codebase, and "naive" questions often uncover wrong assumptions.
- **Turn recurring mistakes** into checklist items or static-analysis rules.

## Wrapping up

Effective firmware code review needs a checklist aimed at the specific risks — interrupts, concurrency, timeouts, resources, power loss, OTA compatibility — plus a respectful review culture. Let machines handle what they can, and save human attention for the hard questions.
