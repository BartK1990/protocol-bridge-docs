---
title: 'Modbus in practice: polling, gateways and troubleshooting'
description: How to poll Modbus devices efficiently, request limits, unit ids and gateways, timeouts, devices that allow one connection, security, and a checklist for when a device does not answer or shows wrong values.
published: 2026-12-06
sidebar:
  label: In practice
  order: 4
---

The protocol fits on a few pages. Most of the work in a real Modbus integration goes into
dealing with the devices. This page collects what usually matters on site.

## Polling efficiently

A client polls: it reads the same registers again and again. How you group those reads decides
how fast and how reliable the result is.

- **Read blocks, not single registers.** One request for 40 consecutive registers costs about the
  same as one request for one register. Reading 40 values one by one takes 40 round trips.
- **But don't read across gaps the device doesn't implement.** Many devices answer a block that
  includes a non-existent register with *exception 02* for the whole block. Split the block at the
  gap, or read only the ranges the map lists.
- **Keep within the limits** of a single request: 125 registers or 2000 bits for reads, 123
  registers or 1968 coils for writes. Many devices accept less, sometimes only 32 or 64 registers,
  and answer larger requests with *exception 03*. The manual rarely says so; a test tells you.
- **Poll at the rate the value changes.** Energy counters every 10 s, power every second,
  configuration once. On a 9600 baud RTU line, one request and response of 10 registers takes about
  50 ms including gaps and the device's reply time, so 20 devices × 5 blocks already need 5 s per
  cycle.
- **Don't read 32-bit values in two halves** across two requests: the value may change in between,
  and the two halves then belong to different moments. Read both registers in one request.

## Unit ids and gateways

The unit id (RTU: the slave address) selects the device on a serial bus. On Modbus TCP it is
usually only relevant behind a **gateway**:

```
SCADA ──TCP──► Gateway 192.168.1.10:502 ──RS-485──► unit 1 (meter)
                                                   ├─► unit 2 (meter)
                                                   └─► unit 3 (inverter)
```

- The client connects once to the gateway and sets the unit id per request.
- A device addressed directly over Ethernet usually ignores the unit id, or expects `1`, or `255`.
  The Modbus TCP guide recommends `255` for direct addressing, but many devices only answer `1`.
- A gateway that gets a request for a unit that doesn't answer should respond *exception 0B*, and
  for a unit it cannot route, *exception 0A*. Many gateways just stay **silent** instead, so a wrong
  unit id looks like a dead device.
- Behind a gateway, all requests share one serial line. Several clients polling the same
  gateway slow each other down, and timeouts must allow for the serial round trip and the queue.

## Timeouts and retries

- **Response timeout**: 1 s is a reasonable start for Modbus TCP. For RTU behind a gateway, allow
  for the serial time: 1–3 s.
- **Retries**: one retry hides a lost frame. More retries only hide a real problem and slow down the
  whole poll cycle.
- **Delay between requests**: some RTU devices need a pause after their response before they can
  take the next request. If a device answers every other request, add a short delay (10–50 ms).
- **Stale responses**: after a timeout on TCP, the late answer may still arrive. A client that
  doesn't check the transaction id may take it as the answer to the *next* request, and then every
  value is shifted by one request. Good clients discard it.

## One connection only

Many small devices and gateways accept only **one or two TCP connections**. A second client (a
laptop with a test tool, a second SCADA server) gets its connection refused, or, worse, takes over
the connection while the first client's reads start failing. Before you connect a test tool to a
device in production, find out whether something else is already polling it.

Some devices also close idle connections after a few seconds or minutes, and a client then has to
reconnect transparently.

## Writes deserve care

There are no access rights in Modbus: any client that reaches the device can write any writable
register. A wrong register number in a write command can change a CT ratio, a device address or a
baud rate, and then the device is gone from the bus until someone goes to site. When testing:

- read before you write, and write only registers the map marks as writable and safe;
- prefer a client that refuses writes unless you explicitly allow them;
- remember that FC 06 to a 32-bit value only changes half of it.

## Security

Classic Modbus has **no authentication and no encryption**, and was never meant to. Treat
everything that can reach port 502 as able to control the device:

- keep Modbus on a separate control network and allow only the clients that need it;
- do not forward port 502 to the internet: search engines that scan the internet list thousands of
  exposed Modbus devices;
- for connections across untrusted networks, put a gateway in between that speaks something
  secure (OPC UA with security, a VPN, TLS), or use Modbus/TCP Security (TLS on port 802) where both
  sides support it.

## Troubleshooting checklist

| Symptom | Likely causes |
|---|---|
| TCP connection refused | wrong IP or port; the device's connection limit is reached; Modbus TCP is disabled on the device |
| Connected, but no answer | wrong unit id (gateways stay silent); a serial tunnel that expects RTU over TCP; RTU device behind a gateway not answering (wrong baud rate, parity or address on the serial side) |
| Exception 01 | function not supported: holding vs input registers, or FC 06 vs FC 16 |
| Exception 02 | address doesn't exist: off by one (40001 vs 0), wrong table, or a block read across a gap |
| Exception 03 | too many registers in one request; an invalid value for a write |
| Exception 0A / 0B | gateway: no route to the unit, or the unit didn't answer on the serial side |
| Values plausible but wrong | off by one register; wrong scale factor; signed vs unsigned |
| Tiny or huge floats, counters jumping by 65536 | wrong byte order (`ABCD` vs `CDAB`); 32-bit value read from an odd start |
| Every other request times out | the device needs a delay between requests; two clients sharing one connection-limited device |
| Values shifted from one poll to the next | late responses after timeouts taken as the next answer; no transaction id check |

The fastest way through this list is to **look at the frames**: what was sent, what came back, and
how long it took. A frame trace answers in a minute what guessing at settings takes an hour to find.

:::tip[Try it]
The tester's [connection check](../../../docs/tester/troubleshoot/) goes through the steps above for a
Modbus TCP device. It checks whether the TCP port opens and the device answers Modbus, and it names
the exception and what to look at, for example a block read across a gap. Its frame trace shows
every request and response with timing.
:::

**Back to:** [Modbus overview](../overview/) · [all protocol guides](../../)
