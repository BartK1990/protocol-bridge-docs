---
title: Browse a server
description: Explore an OPC UA, OPC DA or OPC XML-DA server's address space as a tree, export it as an OPC UA NodeSet2 file, CSV or JSON, and pick what the endpoint reads, one item, a range, a folder or everything, and follow folders so new items are read by themselves.
sidebar:
  order: 2.4
---

An OPC UA, OPC DA or OPC XML-DA client endpoint has a **Browse server** tab. It shows the
server's address space as a tree, so you can see what the server has before you decide what
Protocol Bridge reads, hand the list to someone else as a file, and come back later when the
server has new items.

Open the endpoint and click **Browse server** next to **Points** and **Settings**. While you add
a new endpoint, **Browse server…** in the editor shows the same tree before the endpoint is
saved: what you apply there is filled into the form and saved with the endpoint.

## Explore the tree

The tree starts at the top of the server (OPC UA: **Objects**; OPC DA and OPC XML-DA: the
server's root) with its folders closed. A folder is read when you open it, with the arrow in front
of it or the **→** key; you can open other folders while one is still being read. A folder with
more than 1,000 children shows them 1,000 at a time.

### The whole tree is read for you

When the endpoint is stopped, or not saved yet, opening the tab also starts reading the whole tree
in the background. A line above the tree shows how far it is. You do not have to wait for it: the
folder you open is read first, and folders it has already read open at once. **Pause** stops the
reading and keeps what was read; **Resume** reads only the folders still missing.

When the endpoint is running, its connection is serving the plant, so the whole tree is read only
when you ask: click **Read whole tree**.

### What was read is kept for a while

Protocol Bridge keeps the tree it has read for 15 minutes after you last used it. Close the tab,
open it again, open it in a second window or in the endpoint's editor: the tree is there at once,
without asking the server again. The line above the tree says how old it is ("Read 4 min ago").

- **Refresh** forgets the kept tree and reads the server again.
- **Reload** on a folder reads only that folder again, for example when items were added on the
  server.
- Changing the endpoint's settings forgets the tree; adding or removing points does not.

How long the tree is kept and how many nodes are kept per endpoint (500,000 by default) are set on
the **Resources** page, under **Browsing**. A larger server is still read completely; the tab says
that not all of it is kept.

### More

- **Start at** starts the tree at a node you type (an OPC UA NodeId) instead of the top.
- Select a node to see its details on the right: its identifier, and for a value its data type,
  access, units and description, and how it would become a point.

A running endpoint does not have to stop: OPC UA browses through the endpoint's own session,
OPC DA on a connection of its own, OPC XML-DA with plain requests next to the endpoint's, so the
values keep coming. A stopped endpoint opens a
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

### Use as browse root (OPC UA, OPC XML-DA)

On an OPC UA or OPC XML-DA folder, **Use as browse root** makes the endpoint read every value
below that folder, also new ones (its **Browse root** with browsing on).

## Find what you need

The **Filter** box shows only the nodes whose name or identifier matches, with the folders that
lead to them. `*` and `?` are wildcards: `Pump*Speed`, `Line?.Level`. **Check all matches** checks
every matching value. The filter looks at what has been read, and finds more as the reading goes
on; on a running endpoint, **Search the server** reads the whole tree first.

## Export the address space

You can take the server's address space with you as a file, without adding anything to the
endpoint:

- **Export** above the tree, then **NodeSet2 (XML)** (OPC UA only), **CSV** or **JSON**:
  everything below the start node.
- Select a folder and click **Export this folder**: only what is below it.

Each node is one row: its path (the names of the folders above it, separated by `/`), its
identifier, its class (folder, variable, item), its names, its type, the address it would have as a
point, and whether it is a point of the endpoint already. Tick **With data type, access and
description** to add those for every value; Protocol Bridge then reads them from the server, so
the export takes longer.

### NodeSet2 (OPC UA)

**NodeSet2 (XML)** is the standard OPC UA file format for an address space (a `UANodeSet`
document, OPC 10000-6 Annex F). Other OPC UA tools open it, and an OPC UA server endpoint of
Protocol Bridge can import it (see [Import and export points](../import-export-points/#import-an-opc-ua-nodeset2-file)).
The file is named `<endpoint>-<folder>.NodeSet2.xml` and holds:

- the server's namespaces, with the same indexes the server uses;
- every object, folder and variable below the exported node, with its NodeId, names,
  description, and for variables the data type, value rank and access level. Values are not
  included;
- the exported folder itself, attached to the folder it was found in, so the file loads as a part
  of *Objects*;
- every type the nodes use that is not a standard OPC UA type, with the types it derives from: a
  custom object type with the variables and objects it defines (and whether they are mandatory),
  and a custom data type. An enumeration gets its values when the server publishes them as
  *EnumStrings*.

Standard OPC UA nodes (the *Server* object and the standard types) are never written; references
to them stay. The data type, access and description are always read for this format, so the
checkbox is ticked and greyed out. Structure data types are written without their fields, and
methods are not exported.

### What happens during an export

What the kept tree already holds is exported at once; folders not read yet are read first, with
the progress shown and **Cancel**. A folder the server refuses is listed with its error, and the
rest is exported. Exporting changes nothing on the endpoint, and it works also when the gateway's
configuration is managed by Central.

:::note
On a secured OPC UA server, browsing needs the same trust as connecting. If the tree shows
*BadSecurityChecksFailed*, trust the server's certificate on the **Certificates** page, where it is
listed under **Rejected**.
:::
