---
title: Connect to a device
description: Examples for reading a Modbus TCP meter, a Siemens S7 PLC, an OPC UA server, a classic OPC DA server, an IEC 61850 IED, an IEC 104 RTU, a DNP3 outstation and a Logix controller with the tester.
sidebar:
  order: 2
---

Every device is a **client** endpoint. Click **New endpoint** on the toolbar (or **+** next to
**Endpoints** in the explorer), choose the protocol and the role
**Client**, and fill in the settings below. The form only shows the settings of the chosen
protocol, each with its default value.

:::note
Make sure the laptop can reach the device: the same network, the right IP address and no
firewall in between. The endpoint shows its state (connecting, running, faulted) in the explorer
and on the **Overview**. If it stays *connecting*, use **Test connection** in the editor or the
**Troubleshoot** tab: see [Troubleshoot a connection](../troubleshoot/).
:::

## Modbus TCP energy meter

| Setting | Example | Notes |
|---|---|---|
| Host | `192.168.1.50` | the meter or the Modbus TCP gateway |
| Port | `502` | |
| Unit id | `1` | |
| Poll interval (ms) | `1000` | |
| Byte order of multi-register values | `ABCD` | `CDAB`, `BADC` or `DCBA` if 32- and 64-bit values look wrong |
| Shared connections | `0` | `0`: the endpoint's own connection; `1` to `64`: endpoints to the same gateway share at most this many |

Then add the values to read on the endpoint's **Points** tab with **Add point**, one address per
point (`HR:40001:f32`, `HR:40003`, `IR:30001:u32`, `CO:1`, `DI:10001`), or import them from a CSV
file: see [Import and export points](../import-export-points/). An endpoint reads exactly the
points in that table; with none, it reads nothing.

Address prefixes: `HR` holding register, `IR` input register, `CO` coil, `DI` discrete input.
The optional suffix sets the register type: `u16` (default), `i16`, `u32`, `i32`, `f32`, and the
64-bit `u64`, `i64`, `f64` (energy counters, doubles). A second suffix sets the byte order of one
point when it differs from the endpoint's: `HR:40011:f32:CDAB`.

Not sure where a value starts or which byte order the meter uses? Save the endpoint and open its
**Troubleshoot** tab: the **Registers** panel shows the registers in all four orders side by side,
see [Finding the byte order](../byte-order/).

Protocol Bridge merges neighbouring addresses into one read request (**Max gap to merge reads**,
**Registers per read request**), so a long point list stays fast.

**Concurrent requests per connection (pipelining)**, in the *Advanced* section, lets the endpoint
send several read requests before the answers come back (default `1`: one at a time). It helps
when each answer takes long to come back (a remote site, a slow network) and the device or gateway
handles several Modbus TCP transactions at once: the poll cycle then takes about one round trip
instead of one per request. It does not help with a gateway that passes every request to one
serial line, which answers one at a time anyway. A write always waits until nothing else is in
flight. Values go up to `16`; with *Modbus RTU over TCP* only `1` is allowed, since an RTU frame
carries no transaction id. If the device drops the connection or answers stop coming after you
raise the value, it does not handle several requests at once: set it back to `1`.

