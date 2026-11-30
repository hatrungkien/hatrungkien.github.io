---
title: 'State machines for firmware: from switch-case to hierarchical state machines'
description: 'Why device logic should be written as a state machine, three ways to implement one in C, handling timeouts and invalid events, and when you need nested states.'
---

A washing machine, a roller shutter or a device connecting to Wi-Fi all share the same nature: they react to events, and the reaction depends on the **current state**. Writing that logic with dozens of boolean flags is the shortest path to "the device did something impossible" bugs. A state machine makes the states visible in the code.

## Example: connection management on an IoT device

```mermaid
stateDiagram-v2
  [*] --> Idle
  Idle --> Connecting: Wi-Fi config available
  Connecting --> Online: connected to the broker
  Connecting --> Backoff: failed
  Backoff --> Connecting: wait time elapsed
  Online --> Backoff: connection lost
  Online --> Updating: OTA command received
  Updating --> Online: update done / failed
  Idle --> Provisioning: button held 5 s
  Online --> Provisioning: button held 5 s
  Provisioning --> Connecting: new config received
```

From the diagram alone, the whole team (including QA and technical writers) can see that holding the button while `Updating` does **not** enter `Provisioning`. That is a design decision, not an accident.

## Approach 1: nested switch-case

```c
void conn_handle(conn_t *c, event_t ev)
{
    switch (c->state) {
    case ST_IDLE:
        if (ev == EV_HAS_CONFIG) enter(c, ST_CONNECTING);
        break;
    case ST_CONNECTING:
        if (ev == EV_CONNECTED)      enter(c, ST_ONLINE);
        else if (ev == EV_FAILED)    enter(c, ST_BACKOFF);
        break;
    /* ... */
    }
}
```

Simple and readable with fewer than 6–7 states. `enter()` is the only place that changes state and runs the **entry** actions (start a timer, log) — which makes tracing and debugging easy.

## Approach 2: a transition table

```c
typedef struct { state_t from; event_t ev; state_t to; void (*action)(conn_t *); } transition_t;

static const transition_t table[] = {
    { ST_IDLE,       EV_HAS_CONFIG, ST_CONNECTING, start_connect },
    { ST_CONNECTING, EV_CONNECTED,  ST_ONLINE,     on_online     },
    { ST_CONNECTING, EV_FAILED,     ST_BACKOFF,    start_backoff },
    { ST_BACKOFF,    EV_TIMEOUT,    ST_CONNECTING, start_connect },
};
```

Data is separated from logic: you can generate the table from a diagram, check automatically that every (state, event) pair is handled, and print the diagram from the table itself.

## Approach 3: one function per state

```c
typedef void (*state_fn)(conn_t *, event_t);
static void st_online(conn_t *c, event_t ev)
{
    switch (ev) {
    case EV_DISCONNECTED: transition(c, st_backoff); break;
    case EV_OTA_REQUEST:  transition(c, st_updating); break;
    default: break;
    }
}
```

The most flexible option, and the foundation of a **hierarchical state machine** (HSM).

## When you need nested states

If several states handle an event the same way (for example "hold the button 5 s → provisioning" in every state except while updating), an HSM lets you put that handling in a **parent state**:

```mermaid
stateDiagram-v2
  state Operational {
    [*] --> Connecting
    Connecting --> Online
    Online --> Backoff
    Backoff --> Connecting
  }
  [*] --> Operational
  Operational --> Provisioning: button held 5 s
  Operational --> Updating: OTA command
  Updating --> Operational
  Provisioning --> Operational
```

Events not handled by a child state "bubble up" to the parent. Frameworks such as QP/C or Zephyr SMF support this model out of the box.

## Rules I follow

- **One single place changes state**, always logging `old → new (event)`. That log is the most valuable debugging tool you will have in the field.
- **Timeouts are events:** a timer posts `EV_TIMEOUT` into the state machine instead of code waiting in a loop.
- **Invalid events are handled deliberately:** ignored, logged or asserted — never left to random behaviour.
- **Never block in a handler:** handlers run quickly and return; for long jobs, start them and wait for a completion event.
- **Test with event sequences:** a pure-logic state machine runs on a PC, so write unit tests for every transition.

## Wrapping up

A state machine is not an advanced technique but a discipline: it forces you to list every state and every event, and to make an explicit decision for each combination. In return you get firmware that is easy to read and test, and "impossible" bugs really do not happen.
