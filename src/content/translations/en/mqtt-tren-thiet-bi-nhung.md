---
title: 'MQTT on embedded devices: QoS, retained messages, Last Will and reconnecting properly'
description: 'The important design decisions when putting thousands of devices on an MQTT broker: choosing QoS, designing topics, handling offline periods and avoiding a "thundering herd".'
---

MQTT is almost the default choice for IoT devices talking to the cloud: lightweight, pub/sub, running over TCP/TLS. Installing a client and publishing your first message takes minutes. Making thousands of devices stay reliably connected for years takes more than that.

## QoS: choose by what the message means

| QoS | Guarantee | Used for |
|---|---|---|
| 0 | At most once, may be lost | Dense telemetry where losing a sample is fine |
| 1 | At least once, **may be duplicated** | Events, control commands — the default choice |
| 2 | Exactly once | Rarely worth the cost on embedded devices |

With QoS 1, the receiver **must be idempotent**: each message has an ID or timestamp, and processing a duplicate has no side effects (turning a light on twice still means it is on).

Note: QoS only applies between a client and the broker. QoS 1 from the device to the broker does not guarantee that the application behind it has processed the message — you need application-level ACKs for important commands.

```mermaid
sequenceDiagram
  participant D as Device
  participant B as Broker
  Note over D,B: QoS 0: sent once, no acknowledgement
  D->>B: PUBLISH
  Note over D,B: QoS 1: at least once (may be duplicated)
  D->>B: PUBLISH (id=7)
  B-->>D: PUBACK (id=7)
  Note over D,B: QoS 2: exactly once (4 steps)
  D->>B: PUBLISH (id=8)
  B-->>D: PUBREC
  D->>B: PUBREL
  B-->>D: PUBCOMP
```


## Topic design

```text
home/{hubId}/state                 # hub state (retained)
home/{hubId}/device/{devId}/state  # device state (retained)
home/{hubId}/device/{devId}/event  # events (not retained)
home/{hubId}/cmd                   # commands from the cloud
home/{hubId}/cmd/resp              # command responses
```

Principles:

- Go from broad to narrow; put the device ID in the topic so the broker can authorise (ACL) by prefix.
- Each device **may only publish/subscribe within its own branch** — configure ACLs on the broker. A compromised device cannot read another home's data.
- Avoid overly broad wildcard subscriptions (`#`) on devices.
- Put a version in the payload (`"v": 2`) so the format can change without breaking older devices.

## Retained messages: the latest state

Publish with the retain flag and the broker keeps **the last message** on that topic and sends it immediately to anyone who subscribes later. Perfect for state ("the light is on"), unsuitable for events ("the doorbell was just pressed") — a newly subscribed client would receive an old event as if it had just happened.

## Last Will and online status

When connecting, the client registers a **Last Will**: the broker publishes that message itself if the client disconnects without warning.

```text
CONNECT
  will topic:   home/hub123/state
  will payload: {"online": false}
  will retain:  true

after connecting successfully:
PUBLISH home/hub123/state {"online": true}  (retain)
```

Combined with a **keepalive** (say 60 s), the broker detects a dead device after about 1.5 keepalive periods and publishes the Last Will. The mobile app always knows whether the hub is online, even if the hub loses power suddenly.

## Reconnecting: backoff + jitter

A real scenario: the broker restarts, or an ISP drops out and comes back. Thousands of devices detect the disconnect **at the same moment** and retry **at the same moment** — the flood of TLS handshakes overloads the broker and takes it down again. This is the *thundering herd*.

```c
uint32_t delay = 1000;                         /* ms */
for (;;) {
    if (mqtt_connect() == OK) break;
    uint32_t jitter = random_u32() % delay;    /* randomise */
    sleep_ms(delay + jitter);
    delay = MIN(delay * 2, 5 * 60 * 1000);     /* at most 5 minutes */
}
```

- **Exponential backoff** reduces pressure over time.
- **Jitter** spreads devices out so no two retry at exactly the same time.
- Reset `delay` once a connection succeeds and stays up for a while.

```mermaid
xychart-beta
  title "Wait before reconnect attempt n (seconds)"
  x-axis ["1", "2", "3", "4", "5", "6", "7"]
  y-axis "seconds" 0 --> 70
  bar [1, 2, 4, 8, 16, 32, 60]
  line [1.3, 2.6, 4.4, 9.5, 18.2, 35.1, 63.0]
```


## While disconnected: an offline queue

- Important events are kept in a **size-limited** queue (RAM or flash — mind the [eMMC lifetime](/en/posts/emmc-tu-ben-trong/)).
- When the queue is full: drop old telemetry first, keep important events.
- When reconnected: send gradually, don't flush everything at once.
- Local automation **must not depend on MQTT** — without internet, the lights must still turn on from the sensor.

## Security

- Always use **TLS** (port 8883) and **verify the server certificate**.
- A separate credential per device — ideally a client certificate (mutual TLS) with the private key in a secure element.
- The device needs the correct time to check certificate validity: handle the case where the RTC has not synced with NTP after a long power outage.

## Choosing a client

- Linux: Eclipse Paho C/C++, libmosquitto.
- MCU: Zephyr MQTT, coreMQTT (FreeRTOS), ESP-MQTT.
- Check whether the client supports **MQTT 5**: reason codes, message expiry, session expiry, user properties — useful in large systems.

## Wrapping up

MQTT is simple as a protocol, but the reliability of the whole system lies in the decisions around it: QoS for each kind of message, topics and ACLs, Last Will, and how thousands of devices behave when the network has problems.
