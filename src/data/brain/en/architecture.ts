import type { BrainText } from '../types';

const en: Record<string, BrainText> = {
  architecture: {
    label: 'System architecture',
    summary: 'Microservices, IPC, OTA, data, automation, streaming.',
    details: `<p>A modern embedded device is like a small server: many services, a database, a cloud connection and remote updates. A good architecture is one where <strong>a failure in one place doesn't spread to the whole system</strong>.</p>`,
  },
  microservice: {
    label: 'Microservices on device',
    summary: 'Split along failure boundaries.',
    details: `<ul>
        <li>One responsibility per service: the Zigbee/Z-Wave radios, automations, the cloud bridge, the OTA agent, the network manager.</li>
        <li>One crashing service doesn't take the whole system down; parts can be updated separately.</li>
        <li>The cost: more RAM, and IPC and versioning between services must be designed.</li>
        <li>3–8 clear services are better than 30 tiny ones nobody remembers.</li>
      </ul>`,
  },
  ipc: {
    label: 'IPC & APIs',
    summary: 'Unix sockets, D-Bus, internal MQTT, REST.',
    details: `<ul>
        <li>Messages carry a version field so services can be upgraded one at a time without breaking compatibility.</li>
        <li>JSON is easy to debug; CBOR/Protobuf when bandwidth/CPU must be saved.</li>
        <li>A correlation ID throughout, to follow one command across several services.</li>
      </ul>`,
  },
  ota: {
    label: 'OTA updates',
    summary: 'Safe updates for devices in the field.',
  },
  'ota-ab': {
    label: 'A/B & rollback',
    summary: 'Never a half-old, half-new state.',
    details: `<ul>
            <li>Write the new version to the unused slot; the bootloader tries the new slot with a bootcount.</li>
            <li>Only "commit" after a post-boot health check; on failure → fall back to the old slot automatically.</li>
            <li>Tools: RAUC, SWUpdate, Mender (Linux); MCUboot (MCUs).</li>
          </ul>`,
  },
  'ota-delta': {
    label: 'Deltas & downloading',
    summary: 'Smaller downloads, resuming when the network drops.',
    details: `<ul>
            <li>Delta updates (bsdiff, casync, zchunk) reduce the data downloaded over 4G.</li>
            <li>HTTP Range to resume; check the hash of each chunk.</li>
            <li>Make sure there is enough free space before starting.</li>
          </ul>`,
  },
  'ota-rollout': {
    label: 'Staged rollout',
    summary: '1% → 10% → 100%.',
    details: `<ul>
            <li>Watch the crash rate and rollback rate before expanding.</li>
            <li>Have a stop-rollout button on the server.</li>
            <li>Firmware is signed and has a version counter that prevents reinstalling old versions.</li>
          </ul>`,
  },
  'data-layer': {
    label: 'Data on the device',
    summary: 'SQLite, key-value stores, migrations.',
    details: `<ul>
        <li>SQLite: <code>PRAGMA journal_mode=WAL</code>, batch writes into transactions.</li>
        <li>Versioned schema migrations that run automatically on OTA and are idempotent.</li>
        <li>Cap history tables to protect the eMMC.</li>
      </ul>`,
  },
  automation: {
    label: 'Automation engine',
    summary: 'Trigger → Condition → Action.',
    details: `<ul>
        <li>Runs locally on the hub so it keeps working without internet.</li>
        <li>Detect rule loops; limit how often rules can fire.</li>
        <li>Schedules handle time zones correctly, including before NTP has synced.</li>
        <li>Device groups, scheduling and binding are features I implemented on Home Controller.</li>
      </ul>`,
  },
  telemetry: {
    label: 'Logging & telemetry',
    summary: 'Knowing whether a device is healthy or sick.',
    details: `<ul>
        <li>Logs with levels, modules and a size limit.</li>
        <li>Minimal telemetry: uptime, reset reason, version, RAM/CPU, eMMC health, signal quality.</li>
        <li>Crash reports (core dumps/backtraces) sent automatically when the network is available.</li>
      </ul>`,
  },
  streaming: {
    label: 'Multimedia streaming',
    summary: 'RTSP, GStreamer, FFmpeg.',
    details: `<ul>
        <li>The sub stream for processing/previews, the main stream for recording.</li>
        <li><code>queue leaky=downstream</code> drops old frames instead of accumulating latency.</li>
        <li>The SoC's hardware decoder; <code>appsink</code> to get frames into C++.</li>
        <li>The pipeline rebuilds itself when a camera reboots or the network drops.</li>
      </ul>`,
  },
};

export default en;
