---
title: Find OPC UA servers
description: Find the OPC UA servers on this computer, behind a discovery URL or on one host, see each server with its endpoints, and copy the endpoint URL, security policy and mode with one click.
sidebar:
  order: 2.35
---

To connect an OPC UA client endpoint you need the server's exact **endpoint URL** (host, port and
path), its **security policy and mode**, and whether it accepts anonymous users. **Find servers…**,
next to **Endpoint URL** in the endpoint editor, finds them for you.

## Where to look

Pick the source at the top of the dialog:

| Find servers | What it does | Starts |
|---|---|---|
| **This computer** | Asks the OPC UA discovery server on this computer (`opc.tcp://localhost:4840`) for the servers registered with it. | as soon as the dialog opens |
| **Discovery URL** | Asks the URL you type. It can be a discovery server on another computer, or a server itself, which answers with its own description. Empty: the host of **Endpoint URL** on port 4840. | with **Find** |
| **Scan a host** | Looks for servers on one computer: first asks its port 4840, then tries the ports you choose. Empty **Host**: the host of **Endpoint URL**. | with **Find** |

For **Scan a host**, **Ports** offers:

- **Common ports**: the ports OPC UA servers usually use (4840–4845, 4850, 4860, 4870, 48010,
  48020, 48030, 49320 for KEPServerEX, 51210, 51211, 53530, 62541, 62542).
- **All ports**: every port from 1 to 65,535, the common ones first. Protocol Bridge asks before it
  starts: a full scan can take several minutes and may be reported by the network's intrusion
  detection.
- **Custom**: a list of ports and ranges in **Port list**, for example `4840,48010,50000-50010`.

A port counts only when it answers like an OPC UA server; other services on open ports are left
out. Only one host is scanned: there is no sweep over an address range, because such sweeps upset
intrusion detection and fragile devices in plant networks.

**Stop after (s)** limits the search: 12 seconds by default, 600 for **All ports**, up to an hour.
When it runs out, the servers found so far stay in the list, and the dialog says how many ports
were checked.

While a search runs, the dialog shows its progress, and servers appear as they are found.
**Cancel** stops it and keeps the list. **Refresh** repeats the last search.

## Servers and their endpoints

Each server is a heading with its endpoints below it, the most secure first. An endpoint shows
its security policy and mode, the users it accepts, the server certificate and the URL. Servers
often announce their address with a computer name the network cannot resolve; Protocol Bridge
keeps the address you actually reached and shows the announced one next to it. A server found
twice (through the discovery server and on its own port, or on two network cards) is listed once.

Endpoints Protocol Bridge cannot use are listed greyed out with the reason, for example the
deprecated **Basic128Rsa15** policy, or HTTPS and WebSocket endpoints. An endpoint that accepts no
anonymous users says that it needs a user name (or certificate) to log on: fill in **User name**
and **Password** after picking it.

## Picking an endpoint

Click an endpoint: its URL, security policy and mode are copied into the endpoint's settings at
once, and the server's name becomes the endpoint's name while it has none. Click a server heading
to take its most secure endpoint. Picking another endpoint replaces the first. Nothing is saved
until you save the endpoint, so you can still undo or change the copied settings.

When a search on a new endpoint finds exactly one server, its most secure endpoint is copied by
itself, and the dialog says so.

After a pick, Protocol Bridge connects once to check it, with the same steps as **Check
connection** (connection, secure channel, endpoints and session, with the endpoint's user name and
password), and shows the result.

## Certificates

A secured endpoint needs the server to trust Protocol Bridge, and Protocol Bridge to trust the
server. Finding servers never trusts a certificate. When the check meets a server certificate
Protocol Bridge does not trust yet, it says so and puts the certificate under **Rejected** on the
**Certificates** page: click **Trust** there, then pick the endpoint again.

## When nothing is found

- **This computer**: no OPC UA discovery server runs here, or no server registered with it. Most
  servers do not register; try **Discovery URL** with the server's own address, or **Scan a host**.
- **Discovery URL**: check the host and port. The message is the same as the connection check's.
- **Scan a host**: the server may listen on a port outside the list. Try **All ports**, or give its
  port in **Custom**. A firewall that drops connections silently makes a full scan slow (several
  minutes); raise **Stop after** if it stops too early.
