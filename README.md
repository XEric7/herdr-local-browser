# Herdr Local Browser

[简体中文](README.zh-CN.md)

**Ctrl-click** an HTTP or HTTPS link in a Herdr Desktop terminal to open it in your local default browser. On macOS, use **Cmd-click**. This works for URLs displayed in Herdr SSH spaces and in terminals where you run `ssh` yourself.

On Windows, when Herdr is still active and the mod can identify the browser window, it tries to restore and activate that window. If Windows keeps keyboard focus in Herdr, the mod tries to show the browser above Herdr.

## Install or update manually

Requires Herdr Desktop with `link_handlers` support. Tested on Windows with Herdr Desktop 0.1.18 and Microsoft Edge. The macOS and Linux launchers use `open` and `xdg-open`, respectively.

1. Copy `mods/local-browser` to the `mods/` directory in your Herdr app home. The default app home is `~/.config/herdr-app`. If you set `HERDR_APP_HOME`, use that directory.
2. If you use a shipped layout, run **Duplicate layout** from the command palette and switch to the copy. In `layouts/<layout-name>.json`, add the following field to the root object. If `link_handlers` already exists, append `"local-browser"` once to let earlier handlers keep priority.

   ```json
   "link_handlers": ["local-browser"]
   ```

3. Run `printf '%s\n' 'https://example.com/?a=1&b=2#demo'` in an SSH terminal, then Ctrl-click the printed URL.

The browser opens the URL as shown. Remote-only `localhost` services are outside the mod's scope.

## Uninstall

Remove `"local-browser"` from your layouts' `link_handlers` arrays, then remove the `mods/local-browser` folder from your Herdr app home.

## License

[MIT](LICENSE)
