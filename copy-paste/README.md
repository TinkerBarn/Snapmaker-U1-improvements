# Copy & Paste installer for Snapmaker U1

This folder is for the beginner-friendly installation.

You choose one installer file, copy all of its text, paste it into an SSH window connected to the printer, and press Enter.

---

## Use at your own risk

The installer scripts modify files on your printer.

They are provided as-is for users who want to customize their own Snapmaker U1. Running them is your own decision and your own responsibility.

I cannot take responsibility for failed installations, lost settings, printer downtime, firmware update issues, warranty problems, hardware damage, wiring mistakes, or any other direct or indirect consequences.

Before you paste a script into SSH, make sure you selected the correct version and understand what hardware is required. This is especially important for the Top Cover LED version, because it depends on additional LED hardware and wiring.

---

## Before you start

These installers require **Paxx12 Snapmaker U1 Extended Firmware**.

**Firmware compatibility:** The updated Fluidd UI tweaks are compatible with Paxx12 firmware `2.2.0-paxx12-develop-cf0fc0d` (Version D verified on a real Snapmaker U1). Newer builds are expected to work as well if they retain the compatible Fluidd camera card structure, but have not yet been verified.

Install the latest Paxx12 release first:

https://github.com/paxx12-snapmaker-u1/SnapmakerU1-Extended-Firmware/releases/latest

Paxx12 installation guide:

https://snapmakeru1-extended-firmware.pages.dev/install

After installing Paxx12, enable SSH:

https://snapmakeru1-extended-firmware.pages.dev/ssh_access

---

## What is SSH?

SSH lets your computer open a command window on the printer.

You need an SSH-capable tool:

- Windows: use a terminal or an SSH tool.
- macOS: use Terminal or another SSH tool.

You only need SSH to paste the installer once.

---

## Choose one version

All four versions include Filament Manager when Spoolman is configured, and DragonBreath when its host is configured.

### Version A: basic controls

File to copy:

```text
chamber-light_remote-display
```

Adds:

- Chamber Light button
- Remote Screen button
- Cleaner toolchanger view

Choose this if you are unsure.

### Version B: with Firmware Config

File to copy:

```text
chamber-light_remote-display_firmware-config
```

Adds everything from Version A plus:

- Firmware Config button

Choose this if you want a direct button for the Paxx12 Firmware Config page.

### Version C: with Top Cover LED

File to copy:

```text
chamber-light_top-cover-light_remote-display_firmware-config
```

Includes Remote Screen, Firmware Config and the cleaner toolchanger view. The light control is labeled:

- Top Cover LED button

This replaces the Chamber Light button and follows the printer's reported light state.

Choose this only if you have the required Top Cover LED hardware.

Versions C and D configure `printer.cfg` automatically: the existing `[led cavity_led]` uses `white_pin: PE15`, `cycle_time: 0.003333` and `initial_WHITE: 0`. The Purifier's PE15 enable line is commented out. Do not add another LED block or make these changes manually.

Before changing `printer.cfg`, the installer saves a copy in the same folder, for example `printer-20261103_144208.cfg`. Repeat runs leave an already-correct file untouched. If the existing LED block is missing or duplicated, the installer stops without changing `printer.cfg`.

Important:

- A Top Cover should be installed.
- You need an LED strip.
- The LED strip needs a cable connection to the rear upper connector on the printer.

If you do not have this hardware, use Version A or B.

If you have already changed `cavity_led` to PE15 and only want to update the buttons, copy the complete contents of [update-top-cover-ui](update-top-cover-ui) into an SSH session as root. Reload Fluidd afterwards (Windows: Ctrl + F5; Safari on macOS: Option + Cmd + R).

---

## Version D: RFID Reader and custom links

Use [top-cover-led_remote-display_firmware-config_dashboard-links](top-cover-led_remote-display_firmware-config_dashboard-links) for the Top Cover LED controls from Version C plus optional RFID Reader and three custom links.

Install this version before activating link sections in `extended/ext_dash_links.cfg`. Then follow [RFID and custom link setup](dashboard-links.md). A commented or active `[RFID Reader Link]` heading prevents the installer from adding or changing the example blocks.

## Optional Filament Manager button

The Filament Manager entry appears in every version only when `extended/extended2.cfg` contains:

```ini
[spoolman]
host: http://192.168.178.144:7912
```

Use your own Spoolman URL. An empty or commented host does not enable the entry.

The spool icon opens the printer's own `/filament/` page using the same DNS name or IP address as Fluidd.

## Optional DragonBreath button

All four versions include a DragonBreath heater icon below Remote Display, provided DragonBreath is configured.

1. Open `http://<printer-address>/firmware-config/` in your browser.
2. Enable DragonBreath in Paxx12 Firmware Config.
3. Make sure `extended/klipper/dragonbreath.cfg` contains the DragonBreath IP address or DNS name under `host:`.
4. Restart the printer or run your selected Copy & Paste installer again.

For example, the host entry can be:

```ini
host: 192.168.1.50
```

Clicking the heater icon opens `http://192.168.1.50` in a new tab. Without a configured host, the entire DragonBreath row stays hidden. This button opens the heater's controls; it does not switch the heater on or off directly.

---

## Missing controls below the cameras after a Fluidd update

