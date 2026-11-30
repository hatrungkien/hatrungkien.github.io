import type { BrainNode } from './types';

export const security: BrainNode = {
  id: 'security',
  label: 'Bảo mật & Crypto',
  summary: 'Crypto primitive, secure boot, lưu khoá, TLS, hardening.',
  details: `<p>Thiết bị nằm trong tay người dùng — kẻ tấn công có <strong>quyền truy cập vật lý</strong>, thời gian vô hạn và có thể mua nhiều thiết bị để thử. Bảo mật nhúng bắt đầu từ giả định đó.</p>`,
  posts: ['crypto-tren-thiet-bi-nhung', 'secure-boot-va-chain-of-trust'],
  children: [
    {
      id: 'crypto',
      label: 'Crypto primitive',
      summary: 'Đối xứng, hash/MAC, bất đối xứng, RNG.',
      posts: ['crypto-tren-thiet-bi-nhung'],
      children: [
        {
          id: 'aes',
          label: 'AES & mode',
          summary: 'Dùng AEAD: AES-GCM hoặc ChaCha20-Poly1305.',
          details: `<ul>
            <li><strong>Không dùng ECB</strong> — lộ cấu trúc dữ liệu.</li>
            <li>CBC/CTR chỉ mã hoá, không chống sửa đổi → phải kèm MAC (encrypt-then-MAC).</li>
            <li><strong>GCM</strong>: mã hoá + xác thực. Nonce 96-bit <em>không bao giờ được lặp</em> với cùng khoá.</li>
            <li>Nhiều MCU có AES phần cứng — nhanh hơn và chống side-channel tốt hơn bản phần mềm.</li>
          </ul>`,
        },
        {
          id: 'hash-mac',
          label: 'Hash & HMAC',
          summary: 'SHA-256, HMAC, KDF.',
          details: `<ul>
            <li>SHA-256 để kiểm tra toàn vẹn; <strong>HMAC</strong> khi cần chứng minh ai tạo ra (có khoá bí mật).</li>
            <li>CRC chỉ phát hiện lỗi ngẫu nhiên, không chống giả mạo.</li>
            <li>So sánh MAC bằng hàm <strong>constant-time</strong>, không dùng <code>memcmp</code>.</li>
            <li>Sinh khoá con từ khoá gốc bằng HKDF thay vì dùng một khoá cho mọi việc.</li>
          </ul>`,
        },
        {
          id: 'asymmetric',
          label: 'RSA / ECC',
          summary: 'Ký firmware, trao đổi khoá.',
          details: `<ul>
            <li>ECC (P-256, Ed25519) khoá ngắn, nhanh hơn RSA trên MCU.</li>
            <li>Ký firmware: server giữ private key (lý tưởng trong HSM), thiết bị chỉ cần public key.</li>
            <li>ECDH để hai bên thống nhất khoá phiên.</li>
          </ul>`,
        },
        {
          id: 'rng',
          label: 'Random & entropy',
          summary: 'Crypto yếu nhất ở chỗ số ngẫu nhiên.',
          details: `<ul>
            <li>Dùng TRNG phần cứng hoặc <code>getrandom()</code>; không dùng <code>rand()</code>.</li>
            <li>Thiết bị nhúng mới boot có ít entropy — sinh khoá ngay lúc boot đầu là rủi ro.</li>
            <li>Hàng loạt thiết bị cùng image, cùng seed = cùng "số ngẫu nhiên".</li>
          </ul>`,
        },
      ],
    },
    {
      id: 'secure-boot',
      label: 'Secure boot',
      summary: 'Chain of trust từ ROM đến ứng dụng.',
      posts: ['secure-boot-va-chain-of-trust'],
      details: `<ul>
        <li>ROM kiểm tra chữ ký bootloader bằng hash public key nạp trong <strong>OTP/eFuse</strong>.</li>
        <li>Bootloader kiểm tra kernel/FIT image; kernel kiểm tra rootfs (dm-verity).</li>
        <li>Mỗi mắt xích chỉ chạy mắt xích kế tiếp khi chữ ký hợp lệ.</li>
        <li>Chống rollback: version counter trong OTP/RPMB để không cài lại firmware cũ có lỗ hổng.</li>
        <li>Đốt eFuse là <strong>không đảo ngược</strong> — quy trình nhà máy phải được test kỹ.</li>
      </ul>`,
      related: ['uboot', 'zephyr-subsys'],
    },
    {
      id: 'key-storage',
      label: 'Lưu khoá',
      summary: 'OTP, secure element, TrustZone, RPMB.',
      details: `<ul>
        <li>Khoá trong flash thường = khoá công khai với ai có máy đọc flash.</li>
        <li><strong>Secure element</strong> (ATECC608, SE050): khoá không bao giờ rời chip, chỉ trả về kết quả ký.</li>
        <li><strong>TrustZone / OP-TEE</strong>: xử lý khoá trong "thế giới an toàn".</li>
        <li>Mỗi thiết bị một khoá riêng — lộ một thiết bị không lộ cả dòng sản phẩm.</li>
      </ul>`,
      related: ['emmc-partitions'],
    },
    {
      id: 'tls',
      label: 'TLS trên thiết bị',
      summary: 'mbedTLS, wolfSSL, OpenSSL; chứng chỉ.',
      details: `<ul>
        <li>Luôn verify chứng chỉ server — tắt verify "cho chạy được" là lỗ hổng phổ biến nhất.</li>
        <li>Thiết bị cần thời gian đúng để kiểm tra hạn chứng chỉ — xử lý khi chưa có NTP.</li>
        <li>Mutual TLS: mỗi thiết bị có client certificate riêng.</li>
        <li>Kế hoạch xoay vòng CA trước khi chứng chỉ gốc hết hạn.</li>
      </ul>`,
      related: ['mqtt'],
    },
    {
      id: 'hardening',
      label: 'Hardening',
      summary: 'Khoá cổng debug, giảm bề mặt tấn công.',
      details: `<ul>
        <li>Khoá JTAG/SWD (RDP level trên STM32, eFuse trên SoC) cho bản production.</li>
        <li>Tắt console UART hoặc yêu cầu xác thực.</li>
        <li>Không có mật khẩu mặc định giống nhau; không SSH bằng mật khẩu.</li>
        <li>Service chạy user riêng, quyền tối thiểu, chỉ mở cổng cần thiết.</li>
      </ul>`,
    },
    {
      id: 'secure-coding',
      label: 'Secure coding',
      summary: 'Không tin dữ liệu đầu vào.',
      details: `<ul>
        <li>Kiểm tra độ dài mọi dữ liệu từ mạng, radio, file cấu hình.</li>
        <li>Bật <code>-fstack-protector-strong</code>, <code>-D_FORTIFY_SOURCE=2</code>, PIE, RELRO.</li>
        <li>Fuzz parser giao thức (libFuzzer/AFL++) trên host.</li>
      </ul>`,
      related: ['sanitizers'],
    },
  ],
};
