# dsh-always-on-top

给 DeepSeek Harness（DSH）桌面版加一颗**「窗口置顶」**开关的 Windows 小插件。

输入框的工具行里会多一个「置顶」小按钮：点一下，DSH 窗口就钉在所有窗口上面；再点一下放开。

| | |
|---|---|
| 平台 | Windows 10 / 11 |
| DSH | 0.3.0-rc.3 及以上 |
| 版本 | 1.0.0 |

## 它做了什么

- `client.js`：在 `conversation.input.left` 槽位注册一颗「置顶」按钮（就在输入框工具行、权限/预设那些控件的旁边）。
- `index.js`：Host 端在 `127.0.0.1:47321` 开一个只有本机能访问的小接口：`GET /state`、`GET /toggle`。
- `topmost.ps1`：用 Win32 `SetWindowPos(HWND_TOPMOST / HWND_NOTOPMOST)` 读、改窗口的 `WS_EX_TOPMOST` 标志。

按钮显示的是窗口**真实**的置顶状态（`GetWindowLong(GWL_EXSTYLE) & WS_EX_TOPMOST`），不是「上次点了啥」。重启 DSH 后窗口恢复正常，按钮也就是关的。

不改 DSH 内部、不改配置 —— 这个状态挂在系统窗口上。

## 安装

1. 打开 DSH → **插件** → 添加本地插件 → 选这个文件夹。
2. 启用后，输入框工具行里会出现「置顶」按钮。

## 用法

- 点「置顶」→ 按钮亮起，窗口保持在其他窗口上方。
- 再点一下 → 取消置顶。
- 非 Windows 上按钮会是灰的（Host 找不到 DSH 窗口）。

## 限制（1.0）

- 只支持 Windows（用的是 Win32 `SetWindowPos`）。
- 状态不跨 DSH 重启记忆（重启后是关的）。
- 固定回环端口 `47321`，只监听 `127.0.0.1`。
- Win32 调用靠系统自带的 `powershell.exe`，没有 npm 依赖。

## 许可

MIT