Several meters behind one Modbus TCP gateway, each with its own **Unit id**? Add one endpoint per
meter and set **Shared connections** on each, so they share a few connections to the gateway
instead of opening one each: see [Many Modbus devices behind one gateway](../modbus-gateway/).
Not sure which unit ids are in use? The **Unit ids** panel on the **Troubleshoot** tab lists the
ones that answer: see [Find the unit ids that answer](../modbus-gateway/#find-the-unit-ids-that-answer).

## Siemens S7 PLC

Works with S7-300, S7-400, S7-1200 and S7-1500. On S7-1200/1500, allow **PUT/GET communication**
in the CPU properties and switch off *optimized block access* for the data blocks you read.

| Setting | Example | Notes |
|---|---|---|
| Host | `192.168.0.10` | the CPU or its communication processor |
| Port | `102` | |
| Rack / Slot | `0` / `1` | S7-300: slot `2` |
| Poll interval (ms) | `1000` | |

Add the addresses to read on the **Points** tab (`DB1.DBD0:REAL`, `DB1.DBD4:DINT`, `DB1.DBX8.0`,
`DB1.DBW10:INT`). Besides those, the point `CPU.Run` shows the CPU state.

## OPC UA server

Click **Find servers…** next to **Endpoint URL** to pick the server instead of typing its address.
It looks on this computer, at a discovery URL you type, or scans one host for OPC UA servers, and
lists each server with its endpoints. Picking an endpoint fills in **Endpoint URL**, **Security
policy** and **Security mode** at once. See [Find OPC UA servers](../opc-ua-find-servers/).

| Setting | Example | Notes |
|---|---|---|
| Endpoint URL | `opc.tcp://192.168.0.20:4840` | filled in by **Find servers…** |
| Security policy / mode | `Basic256Sha256` / `SignAndEncrypt` | `None` for a quick test |
| User name / Password | | empty: anonymous |

The endpoint reads only the variables you choose. Open its **Browse server** tab and check
variables or whole folders: see [Browse a server](../browse-a-server/). Select a variable there
to read its current value, of any type, before you decide. You can also type a NodeId
(`ns=2;s=Pump1.Speed`) on the **Points** tab.

With a secured policy, the server has to trust Protocol Bridge and Protocol Bridge has to trust the
server. The first connection is usually rejected; open **Certificates**, find the server's
certificate under **Rejected** and click **Trust**. Give the server the Protocol Bridge certificate
shown under **This application**.

## OPC DA server (Windows)

Classic OPC DA servers run on Windows: install Protocol Bridge on the PC that hosts the server.
It reads the items over local COM, without DCOM settings across the network. The OPC Core
Components must be installed, as the DA server's setup usually does.

Click **Find servers…** next to **Server**: Protocol Bridge lists the DA servers registered on the
PC, or on the computer you type in **Host** (empty: the endpoint's **Computer**). Picking a server
fills in **Server**, **Computer** and, while it has none, the endpoint's name at once. Protocol
Bridge then connects once and shows the server's vendor, version and what it supports; for an old
server without data callbacks it also sets **Read** mode. When the list holds a single server and
**Server** is still empty, that server is picked by itself. Nothing is saved until you save the
endpoint.

| Setting | Example | Notes |
|---|---|---|
| Server (ProgID or CLSID) | `Matrikon.OPC.Simulation.1` | filled in by **Find servers…** |
| Collect values by | `Subscription` | the server sends changes; `Read` polls every update rate |
| Update rate (ms) | `1000` | |

An OPC DA endpoint reads only what you choose: the items on its **Points** tab. Open the **Browse
server** tab and check items or whole folders: see [Browse a server](../browse-a-server/). Items the
server gets later are taken the same way, after **Refresh**.

## IEC 104 RTU (controlled station)

| Setting | Example | Notes |
|---|---|---|
| Host | `192.168.10.5` | the RTU or the station gateway |
| Port | `2404` | |
| Common address (ASDU) | `1` | the station's address; values of other common addresses are ignored |
| General interrogation on connect | on | reads every value after connecting; then the RTU sends changes by itself |
| Time tags | `utc` | `local` if the RTU's interoperability list says its time tags are local time |
| Time zone | `Europe/Warsaw` | for local time tags; empty: the time zone of this computer |
| Clock synchronisation | `off` | `on_connect` sets the RTU's clock after each connect; `periodic` also every **Clock synchronisation period** |
| General interrogation period | `0` | seconds between general interrogations after the one on connect; `0`: none |
| Counter interrogation period | `0` | seconds between counter interrogations, which read the integrated totals; `0`: none |

Points are IOAs (`1001`, `2001`); **Detect points** finds them with a general interrogation.

IEC 104 time tags (CP56Time2a) are in UTC or in local time, and the two stations must agree.
With **Time tags** `local`, Protocol Bridge sends local time of the **Time zone**, with the
summer-time (SU) bit set in summer, and reads the RTU's time tags the same way: in the hour that
repeats when the clocks go back, the SU bit tells the two apart. The values in the tester, in
trends and on other protocols keep their true time. Give the zone by its name (`Europe/Berlin`,
`America/New_York`) rather than leaving it empty when the computer runs in UTC, as a container
or a server often does.

Commands carry a time tag when their **Command TypeID** has one (`C_SC_TA_1`, `C_SE_TC_1`, ...).
**Commands with time tag** `always` or `never` overrides this for every command, for an RTU
that expects all commands one way. The settings in this section change without reconnecting.

A periodic interrogation that comes due while the last one of its kind is still running is
skipped. If only the other kind is running, it waits for that one to end. An interrogation the
RTU never ends counts as running for at most the **Interrogation timeout**.

An IEC 104 **server** endpoint (the gateway seen by a SCADA) has the same **Time tags** and
**Time zone**: its spontaneous values carry them, and the age check of time-tagged commands
(**Max delay of time-tagged commands**) reads them.

### Interrogation groups and counter freeze (server)

A SCADA can interrogate part of a station: one of 16 interrogation groups, or one of 4 counter
groups. Give a server point its group on the **Points** tab:

| Point field | Values | Answers |
|---|---|---|
| Interrogation group | `1`..`16` | the interrogation of that group (QOI 21..36), with cause 21..36 |
| Counter group | `1`..`4`, integrated totals only | the counter interrogation of that group (RQT 1..4), with cause 38..41 |

Leave the field empty for no group. A general interrogation (QOI 20) still brings every point
except the integrated totals, and a general counter interrogation (RQT 5) brings every counter.

A counter interrogation can also freeze or reset the counters it addresses:

- **Freeze** (FRZ 1) keeps each counter's current value.
- **Freeze and reset** (FRZ 2) keeps it, then starts the counter over from 0.
- **Reset** (FRZ 3) starts the counter over from 0.

The server confirms a freeze or reset without sending values. The next counter interrogation that
reads (FRZ 0) sends the values of the last freeze; a counter never frozen sends its current value.
The source behind the gateway keeps counting, so after a reset the server sends the source's
count less its count at the reset. The source's own count stays unchanged, and that is what the
tester shows on the endpoint's points. Frozen values and resets are kept until the endpoint
restarts.

## IEC 61850 IED

| Setting | Example | Notes |
|---|---|---|
| Host | `192.168.10.21` | the protection relay, bay controller or meter |
| Port | `102` | |
| Mode | `Reports` | values from the IED's reports; `Poll` to read every point each interval |

Add points (`IED1LD0/MMXU1.TotW[MX]`, `IED1CTRL/XCBR1.Pos[CO]`) on the **Points** tab, or let
**Detect points** find them. Reports, commands, point detection and the connection settings are explained in
[Connect an IEC 61850 IED](../iec61850/).

## DNP3 outstation (RTU, IED)

| Setting | Example | Notes |
|---|---|---|
| Host | `192.168.1.30` | the RTU, IED or DNP3 gateway |
| Port | `20000` | |
| Master link address / Outstation link address | `1` / `1024` | as configured in the outstation |
| Enable unsolicited reporting | on | the outstation sends events by itself, for the classes ticked under it (class 1, 2 and 3 by default) |
| Class 1 / 2 / 3 event poll interval (ms) | `1000` / `10000` / `60000` | `0`: disabled |
| Integrity poll interval (s) | `3600` | reads every value again (class 0); `0`: only after connecting and after an event buffer overflow |

After connecting, Protocol Bridge runs an integrity poll and then takes events as the outstation
reports them. Each event class can also be polled on its own interval, for example class 1
(often breaker and alarm states) every second and class 3 every minute. Classes that are due at
the same time are read in one request. The polls run whether unsolicited reporting is on or off,
so they also catch events of an outstation that reports unsolicited only for some classes. With
all three intervals at `0` and unsolicited reporting off, events are read when the outstation
says it has some.

With unsolicited reporting for only some classes, the other classes are read as soon as the
outstation says it has events in them.

Protocol Bridge confirms every unsolicited response, so the outstation removes those events from
its buffer.

When the outstation asks for the time, **Sync the outstation's clock** sets it with the
**Time sync procedure**: *LAN* for an ordinary network, *non-LAN* for a serial converter or a
slow link, where the outstation's clock is corrected by the measured delay. The **Advanced**
section holds the timeouts, what the integrity poll reads (class 1, 2, 3 and 0, or class 0
only), the largest fragment accepted and the other link and startup settings; the defaults suit
most outstations.

## Allen-Bradley Logix controller (EtherNet/IP)

| Setting | Example | Notes |
|---|---|---|
| Host | `192.168.1.20` | the Ethernet module or the controller's built-in port |
| Port | `44818` | |
| Route path | `1,0` | backplane, slot of the controller; CompactLogix: `1,0` |

Add tags (`Line1_Speed`, `Motors[3].Current`, `Program:MainProgram.Count`) on the **Points** tab,
or let **Detect points** find them. Route paths, tag addresses, writing and point detection are explained in
[Connect an Allen-Bradley Logix controller](../ethernet-ip/).

## MQTT broker with JSON values

| Setting | Example | Notes |
|---|---|---|
| Host | `mqtt.example.com` | |
| Port | `8883` | with TLS on; `1883` without |
| User name, Password | | the password is stored encrypted |
| Client ID | | unique on the broker; empty: one derived from the endpoint |
| Key field, Value field | `Tag`, `Value` | which fields of a document name the point and hold its value |
| Decimal separator | `,` | for numbers written in strings, such as `"2,55"` |

Points are `topic#key`, for example `site1/telemetry#PUMP1_SPEED`; **Detect points** proposes
them by listening to the broker. The message layout, TLS and the points are explained in
[Read values from an MQTT broker](../mqtt/).

## No device at hand?

Use a Protocol Bridge **server** endpoint fed by the simulator as the device, as in the
[quick start](../quick-start/): IEC 104, Modbus TCP, DNP3 and OPC UA have a server role. For
IEC 61850, see [No IED at hand?](../iec61850/#no-ied-at-hand); for EtherNet/IP, see
[No controller at hand?](../ethernet-ip/#no-controller-at-hand); for MQTT, see
[No broker at hand?](../mqtt/#no-broker-at-hand).
