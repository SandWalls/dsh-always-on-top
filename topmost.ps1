# dsh-always-on-top · read or flip the DSH main window's topmost flag.
# Usage: topmost.ps1 state | toggle
# Prints 1 (topmost) or 0 (not topmost); -1 when no DSH window is found.
param([string]$Action = 'state')
$ErrorActionPreference = 'Stop'

Add-Type -TypeDefinition @"
using System;
using System.Text;
using System.Runtime.InteropServices;

public static class DshAlwaysOnTopNative
{
    [DllImport("user32.dll", SetLastError = true)]
    private static extern bool SetWindowPos(IntPtr hWnd, IntPtr hWndInsertAfter, int X, int Y, int cx, int cy, uint uFlags);

    [DllImport("user32.dll", SetLastError = true)]
    private static extern int GetWindowLong(IntPtr hWnd, int nIndex);

    public delegate bool EnumWindowsProc(IntPtr hWnd, IntPtr lParam);
    [DllImport("user32.dll")] private static extern bool EnumWindows(EnumWindowsProc cb, IntPtr lParam);
    [DllImport("user32.dll")] private static extern bool IsWindowVisible(IntPtr hWnd);
    [DllImport("user32.dll", CharSet = CharSet.Unicode)] private static extern int GetWindowText(IntPtr hWnd, StringBuilder s, int n);

    private const int GWL_EXSTYLE = -20;
    private const int WS_EX_TOPMOST = 0x00000008;
    private static readonly IntPtr HWND_TOPMOST = new IntPtr(-1);
    private static readonly IntPtr HWND_NOTOPMOST = new IntPtr(-2);
    private const uint SWP_NOSIZE = 0x0001;
    private const uint SWP_NOMOVE = 0x0002;
    private const uint SWP_NOACTIVATE = 0x0010;

    public static bool IsTopmost(IntPtr hWnd)
    {
        return (GetWindowLong(hWnd, GWL_EXSTYLE) & WS_EX_TOPMOST) != 0;
    }

    public static void SetTopmost(IntPtr hWnd, bool on)
    {
        SetWindowPos(hWnd, on ? HWND_TOPMOST : HWND_NOTOPMOST, 0, 0, 0, 0, SWP_NOSIZE | SWP_NOMOVE | SWP_NOACTIVATE);
    }

    // DSH can own more than one visible top-level window (e.g. a title-less floating
    // preview), so Get-Process MainWindowHandle is not reliable. Match the real
    // window by its title instead: "<session title> — DeepSeek Harness".
    public static IntPtr FindDshWindow()
    {
        IntPtr found = IntPtr.Zero;
        EnumWindows((h, l) =>
        {
            if (!IsWindowVisible(h)) return true;
            var sb = new StringBuilder(512);
            GetWindowText(h, sb, 512);
            if (sb.ToString().IndexOf("DeepSeek Harness", StringComparison.OrdinalIgnoreCase) >= 0)
            {
                found = h;
                return false;
            }
            return true;
        }, IntPtr.Zero);
        return found;
    }
}
"@

$hwnd = [DshAlwaysOnTopNative]::FindDshWindow()
if ($hwnd -eq [IntPtr]::Zero) { Write-Output '-1'; exit 0 }

$isTop = [DshAlwaysOnTopNative]::IsTopmost($hwnd)

if ($Action -eq 'toggle') {
    [DshAlwaysOnTopNative]::SetTopmost($hwnd, -not $isTop)
    Start-Sleep -Milliseconds 80
    $isTop = [DshAlwaysOnTopNative]::IsTopmost($hwnd)
}

if ($isTop) { Write-Output '1' } else { Write-Output '0' }
