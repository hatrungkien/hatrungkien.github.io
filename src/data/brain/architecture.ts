import type { BrainNode } from './types';

export const architecture: BrainNode = {
  id: 'architecture',
  label: 'Kiến trúc hệ thống',
  summary: 'Microservice, IPC, OTA, dữ liệu, automation, streaming.',
  details: `<p>Thiết bị nhúng hiện đại giống một server nhỏ: nhiều service, database, kết nối cloud và cập nhật từ xa. Kiến trúc tốt là kiến trúc mà <strong>lỗi ở một chỗ không lan ra cả hệ thống</strong>.</p>`,
  children: [
    {
      id: 'microservice',
      label: 'Microservices on device',
      summary: 'Chia theo ranh giới lỗi.',
      posts: ['tu-monolith-sang-microservice-tren-smart-home-hub'],
      details: `<ul>
        <li>Mỗi service một trách nhiệm: radio Zigbee/Z-Wave, automation, cloud bridge, OTA agent, network manager.</li>
        <li>Một service crash không kéo cả hệ thống; cập nhật được từng phần.</li>
        <li>Chi phí: thêm RAM, phải thiết kế IPC và version giữa service.</li>
        <li>3–8 service rõ ràng tốt hơn 30 service nhỏ không ai nhớ.</li>
      </ul>`,
    },
    {
      id: 'ipc',
      label: 'IPC & API',
      summary: 'Unix socket, D-Bus, MQTT nội bộ, REST.',
      details: `<ul>
        <li>Message có trường version để nâng cấp từng service mà không vỡ tương thích.</li>
        <li>JSON dễ debug; CBOR/Protobuf khi cần tiết kiệm băng thông/CPU.</li>
        <li>Correlation id xuyên suốt để lần theo một lệnh qua nhiều service.</li>
      </ul>`,
    },
    {
      id: 'ota',
      label: 'OTA update',
      summary: 'Cập nhật an toàn cho thiết bị ngoài thực tế.',
      posts: ['thiet-ke-ota-cho-embedded-linux'],
      children: [
        {
          id: 'ota-ab',
          label: 'A/B & rollback',
          summary: 'Không bao giờ có trạng thái nửa cũ nửa mới.',
          details: `<ul>
            <li>Ghi bản mới vào slot không dùng; bootloader thử slot mới với bootcount.</li>
            <li>Health check sau boot mới "commit"; thất bại → tự quay về slot cũ.</li>
            <li>Công cụ: RAUC, SWUpdate, Mender (Linux); MCUboot (MCU).</li>
          </ul>`,
        },
        {
          id: 'ota-delta',
          label: 'Delta & tải về',
          summary: 'Giảm dung lượng, resume khi rớt mạng.',
          details: `<ul>
            <li>Delta update (bsdiff, casync, zchunk) giảm dữ liệu tải qua 4G.</li>
            <li>HTTP Range để resume; kiểm tra hash từng chunk.</li>
            <li>Đủ dung lượng trống trước khi bắt đầu.</li>
          </ul>`,
        },
        {
          id: 'ota-rollout',
          label: 'Staged rollout',
          summary: '1% → 10% → 100%.',
          details: `<ul>
            <li>Theo dõi crash rate, tỉ lệ rollback trước khi mở rộng.</li>
            <li>Có nút dừng rollout trên server.</li>
            <li>Firmware ký và có version counter chống cài lại bản cũ.</li>
          </ul>`,
          related: ['secure-boot'],
        },
      ],
    },
    {
      id: 'data-layer',
      label: 'Dữ liệu trên thiết bị',
      summary: 'SQLite, key-value, migration.',
      details: `<ul>
        <li>SQLite: <code>PRAGMA journal_mode=WAL</code>, gom ghi vào transaction.</li>
        <li>Migration schema theo version, chạy tự động khi OTA, idempotent.</li>
        <li>Giới hạn bảng lịch sử để bảo vệ eMMC.</li>
      </ul>`,
      related: ['emmc-write-reduce'],
    },
    {
      id: 'automation',
      label: 'Automation engine',
      summary: 'Trigger → Condition → Action.',
      details: `<ul>
        <li>Chạy cục bộ trên hub để hoạt động khi mất internet.</li>
        <li>Phát hiện vòng lặp rule; giới hạn tần suất kích hoạt.</li>
        <li>Lịch hẹn giờ xử lý đúng timezone và khi chưa đồng bộ NTP.</li>
        <li>Device group, scheduling, binding là các tính năng mình đã triển khai trên Home Controller.</li>
      </ul>`,
    },
    {
      id: 'telemetry',
      label: 'Logging & telemetry',
      summary: 'Biết thiết bị đang khoẻ hay ốm.',
      details: `<ul>
        <li>Log có cấp độ, có module, giới hạn dung lượng.</li>
        <li>Telemetry tối thiểu: uptime, lý do reset, version, RAM/CPU, sức khoẻ eMMC, chất lượng tín hiệu.</li>
        <li>Crash report (core dump/backtrace) tự gửi về khi có mạng.</li>
      </ul>`,
    },
    {
      id: 'streaming',
      label: 'Multimedia streaming',
      summary: 'RTSP, GStreamer, FFmpeg.',
      posts: ['rtsp-gstreamer-tren-thiet-bi-edge'],
      details: `<ul>
        <li>Sub stream cho xử lý/xem trước, main stream cho ghi hình.</li>
        <li><code>queue leaky=downstream</code> để bỏ frame cũ thay vì tích độ trễ.</li>
        <li>Decoder phần cứng của SoC; <code>appsink</code> để đưa frame vào C++.</li>
        <li>Pipeline tự dựng lại khi camera reboot hoặc mất mạng.</li>
      </ul>`,
    },
  ],
};
