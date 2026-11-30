---
title: 'Yocto for beginners: layers, recipes, bbappend and your own image'
description: 'Yocto is not a distro but a tool for making distros. Layer structure, writing your first recipe, modifying existing recipes with bbappend, and habits for fast, reproducible builds.'
---

The first time you open a Yocto project you see dozens of `meta-*` directories, thousands of `.bb` files and a build that takes hours. But its mental model is quite compact: **layers contain recipes, a recipe describes how to build one component, and an image bundles components together**.

## The big picture

```mermaid
flowchart TD
  subgraph Layers["Layers"]
    POKY["poky (meta, meta-poky)"]
    OE["meta-openembedded"]
    BSP["meta-vendor-bsp (chip vendor BSP)"]
    MY["meta-mycompany"]
  end
  CONF["local.conf, bblayers.conf"] --> BB{{"bitbake"}}
  Layers --> BB
  BB --> FETCH["fetch → unpack → patch"]
  FETCH --> CFG["configure → compile → install"]
  CFG --> PKG["package (ipk/rpm/deb)"]
  PKG --> IMG["rootfs → image (.wic, .ext4)"]
  PKG --> SDK["SDK for developers"]
```

- **poky**: the core build system and basic recipes.
- **The chip vendor's BSP layer**: kernel, bootloader, device tree, firmware.
- **Your layer**: applications, configuration, images and changes to existing recipes. Never edit someone else's layer directly.

## Your first recipe

```bitbake
# meta-mycompany/recipes-apps/hub-agent/hub-agent_1.4.0.bb
SUMMARY = "Hub agent: connects devices to the cloud"
LICENSE = "CLOSED"

SRC_URI = "git://git.example.com/hub-agent.git;protocol=https;branch=main"
SRCREV  = "3f9c2a1d..."            # pin the commit for reproducible builds

S = "${WORKDIR}/git"

inherit cmake systemd

DEPENDS = "openssl mosquitto sqlite3"
SYSTEMD_SERVICE:${PN} = "hub-agent.service"

do_install:append() {
    install -d ${D}${sysconfdir}/hub-agent
    install -m 0644 ${S}/config/default.json ${D}${sysconfdir}/hub-agent/
}
```

`inherit cmake` handles the standard CMake configure/compile/install steps; you only add what differs.

## Modifying an existing recipe with bbappend

Want to add a kernel patch or change the BusyBox configuration? Create a `.bbappend` in your layer:

```bitbake
# meta-mycompany/recipes-kernel/linux/linux-vendor_%.bbappend
FILESEXTRAPATHS:prepend := "${THISDIR}/files:"
SRC_URI += "file://0001-fix-emmc-timeout.patch \
            file://hub.cfg"           # kernel config fragment
```

```mermaid
flowchart LR
  A["linux-vendor_6.1.bb (BSP layer)"] --> M(("bitbake merges"))
  B["linux-vendor_%.bbappend (your layer)"] --> M
  M --> R["Effective recipe"]
```

The original layer stays untouched, so upgrading the BSP to a new version is just a matter of changing the revision and re-checking the patches.

## Your own image

```bitbake
# meta-mycompany/recipes-core/images/hub-image.bb
require recipes-core/images/core-image-minimal.bb

IMAGE_INSTALL:append = " hub-agent zigbee-daemon openssh-sftp-server"
IMAGE_FEATURES += "read-only-rootfs"
```

Starting from a minimal image and adding what you need gives a smaller rootfs with fewer security holes than starting from a full image and removing things.

## Everyday commands

```bash
bitbake hub-image                       # build the image
bitbake -c devshell hub-agent           # shell inside the recipe's build environment
bitbake -e hub-agent | grep ^SRC_URI=   # see a variable after all layers are merged
devtool modify hub-agent                # pull the source into a workspace for quick edits
bitbake -c populate_sdk hub-image       # SDK for the application team
```

## Habits for fast, reproducible builds

- **Share `DL_DIR` and `SSTATE_DIR`** between machines and CI: later builds take only minutes.
- **Pin everything:** specific `SRCREV`s, fixed branches for each layer (usually managed with `kas` or a `repo` manifest).
- **Keep configuration out of `local.conf`:** put it in a distro or machine config in your layer so it does not depend on someone's laptop.
- **Read the logs in `tmp/work/.../temp/log.do_*`** when a task fails — the answer is almost always there.

## Wrapping up

Yocto has a steep learning curve, but in return you get full control over your product's operating system: from the bootloader and kernel down to every library, and the ability to rebuild exactly the firmware you shipped to customers years ago.
