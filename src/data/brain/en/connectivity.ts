import type { BrainText } from '../types';

const en: Record<string, BrainText> = {
  connectivity: {
    label: 'Connectivity & IoT',
    summary: 'Zigbee, Z-Wave, BLE, WiFi, 4G, MQTT, TCP/IP.',
    details: `<p>A smart home hub has to speak many "languages" at once and stay stable with hundreds of devices. I worked on the core of a hub with ~2,000 endpoints / 450+ devices.</p>`,
  },
  zigbee: {
    label: 'Zigbee',
    summary: '2.4 GHz mesh, ZCL, binding, groups.',
  },
  'zigbee-network': {
    label: 'The mesh network',
    summary: 'Coordinator, routers, end devices.',
    details: `<ul>
            <li>Routers (mains-powered devices) forward packets; end devices run on batteries, sleep and need a parent.</li>
            <li>Too few routers, or routers in the wrong places → end devices keep dropping off.</li>
            <li>Choose channel 15/20/25 to avoid WiFi channels 1/6/11.</li>
          </ul>`,
  },
  zcl: {
    label: 'ZCL',
    summary: 'Endpoint → Cluster → Attribute/Command.',
    details: `<ul>
            <li>Standard clusters: OnOff (0x0006), Level (0x0008), Color (0x0300), Temperature (0x0402).</li>
            <li>Attribute reporting: devices report when values change, instead of the hub polling.</li>
            <li>Configure sensible min/max intervals and reportable changes so the network doesn't get congested.</li>
          </ul>`,
  },
  'zigbee-group': {
    label: 'Groups, binding, scenes',
    summary: 'Optimising traffic for large networks.',
    details: `<ul>
            <li><strong>Groups</strong>: one multicast command for N lights instead of N unicast commands.</li>
            <li><strong>Binding</strong>: a switch controls a device directly — it still works when the hub is down.</li>
            <li><strong>Scenes</strong>: devices store their own state, and one recall command restores them all.</li>
          </ul>`,
  },
  zwave: {
    label: 'Z-Wave',
    summary: 'Sub-GHz, command classes, S2.',
    details: `<ul>
        <li>868/908 MHz depending on the region → good wall penetration, little WiFi interference.</li>
        <li>Inclusion/exclusion through the controller; every network has a Home ID.</li>
        <li>Command classes are similar to Zigbee clusters.</li>
        <li>S2 security for door locks and security sensors.</li>
      </ul>`,
  },
  ble: {
    label: 'Bluetooth LE',
    summary: 'GATT, advertising, provisioning.',
    details: `<ul>
        <li>GATT: Service → Characteristic → Descriptor; read/write/notify.</li>
        <li>The connection interval determines latency and battery consumption.</li>
        <li>WiFi provisioning over BLE: the app sends the SSID/password the first time.</li>
        <li>Linux: BlueZ over D-Bus; MCUs: Zephyr BLE, NimBLE.</li>
      </ul>`,
  },
  'wifi-lte': {
    label: 'WiFi & 4G LTE',
    summary: 'wpa_supplicant, SIMCOM modems, failover.',
    details: `<ul>
        <li>WiFi: <code>wpa_supplicant</code>, roaming, handling repeated disconnects.</li>
        <li>4G: AT commands, PPP or QMI/ECM; monitor <code>AT+CSQ</code>, reset the modem when it hangs.</li>
        <li>Network failover based on real health checks (HTTP/ping), not just link up.</li>
        <li>Saving 4G data: compress payloads, sync less often.</li>
      </ul>`,
  },
  mqtt: {
    label: 'MQTT',
    summary: 'QoS, retained messages, LWT, topic design.',
    details: `<ul>
        <li>QoS 1 for most events; the receiver must be idempotent.</li>
        <li>Retained messages for the latest state; the Last Will reports offline status.</li>
        <li>Topics: <code>home/{hubId}/device/{id}/state</code>.</li>
        <li>Reconnect with backoff + jitter so the broker isn't knocked over when thousands of devices reconnect at once.</li>
      </ul>`,
  },
  tcpip: {
    label: 'TCP/IP',
    summary: 'Sockets, keepalives, timeouts, network tools.',
    details: `<ul>
        <li>TCP keepalives or application-level pings to detect connections that "die silently" behind NAT.</li>
        <li>Every socket must have a timeout.</li>
        <li><code>tcpdump -i eth0 -w cap.pcap</code> on the device, opened in Wireshark on the PC.</li>
        <li><code>ss -tanp</code>, <code>ip route</code>, <code>ping -I</code> for quick debugging.</li>
      </ul>`,
  },
};

export default en;
