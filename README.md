# Herdr Local Browser

在 Herdr Desktop 的终端里按住 Ctrl 并单击 HTTP(S) 链接，使用运行 Herdr 的电脑上的默认浏览器打开。macOS 使用 Cmd+单击。适用于 Herdr 的 SSH Space，也适用于在终端里手动运行 `ssh` 后显示的链接。

需要支持 `link_handlers` 的 Herdr Desktop（例如 0.1.18）。Windows 使用系统的 HTTP(S) 关联，macOS 使用 `open`，Linux 使用 `xdg-open`。

## 安装

1. 将仓库里的 `mods/local-browser` 文件夹复制到 `~/.config/herdr-app/mods/`。如果设置了 `HERDR_APP_HOME`，以该目录为准。
2. 如果当前是 Herdr 自带布局，从命令面板执行 **Duplicate layout** 并切换到副本。打开个人布局文件 `layouts/<布局名>.json`，确认根级别的 `link_handlers` 数组里有 `"local-browser"`。没有该字段时可添加如下配置。已有其他处理器时，把 `"local-browser"` 加到数组末尾，让它们先处理各自的链接。

   ```json
   "link_handlers": ["local-browser"]
   ```

3. 在 SSH 终端执行 `printf '%s\n' 'https://example.com/?a=1&b=2#demo'`，按住 Ctrl 并单击输出的地址。

浏览器从本机访问目标地址。远端服务如果只监听远端的 `localhost`，需要先建立 SSH 端口转发，再打开转发后的本机地址。远端程序如果主动尝试启动浏览器，可使用它打印出来的链接。

## 卸载

从个人布局的 `link_handlers` 数组移除 `"local-browser"`，再删除 Herdr 应用目录里的 `mods/local-browser` 文件夹。

## 许可证

MIT
