---
title: Browse a server
description: Explore an OPC UA or OPC DA server's address space as a tree and pick what the endpoint reads, one item, a range, a folder or everything, and follow folders so new items are read by themselves.
sidebar:
  order: 2.4
---

An OPC UA or OPC DA client endpoint has a **Browse server** tab. It shows the server's address
space as a tree, so you can see what the server has before you decide what Protocol Bridge reads,
and come back later when the server has new items.

Open the endpoint and click **Browse server** next to **Points** and **Settings**. While you add
a new endpoint, **Browse server…** in the editor shows the same tree before the endpoint is
saved: what you apply there is filled into the form and saved with the endpoint.

## Explore the tree

The tree starts at the top of the server (OPC UA: **Objects**; OPC DA: the server's root) with
its folders closed. A folder is read when you open it, with the arrow in front of it or the
**→** key; you can open other folders while one is still being read. A folder with more than
1,000 children shows them 1,000 at a time.

- **Read whole tree** reads every folder in the background and shows its progress; the tree keeps
  working meanwhile and **Cancel** stops it. Folders stay closed as you left them, but open at
  once afterwards.
- **Start at** starts the tree at a node you type (an OPC UA NodeId) instead of the top.
- Select a node to see its details on the right: its identifier, and for a value its data type,
  access, units and description, and how it would become a point.
- **Reload** on a folder reads it again, for example when items were added on the server.

A running endpoint does not have to stop: OPC UA browses through the endpoint's own session,
OPC DA on a connection of its own, so the values keep coming. A stopped endpoint opens a
connection with its settings for browsing and closes it a minute after the last request.

## Choose what is read

Every value and folder has a check box. Values that are already points of the endpoint start
checked.

| To | Do |
|---|---|
| check or uncheck one item | click its box, or **Ctrl+click** the row (**Cmd** on macOS), or **Space** |
| check a range | click the first box, then **Shift+click** the last; **Shift+↑/↓** extends it with the keyboard |
| take a whole folder | check the folder: everything below it, also what has not been read yet |
| take everything | **Select all** |
| start over | **Clear** unchecks everything, **Reset** goes back to what is saved |

A folder shows a dash when only part of it is checked. The line above the tree counts what is
checked and what would change (`Pending: +42, −3, follow 1`).

**Apply…** shows what saving does, then **Save** saves it in one step: checked values become
points (with the server's names, descriptions, read-only marks and types), values you unchecked
stop being read. Strings, arrays and structures cannot be points and are left out with their
count.

### Follow a folder (OPC DA)

Select a folder and tick **Follow this folder** to read every item in it, also the ones the
server gets later: the endpoint reads the folder again each time it connects. Items below a
followed folder show checked and locked. To read only part of it, untick **Follow** first: what
is in the folder now stays checked, and you can uncheck items.

An OPC DA endpoint reads nothing until you pick items or folders, and its settings say so: to
read the whole server, use **Select all** and follow the top. The followed folders are listed under
**Followed branches** in the endpoint's settings, with **Remove** and **Show in tree**.

A flat OPC DA server has no folders: type a filter (`Line1.*`) and click **Follow matching
items** to read every item that matches, also new ones; the server does the filtering.

### Use as browse root (OPC UA)

On an OPC UA folder, **Use as browse root** makes the endpoint read every variable below that
folder, also new ones (its **Browse root** with **Browse for variables** on).

## Find what you need

The **Filter** box shows only the nodes whose name or identifier matches, with the folders that
lead to them. `*` and `?` are wildcards: `Pump*Speed`, `Line?.Level`. **Check all matches** checks
every matching value. The filter looks at what has been read; **Search the server** reads the whole
tree first.

:::note
On a secured OPC UA server, browsing needs the same trust as connecting. If the tree shows
*BadSecurityChecksFailed*, trust the server's certificate on the **Certificates** page, where it is
listed under **Rejected**.
:::
