---
title: 'Reading datasheets and schematics: the most underrated skill of an embedded programmer'
description: 'How datasheets, reference manuals and errata differ; what to read first and what later; and what to look for on a schematic before writing the first line of a driver.'
---

When a peripheral "doesn't work", newcomers often search for sample code online and try again and again. Experienced engineers open the datasheet and the schematic. After a few years, I believe that reading hardware documentation is one of the biggest differences between an average and a good embedded programmer — and it can be learned.

## Three kinds of documents, three purposes

| Document | Answers | Example content |
|---|---|---|
| **Datasheet** | What *is* this chip, electrically and physically? | Pinout, voltages, currents, timing, temperature, package |
| **Reference manual** | *How* do you program this chip? | Description of every peripheral, register and bit, initialisation sequences |
| **Errata** | Where is this chip *wrong*? | Known silicon bugs and workarounds |

There are also **application notes** (how to do a specific thing, such as designing a power supply or optimising an ADC) and the CPU core's **programming manual** (Cortex-M, RISC-V).

> **Always read the errata.** I have seen many days of debugging end with one line in the errata: "Peripheral X may not work when enabled together with Y — workaround: ...".

## Reading the datasheet of an external chip (sensor, driver, memory)

The order I usually follow:

1. **First page & block diagram**: what the chip does, which blocks it has, which bus it talks over.
2. **Pin description**: which pins are inputs/outputs, which need pull-ups, which select the I2C address/SPI mode, which must be tied to a fixed level.
3. **Electrical characteristics**: operating voltage, logic levels (V<sub>IH</sub>/V<sub>IL</sub>) — a 1.8 V chip wired directly to a 3.3 V MCU can be damaged or fail to recognise logic levels.
4. **Timing diagrams** for the interface: maximum frequency, setup/hold times, sampling edge, delays between commands, start-up time after power-on.
5. **Initialisation / power-up sequence**: many chips need a few milliseconds after power-on, or need to be reset in a particular order.
6. **Register map**: only now read each register in detail.

**Absolute maximum ratings** are destruction limits, *not* operating conditions. The design must stay within the **recommended operating conditions**.

```mermaid
flowchart TD
  A["First page + block diagram"] --> B["Pin description"]
  B --> C["Electrical characteristics"]
  C --> D["Timing diagram"]
  D --> E["Power-up sequence"]
  E --> F["Register map"]
  F --> G["Errata"]
```


## Reading an MCU reference manual

For a new peripheral, say the ADC:

1. Read the peripheral's **introduction and block diagram**.
2. Find the **"how to"/functional description** section: it usually has a step-by-step initialisation sequence — follow that order exactly.
3. Check the **clock**: where the peripheral gets its clock from and which register enables it (RCC on STM32). Half the time, "the peripheral doesn't work" means the clock was never enabled.
4. Check the **pins**: which alternate function, how the GPIO is configured.
5. Check **interrupts and DMA**: which request, which channel.
6. Read **every bit** of the registers you will write — especially bits marked "reserved, must be kept at reset value".

## Reading a schematic: what to look for before writing a driver

You don't need to design circuits, but you should be able to answer these questions from the schematic:

- **Power**: which rail powers the chip? Is that rail switched by a GPIO (a load switch) that the firmware must control?
- **Voltage levels** of each bus: is there a level shifter? Automatic bidirectional level shifters sometimes misbehave at high speeds or with push-pull signals.
- **Pull-ups/pull-downs**: does I2C have pull-ups, and of what value? Does the external chip's reset pin have a pull-up, or does it depend on the firmware?
- **Strap/boot mode pins**: some pins are read at reset to choose the boot mode — the firmware must not drive them wrongly during boot.
- **Interrupt pins**: active-low or active-high, open-drain (needs a pull-up) or push-pull.
- **Test points and debug headers**: is there SWD and a UART console? If not, ask for them in the next revision.

## Turning documentation into code

One habit that helps a lot: **put document references right in the code**.

```c
/* BME280 datasheet rev 1.6, section 5.4.5: ctrl_hum must be written BEFORE
   ctrl_meas for the change to take effect. */
write_reg(BME280_CTRL_HUM, osrs_h);
write_reg(BME280_CTRL_MEAS, (osrs_t << 5) | (osrs_p << 2) | MODE_NORMAL);
```

The next reader (including you in six months) knows **why** the order matters and where to look it up.

## When the documentation and reality disagree

It happens more often than you think. Then:

1. Double-check the **document version** and the **chip revision** (printed on the package).
2. Read the errata and the manufacturer's forums.
3. Measure with a [logic analyzer](/en/posts/logic-analyzer-debug-uart-i2c-spi/) or an [oscilloscope](/en/posts/oscilloscope-cho-lap-trinh-vien-firmware/) to get evidence.
4. Ask the distributor's FAE (field application engineer) — with measured evidence, you will get an answer much faster.

```mermaid
flowchart LR
  A["Behaviour differs from the docs"] --> B["Check document version + chip revision"]
  B --> C["Read errata, forums"]
  C --> D["Measure with a logic analyzer / oscilloscope"]
  D --> E["Ask the FAE with evidence"]
```


## Wrapping up

A datasheet hundreds of pages long looks scary, but you rarely need to read all of it. Knowing **what to read, in what order, and what to look for on the schematic** saves you days of trial and error — and lets you talk to hardware engineers as a real colleague.
