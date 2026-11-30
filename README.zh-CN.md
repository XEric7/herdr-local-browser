# Herdr Local Browser

[English](README.md)

在 Herdr Desktop 的终端里，**Ctrl+单击** HTTP 或 HTTPS 链接，用本机默认浏览器打开。macOS 使用 **Cmd+单击**。适用于 Herdr 的 SSH Space，也适用于手动运行 `ssh` 的终端。

在 Windows 上，如果 Herdr 仍在前台且能明确识别目标浏览器窗口，Mod 会尝试恢复并激活该窗口。如果 Windows 保留 Herdr 的键盘焦点，Mod 会尝试让浏览器显示在 Herdr 前面。

## 手动安装或更新

需要支持 `link_handlers` 的 Herdr Desktop。已在 Windows 上用 Herdr Desktop 0.1.18 和 Microsoft Edge 验证。macOS 和 Linux 分别通过 `open` 和 `xdg-open` 调用默认浏览器。

1. 将仓库里的 `mods/local-browser` 复制到 Herdr 应用目录的 `mods/`。应用目录默认为 `~/.config/herdr-app`。如果设置了 `HERDR_APP_HOME`，以该目录为准。
2. 如果当前使用 Herdr 自带布局，从命令面板执行 **Duplicate layout**，并切换到副本。在 `layouts/<布局名>.json` 的根对象中加入下列字段。如果已有 `link_handlers`，将 `"local-browser"` 添加到数组末尾一次，让已有处理器保留优先级。

   ```json
   "link_handlers": ["local-browser"]
   ```

3. 在 SSH 终端执行 `printf '%s\n' 'https://example.com/?a=1&b=2#demo'`，然后按住 Ctrl 单击输出的地址。

浏览器会按原地址访问。仅在远端 `localhost` 上提供的服务不在本 Mod 的支持范围内。

## 卸载

从个人布局的 `link_handlers` 数组移除 `"local-browser"`，再删除 Herdr 应用目录里的 `mods/local-browser` 文件夹。

## 许可证

[MIT](LICENSE)
