# Herdr Local Browser

Open web links printed in a Herdr Desktop terminal in the default browser on the computer running Herdr, even if the terminal itself is remote. This is a headless mod: it adds no pane, toolbar button, or global shortcut.

## What happens

- Ctrl-click an HTTP or HTTPS link in the terminal. On macOS, Cmd-click instead.
- Open the complete URL in the local default browser, keeping its path, query string, and fragment. This works in Herdr SSH spaces and with SSH started inside a terminal.
- Pass other link types through to Herdr. Do not forward ports or try to make a remote-only localhost address reachable locally.

## Build it from an empty folder

1. Create `mods/local-browser/mod.json` with `"place": "none"` and a `link_handlers` entry of kind `url` matching `(?i)^https?://`.
2. Add `mods/local-browser/link.js` with an async `handleLink` export. Accept only HTTP(S) URL links with a nonempty authority; return `"pass"` for everything else. Pass the URL as one argument, never as interpolated shell syntax. Launch on the desktop host, not on the terminal's source machine.
3. Select the opener using Herdr's local window platform. Use `open` on macOS and `xdg-open` on Linux. On Windows, use PowerShell to open the URL through the registered browser and best-effort bring a matching browser window forward, without making the browser permanently topmost. If the opener fails, show a short notification in Herdr. Unsupported platforms should return `"pass"`.

## Add it to a layout

Copy `mods/local-browser/` to the Herdr app home's `mods/` directory. Append `"local-browser"` to the active layout's top-level `link_handlers` array without removing or reordering any existing handlers. Duplicate a shipped layout before editing it. No `keys.json` changes are needed.

## Done when

In a spare layout, print `https://example.com/?a=1&b=2#demo` from a remote terminal and Ctrl-click it (Cmd-click on macOS). The local browser should open the complete URL. Check that non-web links still follow Herdr's normal behavior. Windows behavior was tested with Herdr Desktop 0.1.18 and Edge; macOS and Linux use their standard openers.

The preview is a workflow illustration, not a screenshot of a live workspace.
