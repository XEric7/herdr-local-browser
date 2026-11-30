const browserFocus = String.raw`
Add-Type -ErrorAction Stop -TypeDefinition @'
using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.Runtime.InteropServices;
using System.Text;

public static class HerdrBrowserFocus
{
    private delegate bool WindowCallback(IntPtr window, IntPtr data);
    [DllImport("shlwapi.dll", CharSet = CharSet.Unicode)]
    private static extern int AssocQueryString(uint flags, uint kind, string protocol, string verb, StringBuilder value, ref uint size);
    [DllImport("user32.dll")] public static extern IntPtr GetForegroundWindow();
    [DllImport("user32.dll")] private static extern bool EnumWindows(WindowCallback callback, IntPtr data);
    [DllImport("user32.dll")] private static extern bool IsWindowVisible(IntPtr window);
    [DllImport("user32.dll")] private static extern bool IsIconic(IntPtr window);
    [DllImport("user32.dll")] private static extern bool ShowWindowAsync(IntPtr window, int command);
    [DllImport("user32.dll")] private static extern bool SetForegroundWindow(IntPtr window);
    [DllImport("user32.dll")] private static extern bool SetWindowPos(IntPtr window, IntPtr after, int x, int y, int w, int h, uint flags);
    [DllImport("user32.dll", EntryPoint = "GetWindowLongW")] private static extern int GetWindowLong(IntPtr window, int index);
    [DllImport("user32.dll")] private static extern uint GetWindowThreadProcessId(IntPtr window, out uint processId);
    [DllImport("user32.dll", CharSet = CharSet.Unicode)] private static extern int GetWindowText(IntPtr window, StringBuilder text, int size);

    // Read the user's current protocol association. Returns null if Windows supplies no executable.
    public static string BrowserPath(string protocol)
    {
        var path = new StringBuilder(32768);
        uint size = (uint)path.Capacity;
        const uint IsProtocol = 0x1000;
        const uint Executable = 2;
        return AssocQueryString(IsProtocol, Executable, protocol, "open", path, ref size) == 0 ? path.ToString() : null;
    }

    // Resolve a window owner to its process so callers can compare executable paths.
    public static Process Owner(IntPtr window)
    {
        uint processId;
        GetWindowThreadProcessId(window, out processId);
        return Process.GetProcessById((int)processId);
    }

    // Capture browser windows and their titles, including minimized windows.
    public static Dictionary<IntPtr, string> BrowserWindows(string path)
    {
        var windows = new Dictionary<IntPtr, string>();
        const int ExtendedStyle = -20;
        const int ToolWindow = 0x80;
        EnumWindows(delegate (IntPtr window, IntPtr data) {
            if (!IsWindowVisible(window) || (GetWindowLong(window, ExtendedStyle) & ToolWindow) != 0) return true;
            var title = new StringBuilder(1024);
            if (GetWindowText(window, title, title.Capacity) == 0) return true;
            try {
                using (var owner = Owner(window)) {
                    if (String.Equals(owner.MainModule.FileName, path, StringComparison.OrdinalIgnoreCase))
                        windows.Add(window, title.ToString());
                }
            } catch (System.ComponentModel.Win32Exception) {
                // System or elevated processes can deny access.
            } catch (ArgumentException) {
                // The window owner may have exited since enumeration.
            } catch (InvalidOperationException) {
                // The process can exit before MainModule is read.
            }
            return true;
        }, IntPtr.Zero);
        return windows;
    }

    // Activate one identified window while the Herdr window still owns the interaction.
    public static void Raise(IntPtr window, IntPtr origin)
    {
        if (GetForegroundWindow() != origin) return;
        const int Restore = 9;
        if (IsIconic(window)) ShowWindowAsync(window, Restore);
        if (SetForegroundWindow(window) || GetForegroundWindow() != origin) return;

        const int ExtendedStyle = -20;
        const int TopmostStyle = 0x00000008;
        const uint KeepGeometryAndFocus = 0x0001 | 0x0002 | 0x0010;
        if ((GetWindowLong(window, ExtendedStyle) & TopmostStyle) != 0) return;
        // A brief Z-order change can show the browser when Windows declines keyboard focus.
        if (SetWindowPos(window, new IntPtr(-1), 0, 0, 0, 0, KeepGeometryAndFocus))
            SetWindowPos(window, new IntPtr(-2), 0, 0, 0, 0, KeepGeometryAndFocus);
    }
}
'@
`;

/** Builds a Windows shell command that opens the URL and raises its browser window when identifiable. */
export function windowsBrowserArgs(url) {
  // Encode URL text before interpolation so it cannot become PowerShell syntax.
  const encoded = encodeURIComponent(url).replace(/'/g, "%27");
  const command = String.raw`
$url = [Uri]::UnescapeDataString('${encoded}')
$origin = [IntPtr]::Zero
try {
  ${browserFocus}
  $active = [HerdrBrowserFocus]::GetForegroundWindow()
  $owner = [HerdrBrowserFocus]::Owner($active)
  if ($owner.ProcessName -eq 'herdr-app') {
    $browser = [HerdrBrowserFocus]::BrowserPath(($url -split ':', 2)[0])
    if ($browser) {
      $before = [HerdrBrowserFocus]::BrowserWindows($browser)
      $origin = $active
    }
  }
} catch {
  # Window detection is optional. Let Windows open the URL even if it fails.
}
Start-Process -FilePath $url -ErrorAction Stop
if ($origin -eq [IntPtr]::Zero) { return }

try {
  $clock = [Diagnostics.Stopwatch]::StartNew()
  do {
    if ([HerdrBrowserFocus]::GetForegroundWindow() -ne $origin) { break }
    $after = [HerdrBrowserFocus]::BrowserWindows($browser)
    $changed = @($after.Keys | Where-Object { !$before.ContainsKey($_) -or $before[$_] -cne $after[$_] })
    # Prefer a new window or changed title. A sole window is safe even when a tab's title stays the same.
    if ($changed.Count -eq 1) {
      [HerdrBrowserFocus]::Raise($changed[0], $origin)
      break
    }
    if ($after.Count -eq 1 -and $clock.ElapsedMilliseconds -ge 900) {
      [HerdrBrowserFocus]::Raise(@($after.Keys)[0], $origin)
      break
    }
    Start-Sleep -Milliseconds 75
  } while ($clock.ElapsedMilliseconds -lt 2400)
} catch {
  # A window can close while Windows is dispatching the URL.
}
`;
  return ["-NoProfile", "-NonInteractive", "-WindowStyle", "Hidden", "-Command", command];
}
