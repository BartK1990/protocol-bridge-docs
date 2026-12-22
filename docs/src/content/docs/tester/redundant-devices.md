---
title: Redundant devices
description: Give one client endpoint a primary and a secondary address, so Protocol Bridge follows whichever device of a redundant pair is active, with a heartbeat and points that tell SCADA which side is in use.
sidebar:
  order: 2.36
---

Critical devices are often built in pairs: two RTUs, two PLC CPUs, two OPC UA servers, or one
device with two network cards. Only one of them is **active** at a time. Instead of configuring
two endpoints and working out upstream which one to trust, give one client endpoint a
**primary** and a **secondary** address. Protocol Bridge connects to both **sides** and decides by
itself which side's values and commands count. Mappings, calculations and Central keep seeing one
endpoint with one set of points.

Redundancy works the same way for every client protocol that connects to an address: Modbus TCP
and RTU over TCP, IEC 60870-5-104, DNP3, Siemens S7, EtherNet/IP, IEC 61850, OPC UA, OPC XML-DA,
OPC DA and the MQTT client. Both sides use the same points and the same settings; only the address
differs. A redundant endpoint counts as one endpoint.

## Turn it on

In the endpoint editor, open the **Redundancy** section and turn on **Enable**. Then fill in the
secondary's address. The fields are the protocol's own address fields (host and port for most
protocols, the endpoint URL for OPC UA, the URL for OPC XML-DA, the computer for OPC DA). A field
you leave empty takes the primary's value, so a pair with one IP address and two ports, or two IP
addresses and one port, needs only the field that differs. The secondary's address must differ from
the primary's.

| Setting | Meaning | Default |
|---|---|---|
| **Standby** | *Hot*: both sides stay connected. *Cold*: the secondary is connected only while the primary has failed | Hot |
| **Active side indicator** | *None* (the connection decides), *Own flag* or *Side number* (below) | None |
| **Use a heartbeat** | *Device updates*, *Gateway writes*, or *Both* (below) | off |
| **Standby reads** | *All points*, or *Only the points redundancy watches* (the indicator and heartbeat points) | All points |
| **Return to primary** | without an indicator: go back to the primary once it has been healthy for the delay | on, 30 s |
| **Confirm time** | how long an indicator report must hold before it switches sides | 2 s |

Turning redundancy on or off, and changing the secondary's address or the standby mode, reconnects
the endpoint. Every other redundancy setting is applied to the running endpoint.

## Which side is active

A side is **healthy** while it is connected and its heartbeat, if you set one, is alive.

**Without an indicator**, Protocol Bridge chooses by connection:

- at start, the primary, or the secondary if only that one connects;
- when the active side fails, the other side at once, if it is healthy;
- with **Return to primary**, the primary again once it has been healthy for the delay.

**With an active side indicator**, the device decides. Pick a point of the endpoint and how it
reports:

- **Own flag**: each side reports its own role, for example a *CPU is primary* bit. A side is
  reported active when its value equals the value you give.
- **Side number**: one value names the active side, for example *active CPU = 1 or 2*. Give the
  value for the primary and for the secondary.

A report must hold for the confirm time before the endpoint switches. When both sides report
active, or neither does, the current side stays and the Troubleshoot tab shows a warning. When the
active side fails, the other healthy side takes over at once, whatever it reports, because values
of a healthy side are better than none.

With no healthy side, the endpoint's values become invalid (IV and NT) as on a lost connection,
and commands are refused.

## Heartbeat

A heartbeat catches a device that is connected but no longer working.

- **Device updates**: a point that the device keeps changing, a counter that grows or a boolean
  that flips. A side whose point does not change for the timeout counts as failed, even while its
  connection is up. A counter that wraps to 0 counts as a change; a bad or uncertain
  value does not, a substituted one does. For a polled protocol, make the timeout at least three poll intervals.
- **Gateway writes**: Protocol Bridge writes a point on a period, so the PLC or RTU knows its
  master is alive. A **counter** grows by 1 with each write and wraps to 0 after the maximum you
  set, or after 32767; a **toggle** alternates, starting with *true*. Write on **both sides**, so
  the standby device also sees its master, or on the **active** side only, for a pair whose standby
  must see the heartbeat stop (*The active side only*). After the number of refused or unanswered writes you set (3 by
  default), the side counts as failed.

The gateway's own writes are part of the endpoint's configuration: they are not checked against
command permissions, not forwarded through mappings and not listed one by one in command logs. The
frame trace shows them.

## Values and commands across a switchover

Only the active side's values are published. With **Standby reads: All points**, the standby side
reads everything too, so at a switchover the points carry on with the new side's values without a
gap. With **Only the points redundancy watches**, the standby side reads less, which halves the load
on the network and the devices; after a switchover the other points keep their last value, marked
not topical (NT), until the new side has read them.

Commands always go to the active side. A select-before-operate command whose select went to the
side that is no longer active is refused, so an operate never reaches a device that was not
selected.

## Points for SCADA

While redundancy is on, the endpoint has two points that Protocol Bridge makes itself:

| Address | Type | Value |
|---|---|---|
| `$redundancy/activeSide` | Integer | `0` no side active, `1` primary, `2` secondary |
| `$redundancy/standbyHealthy` | Boolean | `true` when the side that is not active could take over now |

They are listed at the top of the points table with a **System** label. Map them by address to a
server endpoint like any other point, for example as an IEC 104 measured value and a single point,
so a SCADA that only sees points can show which device is in use and alarm when the pair loses its
redundancy. A mapping of all points (`*`) does not include them, they cannot be written, and point
export leaves them out. With cold standby only `$redundancy/activeSide` exists, because a secondary
that is not connected cannot be judged.

Addresses that start with `$redundancy/` are reserved: a device point cannot have one.

## See what happens

- The **explorer** shows **P** or **S** after the endpoint's name for the active side, or a dash
  when no side is active.
- The **Troubleshoot** tab shows one card per side: its address, state, the indicator value, the
  heartbeat, and why it failed. **Switch to this side** makes a healthy side active by hand; the
  choice holds until that side fails or the indicator reports otherwise. Central shows the cards
  without the button.
- The **connection check** tests both addresses and shows the results under *Primary* and
  *Secondary*.
- The **frame trace** marks each frame **P** or **S** and can show one side only.
- The endpoint's health, also over MQTT/Sparkplug and to the AI assistant, includes the active
  side, the state of each side and the number of switchovers.
