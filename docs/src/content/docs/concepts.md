---
title: Concepts
description: Endpoints, mappings, calculations and points, the building blocks of every Protocol Bridge configuration.
---

The tester and the gateway share one model. Learn these four words and every screen makes sense.

## Endpoint

An **endpoint** is one configured instance of a protocol driver. It has a name, a protocol, a
role and the driver's settings (host, port, poll interval, ...).

| Role | What it does | Examples |
|---|---|---|
| **Client** | connects to a device and reads its data | IEC 104 controlling station, Modbus master, DNP3 master, OPC UA client, S7 client, IEC 61850 MMS client, EtherNet/IP client, MQTT client (read-only) |
| **Server** | exposes data to other systems | IEC 104 controlled station, Modbus slave, DNP3 outstation, OPC UA server |

The *Simulator* client produces changing test values, so you can try everything without hardware.

A client endpoint can also have a **secondary address** for a redundant pair of devices: it then
follows whichever side is active. See [Redundant devices](../tester/redundant-devices/).

## Point

A **point** is one value of an endpoint: its address, type, value, quality and time stamp.
Points are protocol-neutral, so a value read over IEC 104 can be published over OPC UA.

| Type | Values |
|---|---|
| `Boolean` | on / off |
| `DoublePoint` | 0 intermediate, 1 off, 2 on, 3 indeterminate |
| `Integer`, `Counter` | whole numbers |
| `Float` | measured values |
| `Bitstring` | 32 bits |

### Quality

Every value is **Good**, **Uncertain** or **Bad**, whatever protocol it came from. A bad value must
not be used; an uncertain one is probably usable, but the device or the connection has a doubt about
it. **Conditions** say why:

| Condition | Meaning |
|---|---|
| not yet read | nothing has been received since the start |
| no communication | the device cannot be reached; the value is the last one received |
| not found | the address or item does not exist on the device |
| stale | the value was not updated |
| out of service | the value is blocked or taken out of service |
| substituted | a person or another source set the value; on its own it still counts as good |
| over range | the value is beyond its range |

The **Quality** column shows the quality in the protocol's own words, such as *BadNodeIdUnknown* for
OPC UA. Behind them are the quality bits of IEC 104, which mappings carry from one protocol to
another: **IV** invalid, **NT** not topical, **SB** substituted, **BL** blocked, **OV** overflow.

An OPC UA status code stays exactly as the device sent it, for example *BadSensorFailure*, when the
value goes on to an OPC UA client, through a gateway's OPC UA server or through central's. A mapping
that calculates a new value (a scale or an offset) sends the nearest general code instead.

Central's data access gives the same three words and conditions, over REST and in its JSON
messages over MQTT:

```json
{ "type": "Integer", "value": 0, "quality": "Bad", "conditions": ["notFound"],
  "reason": "Illegal data address (exception 2)",
  "timestamp": "2026-10-29T10:15:00.123Z", "receivedAt": "2026-10-29T10:15:00.180Z" }
```

`conditions` and `reason` are left out when there is nothing to say. The names are `notYetRead`,
`noCommunication`, `notFound`, `stale`, `outOfService`, `substituted` and `overRange`; more can be
added, so accept names you do not know. While a gateway or endpoint is offline, its points keep
their last value as `Bad` with `noCommunication`. In Sparkplug B the metric property `Quality` is
`192` for good, `64` for uncertain and `0` for bad.

### Names and flags

A point can also have a **name**, a description such as *Feeder 3 active power*. You write it,
or the device proposes it (an IEC 61850 description, an OPC UA DisplayName). The name is only a
description: mappings, commands and CSV files always find a point by its address, and two
points may have the same name.

A value can carry **flags**: facts from the device that are not quality, such as *test* (the
device is in test mode) or *clock not synchronized*. Flags are shown next to the quality but
never make a value bad; see [Live data](../tester/live-data-and-commands/#flags).

Each protocol writes addresses its own way:

| Protocol | Address examples |
|---|---|
| IEC 60870-5-104 | information object address, `1` to `16777215` |
| Modbus TCP | `HR:40001:f32`, `IR:30001`, `CO:1`, `DI:10001` |
| DNP3 | `BI:0`, `DBI:0`, `BO:0`, `CT:0`, `FC:0`, `AI:0`, `AO:0` |
| OPC UA | node id, e.g. `ns=2;s=Pump1.Speed`; on a server, a `/` in an address makes folders, e.g. `Pumps/P1/Speed` |
| OPC DA | item ID, e.g. `Random.Int4` or `Plant.Line1.Speed` |
| OPC XML-DA | `ItemName`, or `ItemPath\|ItemName` |
| Siemens S7 | `DB1.DBX0.0`, `DB1.DBW2:INT`, `DB1.DBD4:REAL`, `MW10`, `I0.0`, `Q0.1`, `T5`, `C3` |
| IEC 61850 | object reference with functional constraint, e.g. `IED1LD0/MMXU1.TotW[MX]`, `IED1CTRL/XCBR1.Pos[CO]` |
| EtherNet/IP | Logix tag, e.g. `Motors[3].Current`, `Program:Main.Count`, `Status.7`; CIP attribute `@0x01/1/5:WORD` |
| MQTT | `topic#key\|path`, e.g. `site1/telemetry#PUMP1_SPEED`, `plant/meter1\|data.P` |
| Simulator | point number, `1` to N |

## Mapping

A **mapping** routes points from a client endpoint (the source) to a server endpoint (the target):

- **Source address** `*` maps every point and keeps its address. Or pick one address.
- **Target address** and **target type** are optional; empty means the same as the source.
- **Scale** and **offset** convert numbers: `target = source × scale + offset`.
- **Forward commands** sends commands that the server receives (for example from SCADA) back to
  the source device. The device's confirmation or rejection goes back to the sender.

## Calculation

A **calculation** computes a new point from the live values of other points with a short
[Rhai](https://rhai.rs) script, such as `p1 + p2`. Calculated points belong to a *Calculation*
endpoint and are mapped like device points. See [Calculations](../gateway/calculations/).

## The configuration file

Endpoints, mappings and calculations are stored together in one JSON file:

| App | File |
|---|---|
| Desktop tester | `%LOCALAPPDATA%\ProtocolBridge\desktop.json` |
| Gateway | `%ProgramData%\ProtocolBridge\gateway.json` |

Because the format is the same, a configuration built in the tester runs on a gateway as it is.
