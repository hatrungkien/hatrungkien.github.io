import type { BrainNode } from './types';

export const connectivity: BrainNode = {
  id: 'connectivity',
  label: 'Kết nối & IoT',
  summary: 'Zigbee, Z-Wave, BLE, WiFi, 4G, MQTT, TCP/IP.',
  details: `<p>Một hub smart home phải nói nhiều "ngôn ngữ" cùng lúc và giữ ổn định với hàng trăm thiết bị. Mình làm core cho hub ~2000 endpoint / 450+ thiết bị.</p>`,
  children: [
    {
      id: 'zigbee',
      label: 'Zigbee',
      summary: 'Mesh 2.4GHz, ZCL, binding, group.',
      posts: ['zigbee-group-binding-scene'],
      children: [
        {
          id: 'zigbee-network',
          label: 'Mạng mesh',
          summary: 'Coordinator, router, end device.',
          details: `<ul>
            <li>Router (thiết bị cắm điện) chuyển tiếp gói; end device chạy pin, ngủ và cần parent.</li>
            <li>Mạng thiếu router hoặc router đặt sai chỗ → end device hay rớt.</li>
            <li>Chọn channel 15/20/25 để tránh WiFi 1/6/11.</li>
          </ul>`,
        },
        {
          id: 'zcl',
          label: 'ZCL',
          summary: 'Endpoint → Cluster → Attribute/Command.',
          details: `<ul>
            <li>Cluster chuẩn: OnOff (0x0006), Level (0x0008), Color (0x0300), Temperature (0x0402).</li>
            <li>Attribute reporting: thiết bị tự báo khi giá trị đổi, thay vì hub polling.</li>
            <li>Cấu hình min/max interval và reportable change hợp lý để không làm nghẽn mạng.</li>
          </ul>`,
        },
        {
          id: 'zigbee-group',
          label: 'Group, binding, scene',
          summary: 'Tối ưu lưu lượng cho mạng lớn.',
          details: `<ul>
            <li><strong>Group</strong>: một lệnh multicast cho N đèn thay vì N lệnh unicast.</li>
            <li><strong>Binding</strong>: công tắc điều khiển trực tiếp thiết bị — vẫn chạy khi hub mất.</li>
            <li><strong>Scene</strong>: thiết bị tự lưu trạng thái, một lệnh recall khôi phục tất cả.</li>
          </ul>`,
          posts: ['zigbee-group-binding-scene'],
        },
      ],
    },
    {
      id: 'zwave',
      label: 'Z-Wave',
      summary: 'Sub-GHz, command class, S2.',
      details: `<ul>
        <li>868/908 MHz tuỳ vùng → xuyên tường tốt, ít nhiễu WiFi.</li>
        <li>Inclusion/exclusion qua controller; mỗi mạng có Home ID.</li>
        <li>Command class tương tự cluster của Zigbee.</li>
        <li>S2 security cho khoá cửa, cảm biến an ninh.</li>
      </ul>`,
    },
    {
      id: 'ble',
      label: 'Bluetooth LE',
      summary: 'GATT, advertising, provisioning.',
      details: `<ul>
        <li>GATT: Service → Characteristic → Descriptor; read/write/notify.</li>
        <li>Connection interval quyết định độ trễ và mức tiêu thụ pin.</li>
        <li>Provisioning WiFi qua BLE: app gửi SSID/password lần đầu.</li>
        <li>Linux: BlueZ qua D-Bus; MCU: Zephyr BLE, NimBLE.</li>
      </ul>`,
    },
    {
      id: 'wifi-lte',
      label: 'WiFi & 4G LTE',
      summary: 'wpa_supplicant, modem SIMCOM, failover.',
      details: `<ul>
        <li>WiFi: <code>wpa_supplicant</code>, roaming, xử lý mất kết nối lặp lại.</li>
        <li>4G: AT command, PPP hoặc QMI/ECM; theo dõi <code>AT+CSQ</code>, reset modem khi treo.</li>
        <li>Failover mạng dựa trên health-check thực sự (HTTP/ping), không chỉ link up.</li>
        <li>Tiết kiệm data 4G: nén payload, giảm tần suất đồng bộ.</li>
      </ul>`,
    },
    {
      id: 'mqtt',
      label: 'MQTT',
      summary: 'QoS, retained, LWT, topic design.',
      posts: ['mqtt-tren-thiet-bi-nhung'],
      details: `<ul>
        <li>QoS 1 cho phần lớn sự kiện; phía nhận phải idempotent.</li>
        <li>Retained cho trạng thái mới nhất; Last Will báo offline.</li>
        <li>Topic: <code>home/{hubId}/device/{id}/state</code>.</li>
        <li>Reconnect với backoff + jitter để không làm sập broker khi hàng nghìn thiết bị cùng kết nối lại.</li>
      </ul>`,
    },
    {
      id: 'tcpip',
      label: 'TCP/IP',
      summary: 'Socket, keepalive, timeout, công cụ mạng.',
      details: `<ul>
        <li>TCP keepalive hoặc ping ở tầng ứng dụng để phát hiện kết nối "chết im lặng" qua NAT.</li>
        <li>Mọi socket đều phải có timeout.</li>
        <li><code>tcpdump -i eth0 -w cap.pcap</code> trên thiết bị, mở bằng Wireshark trên PC.</li>
        <li><code>ss -tanp</code>, <code>ip route</code>, <code>ping -I</code> để debug nhanh.</li>
      </ul>`,
    },
  ],
};
