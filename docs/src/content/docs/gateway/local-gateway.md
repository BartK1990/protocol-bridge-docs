---
title: Central's local gateway
description: Let Protocol Bridge Central read devices itself, with a gateway it starts, enrolls and supervises on its own host.
sidebar:
  order: 5
---

Sometimes Central has to read devices or systems itself: a small plant with one server and no
separate gateway machine, or a system that only the Central host can reach. For this, Central can
run a **local gateway**: a gateway runtime on Central's own host that Central starts, enrolls and
keeps running.

The local gateway is a full gateway. It has every protocol and feature a gateway has: endpoints,
mappings, calculations, the offline buffer, configurations deployed from Central, endpoint health
and checks. It connects to Central the same way any gateway does, over MQTT (Sparkplug B) to
Central's built-in broker, but over the loopback interface of the Central host. Central marks it
**Local** wherever it lists gateways.

## Turn it on

The local gateway is off by default. Turn it on in Central's settings (`appsettings.json` or
environment variables), not in the web UI, and restart Central:

```json title="appsettings.json"
{
  "Central": {
    "LocalGateway": {
      "Enabled": true
    }
  }
}
```

In Docker, set the environment variable `Central__LocalGateway__Enabled: "true"` on the Central
container.

| Setting | Default | Meaning |
|---|---|---|
| `Enabled` | `false` | Start the local gateway |
| `Id` | `local` | The gateway id (1 to 32 characters: `a-z`, `0-9` and `-`) |
| `Site` | `central` | The site it belongs to |
| `Folder` | `local-gateway` in Central's data folder (`/data/local-gateway` in Docker) | Its configuration, link settings, key, certificates and offline buffer |
| `AllowRemoteControl` | `false` | Accept commands from Central's operators |
| `BufferMaxMb` | `100` | Values kept on disk while Central's broker is unreachable |
| `LicenseFolder` | the machine's licence folder | The folder of its [licence](../../licence/activate/) |
| `Watch` | `On` | `Off` turns the [data watch](../../tester/data-watch/) off for the whole local gateway |

`AllowRemoteControl` and `BufferMaxMb` are Central settings on purpose: as on any gateway,
allowing commands is decided by whoever installs the machine, and nobody can change it from the
web UI. Central writes both into the local gateway's `link.json` at every start.

## What Central does

1. **Enrolls it once.** On the first start Central creates a one-time enrollment token for
   itself (the audit log shows it as created by `system`) and enrolls the gateway. The gateway
   creates its own private key; Central never reads it. You don't need to add the gateway on the
   Gateways page, and you can't create an enrollment token for the local gateway's id there.
2. **Starts it and keeps it running.** If the gateway's process stops, Central starts it again
   after 1 s, then waits longer after each further failure, up to 60 s.
3. **Renews its certificate.** The gateway renews its client certificate by itself, as every
   gateway does.

Configure the local gateway like any other gateway: open its configuration in Central, add
endpoints and deploy.

## In Central's pages

- **Gateways**: the local gateway is listed first, with the **Local** badge, even before it has
  connected.
- **The gateway's page** shows its **Process** state: *Starting*, *Running*,
  *Restarting (attempt n, next in s)*, *Enrollment failed* with the reason, *Revoked* or *Error*,
  and how often it was restarted. Admins can click **Restart** to stop the gateway and start it
  again; the audit log records who did it.
- **System > Resources** lists the local gateway's process next to Central's own processes.
- Central's monitoring API reports `"local": true` for the local gateway and its `process`
  (state, restarts and the last error).

## Licence

Central is free, but the local gateway is a gateway: it needs a **Gateway licence** for Central's
machine. Without one it runs one endpoint for 30 minutes after each start, and its page shows the
time left and the reason. A Gateway licence that is already on the machine covers it.

Administrators activate and release the licence in the **Licence** section of the gateway's page, with
the same files as on [any other gateway](../../licence/activate/). The audit log records each step.

In Docker the local gateway cannot be licensed yet, so it runs with these limits.

## Server endpoints in Docker

The local gateway runs inside Central's container. A server endpoint on it, for example a Modbus
TCP or IEC 104 server, listens inside the container, so publish its port on the Central
container (`ports:` in the compose file).

## When something goes wrong

- **Enrollment failed: … no address on this machine …**: Central enrolls the gateway through
  one of its own addresses on the same machine. Let Central listen on plain `http` on a loopback
  or any address (the Docker image does, on port 8080). With `https` only, Central's web
  certificate must come from Central's own certificate authority.
- **Revoked**: the gateway's certificate was revoked on the Certificates page. Central does not
  enroll it again by itself. To enroll it again, delete `link.json` in the gateway's folder and
  click **Restart** on the gateway's page (or restart Central).
- **Error: … is the link of gateway …**: the `Id` or `Site` setting was changed after the
  gateway enrolled. Set them back, or delete `link.json` in the folder (or use a new `Folder`)
  and restart Central to enroll the new id.

## Turning it off

Set `Enabled` to `false` and restart Central. Central no longer starts the gateway; it stays in
the Gateways list as offline, and its folder is kept, so turning it on again continues where it
was.