The installers support both older Fluidd camera cards with `#card-content` and newer cards with an expanded `.overflow-hidden` content container. The card can also be found via its camera components if the camera icon changes. If T0–T3 are visible but the controls below the camera feeds are missing after a firmware update, rerun the updated installer for your existing version and hard-reload Fluidd. Version D users should use the Version D installer, not `update-top-cover-ui` (which installs Version C without custom links).

## Installation steps

1. Install Paxx12 Extended Firmware.
2. Enable SSH in Paxx12 Firmware Config.
3. Open an SSH connection from your computer to the printer as `root`, using the Paxx12 SSH instructions linked above.
4. Open one of the installer files listed above.
5. Copy the complete content of that file.
6. Paste it into the SSH window.
7. Press Enter.
8. Wait until the installer says it is finished.
9. Reload Fluidd in your browser (Windows: Ctrl + F5; Safari on macOS: Option + Cmd + R).
10. Reboot the printer.

To reboot from the SSH window, type:

```sh
reboot
```

Then press Enter. If the printer asks for confirmation, confirm the reboot.

After the reboot, open Fluidd again and check that the new buttons are still visible.

All optional links are checked directly from their configuration files whenever Fluidd loads: DragonBreath from `extended/klipper/dragonbreath.cfg`, Filament Manager from the `[spoolman]` section in `extended/extended2.cfg`, and RFID/custom links in Version D from `extended/ext_dash_links.cfg`. Save your changes and reload Fluidd to update or hide the entries; no reboot, Klipper restart or installer rerun is required. There is no periodic background check.

Before a future firmware update, it is recommended to remove the `.debug` file and reboot the printer:

```sh
rm /oem/.debug
reboot
```

After a successful firmware update, run the Copy & Paste installation once again.

---

## Firmware update warning

Before installing or flashing a new printer firmware version, remove the `.debug` file and reboot the printer:

```sh
rm /oem/.debug
reboot
```

After a successful firmware update, run the Copy & Paste installation once again.

Also read the Paxx12 notes about data persistence:

https://snapmakeru1-extended-firmware.pages.dev/data_persistence

If you are unsure, check the Paxx12 documentation before updating firmware.


## mDNS Fix

### Problem and behavior

The printer may not reliably resolve its touchscreen system name through mDNS. This community patch advertises an independent mDNS alias while retaining the original Snapmaker discovery registration. The touchscreen device name is preferred; Moonraker configuration is the fallback. Names are normalized to lowercase ASCII DNS labels, unsupported characters become hyphens, and labels are limited to 63 characters. `U1` becomes `u1.local` (also reachable as `U1.local`); `Workshop U1` becomes `workshop-u1.local`. The alias is synchronized when names or addresses change through the existing registration lifecycle. Updates are not independent of that lifecycle, and resolution is not guaranteed on every network.

### Prerequisites

- An SSH session as `root`
- `/usr/bin/python3` and Zeroconf 0.39.4
- The `zeroconf.py` already included in Snapmaker firmware, with a SHA256 matching a state supported by the installer. The installer supports the original known firmware source and the verified updated source with SHA256 beginning `f3809f89`. You do not need to upload or separately distribute this file.
- A local network and client that support mDNS

Installer V2.6 was successfully tested on a Snapmaker U1 running Paxx12 firmware `2.2.0-paxx12-develop-cf0fc0d`. Other firmware builds are not automatically supported: the installer must accept the exact source SHA256 and Zeroconf library version.

### Installation

Ensure the printer is idle. Connect via SSH as root and paste the complete contents of [mDNS-fix](mDNS-fix). Follow the restart prompt. Moonraker must be restarted to load the newly installed code. Never restart it while printing.

The installer detects existing Patch V2, checks supported SHA256 states, validates Python syntax, writes using atomic replacement, and offers an optional Moonraker restart. Installer V2.6 installs patch V2. V2.6 corrects the expected generated patch checksum for the newer verified firmware source; the mDNS V2 implementation itself is unchanged. It also avoids a Python import conflict when launched from Moonraker’s `components` directory, where the firmware file is named `zeroconf.py`. It supports the verified updated firmware source as well as the earlier known source. For other unknown firmware files, it reports whether required source sections are present and stops without changes; matching structure alone does not establish compatibility.

### Verification

From another device on the local network, try `ping U1.local`; on macOS, use `dns-sd -G v4v6 U1.local`. Replace `U1` with the normalized configured name. Ping tests ICMP reachability and does not by itself prove DNS resolution. After restart, the installer can display recent `zeroconf V2:` log entries.

### Backups and firmware updates

The original backup is `/home/lava/zeroconf.py.original`. When upgrading an existing V1 installation, `/home/lava/zeroconf.py.v1` is also saved. A V1 backup is only a potential manual fallback when that verified backup exists; the installer does not implement automatic rollback. Firmware updates may overwrite the patch. Reapply only when the compatibility checks accept the active file; never bypass them.

### Limitations and background

This is a community solution, not an official firmware fix. Multicast restrictions, name conflicts, or unsupported firmware can prevent success; future compatibility is not guaranteed. Background: [Snapmaker issue 15](https://github.com/Snapmaker/u1-moonraker/issues/15) and [Extended Firmware issue 975](https://github.com/paxx12-snapmaker-u1/SnapmakerU1-Extended-Firmware/issues/975).
