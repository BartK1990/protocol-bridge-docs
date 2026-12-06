---
title: 'Modbus explained: what it is and where it is used'
description: What Modbus is, why it is still everywhere after more than 40 years, how its variants RTU, ASCII and TCP differ, and what it cannot do.
published: 2026-12-06
sidebar:
  label: Overview
  order: 1
---

Modbus is the simplest widely used industrial protocol, and probably the most common one. Energy
meters, inverters, drives, temperature controllers, PLCs, battery systems and building controllers
almost always speak it, often as their only protocol. If you work in automation, you will meet
Modbus sooner or later, usually on the day something has to be integrated quickly.

This guide has four parts:

1. **Overview** (this page): what Modbus is, its variants and its limits.
2. [**Data model**](../data-model/): coils, discrete inputs and registers, the 40001 numbering,
   and how values larger than 16 bits are stored.
3. [**Frames**](../frames/): requests, responses and exceptions byte by byte, for Modbus TCP and RTU.
4. [**In practice**](../in-practice/): polling, limits, unit ids, gateways, timeouts and troubleshooting.

## A short history

Modicon published Modbus in 1979 for its programmable controllers. It was simple, openly
documented and free to implement, so other manufacturers adopted it, and it became a common
language between devices from different vendors. Modbus over TCP/IP followed in the late 1990s.
Today the specifications are maintained by the Modbus Organization and can be downloaded free of
charge:

- *MODBUS Application Protocol Specification* (V1.1b3): function codes and the data model;
- *MODBUS over Serial Line Specification and Implementation Guide* (V1.02): RTU and ASCII;
- *MODBUS Messaging on TCP/IP Implementation Guide* (V1.0b): Modbus TCP;
- *MODBUS/TCP Security Protocol Specification*: Modbus over TLS.

The original terms were *master* and *slave*. Since 2020 the Modbus Organization uses **client**
(the device that asks) and **server** (the device that answers). Manuals and software use
both, and so does this guide where it helps.

## How it works in one paragraph

A Modbus **client** sends a **request**: "give me 10 holding registers starting at address 0" or
"set coil 5 to on". The **server** carries out the request and sends one **response**, either the
data or an **exception** that says why it could not. That's all. A server never speaks on its
own: no events, no subscriptions and no unsolicited messages. A client that wants to know about
changes has to **poll**, which means it asks again every second or so.

```
Client (SCADA, PLC, gateway)                 Server (meter, drive, PLC)
        │  Read holding registers 0..9  ────────►  │
        │  ◄────────  10 registers (20 bytes)      │
        │                  ... 1 s later ...       │
        │  Read holding registers 0..9  ────────►  │
```

Every request carries a **function code**, which says what to do, and the request's data
(addresses, quantities, values). This core is called the **PDU** (protocol data unit). It is the
same on every Modbus variant. Each variant wraps it differently for transport.

## Variants

| Variant | Transport | Framing | Where you meet it |
|---|---|---|---|
| **Modbus RTU** | serial line, mostly RS-485 | binary; unit address in front, CRC-16 at the end; frames separated by silence | field devices: meters, drives, sensors, controllers |
| **Modbus ASCII** | serial line | the same PDU as hex text, `:` at the start, `CR LF` at the end, LRC check | rare today; old equipment and modems |
| **Modbus TCP** | Ethernet, TCP port 502 | a 7-byte MBAP header in front, no checksum (TCP has one) | PLCs, gateways, modern devices, SCADA |
| **Modbus RTU over TCP** | TCP | the RTU frame including CRC, sent unchanged over TCP | transparent serial-to-Ethernet converters (not standardized) |
| **Modbus/TCP Security** | TLS over TCP, port 802 | Modbus TCP inside TLS, with X.509 certificates | still rare in devices |

**RTU and TCP are the two you need to know.** They carry exactly the same PDU. A Modbus *gateway*
(serial-to-Ethernet) takes requests on Modbus TCP, forwards them to an RTU bus and turns the
answers back into TCP. That's why so many Modbus TCP installations end in an RS-485 cable.

:::caution[RTU over TCP is not Modbus TCP]
A *transparent* serial server just tunnels the RTU bytes over TCP. A Modbus TCP client talking to
it gets no answer, or answers it cannot parse. If a "Modbus TCP" device never answers but
accepts the connection, ask whether it is actually a serial tunnel.
:::

## What Modbus does not have

Modbus is simple because it leaves a lot out, and it helps to know what's missing before you
plan an integration:

- **No data types.** A register is 16 bits. Whether two registers form a float, which one comes
  first, and whether a value is scaled by 10 is up to each manufacturer and its manual. See
  [Data model](../data-model/).
- **No time stamps and no quality.** A value is the value at the moment it was read. Events between
  two polls are lost unless the device latches them.
- **No events.** The client has to poll. Fast changes need fast polling, which costs bandwidth.
- **No discovery.** You cannot ask a device which registers it has. You need its register map.
  (Function 43/14, *Read Device Identification*, gives you the vendor and model at best, and many
  devices don't support it.)
- **No security** in the classic variants: no authentication and no encryption. Anyone who reaches
  port 502 can read and write. Modbus belongs on a segmented control network, behind a firewall,
  or behind a gateway that exposes something safer.

These gaps are also why Modbus is so easy to implement on a small microcontroller, and why it
is still the lowest common denominator of industrial communication.

## Where you meet it

- **Energy**: power and energy meters, PV inverters, battery management systems, chargers.
  Large energy counters are often 32- or 64-bit values across several registers.
- **Buildings**: HVAC controllers, heat pumps, room controllers, often RTU on RS-485.
- **Process and machines**: variable-speed drives, temperature controllers, remote I/O.
- **Integration**: almost every PLC, SCADA and gateway can be a Modbus client or server. Modbus is
  often the "least bad common option" between two systems that have nothing else in common.

:::tip[Try it]
The free [Protocol Bridge tester](../../../docs/tester/quick-start/) is a Modbus TCP client and
server. Connect it to a device, add a few registers and open **Troubleshoot** to see every
request and response decoded, the same frames as in [Frames](../frames/).
:::

**Next:** [the Modbus data model](../data-model/): coils, registers and the 40001 convention.
