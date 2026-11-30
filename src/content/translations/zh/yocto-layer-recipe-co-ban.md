---
title: 'Yocto 入门：layer、recipe、bbappend 与你自己的镜像'
description: 'Yocto 不是一个发行版，而是制作发行版的工具。layer 的结构、编写第一个 recipe、用 bbappend 修改现有 recipe，以及让构建又快又可复现的习惯。'
---

第一次打开 Yocto 项目，你会看到几十个 `meta-*` 目录、上千个 `.bb` 文件，以及一次要跑好几个小时的构建。但它的思维模型其实很简洁：**layer 包含 recipe，recipe 描述如何构建一个组件，image 把组件组合在一起**。

## 全景

```mermaid
flowchart TD
  subgraph Layers["各个 layer"]
    POKY["poky（meta、meta-poky）"]
    OE["meta-openembedded"]
    BSP["meta-vendor-bsp（芯片厂商的 BSP）"]
    MY["meta-mycompany"]
  end
  CONF["local.conf、bblayers.conf"] --> BB{{"bitbake"}}
  Layers --> BB
  BB --> FETCH["fetch → unpack → patch"]
  FETCH --> CFG["configure → compile → install"]
  CFG --> PKG["package（ipk/rpm/deb）"]
  PKG --> IMG["rootfs → image（.wic、.ext4）"]
  PKG --> SDK["开发者 SDK"]
```

- **poky**：构建系统核心和基础 recipe。
- 芯片厂商的 **BSP layer**：内核、bootloader、设备树、固件。
- **你自己的 layer**：应用程序、配置、镜像，以及对现有 recipe 的修改。永远不要直接修改别人的 layer。

## 第一个 recipe

```bitbake
# meta-mycompany/recipes-apps/hub-agent/hub-agent_1.4.0.bb
SUMMARY = "Hub agent：把设备连接到云端"
LICENSE = "CLOSED"

SRC_URI = "git://git.example.com/hub-agent.git;protocol=https;branch=main"
SRCREV  = "3f9c2a1d..."            # 固定 commit，保证构建可复现

S = "${WORKDIR}/git"

inherit cmake systemd

DEPENDS = "openssl mosquitto sqlite3"
SYSTEMD_SERVICE:${PN} = "hub-agent.service"

do_install:append() {
    install -d ${D}${sysconfdir}/hub-agent
    install -m 0644 ${S}/config/default.json ${D}${sysconfdir}/hub-agent/
}
```

`inherit cmake` 负责标准的 CMake configure/compile/install 步骤；你只需补充不同的部分。

## 用 bbappend 修改现有 recipe

想给内核加补丁，或修改 BusyBox 配置？在你的 layer 中创建 `.bbappend` 文件：

```bitbake
# meta-mycompany/recipes-kernel/linux/linux-vendor_%.bbappend
FILESEXTRAPATHS:prepend := "${THISDIR}/files:"
SRC_URI += "file://0001-fix-emmc-timeout.patch \
            file://hub.cfg"           # 内核配置片段
```

```mermaid
flowchart LR
  A["linux-vendor_6.1.bb（BSP layer）"] --> M(("bitbake 合并"))
  B["linux-vendor_%.bbappend（你的 layer）"] --> M
  M --> R["最终生效的 recipe"]
```

原始 layer 保持不变，因此把 BSP 升级到新版本时，只需修改 revision 并重新检查补丁。

## 你自己的镜像

```bitbake
# meta-mycompany/recipes-core/images/hub-image.bb
require recipes-core/images/core-image-minimal.bb

IMAGE_INSTALL:append = " hub-agent zigbee-daemon openssh-sftp-server"
IMAGE_FEATURES += "read-only-rootfs"
```

从最小镜像出发逐步添加，比从完整镜像出发再删减，得到的 rootfs 更小，安全漏洞也更少。

## 日常命令

```bash
bitbake hub-image                       # 构建镜像
bitbake -c devshell hub-agent           # 进入该 recipe 的构建环境 shell
bitbake -e hub-agent | grep ^SRC_URI=   # 查看合并所有 layer 之后的变量值
devtool modify hub-agent                # 把源码取到工作区，便于快速修改
bitbake -c populate_sdk hub-image       # 为应用团队生成 SDK
```

## 让构建又快又可复现的习惯

- 在多台机器和 CI 之间**共享 `DL_DIR` 和 `SSTATE_DIR`**：之后的构建只需几分钟。
- **固定一切：**具体的 `SRCREV`，每个 layer 固定分支（通常用 `kas` 或 `repo` manifest 管理）。
- **把配置从 `local.conf` 中分离：**放进你 layer 中的 distro 或 machine 配置，不依赖个人电脑。
- 任务失败时**阅读 `tmp/work/.../temp/log.do_*` 中的日志**——答案几乎总在那里。

## 结语

Yocto 的学习曲线很陡，但作为回报，你能完全掌控产品的操作系统：从 bootloader、内核到每一个库，并且能够精确重建多年前交付给客户的那一版固件。
