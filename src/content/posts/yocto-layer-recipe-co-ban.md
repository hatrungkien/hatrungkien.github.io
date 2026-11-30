---
title: 'Yocto cho người mới: layer, recipe, bbappend và image của riêng bạn'
description: 'Yocto không phải một distro mà là công cụ tạo distro. Cấu trúc layer, viết recipe đầu tiên, sửa recipe có sẵn bằng bbappend, và những thói quen giúp build nhanh, tái lập được.'
date: 2026-01-11
tags: ['embedded-linux', 'tools']
---

Lần đầu mở một project Yocto, bạn sẽ thấy hàng chục thư mục `meta-*`, hàng nghìn file `.bb` và một bản build mất vài giờ. Nhưng mô hình tư duy của nó khá gọn: **layer chứa recipe, recipe mô tả cách build một thành phần, image gom các thành phần lại**.

## Bức tranh tổng thể

```mermaid
flowchart TD
  subgraph Layers["Các layer"]
    POKY["poky (meta, meta-poky)"]
    OE["meta-openembedded"]
    BSP["meta-vendor-bsp (BSP của hãng chip)"]
    MY["meta-mycompany"]
  end
  CONF["local.conf, bblayers.conf"] --> BB{{"bitbake"}}
  Layers --> BB
  BB --> FETCH["fetch → unpack → patch"]
  FETCH --> CFG["configure → compile → install"]
  CFG --> PKG["package (ipk/rpm/deb)"]
  PKG --> IMG["rootfs → image (.wic, .ext4)"]
  PKG --> SDK["SDK cho developer"]
```

- **poky**: lõi build system và các recipe cơ bản.
- **BSP layer** của nhà sản xuất chip: kernel, bootloader, device tree, firmware.
- **Layer của bạn**: ứng dụng, cấu hình, image, các sửa đổi lên recipe có sẵn. Không bao giờ sửa trực tiếp layer của người khác.

## Recipe đầu tiên

```bitbake
# meta-mycompany/recipes-apps/hub-agent/hub-agent_1.4.0.bb
SUMMARY = "Hub agent: kết nối thiết bị với cloud"
LICENSE = "CLOSED"

SRC_URI = "git://git.example.com/hub-agent.git;protocol=https;branch=main"
SRCREV  = "3f9c2a1d..."            # pin commit để build tái lập được

S = "${WORKDIR}/git"

inherit cmake systemd

DEPENDS = "openssl mosquitto sqlite3"
SYSTEMD_SERVICE:${PN} = "hub-agent.service"

do_install:append() {
    install -d ${D}${sysconfdir}/hub-agent
    install -m 0644 ${S}/config/default.json ${D}${sysconfdir}/hub-agent/
}
```

`inherit cmake` lo phần configure/compile/install chuẩn của CMake; bạn chỉ thêm phần khác biệt.

## Sửa recipe có sẵn bằng bbappend

Muốn thêm patch cho kernel hay đổi cấu hình BusyBox? Tạo file `.bbappend` trong layer của bạn:

```bitbake
# meta-mycompany/recipes-kernel/linux/linux-vendor_%.bbappend
FILESEXTRAPATHS:prepend := "${THISDIR}/files:"
SRC_URI += "file://0001-fix-emmc-timeout.patch \
            file://hub.cfg"           # config fragment cho kernel
```

```mermaid
flowchart LR
  A["linux-vendor_6.1.bb (BSP layer)"] --> M(("bitbake gộp"))
  B["linux-vendor_%.bbappend (layer của bạn)"] --> M
  M --> R["Recipe hiệu lực"]
```

Layer gốc giữ nguyên, nên việc nâng cấp BSP lên version mới chỉ là đổi revision và kiểm tra lại các patch.

## Image của riêng bạn

```bitbake
# meta-mycompany/recipes-core/images/hub-image.bb
require recipes-core/images/core-image-minimal.bb

IMAGE_INSTALL:append = " hub-agent zigbee-daemon openssh-sftp-server"
IMAGE_FEATURES += "read-only-rootfs"
```

Bắt đầu từ image tối thiểu rồi thêm dần sẽ cho rootfs nhỏ, ít lỗ hổng bảo mật hơn là bắt đầu từ image đầy đủ rồi bớt.

## Lệnh dùng hằng ngày

```bash
bitbake hub-image                       # build image
bitbake -c devshell hub-agent           # shell trong môi trường build của recipe
bitbake -e hub-agent | grep ^SRC_URI=   # xem giá trị biến sau khi gộp mọi layer
devtool modify hub-agent                # lấy source ra workspace để sửa nhanh
bitbake -c populate_sdk hub-image       # SDK cho team ứng dụng
```

## Thói quen giúp build nhanh và tái lập được

- **Dùng chung `DL_DIR` và `SSTATE_DIR`** giữa các máy và CI: build lần sau chỉ mất vài phút.
- **Pin mọi thứ:** `SRCREV` cụ thể, branch của từng layer cố định (thường quản lý bằng `kas` hoặc `repo` manifest).
- **Tách cấu hình khỏi `local.conf`:** đưa vào distro config hoặc machine config trong layer của bạn để không phụ thuộc máy cá nhân.
- **Đọc log trong `tmp/work/.../temp/log.do_*`** khi một task lỗi — câu trả lời gần như luôn ở đó.

## Kết

Yocto có đường cong học tập dốc, nhưng đổi lại bạn có toàn quyền kiểm soát hệ điều hành của sản phẩm: từ bootloader, kernel đến từng thư viện, và khả năng build lại chính xác bản firmware đã giao cho khách hàng nhiều năm trước.
