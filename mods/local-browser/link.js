import { exec, notify, window } from "herdr";

/** Returns the local OS opener and its arguments for the given HTTP(S) URL. */
function browserCommand(platform, url) {
  switch (platform) {
    case "windows": {
      // Encode before building the PowerShell command so URL text cannot become syntax.
      const encoded = encodeURIComponent(url).replace(/'/g, "%27");
      const command = `Start-Process -FilePath ([Uri]::UnescapeDataString('${encoded}')) -ErrorAction Stop`;
      return ["powershell.exe", ["-NoProfile", "-NonInteractive", "-WindowStyle", "Hidden", "-Command", command]];
    }
    case "macos":
      return ["open", [url]];
    case "linux":
      return ["xdg-open", [url]];
    default:
      return null;
  }
}

/** Opens a clicked web link on the desktop and returns Herdr's handler result. */
export async function handleLink({ link }) {
  if (link.kind !== "url" || !/^https?:\/\/[^/?#\s]+/i.test(link.url)) return "pass";

  try {
    const opener = browserCommand(window()?.platform, link.url);
    if (!opener) return "pass";

    const [command, args] = opener;
    // Omitting the source machine and cwd keeps execution on the Herdr desktop.
    const result = await exec(command, args, { timeout: 10000 });
    if (result.code !== 0) throw new Error("Browser launcher failed");
  } catch {
    notify({
      title: "无法打开本机浏览器",
      body: "请检查本机是否已设置 HTTP(S) 链接的默认浏览器。",
      level: "error",
    });
  }
  return "handled";
}
