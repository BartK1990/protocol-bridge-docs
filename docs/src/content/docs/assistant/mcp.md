---
title: Using an AI assistant over MCP
description: Let your own AI assistant read a Protocol Bridge configuration and propose changes over MCP, and review its proposals before anything is applied.
sidebar:
  order: 1
---

The Gateway, the desktop app and Central can act as an **MCP server**
([Model Context Protocol](https://modelcontextprotocol.io)). Your own assistant (Claude, Copilot,
a local model, any MCP client) can then read the configuration and **propose** changes to it:
*add these 40 Modbus points from the register map*, *map the feeder RTU onto the SCADA server*.
A person reviews every proposal in the Protocol Bridge UI and applies or rejects it.

Protocol Bridge has no assistant of its own and calls no AI service. You bring the assistant.

On a test bench, a person can also let an assistant change and control the Gateway or the desktop app
directly. That is a separate, clearly marked mode: see [Test bench mode](../test-bench/). This page
describes normal operation, with that mode off.

## What it does, and what it does not

| The assistant can | The assistant can never |
|---|---|
| Read endpoints, points, mappings, calculations, driver descriptions, and (in Central) Central's own settings and deployments | Read a password, key, token or certificate: every secret is shown as *set* or *empty* |
| Check a configuration or a proposal against the runtime's check | Save, apply, deploy, start, stop, restart or roll back anything |
| Write proposals: a title, a description and a set of changes | Send commands, publish values, test connections, browse a device or read registers |
| With **Live values**: read current values, quality and endpoint health | Read history, or ask a device for a value |

The MCP server is **off by default**, also after an upgrade. While it is off, `/mcp` answers
`404`.

## Turn it on

| App | Where | Who |
|---|---|---|
| Gateway | **System > MCP server** | whoever uses the gateway's UI |
| Desktop app | **System > MCP server** | the desktop user |
| Central | **Admin > MCP server** | Admins |

Turning it on shows what it allows: *Assistants with an MCP token can read this configuration
(without secrets) and propose changes. They can never apply a change; every proposal waits for a
person here.* Confirm it. Turning it off closes open sessions at once; the tokens are kept.

- **From another machine, HTTPS is required.** A token must never cross the network in clear
  text. `/mcp` answers requests over plain HTTP only from the same machine; a gateway bound to
  another address without HTTPS answers `403` (*MCP needs HTTPS when it is reached from another
  machine*) and the page shows the same warning. Central always serves HTTPS.
- **Desktop** listens on `127.0.0.1:5190` (the port is a setting), only while the switch is on
  and the window is open. While the app is closed, assistants cannot reach it.
- **A gateway linked to Central follows its *Local edits* setting.** While local edits are
  allowed (or allowed by [override](../../gateway/connect-to-central/#blocking-local-edits)),
  the proposal tools are offered, with a note in their descriptions that Central manages the
  gateway, that an applied change is reported to Central as a local change and replaced by the
  next deployment unless it is taken into Central's draft, and that proposing at Central is
  preferred. Every proposal's review page shows the same warning, and an applied proposal is a
  local change. While local edits are blocked, or the runtime is too old to report the setting,
  the gateway offers reading only: the proposal tools are left out, a call answers *This
  gateway's configuration is managed by Central ('…'); propose the change there.*, and
  open proposals become stale. Unlink the gateway and the proposal tools return.
- **Central cannot turn on a gateway's MCP server.** The switch is not part of a deployed
  configuration, so a deployment never opens a new way into a gateway.

:::note
The page also shows the address to put into the assistant's configuration.
:::

## MCP clients and tokens

Each assistant connects as an **MCP client** with its own token. On the *MCP server* page choose
**Add MCP client** and give it a name ("Commissioning laptop, Claude") and an access level:

- **Read**: the read tools only.
- **Read and propose**: the read tools and the proposal tools.
- **Test bench** (Gateway and desktop app): as *Read and propose*. While a person has turned on
  [test bench mode](../test-bench/), also live values and the tools that act at once.

**Live values** is a separate choice, off by default. With it the assistant can read current
values and point names. Those leave your site for the assistant's provider, so turn it on only
when you are fine with that.

In Central a client also has an **owner** (a Central user; a client of a disabled or removed
owner stops working) and a **scope**: all gateways, or chosen sites and gateways, and whether
Central's own configuration is included. Gateways outside the scope are invisible to the
assistant, as if they did not exist. Proposals show both: *Proposed by MCP client "Commissioning
laptop, Claude" (owner: jsmith)*.

The token looks like `pbmcp_<16 hex>_<43 characters>`.

- It is **shown once**, when the client is added or the token rotated. Copy it then.
- **Rotate** gives a new token; the old one keeps working for 24 hours so you can update the
  assistant.
- **Revoke** stops a client's tokens at once; **Remove** deletes the client.
- Protocol Bridge keeps only a hash of the token. The list shows when each client was created and
  last used, and its calls and proposals.
- An MCP token never works for data access (REST, OPC UA, MQTT), and a data access token never
  works for MCP.

## Connect an assistant

Protocol Bridge speaks MCP over **Streamable HTTP** at `/mcp`, with the token as a bearer header.

| App | Address |
|---|---|
| Gateway (same machine) | `http://localhost:5180/mcp` |
| Desktop app | `http://127.0.0.1:5190/mcp` |
| Central | `https://<central>/mcp` |

(A gateway on another port or address shows its own address on the *MCP server* page.)

### Claude Code

```bash
claude mcp add --transport http protocol-bridge http://localhost:5180/mcp \
  --header "Authorization: Bearer pbmcp_..."
```

### Clients with a JSON configuration

The page shows this snippet with your address and the new token filled in, in the `mcpServers`
form that clients with an HTTP transport use:

```json
{
  "mcpServers": {
    "protocol-bridge": {
      "type": "http",
      "url": "http://localhost:5180/mcp",
      "headers": { "Authorization": "Bearer pbmcp_..." }
    }
  }
}
```

Claude Desktop's own configuration file starts local servers rather than connecting to an
address. To use Protocol Bridge from it, run a local bridge that forwards to the address with the
header, for example `npx mcp-remote http://localhost:5180/mcp --header "Authorization: Bearer pbmcp_..."`
as the server's `command`, or check Claude's documentation for connecting remote servers. Claude
Code connects directly, as above.

### Another client

Any MCP client that supports Streamable HTTP and custom request headers works. In VS Code (GitHub
Copilot) the `mcp.json` form is:

```json
{
  "servers": {
    "protocol-bridge": {
      "type": "http",
      "url": "http://localhost:5180/mcp",
      "headers": { "Authorization": "Bearer pbmcp_..." }
    }
  }
}
```

Where the file lives and how a client names these fields differs between clients and versions;
check your client's documentation. A client that only offers sign-in through OAuth cannot connect:
Protocol Bridge uses bearer tokens only.

## Let the assistant read this documentation

An assistant that can open web pages answers better from this documentation than from memory. It is
published as Markdown for that purpose:

| File | Use it for |
|---|---|
| [`llms.txt`](../../llms.txt) | The list of all pages with a one-sentence summary. Give the assistant this address, and it opens the pages it needs. |
| [`llms-full.txt`](../../llms-full.txt) | Every page in one file, to attach to a chat or a project when the assistant cannot open web pages. |

Every page is also available as Markdown on its own: add `index.md` to the page's address. None of
this needs the MCP server.

## Review the proposals

**Proposed changes** (on a gateway or the desktop app, in the System group; in Central, on the
gateway's page next to the draft, and in Admin for Central's own configuration) lists the
proposals waiting for review with their title, client, target, size and age. A badge in the
explorer counts them. The list stays available while MCP is off, so earlier proposals can still be
reviewed.

Open one. The review page shows:

1. **The assistant's title and description**, marked *Written by the assistant*.
2. **The changes**, computed by Protocol Bridge from the operations: endpoints, points, mappings,
   calculations and settings added, changed and removed. Never only the assistant's own summary.
3. **Impact** on the running endpoints (none, live, reconnect, points added, changed or removed,
   connected clients). In Central, the effect on a deployment, and a note that applying changes
   the draft only.
4. **Check**: whether the configuration passes the runtime's check.
5. **Secrets to fill in**: a new password or key is left empty by the assistant, and you type it
   in here. One the protocol needs is marked required and must be filled in before applying; the
   others are marked *(optional)* and may stay empty.
6. **Conflicts**: operations whose object was changed after the proposal was made.

**Open in editor** (Engineer or above in Central, for a gateway's draft) opens the proposal's
result in the editor's own pages, marked *new* and *changed*, without running anything. Adjust it
there (rename an endpoint, remove points, fill in passwords) and use **Review and apply** in the
bar to apply it once, or **Discard**. A change saved on the normal pages meanwhile makes the
apply stop and ask you to open the proposal again. The assistant then reads *changed by
reviewer*.

**Apply** applies all of the proposal or none of it, after the usual confirmation with its impact.
It is refused while there are conflicts, errors or unfilled required secrets. On a gateway the local user
applies; in Central, an Engineer or above applies to a gateway's **draft** (deploying stays the
usual, separate step) and an Admin to Central's own configuration.

**Reject** takes an optional comment. The assistant can read it and make a smaller or better
proposal.

If the target changed so that an operation no longer fits (someone edited the same endpoint), the
proposal becomes **Stale** and cannot be applied; the assistant makes a new one. Changes to other
objects do not make it stale. Drafts the assistant never submitted are deleted after 7 days,
finished proposals after 90 days; Central keeps their audit entries.

## Security model

- **Proposals only.** No tool changes a configuration. The only way to apply is a person pressing
  *Apply* in the UI, which runs the same code as their own edit. The one exception is
  [test bench mode](../test-bench/) on a Gateway or desktop app: only a person can turn it on, and
  every window and Central show that it is on.
- **No secrets in the assistant's context.** Passwords, keys, tokens and certificates are never
  read, and cannot be set: in a proposal a secret is only *keep* or *empty*. Users, roles,
  single sign-on, API and MCP clients, certificates, enrollment tokens, the link to Central and
  the MCP switch itself cannot be read or proposed. Data access groups can be read as a summary,
  never proposed.
- **Prompt injection.** Point names and descriptions can come from devices and vendor files and
  can contain instructions aimed at the assistant. Protocol Bridge cannot stop an assistant from
  following them, so the design does not depend on the assistant: outside test bench mode nothing
  it does changes the plant, and you see the real diff before anything is applied. Read the diff, not only the
  description.
- **Tokens.** Stored only as hashes, shown once, rotated and revoked from the UI, separate from
  data access tokens, and never sent in clear text between machines. In Central, switching MCP on
  or off, every token change and every proposal event are in the audit log with client, owner and
  reviewer.
- **Limits per client.** 10 requests per second, 20 open proposals, 5,000 operations and 2 MB per
  proposal. Beyond them a tool answers with an error naming the limit; other requests over the
  10 per second are answered *429 Too Many Requests*. After 20 requests with a wrong token from
  one machine within a minute, that machine is refused until the minute is over.

## Tools

Tool names and schemas are versioned. Your assistant lists each tool's inputs when it connects,
and it sees only the tools its client may call.

| Tool | Returns or does | Needs |
|---|---|---|
| `list_gateways` | Gateways in scope with site, online state, deployed version (Central) | Read |
| `get_overview` | Endpoints, mapping and calculation counts, configuration hash | Read |
| `list_drivers` | Protocols available, their settings, address syntax and point types | Read |
| `get_endpoint` | One endpoint's settings, secrets redacted | Read |
| `list_points` | An endpoint's points and exclusions, paged and filterable | Read |
| `list_mappings`, `list_calculations` | The tables, paged | Read |
| `get_configuration` | The whole configuration, secrets redacted (up to 2 MB) | Read |
| `check_configuration` | The runtime's check of the configuration or of a proposal; saves nothing | Read |
| `list_deployments` | Deployed versions with who, when and result (Central) | Read |
| `get_central_configuration` | Central's exposure rules, northbound settings and thresholds (Central) | Read |
| `get_data_access_summary` | Access groups, grants and members by name, no credentials (Central) | Read |
| `get_values` | Current value, quality (`Good`, `Uncertain` or `Bad`, with its [conditions](../../concepts/#quality)) and age of an endpoint's points; can list only the good, the uncertain or the bad ones | Live values |
| `get_endpoint_status` | State, health, last error, reconnects, connected clients | Live values |
| `get_link_status` | The link to Central (gateway, desktop), including local changes and the *Local edits* state | Live values |
| `get_gateway_status` | Online state and resource figures of a gateway (Central) | Live values |
| `create_proposal` | Starts a proposal as a draft, visible only to its client | Read and propose |
| `add_operations`, `remove_operations` | Changes the draft; answers with the diff, impact, check and secrets to fill in | Read and propose |
| `get_proposal`, `list_proposals` | The client's own proposals, state and the reviewer's comment | Read and propose |
| `submit_proposal` | Sends a draft for review, only when it passes the check | Read and propose |
| `withdraw_proposal` | Withdraws a draft or a proposal waiting for review | Read and propose |

In Central, every gateway tool takes the gateway's id from `list_gateways`, and a proposal targets
one gateway's draft or Central's own configuration.

The tools of test bench mode are on [its own page](../test-bench/#what-the-assistant-can-do).
