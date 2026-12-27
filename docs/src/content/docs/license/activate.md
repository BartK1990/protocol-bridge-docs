---
title: Activate a license
description: Activate Protocol Bridge Tester or Protocol Bridge Gateway with files, also on a machine without internet.
sidebar:
  order: 1
---

Protocol Bridge Tester (the desktop app) and Protocol Bridge Gateway need a license for the machine
they run on. Without one they run as a **demo**. Protocol Bridge Central is free.

Activation works with files that you carry between the machine and a computer with internet, so
the machine itself never goes online.

## What the demo does

Every protocol and feature works, with two limits:

- **One endpoint runs at a time**, a client or a server. Simulators and calculations do not count,
  so you can map simulated values to a real protocol. The other endpoints show **Unlicensed**. To
  try another one, stop the running endpoint and start the other.
- **It runs for 30 minutes.** The bar at the top of every page shows the time left. Then every
  endpoint stops; the pages, your configuration and the exports stay usable. Restart the
  application for another 30 minutes (on a gateway, restart the service).

What you configure in the demo is kept when you activate a license.

## Activate

You need the **license key** you got when you bought the license, such as
`PB-GATEWAY-7KQ2M-X4HPT-9WRDN-C3VFA`.

1. On the machine to be licensed, open **System > License**, enter the license key and click
   **Save request file**. The file ends in `.pbreq`.
2. Take the file to any computer with internet. On the [licensing website](https://license.protocol-bridge.com), open **Activate**,
   upload the request file and download the license file, which ends in `.pblic`.
3. Back on the machine, choose the license file under **Load license file**. The license is active
   at once, and the endpoints that waited for it start.

For the gateway that Central runs on its own machine, do the same in Central: open the gateway's
page and use its **License** section. Only administrators see it. See
[Central's local gateway](../../gateway/local-gateway/).

## What a license covers

- **One machine.** Any number of Protocol Bridge programs on it use the same license, for every
  user. To use another machine, [move the license](../move/).
- **A Gateway license also covers the tester** on the same machine. A Tester license does not cover
  the gateway.
- **Repairs.** The license stays valid when one part of the machine changes, such as its disk.
- **Virtual machines.** Live migration, a move to another host and a restored backup keep the
  license. A clone with a new hardware identity needs a license of its own.
- **Containers** cannot be licensed yet; Protocol Bridge runs there as a demo.
- **Updates** for a year from the purchase. See [Updates and versions](../updates/).

The request holds the license key, the product and its version, the machine's name and scrambled
(hashed) identifiers of its hardware, never the identifiers themselves.

## Where the license is kept

| System | Folder |
|---|---|
| Windows | `%ProgramData%\ProtocolBridge\license` |
| Linux | `/var/lib/protocolbridge/license` |

Include the folder in the machine's backup. For another folder, set `ProtocolBridge:LicenseFolder`
in the gateway's `appsettings.json`.

## When a license is not accepted

The **License** page shows the reason, and the previous license stays in place.

| Message | What to do |
|---|---|
| The license key is mistyped | Check the key character by character. |
| This license is for Protocol Bridge Tester (or Gateway) | Use the key of the product that runs here. |
| The license is for another machine | Load the file made from this machine's own request. |
| The license belongs to another installation | Save a new request file and activate again. |
| The license covers releases up to … | Install a version it covers, or [renew the updates](../updates/). |
| The licensing website says the license is already active | [Release it](../move/) on the other machine first. |
