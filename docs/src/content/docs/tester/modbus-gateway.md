---
title: Many Modbus devices behind one gateway
description: Let Modbus TCP client endpoints that reach the same gateway share a few connections to it, so a gateway that serves many devices by unit id is not overrun with connections.
sidebar:
  order: 2.3
---

A Modbus TCP gateway often sits in front of many devices: serial meters, drives or relays, each
answering on its own **Unit id**. In Protocol Bridge every device is a client endpoint of its own,
so it keeps its own points, poll interval and state. Without sharing, each of those endpoints
opens its own TCP connection to the gateway, and many gateways accept only a handful of
connections. With **Shared connections**, the endpoints that go to the same gateway use a few
connections between them.

## Turn sharing on

In the editor of a Modbus TCP client endpoint, set **Shared connections**:

| Value | Meaning |
|---|---|
| `0` (default) | the endpoint has its own connection, as before |
| `1` to `64` | endpoints with the same **Host**, the same **Port** and Modbus TCP framing share at most this many connections |

Give the same value to every endpoint behind the gateway. With `1`, all of them take turns on one
connection; a higher value lets several requests run at the same time, up to that many
connections, for a gateway that handles more than one at once. Start with `1` and raise it only
if the polls do not keep up and the gateway allows more connections.

Endpoints that share connections form a **group**. Each endpoint still reads only its own points
with its own **Unit id**; only the connections are common.

**Modbus RTU over TCP** cannot be shared: an RTU frame carries no transaction id, so the answers
on one connection could not be told apart. Such an endpoint always has its own connection.

## The group label

In the explorer, a shared endpoint shows a label after its name: **G1**, **G2** and so on, one per
group. Hover over the label to see the group:

- the gateway's address (host and port);
- the connections open and the limit, for example *1 of 2 connections open*;
- the endpoints in the group.

Filter the endpoint list by the label (`G1`) to see only the endpoints of that group.

## Settings shared by the group

Some settings belong to the connections, not to one device, so every endpoint of a group has the
same value:

- **Poll interval**;
- **Response timeout**;
- **Reconnect delay**;
- **Shared connections** (the limit);
- **Concurrent requests per connection (pipelining)**: how many requests each connection carries
  at once, so a group has at most *Shared connections* × this value requests waiting at the
  gateway. See [Connect to a device](../connect-a-device/#modbus-tcp-energy-meter) for when it helps.

When you change one of them on one endpoint and save, Protocol Bridge writes the new value to every
endpoint of the group. The form says so next to these settings, so you know the change affects the
other devices as well.

## When a device does not answer

A device that stops answering (switched off, a wrong unit id, a broken serial line behind the
gateway) affects only its own endpoint. That endpoint goes to *connecting* and retries on its own,
while the other endpoints of the group keep polling over the same connections.

A shared connection is closed and opened again only when:

- the connection fails: an I/O error, or the gateway closes it;
- a frame breaks the Modbus protocol;
- requests have been waiting for three times the **Response timeout** and no frame at all has come
  back on that connection.

So one silent device does not drop the connection for the others: as long as the gateway answers
for anyone, the connection stays open.

## Connection check and register reads

**Test connection** and the **Registers** panel (see [Finding the byte order](../byte-order/)) of a
shared endpoint go through its group: their requests take turns on the group's connections, so
they do not open an extra connection to the gateway.

## Find the unit ids that answer

Which devices does the gateway actually reach? Open any Modbus TCP client endpoint with the
gateway's address (save a new one first; it may stay stopped), switch to **Troubleshoot** and
use the **Unit ids** panel.

1. Set the range of unit ids (default 1 to 247; 0 is the broadcast address and is not scanned,
   248 to 255 are allowed because some TCP devices answer only on 255).
2. Set **Timeout per unit id** (default 300 ms). A gateway in front of slow serial devices may
   need more.
3. Optionally set the **probe register** (`HR:40001` or `IR:30001`); by default the endpoint's
   first register point is read, otherwise `HR:40001`.
4. Click **Scan**. The panel shows the time it may take at most: every unit id silent, so the
   count times the timeout (247 × 300 ms is about 74 seconds). **Cancel** stops the scan and keeps
   what it found so far.

For each unit id Protocol Bridge sends one read of one register (function code 3, or 4 for an
input register) and nothing else: no write, no diagnostic function. Each answer falls in one of
four groups:

| Result | Meaning |
|---|---|
| **Answers** | a device is there. An exception such as 02 (*illegal data address*) still counts: the device answered, it only refused that register |
| **Gateway: no response (0B)** | the gateway knows the unit id, but the device behind it did not answer |
| **Gateway: path unavailable (0A)** | the gateway has no route to that unit id |
| **Silent** | nothing came back within the timeout |

The list shows only the unit ids that answer, with the endpoint's own unit id marked; a line
below counts the other groups, and **Show all** lists every unit id. Some gateways answer with a
different unit id than the one asked for; the list then says *answers as unit NN*.

The scan always opens **one more connection** to the address, and the panel says so before it
starts. Many unit ids are silent, and each one waits for its whole timeout, so the scan does not
use the endpoint's own connection or the group's: the endpoints keep polling meanwhile. A gateway
that accepts only one connection may refuse the scan, or drop the endpoint's connection while it
runs. While the endpoint's frame trace runs, **Show frames** shows the scan's requests and answers.

Each device that answers then gets an endpoint of its own with that **Unit id**, and
**Shared connections** as described above.
