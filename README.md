# Snapmaker U1 improvements for Fluidd

This repository adds small but useful buttons and cleanup tweaks to the Fluidd web interface on the Snapmaker U1.

The goal is simple: Fluidd should be easier to use on the U1. You do not need to know Linux, Git, or Klipper internals to install the beginner version.

---

## Use at your own risk

These files and scripts are provided as a community project for people who want to modify their own Snapmaker U1.

Running the installers changes files on your printer. Even though the process is designed to be simple, any modification of firmware-related files, printer configuration, SSH access, or connected hardware can carry risk.

By using this repository, you agree that you do so entirely at your own risk. I cannot take responsibility for failed installations, lost settings, printer downtime, damaged hardware, warranty issues, firmware update problems, incorrect wiring, or any other direct or indirect consequences.

Read the instructions first, make sure you understand which version you are installing, and only continue if you are comfortable making changes to your own printer.

---

## What changes after installation?

Fluidd is the web interface you open in your browser to control the printer.

These tweaks can add:

- A **Chamber Light** button directly in Fluidd
- A **Remote Screen** button that opens the printer screen in your browser
- An optional **Firmware Config** button
- An optional **Top Cover LED** button
- A **DragonBreath** heater icon when DragonBreath is enabled and configured
- A **Filament Manager** link when Spoolman is configured
- Optional **RFID Reader** and three custom web links in Version D
- A cleaner toolchanger area that shows only the useful U1 toolheads instead of many unused entries

The benefit: common controls are easier to find, and the Fluidd page looks less confusing.

---

## mDNS Fix

Addresses an issue where the Snapmaker U1 may not reliably resolve its system name via mDNS. The fix dynamically advertises an mDNS hostname based on the system name configured on the printer’s touchscreen. For example, a printer named `U1` can be reached using `U1.local` instead of its current IP address, provided the client and local network support mDNS.

The fix is available as a self-contained SSH Copy & Paste installer and can be reapplied after compatible firmware updates.

Installer version: V2.6. Installed patch version: V2. The installer uses the `zeroconf.py` file already included in Snapmaker firmware; you do not need to upload or distribute that source file.

**Compatibility:** Installer V2.6 was successfully tested on Paxx12 firmware `2.2.0-paxx12-develop-cf0fc0d`. Installation on other firmware builds still requires a supported source SHA256 and Zeroconf version.

