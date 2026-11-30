---
title: 'Crypto trên thiết bị nhúng: chọn đúng thuật toán và tránh những lỗi kinh điển'
description: 'AES mode nào, khi nào cần HMAC, ECC hay RSA, số ngẫu nhiên lấy từ đâu — hướng dẫn thực dụng cho kỹ sư firmware không chuyên về mật mã.'
date: 2026-06-28
tags: ['security', 'c-cpp']
---

Mình học ngành Công nghệ thông tin ở Học viện Kỹ thuật Mật mã, và một trong những bài học đầu tiên là: **đừng tự phát minh thuật toán mã hoá**. Trên thực tế đi làm, mình bổ sung thêm: *cũng đừng tự ghép các thuật toán chuẩn theo cách mình nghĩ là đúng*. Phần lớn lỗ hổng crypto trên thiết bị không nằm ở AES hay SHA, mà ở cách dùng chúng.

## Bức tranh tổng quát

| Mục tiêu | Công cụ |
|---|---|
| Giữ bí mật dữ liệu | Mã hoá đối xứng (AES, ChaCha20) |
| Phát hiện sửa đổi + xác định người tạo (dùng chung khoá) | MAC (HMAC-SHA256, hoặc AEAD) |
| Chứng minh nguồn gốc mà không chia sẻ khoá bí mật | Chữ ký số (ECDSA, Ed25519, RSA) |
| Thống nhất khoá qua kênh không an toàn | Trao đổi khoá (ECDH, X25519) |
| Kiểm tra toàn vẹn (không có kẻ tấn công) | Hash (SHA-256) hoặc CRC |

```mermaid
flowchart TD
  Q{"Bạn cần gì?"}
  Q --> C["Bí mật + toàn vẹn dữ liệu"] --> AEAD["AES-GCM / ChaCha20-Poly1305"]
  Q --> I["Chỉ toàn vẹn, khoá chung"] --> MAC["HMAC-SHA256"]
  Q --> S["Chứng minh nguồn gốc (firmware, lệnh)"] --> SIG["ECDSA / Ed25519"]
  Q --> K["Thoả thuận khoá phiên"] --> ECDH["ECDH (X25519, P-256) + HKDF"]
  Q --> H["Dấu vân tay dữ liệu"] --> SHA["SHA-256"]
```


## Mã hoá đối xứng: dùng AEAD

**AEAD** (Authenticated Encryption with Associated Data) vừa mã hoá vừa xác thực. Hai lựa chọn mặc định:

- **AES-GCM** — nhanh khi chip có AES phần cứng.
- **ChaCha20-Poly1305** — nhanh trên MCU không có AES phần cứng, dễ cài đặt constant-time.

Những mode cần tránh hoặc phải dùng rất cẩn thận:

- **ECB**: khối giống nhau cho bản mã giống nhau → lộ cấu trúc. Không dùng.
- **CBC / CTR không kèm MAC**: kẻ tấn công sửa được bản mã mà không bị phát hiện (bit-flipping, padding oracle).

### Quy tắc sống còn của GCM: không lặp nonce

Với cùng một khoá, **nonce không bao giờ được dùng lại**. Lặp nonce trong GCM làm lộ XOR của hai bản rõ và cho phép giả mạo tag. Trên thiết bị nhúng, nguy cơ đến từ:

- Bộ đếm nonce lưu trong RAM, reset về 0 sau mỗi lần khởi động.
- Bộ đếm lưu trên flash nhưng mất điện trước khi kịp ghi.

Giải pháp: nonce = (ID thiết bị hoặc giá trị ngẫu nhiên khi boot) + bộ đếm; hoặc dùng khoá phiên mới cho mỗi kết nối.

## Hash, MAC và một lỗi so sánh

CRC phát hiện lỗi ngẫu nhiên, **không** chống giả mạo — ai cũng tính lại được CRC. SHA-256 cũng vậy nếu không có bí mật. Cần chứng minh "dữ liệu này do người có khoá tạo ra" thì dùng **HMAC**.

