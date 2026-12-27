---
title: Move a license
description: Release a Protocol Bridge license on one machine and activate it on another, also when the old machine is gone.
sidebar:
  order: 2
---

A license belongs to one machine. To use it on another one, release it on the old machine first.

## Move to another machine

1. On the old machine, open **System > License** and click **Release license…**. After you confirm,
   the release file is saved; it ends in `.pbrel`. The license no longer works there, and Protocol
   Bridge goes on as a [demo](../activate/#what-the-demo-does).
2. Take the release file to a computer with internet. On the [licensing website](https://license.protocol-bridge.com), open **Release** and
   upload it. The license is free now.
3. On the new machine, [activate](../activate/#activate) with the same license key.

If the release file is lost before you upload it, click **Save release file again** on the old
machine's **License** page. The licensing website accepts each release once.

:::caution
Release the license before you reinstall Windows, replace the machine or delete the license
folder. Afterwards the old machine can no longer write a release file.
:::

## When the old machine is gone

If the machine is broken or lost, open **Lost machine** on the [licensing website](https://license.protocol-bridge.com) and enter the
license key. That frees the license without a release file, at most twice in 12 months for each key.
If you need it more often, contact support.

## When the license file is lost

If the machine is still the same, you do not have to release anything:

- Open **Download license** on the [licensing website](https://license.protocol-bridge.com), enter the license key and download the current
  license file again.
- If the machine does not accept it, save a new request file and [activate](../activate/#activate)
  again. The website issues the license again as long as it is the same hardware.