See the [mDNS Fix installation instructions](copy-paste/README.md#mdns-fix) and [installer](copy-paste/mDNS-fix).

---

## Which version should I choose?

There are four copy & paste installers. Choose only one.

### Version A: Chamber Light + Remote Screen

Installer file:

```text
chamber-light_remote-display
```

Choose this if you want the simplest version.

It adds:

- Chamber Light button
- Remote Screen button
- Cleaner toolchanger view

### Version B: Chamber Light + Remote Screen + Firmware Config

Installer file:

```text
chamber-light_remote-display_firmware-config
```

Choose this if you also want a quick button to open the Paxx12 Firmware Config page.

It adds everything from Version A plus:

- Firmware Config button

### Version C: Top Cover LED + Remote Screen + Firmware Config

Installer file:

```text
chamber-light_top-cover-light_remote-display_firmware-config
```

Choose this only if you also want to control an extra LED strip in a Top Cover.

It includes Remote Screen, Firmware Config and the cleaner toolchanger view. The light control is labeled:

- Top Cover LED button

This replaces the Chamber Light button. It controls the Top Cover LED through the same light control used by the printer display. The lamp icon follows the printer's reported state, including changes made from the display or console.

Important hardware note:

- A physical **Top Cover** should be installed.
- You also need to build or install an **LED strip with a cable connection** to the rear upper connector on the printer.
- Without this additional hardware, the Top Cover LED button is not useful.

Version C redirects the printer's light control to the Top Cover LED. The original chamber light remains off. The display light switch also controls the Top Cover LED.

---

## Version D: All from Version C and custom links

Installer: [top-cover-led_remote-display_firmware-config_dashboard-links](copy-paste/top-cover-led_remote-display_firmware-config_dashboard-links)

Includes the Top Cover LED controls from Version C plus optional links to an external RFID reader and up to three websites of your choice. The RFID Reader button opens the external reader's web page; it does not read tags itself.

Install Version D first, then configure your links in `extended/ext_dash_links.cfg`. The installer adds commented examples only if no `[RFID Reader Link]` heading already exists, whether commented or active. Existing entries are preserved.

See [RFID and custom link setup](copy-paste/dashboard-links.md) for examples.

### Highlights

- **Your own dashboard shortcuts:** Version D offers an RFID Reader link and up to three named website links. Edit `extended/ext_dash_links.cfg`, save it and reload Fluidd.
- **Dynamic visibility:** DragonBreath, Filament Manager, RFID Reader and custom links appear only when their configuration is active and valid. Changes take effect on page reload, without a Klipper restart or printer reboot. There is no periodic background check.
- **Automatic Top Cover configuration:** Versions C and D update the existing LED block in `printer.cfg`, set `initial_WHITE: 0`, disable the Purifier PE15 enable assignment and add missing macro includes. Before any actual change, a backup such as `printer-20261103_144208.cfg` is created in the same folder.

## Filament Manager in all versions

If `extended/extended2.cfg` contains an active `[spoolman]` section with a URL under `host:`, a Filament Manager link appears with a spool icon:

```ini
[spoolman]
host: http://192.168.178.144:7912
```

The button opens `/filament/` on your current printer address. For example, opening Fluidd at `http://u1.local` makes the link `http://u1.local/filament/`; using the printer's IP works the same way. It does not open the Spoolman server address directly.

After configuring Spoolman, save the file and reload Fluidd. The Filament Manager entry is checked on each page load; no reboot or Klipper restart is required.

## DragonBreath in all versions

DragonBreath is an optional chamber heater. If you use it, a heater icon appears directly below Remote Display and opens its web interface in a new tab.

First enable DragonBreath in Paxx12 Firmware Config at `http://<printer-address>/firmware-config/`. Then make sure `extended/klipper/dragonbreath.cfg` contains its IP address or DNS name under `host:`, for example:

```ini
host: dragonbreath.local
```

The button is available only when DragonBreath is enabled and this host is configured. Without the configuration, the DragonBreath row stays hidden.

After enabling DragonBreath or changing its address, save the file and reload Fluidd. The configuration is checked on each page load; no reboot or Klipper restart is required.

---

## Required first: Paxx12 Extended Firmware

These tweaks do **not** work with the original stock Snapmaker U1 firmware.

**Firmware compatibility:** The updated Fluidd UI tweaks are compatible with Paxx12 firmware `2.2.0-paxx12-develop-cf0fc0d` (Version D verified on a real Snapmaker U1). Newer builds are expected to work as well if they retain the compatible Fluidd camera card structure, but have not yet been verified.

Install the latest **Paxx12 Snapmaker U1 Extended Firmware** first:

https://github.com/paxx12-snapmaker-u1/SnapmakerU1-Extended-Firmware/releases/latest

Paxx12 installation guide:

https://snapmakeru1-extended-firmware.pages.dev/install

After installing Paxx12, enable SSH as described in the Paxx12 documentation:

https://snapmakeru1-extended-firmware.pages.dev/ssh_access

---

## What is SSH?

SSH is a way to open a command window on the printer from your computer.

You only need it to paste the installer text once.

- On **Windows**, you can use a terminal or an SSH tool.
- On **macOS**, you can use the Terminal app or another SSH tool.

The exact SSH setup is documented by Paxx12:

https://snapmakeru1-extended-firmware.pages.dev/ssh_access

---

## Beginner installation

Use the instructions in:

[copy-paste/README.md](https://github.com/TinkerBarn/Snapmaker-U1-improvements/blob/main/copy-paste)

Short version:

1. Install Paxx12 Extended Firmware.
2. Enable SSH.
3. Open an SSH connection to the printer.
4. Open one installer file from the `copy-paste/` folder.
5. Copy the complete text.
6. Paste it into the SSH window and press Enter.
7. Reload Fluidd (Windows: Ctrl + F5; Safari on macOS: Option + Cmd + R).
8. Reboot the printer.

You do not need Git. You do not need to copy files manually.

Before a future firmware update, it is recommended to remove the `.debug` file and reboot the printer:

```sh
rm /oem/.debug
reboot
```

After a successful firmware update, run the Copy & Paste installation once again.

---

## Advanced documentation

The folders `filesystem/` and `Fluidd/` are mainly for advanced users who want to inspect what the installer creates or change things manually.

Beginners should use the `copy-paste/` installer instead.

Changes in this release are documented in [Release Notes](RELEASE_NOTES.md).

---

## Screenshots

Standard Fluidd view with many unused toolheads:

![Standard](screenshots/fluidd01.png)

Improved Fluidd view with useful U1 controls:

![Improved Fluidd](screenshots/fluidd02.png)

Remote screen in browser:

![Remote screen](screenshots/fluidd03.png)

---

[![ko-fi](https://ko-fi.com/img/githubbutton_sm.svg)](https://ko-fi.com/H2H41XBKJ6)

---

## License

MIT
