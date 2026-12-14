---
title: 'Two on-site trips to Seoul and Changwon: lessons from working in a global R&D environment'
description: 'It is not just code: communication, documentation and integration between Vietnamese and Korean teams when building mass-produced products.'
---

During my time as a Senior Research Engineer at LG Electronics, I worked on embedded software for washing machines and dryers — mass-produced products used in a great many homes. I went on site in Korea twice, in Seoul and in Changwon, to support product handover and integration between teams.

These are the things I learned beyond the technical side.

## 1. Write it down, don't just say it

When neither side is speaking their native language, spoken words are easily misunderstood. I built a few habits:

- After every meeting, send back a **summary of decisions** and action items.
- Attach **concrete examples** to technical questions: logs, screenshots, code snippets.
- Use diagrams (UML, sequence diagrams) instead of long paragraphs.

Clear documentation saves far more time than another round of questions.

## 2. Meeting in person makes integration much faster

Some problems could not be settled after a week of emails, yet sitting side by side in front of a real machine solved them in an afternoon. Being on site helped me:

- Understand how the product is used and how the other team tests it.
- Know whom to ask for each kind of problem.
- Build trust — which made later remote work go much more smoothly.

```mermaid
sequenceDiagram
  participant VN as Vietnam team
  participant KR as Korea team
  Note over VN,KR: Working remotely
  VN->>KR: Email a question about an interface
  KR-->>VN: The answer can take a full day (time zone, language)
  VN->>KR: Ask again for details
  KR-->>VN: One more round of questions
  Note over VN,KR: On site, side by side
  VN->>KR: Ask directly, sketch on the whiteboard
  KR-->>VN: Agree quickly, try it on the board right away
```


## 3. Quality in mass-produced products

A small bug in a mass-produced product is multiplied by the number of devices sold. That is why the process is followed strictly: requirements analysis → implementation → self-testing → debugging → handling issues from QA/QC. I learned to treat **self-testing as part of coding**, not as someone else's step.

```mermaid
flowchart LR
  A["Design"] --> B["Code + review"]
  B --> C["Test on the board"]
  C --> D["Endurance, temperature, noise tests"]
  D --> E["Pilot production"]
  E --> F["Mass production"]
  F --> G["Feedback from the field"]
  G --> A
```


## 4. A refactor is an investment, and it has to be justified

I led the refactoring of a codebase into a new programming language. To get buy-in you need numbers: faster feature development, better OTA update speed, fewer bugs, lower testing and deployment costs. A refactor without measurements is very hard to get accepted in a production environment.

## 5. A shared style guide helps two teams "write in one voice"

When teams in several countries edit the same codebase, a style guide is no longer a matter of taste. I proposed and built a coding style guide for the internal scripting language. Lessons from doing it:

- Every rule needs a **reason** and an **example**.
- Start with a few rules that matter.
- Automate whatever can be checked, so reviews focus on logic.

## Wrapping up

Technical skills let me write correct code. But clear communication, good documentation and trust between teams are what get the product into users' hands on time.
