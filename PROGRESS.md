# Work in progress

Paused at the user's request. Resume from "Remaining" below.

## Request being worked on

1. 25 new posts with diagrams: **done**.
2. Diagrams/charts in all posts (Mermaid): **done** (106 diagrams, all render).
3. Read posts in Vietnamese / English (Chinese dropped at the owner's request): infrastructure **done**; translations **in progress**.
4. My brain VI/EN toggle: infrastructure **done**; English text **not started**.
5. Final test of all new features: **not started**.

## How translations work

- One file per post: `src/content/translations/en/<slug>.md`, frontmatter with only `title` and `description`.
- Translate everything, including diagram labels and code comments; keep code unchanged.
- Internal links point to the English version: `/en/posts/<slug>/` (untranslated ones redirect to Vietnamese).
- After each batch: `npm run build`, then render-check diagrams (see CLAUDE.md, "Diagrams in posts").

## Translated to English (35/50)

- can-bus-co-ban-cho-firmware
- ci-cd-cho-firmware
- i2c-bus-lockup-va-clock-stretching
- kernel-module-va-character-driver
- linker-script-va-memory-map
- low-power-tren-mcu
- mcu-khoi-dong-the-nao
- memory-leak-va-phan-manh-heap
- priority-inversion-va-mutex
- spi-dma-hieu-nang-cao
- state-machine-cho-firmware
- systemd-cho-thiet-bi-nhung
- thiet-ke-giao-thuc-uart
- unit-test-cho-firmware
- yocto-layer-recipe-co-ban

## Remaining posts to translate to English

- bai-hoc-on-site-han-quoc
- ble-gatt-co-ban
- code-review-cho-firmware
- crash-report-tu-thiet-bi-ngoai-hien-truong
- cross-compile-toolchain-cmake
- crypto-tren-thiet-bi-nhung
- debug-jtag-swd-openocd-gdb
- debug-kernel-panic-va-loi-emmc
- device-tree-va-platform-driver
- dma-va-cache-coherency
- doc-datasheet-va-schematic
- emmc-tu-ben-trong
- fixed-point-va-float-tren-mcu
- flash-nor-nand-va-wear-leveling
- ghi-du-lieu-an-toan-khi-mat-dien
- logic-analyzer-debug-uart-i2c-spi
- misra-c-va-coding-standard
- mqtt-tren-thiet-bi-nhung
- mtls-cho-thiet-bi-iot
- oscilloscope-cho-lap-trinh-vien-firmware
- quy-tac-viet-isr
- ring-buffer-lock-free-isr
- rtsp-gstreamer-tren-thiet-bi-edge
- secure-boot-va-chain-of-trust
- single-thread-event-loop
- thiet-ke-hal-va-driver-layer
- thiet-ke-ota-cho-embedded-linux
- thiet-ke-watchdog-dung-cach
- tracing-voi-ftrace-va-perf
- tu-monolith-sang-microservice-tren-smart-home-hub
- usb-gadget-tren-embedded-linux
- volatile-va-memory-barrier-trong-c
- wifi-provisioning-cho-thiet-bi-iot
- zephyr-rtos-cho-nguoi-den-tu-embedded-linux
- zigbee-group-binding-scene

## Remaining after translations

- My brain English: create `src/data/brain/en/<branch>.ts` for each of the 12 branch files in `src/data/brain/` (hardware, peripherals, rtos, linux, storage, security, code, connectivity, architecture, debug, tooling, career), each exporting `Record<id, { label, summary, details }>`. The build warns about nodes still missing English.
- Final test: Newfeed language picker (VI/EN, remembered), post language switcher, every diagram renders in light/dark and in all 3 styles, My brain VI/EN toggle (labels, panel, search, related-post links), no broken internal links, no console errors, no horizontal overflow on mobile.
- Delete this file when everything is done.
