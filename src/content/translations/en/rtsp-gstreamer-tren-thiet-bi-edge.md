---
title: 'RTSP + GStreamer on edge devices: cutting latency and keeping the pipeline alive'
description: 'Lessons from building a pipeline that receives Hikvision/Dahua IP camera streams on a NanoPi R6S and Jetson Nano: choosing the stream, dropping old frames, hardware decoding and reconnecting automatically.'
---

In the Camera Hub project I was responsible for the platform: porting Linux to the NanoPi R6S and Jetson Nano, building a pipeline to receive video from IP cameras (Hikvision, Dahua), and connecting camera events to the smart home system (turning on lights, sounding a siren, sending notifications).

The two problems that took the most time were **latency** and **pipeline robustness** when running 24/7.

## The basic pipeline

Almost every IP camera supports RTSP. A minimal GStreamer pipeline to receive and decode:

```bash
gst-launch-1.0 rtspsrc location="rtsp://user:pass@cam/stream2" latency=200 protocols=tcp ! \
  rtph264depay ! h264parse ! avdec_h264 ! videoconvert ! \
  queue leaky=downstream max-size-buffers=2 ! appsink
```

A few choices worth noting:

- **`stream2` (the sub stream)**: lower resolution, enough for processing and previews, and saves a lot of CPU. The main stream is only used when high-quality recording is needed.
- **`protocols=tcp`**: on noisy home networks, RTP over TCP is more stable than UDP, at the cost of slightly higher latency.
- **Hardware decoders**: on real boards, replace `avdec_h264` with the SoC's hardware decoder (MPP on Rockchip, NVDEC on Jetson) so the CPU has room for other work.

```mermaid
flowchart LR
  CAM["IP camera"] -- "RTSP / RTP" --> SRC["rtspsrc"]
  SRC --> DEP["rtph264depay"] --> PARSE["h264parse"] --> DEC["Decoder (hardware if available)"]
  DEC --> CONV["videoconvert"] --> Q["queue leaky=downstream"] --> SINK["appsink → C++ application"]
```


## Don't let old frames queue up

The most common mistake: the processing stage downstream is slower than the camera, frames pile up in buffers, and events are detected **seconds after** they happen. For security cameras, the latest frame always matters more than processing every frame, so drop frames deliberately:

```text
queue leaky=downstream max-size-buffers=2
appsink drop=true max-buffers=1 sync=false
```

## Getting frames into C++

`appsink` is the bridge between GStreamer and application code. The important thing is to **return buffers as fast as possible** — copy what you need, then `unmap`/`unref` right away; don't hold a buffer during long processing.

```cpp
GstSample* s = gst_app_sink_pull_sample(GST_APP_SINK(sink));
GstBuffer* b = gst_sample_get_buffer(s);
GstMapInfo m;
if (gst_buffer_map(b, &m, GST_MAP_READ)) {
  frameQueue.pushLatest(m.data, m.size);   // copy into our own buffer
  gst_buffer_unmap(b, &m);
}
gst_sample_unref(s);
```

## The pipeline must bring itself back to life

Running for a few minutes is easy; running for months is hard. Situations that will certainly happen:

- The camera reboots, changes IP through DHCP, or loses power.
- The home router drops out for a few seconds.
- The camera sends a broken stream that makes the decoder report an error.

How I handle it:

1. Listen for `ERROR` and `EOS` messages on the pipeline's bus.
2. On an error: stop the pipeline (`GST_STATE_NULL`), wait with **exponential backoff**, then rebuild it.
3. Have a separate watchdog: if no frame arrives for N seconds, treat the pipeline as dead, even without an error.

```mermaid
stateDiagram-v2
  [*] --> Connecting
  Connecting --> Playing: first frame received
  Connecting --> Backoff: error / timeout
  Playing --> Backoff: EOS, error, no frame for 10 s
  Backoff --> Connecting: wait elapsed
```


## Connecting to the smart home

Camera events go into the automation engine like any other device event:

```json
{ "type": "camera.event", "camera": "cam-01", "event": "motion", "ts": 1767000000 }
```

Users create their own rules: *"Motion on the gate camera after 10 pm → turn on the yard lights + send a notification"*. An event-based design lets the video part and the smart home part evolve independently.

## Don't forget storage

Continuous recording is the fastest way to wear out an eMMC. Record short clips on events, cap the space used, and prefer storing to a memory card/external drive or the cloud.

Multimedia on edge devices is a constant balancing act between quality, latency and resources — and you almost always have to measure on real hardware before drawing conclusions.
