---
title: 'From monolith to microservices on a smart home hub'
description: 'Lessons from the Home Controller Premium project: why we split it up, how we split it, and the price paid on an embedded device.'
---

On the **Home Controller Premium** project, I was both the project manager and the lead developer for a team of 11. One of the biggest decisions was moving the hub's software from a single monolithic process to a microservice architecture, while also switching to new hardware (a Samsung Artik module on ARM, with 4G connectivity through SIMCOM).

The hub manages hundreds of devices and about 2,000 endpoints, so every architectural decision directly affects stability.

## Why not keep the monolith?

A monolith is not bad. But for our hub it had a few problems:

- **One bug brings everything down**: a bug in the Z-Wave handling also froze the automations and the cloud connection.
- **Hard to work in parallel**: many people editing one large codebase, with constant conflicts.
- **Heavy OTA updates**: even a one-line fix meant updating everything.

```mermaid
flowchart TD
  subgraph MONO["Monolith: one process"]
    Z["Zigbee"] --- AU["Automation"] --- CL["Cloud"] --- OT["OTA"]
  end
  BUG["A bug in one module"] --> MONO
  MONO --> DOWN["The whole hub stops working"]
```


## Splitting services by responsibility

We split along the system's natural boundaries:

```mermaid
flowchart TD
  Z["zigbee-svc"] --> BUS(("internal message bus"))
  ZW["zwave-svc"] --> BUS
  BLE["ble-svc"] --> BUS
  BUS --> AE["automation engine"]
  BUS --> DR["device registry"]
  BUS --> CB["cloud-bridge"]
  BUS --> OTA["ota-agent"]
  BUS --> NET["network (eth / wifi / 4G)"]
```

The radio services (top row) talk to the hardware; the other services only communicate through the bus.

The principle: **each service owns its data**. A service that wants to know a device's state asks through a message instead of reading another service's database directly.

## The extra work

Microservices are not free, especially on a device with limited RAM:

1. **Versioned communication.** Every message has a version field. A new service must understand old messages, so services can be updated one at a time.
2. **Process supervision.** Use systemd to restart crashed services automatically, with a limit on restarts so they don't loop forever.
3. **Resource limits.** Set a memory limit for each service; one leaking service must not be allowed to use up the whole hub's RAM.
4. **Logs with a correlation ID.** One "turn on the light" command passes through 3–4 services — you need a shared ID to follow it in the logs.

```ini
# example systemd unit for one service
[Service]
ExecStart=/usr/bin/zigbee-svc
Restart=on-failure
RestartSec=2
MemoryMax=64M
```

## Results and the price

What we gained:

- A failing service no longer kills the whole hub; it restarts itself within a few seconds.
- Small groups within the team work independently on each service.
- A small fix can update only the service concerned.

The price:

- More RAM and CPU than a single process.
- Debugging flows across many services is harder without good logs.
- Discipline is required around the interfaces between services.

## Advice

If you are considering the same thing for an embedded device: **split along failure boundaries** (whatever breaks must not take anything else down), not by count. Three to eight clear services are much better than thirty services so small that nobody remembers what they do.
