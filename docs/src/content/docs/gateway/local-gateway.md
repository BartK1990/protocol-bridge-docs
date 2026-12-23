---
title: Central's local gateway
description: Let Protocol Bridge Central read devices itself, with a gateway it starts, enrolls and supervises on its own host.
sidebar:
  order: 5
---

Sometimes central has to read devices or systems itself: a small plant with one server and no
separate gateway machine, or a system that only the central host can reach. For this, central can
run a **local gateway**: a gateway runtime on central's own host that central starts, enrolls and
keeps running.

The local gateway is a full gateway. It has every protocol and feature a gateway has: endpoints,
mappings, calculations, the offline buffer, configurations deployed from central, endpoint health
and checks. It connects to central the same way any gateway does, over MQTT (Sparkplug B) to
central's built-in broker, but over the loopback interface of the central host. Central marks it
**Local** wherever it lists gateways.

## Turn it on

The local gateway is off by default. Turn it on in central's settings (`appsettings.json` or
environment variables), not in the web UI, and restart central:

```json title="appsettings.json"
{
  "Central": {
    "LocalGateway": {
      "Enabled": true
    }
  }
}
```

In Docker, set the environment variable `Central__LocalGateway__Enabled: "true"` on the central
container.

| Setting | Default | Meaning |
|---|---|---|
| `Enabled` | `false` | Start the local gateway |
| `Id` | `local` | The gateway id (1 to 32 characters: `a-z`, `0-9` and `-`) |
| `Site` | `central` | The site it belongs to |
| `Folder` | `local-gateway` in central's data folder (`/data/local-gateway` in Docker) | Its configuration, link settings, key, certificates and offline buffer |
| `AllowRemoteControl` | `false` | Accept commands from central's operators |
| `BufferMaxMb` | `100` | Values kept on disk while central's broker is unreachable |
| `Watch` | `On` | `Off` turns the [data watch](../../tester/data-watch/) off for the whole local gateway |

`AllowRemoteControl` and `BufferMaxMb` are central settings on purpose: as on any gateway,
allowing commands is decided by whoever installs the machine, and nobody can change it from the
web UI. Central writes both into the local gateway's `link.json` at every start.

## What central does

1. **Enrolls it once.** On the first start central creates a one-time enrollment token for
   itself (the audit log shows it as created by `system`) and enrolls the gateway. The gateway
   creates its own private key; central never reads it. You don't need to add the gateway on the
   Gateways page, and you can't create an enrollment token for the local gateway's id there.
2. **Starts it and keeps it running.** If the gateway's process stops, central starts it again
   after 1 s, then waits longer after each further failure, up to 60 s.
3. **Renews its certificate.** The gateway renews its client certificate by itself, as every
   gateway does.

Configure the local gateway like any other gateway: open its configuration in central, add
endpoints and deploy.

## In central's pages

- **Gateways**: the local gateway is listed first, with the **Local** badge, even before it has
  connected.
- **The gateway's page** shows its **Process** state: *Starting*, *Running*,
  *Restarting (attempt n, next in s)*, *Enrollment failed* with the reason, *Revoked* or *Error*,
  and how often it was restarted. Admins can click **Restart** to stop the gateway and start it
  again; the audit log records who did it.
- **System > Resources** lists the local gateway's process next to central's own processes.
- Central's monitoring API reports `"local": true` for the local gateway and its `process`
  (state, restarts and the last error).

## Server endpoints in Docker

The local gateway runs inside central's container. A server endpoint on it, for example a Modbus
TCP or IEC 104 server, listens inside the container, so publish its port on the central
container (`ports:` in the compose file).

## When something goes wrong

- **Enrollment failed: … no address on this machine …**: central enrolls the gateway through
  one of its own addresses on the same machine. Let central listen on plain `http` on a loopback
  or any address (the Docker image does, on port 8080). With `https` only, central's web
  certificate must come from central's own certificate authority.
- **Revoked**: the gateway's certificate was revoked on the Certificates page. Central does not
  enroll it again by itself. To enroll it again, delete `link.json` in the gateway's folder and
  click **Restart** on the gateway's page (or restart central).
- **Error: … is the link of gateway …**: the `Id` or `Site` setting was changed after the
  gateway enrolled. Set them back, or delete `link.json` in the folder (or use a new `Folder`)
  and restart central to enroll the new id.

## Turning it off

Set `Enabled` to `false` and restart central. Central no longer starts the gateway; it stays in
the Gateways list as offline, and its folder is kept, so turning it on again continues where it
was.
