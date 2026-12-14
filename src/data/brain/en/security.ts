import type { BrainText } from '../types';

const en: Record<string, BrainText> = {
  security: {
    label: 'Security & crypto',
    summary: 'Crypto primitives, secure boot, key storage, TLS, hardening.',
    details: `<p>The device sits in the user's hands — attackers have <strong>physical access</strong>, unlimited time, and can buy many devices to experiment on. Embedded security starts from that assumption.</p>`,
  },
  crypto: {
    label: 'Crypto primitives',
    summary: 'Symmetric, hash/MAC, asymmetric, RNG.',
  },
  aes: {
    label: 'AES & modes',
    summary: 'Use AEAD: AES-GCM or ChaCha20-Poly1305.',
    details: `<ul>
            <li><strong>Never use ECB</strong> — it leaks the structure of the data.</li>
            <li>CBC/CTR only encrypt and don't prevent tampering → add a MAC (encrypt-then-MAC).</li>
            <li><strong>GCM</strong>: encryption + authentication. The 96-bit nonce <em>must never repeat</em> with the same key.</li>
            <li>Many MCUs have hardware AES — faster and more resistant to side channels than software.</li>
          </ul>`,
  },
  'hash-mac': {
    label: 'Hash & HMAC',
    summary: 'SHA-256, HMAC, KDF.',
    details: `<ul>
            <li>SHA-256 to check integrity; <strong>HMAC</strong> when you need to prove who created something (with a secret key).</li>
            <li>A CRC only detects random errors, it does not prevent forgery.</li>
            <li>Compare MACs with a <strong>constant-time</strong> function, not <code>memcmp</code>.</li>
            <li>Derive child keys from a root key with HKDF instead of using one key for everything.</li>
          </ul>`,
  },
  asymmetric: {
    label: 'RSA / ECC',
    summary: 'Firmware signing, key exchange.',
    details: `<ul>
            <li>ECC (P-256, Ed25519) has short keys and is faster than RSA on MCUs.</li>
            <li>Firmware signing: the server holds the private key (ideally in an HSM), the device only needs the public key.</li>
            <li>ECDH lets two sides agree on a session key.</li>
          </ul>`,
  },
  rng: {
    label: 'Randomness & entropy',
    summary: 'Crypto is weakest where its random numbers come from.',
    details: `<ul>
            <li>Use a hardware TRNG or <code>getrandom()</code>; never <code>rand()</code>.</li>
            <li>A freshly booted embedded device has little entropy — generating keys on the very first boot is risky.</li>
            <li>A batch of devices with the same image and the same seed = the same "random numbers".</li>
          </ul>`,
  },
  'secure-boot': {
    label: 'Secure boot',
    summary: 'A chain of trust from the ROM to the application.',
    details: `<ul>
        <li>The ROM verifies the bootloader signature with a public key hash programmed into <strong>OTP/eFuses</strong>.</li>
        <li>The bootloader verifies the kernel/FIT image; the kernel verifies the rootfs (dm-verity).</li>
        <li>Each link only runs the next one when its signature is valid.</li>
        <li>Anti-rollback: a version counter in OTP/RPMB so old firmware with vulnerabilities cannot be reinstalled.</li>
        <li>Burning eFuses is <strong>irreversible</strong> — the factory process must be tested thoroughly.</li>
      </ul>`,
  },
  'key-storage': {
    label: 'Key storage',
    summary: 'OTP, secure elements, TrustZone, RPMB.',
    details: `<ul>
        <li>A key in flash is usually a public key to anyone with a flash reader.</li>
        <li><strong>Secure elements</strong> (ATECC608, SE050): the key never leaves the chip, only signatures come out.</li>
        <li><strong>TrustZone / OP-TEE</strong>: keys are handled in the "secure world".</li>
        <li>A unique key per device — compromising one device doesn't compromise the whole product line.</li>
      </ul>`,
  },
  tls: {
    label: 'TLS on devices',
    summary: 'mbedTLS, wolfSSL, OpenSSL; certificates.',
    details: `<ul>
        <li>Always verify the server certificate — disabling verification "to make it work" is the most common vulnerability.</li>
        <li>The device needs the correct time to check certificate validity — handle the case where NTP hasn't synced yet.</li>
        <li>Mutual TLS: every device has its own client certificate.</li>
        <li>Plan CA rotation before the root certificate expires.</li>
      </ul>`,
  },
  hardening: {
    label: 'Hardening',
    summary: 'Locking debug ports, shrinking the attack surface.',
    details: `<ul>
        <li>Lock JTAG/SWD (RDP level on STM32, eFuses on SoCs) in production builds.</li>
        <li>Disable the UART console or require authentication.</li>
        <li>No identical default passwords; no password-based SSH.</li>
        <li>Services run as their own users with minimal privileges, and only the necessary ports are open.</li>
      </ul>`,
  },
  'secure-coding': {
    label: 'Secure coding',
    summary: "Don't trust input data.",
    details: `<ul>
        <li>Check the length of all data coming from the network, radios and config files.</li>
        <li>Enable <code>-fstack-protector-strong</code>, <code>-D_FORTIFY_SOURCE=2</code>, PIE, RELRO.</li>
        <li>Fuzz protocol parsers (libFuzzer/AFL++) on the host.</li>
      </ul>`,
  },
};

export default en;