Khi kiểm tra MAC, đừng dùng `memcmp`:

```c
/* memcmp dừng ngay ở byte khác đầu tiên -> thời gian lộ thông tin */
int ct_equal(const uint8_t *a, const uint8_t *b, size_t n) {
    uint8_t d = 0;
    for (size_t i = 0; i < n; i++) d |= a[i] ^ b[i];
    return d == 0;
}
```

Thư viện crypto đều có hàm này (`mbedtls_ct_memcmp`, `CRYPTO_memcmp`) — dùng của thư viện.

## Bất đối xứng: ECC thường là lựa chọn tốt hơn trên MCU

- **ECDSA P-256** hoặc **Ed25519** cho chữ ký: khoá 32 byte, ký và xác minh nhanh hơn RSA-2048 nhiều lần trên MCU, chữ ký nhỏ.
- **RSA** vẫn phổ biến cho tương thích (ROM bootloader của nhiều SoC chỉ hỗ trợ RSA). Xác minh RSA nhanh, ký chậm.
- **X25519 / ECDH** cho trao đổi khoá.

Ứng dụng điển hình nhất: **ký firmware**. Private key nằm trên server ký (lý tưởng trong HSM), thiết bị chỉ chứa public key — lộ firmware không lộ khả năng ký.

## Khoá đến từ đâu? Tách khoá theo mục đích

Một khoá gốc cho mọi việc là thiết kế tồi. Dùng **HKDF** để sinh khoá con theo mục đích:

```text
k_storage = HKDF(master, info="storage-v1")
k_cloud   = HKDF(master, info="cloud-auth-v1")
```

Và quan trọng hơn: **mỗi thiết bị một khoá riêng**. Một khoá chung cho cả dòng sản phẩm nghĩa là mở một thiết bị ra là lộ tất cả.

```mermaid
flowchart TD
  ROOT["Khoá gốc thiết bị (OTP / secure element)"] --> KDF{{"HKDF với nhãn khác nhau"}}
  KDF --> K1["Khoá mã hoá dữ liệu lưu trữ"]
  KDF --> K2["Khoá xác thực với cloud"]
  KDF --> K3["Khoá ký log chẩn đoán"]
```


## Số ngẫu nhiên: mắt xích yếu nhất

- Không dùng `rand()` / `random()` cho bất kỳ mục đích bảo mật nào.
- Trên Linux: `getrandom()`. Trên MCU: TRNG phần cứng, qua thư viện (mbedTLS `ctr_drbg` được seed từ TRNG).
- Thiết bị mới boot có rất ít entropy. Sinh khoá dài hạn ngay lần boot đầu tiên trên dây chuyền là rủi ro — kiểm tra nguồn entropy hoặc nạp khoá từ hệ thống nhà máy.

## Thư viện và phần cứng

- **mbedTLS** (nay là TF-PSA-Crypto/PSA Crypto API), **wolfSSL**, **libsodium**/**Monocypher** (nhỏ gọn, API khó dùng sai), **OpenSSL** trên Linux.
- Tận dụng **AES/SHA/PKA phần cứng** của chip: nhanh hơn, tiết kiệm điện, và thường ít rò rỉ side-channel hơn bản phần mềm.
- **Secure element** (ví dụ ATECC608, SE050) giữ private key không bao giờ rời chip.

## Checklist review code crypto

- [ ] Có dùng AEAD không? Nếu không, MAC có được kiểm tra **trước** khi giải mã không?
- [ ] Nonce/IV có bao giờ lặp với cùng khoá không, kể cả sau reboot và mất điện?
- [ ] So sánh MAC/tag có constant-time không?
- [ ] Khoá có riêng cho từng thiết bị và từng mục đích không?
- [ ] Số ngẫu nhiên lấy từ nguồn nào?
- [ ] Khoá nằm ở đâu, ai đọc được nó khi có thiết bị trong tay?

Câu hỏi cuối cùng dẫn tới chủ đề của bài tiếp theo: [secure boot và chain of trust](/posts/secure-boot-va-chain-of-trust/).
