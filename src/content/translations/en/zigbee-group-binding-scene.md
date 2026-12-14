---
title: 'Zigbee at scale: groups, binding, scenes and reporting'
description: 'Lessons from running a smart home hub with hundreds of Zigbee devices: reducing mesh traffic, keeping automations working when the hub is down, and configuring reporting sensibly.'
---

With a few dozen devices, a Zigbee network more or less "just works". Once you reach hundreds of devices in one house or building — like the hub I worked on at Lumi, which manages about 2,000 endpoints and 450+ devices — every design that wastes traffic shows itself: commands arrive late, lights switch on out of sync, battery devices drop off the network.

Zigbee has the tools to solve this, but the hub has to use them properly.

## A quick refresher: the mesh and ZCL

- The **coordinator** (the hub) forms the network; **routers** (mains-powered devices: switches, plugs) forward packets; **end devices** (battery sensors) sleep and receive messages through their parent router.
- Each device has **endpoints**; each endpoint has **clusters** from the Zigbee Cluster Library: On/Off (`0x0006`), Level Control (`0x0008`), Color Control (`0x0300`), Scenes (`0x0005`), Groups (`0x0004`)...
- The real bandwidth of 2.4 GHz Zigbee is very low compared with WiFi, and every packet may travel several hops. **The number of packets sent is the scarcest resource.**

## 1. Groups: one command instead of N

"Turn off all the lights on the ground floor" with 20 lights:

- **Unicast**: 20 commands, 20 ACKs, each command possibly travelling several hops. The lights switch off visibly out of sync; if the network is busy, some are late or need retries.
- **Group**: the hub adds the 20 lights to group `0x0010` once (the `Add Group` command on the Groups cluster), then sends only **one** multicast command to the group. Routers broadcast it through the network and the lights switch off almost simultaneously.

Note: multicast/broadcast has no application-level ACK like unicast, and too many broadcasts can congest the network (the broadcast transaction table is limited). Use groups for user commands, not for periodic data. After sending, the hub should rely on attribute reports to update each light's real state.

```mermaid
flowchart LR
  subgraph Unicast["Without groups: N commands"]
    H1["Hub"] --> L1["Light 1"]
    H1 --> L2["Light 2"]
    H1 --> L3["Light 3"]
    H1 --> L4["Light 4"]
  end
  subgraph Group["With a group: 1 multicast command"]
    H2["Hub"] -->|"group 0x0010"| G(("Group"))
    G --> M1["Light 1"]
    G --> M2["Light 2"]
    G --> M3["Light 3"]
    G --> M4["Light 4"]
  end
```


## 2. Scenes: storing state on the devices themselves

A "Movie" scene: ceiling lights off, cove lights at 20%, LED strip orange. Instead of the hub sending a separate command to every light each time it is activated:

1. Set it up once: put the lights in the desired state and send `Store Scene` (group, scene ID) — **each light stores** its own state.
2. Activate: send **one** `Recall Scene` to the group.

With groups + scenes, a complex scene for the whole house costs a single packet.

## 3. Binding: automations without the hub

Binding lets one device send commands **directly** to another device (or group). For example, a wireless switch binds its On/Off cluster to the living room light group: press the switch and the command goes straight to the lights.

Benefits:

- Lower latency (no round trip through the hub).
- **It keeps working when the hub loses power or is updating its firmware** — something users value highly.

The trade-off: the logic is spread across devices; the hub has to keep a copy of the binding table to show it and to restore it when a device is replaced. I use binding for fixed "switch → light" pairs, while conditional logic (by time, by sensor) runs in the hub's automation engine.

```mermaid
sequenceDiagram
  participant SW as Zigbee switch
  participant L as Light
  participant H as Hub
  Note over H: The hub configures the binding once
  H->>SW: Bind the On/Off cluster → light (or group)
  Note over H: The hub loses power
  SW->>L: Toggle (sent directly over the mesh)
  L-->>L: On/off
```


## 4. Attribute reporting: don't poll

The hub needs to know device states. Polling 450 devices every few seconds would bring the network down. Instead, configure **reporting** (`Configure Reporting`) so devices report on their own:

| Parameter | Meaning | Temperature sensor example |
|---|---|---|
| Min interval | Don't report more often than | 30 s |
| Max interval | Report at least every... (heartbeat) | 900 s |
| Reportable change | Only report when the change is big enough | 0.5 °C |

A common mistake: a reportable change that is too small for fluctuating sensors (power, humidity) → dozens of reports per minute from one device. Multiply by hundreds of devices and the network is congested.

## 5. Network health

- **Enough routers in the right places**: battery devices are only stable with a good parent router. Advise users to spread mains-powered devices around.
- **Channel**: Zigbee channels 15, 20 and 25 overlap least with WiFi channels 1, 6 and 11. Changing the channel once the network has hundreds of devices is very hard — choose correctly from the start.
- **Monitor LQI/RSSI** and the neighbour/route tables to find weak spots.
- **A bounded command queue** on the hub: user commands before background configuration, with timeouts and retries with backoff.
- **Sleeping end devices**: commands sent to them must wait until they wake up and poll their parent. Don't treat "no immediate response" as an error.

## Wrapping up

At small scale, Zigbee is a protocol. At large scale, Zigbee is a network resource management problem. Well-designed groups, scenes, binding and reporting are how hundreds of devices share a crowded band — and how a light turns on the instant the user presses the switch.
