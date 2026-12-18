# dsh-always-on-top

An **Always on top** toggle for the [DeepSeek Harness](https://github.com/deepseek-ai/deepseek-harness) desktop app on Windows.

A small pin button appears in the composer tool row. Click it → the DSH window is pinned above every other window. Click again → it is released.

| | |
|---|---|
| Platform | Windows 10 / 11 |
| DSH | 0.3.0-rc.3+ |
| Version | 1.0.0 |

## What it does

- `client.js` registers a **置顶 / Always on top** button in the `conversation.input.left` slot (the composer tool row, next to the permission / preset controls).
- `index.js` (Host) runs a tiny loopback HTTP endpoint on `127.0.0.1:47321`: `GET /state`, `GET /toggle`.
- `topmost.ps1` reads and flips the window's `WS_EX_TOPMOST` flag with Win32 `SetWindowPos(HWND_TOPMOST / HWND_NOTOPMOST)`.

The button shows the window's **real** topmost state (`GetWindowLong(GWL_EXSTYLE) & WS_EX_TOPMOST`), not just what was clicked last. After a DSH restart the window starts normal, so the button starts off.

No DSH internals or config are modified. The state lives on the OS window.

## Install

1. Open DSH → **Plugins** → add a local plugin → pick this folder.
2. Enable it if needed. The **置顶** button appears in the composer tool row.

## Usage

- Click **置顶** — the button lights up, the window stays above others.
- Click it again — topmost is released.
- On non-Windows systems the button will be dimmed (the Host helper cannot find a DSH window).

## Limitations (1.0)

- Windows only (Win32 `SetWindowPos`).
- The state is not remembered across DSH restarts.
- Fixed loopback port `47321`; the endpoint listens on `127.0.0.1` only.
- Uses `powershell.exe` (built into Windows) for the Win32 call — no npm dependencies.

## License

MIT
