---
title: 'The Modbus data model: coils, registers and the 40001 convention'
description: The four Modbus tables, why register 40001 is address 0, how 32-bit and 64-bit values, floats, scaled values and bit fields are stored in 16-bit registers, and what byte order means.
published: 2026-12-06
sidebar:
  label: Data model
  order: 2
---

Modbus knows exactly two kinds of data: **bits** and **16-bit words**. Everything else, including
temperatures, energy counters, set points and status words, is a convention built on top of
them by the device manufacturer. This page explains the tables, the numbering that confuses
everyone at first, and the conventions you will meet in register maps.

## The four tables

| Table | Size | Access | Typical content | Classic number | Read with | Write with |
|---|---|---|---|---|---|---|
| **Coils** | 1 bit | read / write | outputs, commands, enable flags | `00001`–`09999` | FC 01 | FC 05, FC 15 |
| **Discrete inputs** | 1 bit | read only | digital inputs, alarms, states | `10001`–`19999` | FC 02 | – |
| **Input registers** | 16 bits | read only | measurements | `30001`–`39999` | FC 04 | – |
| **Holding registers** | 16 bits | read / write | set points, configuration, and often measurements too | `40001`–`49999` | FC 03 | FC 06, FC 16 |

Each table has its own address space from 0 to 65535. Coil 0 and holding register 0 are
different things: the function code decides which table a request refers to.

In practice, many devices put everything into **holding registers**, measurements included,
because FC 03 is the one function every client supports. If a register map lists values without
saying which table they are in, try holding registers first. If you get *exception 02* or *01*,
try input registers. A table may also be a *view* of another: some devices map the same memory
into both input and holding registers.

## Address 0 is register 40001

The most common Modbus mistake is being off by one. There are two ways to number the same register:

- The **protocol address** (also called offset) is what goes into the frame. It starts at **0**.
- The **register number** (Modicon notation) is what most manuals print. It starts at **1**,
  and its first digit names the table: `4` for holding registers, `3` for input registers,
  `1` for discrete inputs and `0` for coils.

| Manual says | Table | Address in the frame |
|---|---|---|
| `40001` | holding register | `0` (`0x0000`) |
| `40108` | holding register | `107` (`0x006B`) |
| `30001` | input register | `0` |
| `10017` | discrete input | `16` |
| `00001` or just `1` | coil | `0` |

So **register number = table prefix + address + 1**. With five digits, the scheme only reaches
address 9998. Extended **six-digit** numbers (`400001`–`465536`) cover the whole range:
`400001` is again address 0.

Manuals are not consistent about this. Some list the **address** (`0x006B`, "register 107"),
others the **number** (`40108`). Some print "40108" but mean address 40108. When the values you read
look plausible but belong to the neighbouring register, you are off by one. Read a known value,
such as a serial number, a nominal voltage or a value you can see on the device's display, to find out
which convention the manual uses.

## Values larger than 16 bits

A register holds 16 bits: `0`–`65535` unsigned or `-32768`–`32767` signed. Real values often
don't fit, so manufacturers combine registers:

| Type | Registers | Example |
|---|---|---|
| `u16` / `i16` | 1 | status word, a temperature in 0.1 °C |
| `u32` / `i32` | 2 | energy counter in Wh, operating hours |
| `f32` (IEEE 754 single) | 2 | voltage `230.4`, frequency `49.98` |
| `u64` / `i64` / `f64` | 4 | large energy counters, high-resolution values |
| string | n | serial number, model name, 2 ASCII characters per register |

The protocol knows nothing about this. A request just reads N consecutive registers, and the
client has to know which registers belong together and how to combine them.

### Byte order

Modbus itself sends each register **big-endian**: high byte first. For values spread over several
registers, the specification says nothing, so there are four combinations in use. For a 32-bit
value with bytes `A B C D` (`A` the most significant), the two registers contain:

| Order | First register | Second register | Also called |
|---|---|---|---|
| `ABCD` | `A B` | `C D` | big-endian, "high word first" (the most common) |
| `CDAB` | `C D` | `A B` | word swap, "low word first" (very common too) |
| `BADC` | `B A` | `D C` | byte swap |
| `DCBA` | `D C` | `B A` | little-endian |

An example: `50.0` as an `f32` is `0x42480000`.

| Order | First register | Second register | A client expecting `ABCD` reads |
|---|---|---|---|
| `ABCD` | `0x4248` | `0x0000` | `50.0` |
| `CDAB` | `0x0000` | `0x4248` | `2.3777e-41` |

A wrong byte order rarely produces an error. It produces a wrong number, often one that looks
almost plausible. Tiny numbers like `2.3e-41`, huge ones like `1.1e+28`, or a counter that jumps
by 65536 are the typical signs.

:::tip[Try it]
Unsure about the start register or the order? The tester's
[register explorer](../../../docs/tester/byte-order/) reads a range of registers once and shows
every start address decoded in all four orders side by side, so you can pick the one that matches a
value you know.
:::

### Scaled integers

Many devices avoid floats and send integers with a fixed scale: `2304` means `230.4 V` (scale
0.1), `4998` means `49.98 Hz` (scale 0.01). The scale is in the manual, sometimes in a separate
"scale factor" register (a power of ten, as in the SunSpec models used by solar inverters).
Watch out for signed values in an unsigned register: `65535` is `-1` when the register is `i16`.

### Bits inside registers

Status and alarm words pack 16 flags into one register. Bit 0 is the least significant bit.
Manuals number bits either 0–15 or 1–16, so check one known flag. Some devices write
single bits with FC 22 (*Mask Write Register*), but most expect you to read, change and write the
whole register, which can overwrite a bit that changed in between.

## A register map, read like an engineer

A typical excerpt from an energy meter manual:

| Register | Description | Type | Unit | Access |
|---|---|---|---|---|
| 40001 | Voltage L1-N | float | V | R |
| 40003 | Voltage L2-N | float | V | R |
| 40013 | Frequency | float | Hz | R |
| 40101 | Total active energy | uint32 | Wh | R |
| 40201 | CT ratio | uint16 | – | R/W |

What it tells you:

- the values are **holding registers**, read with FC 03, and the first one is at **address 0**;
- floats take **two registers**, which is why the numbers advance by 2; the order is not stated,
  so check with a known voltage;
- there are **gaps** (40015–40100). Reading across a gap in one request may return
  *exception 02* on devices that don't implement the registers in between;
- the CT ratio is **writable**: be careful which registers a test writes to.

**Next:** [Modbus frames byte by byte](../frames/).
