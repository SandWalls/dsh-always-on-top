/**
 * dsh-always-on-top · Host half
 *
 * A tiny loopback HTTP endpoint the composer button (client.js) can call:
 *   GET /state   -> { ok, topmost }
 *   GET /toggle  -> { ok, topmost }   flips WS_EX_TOPMOST on the DSH main window
 *
 * The actual Win32 call lives in topmost.ps1 (Add-Type + SetWindowPos).
 * Nothing here changes DSH's own state; the flag lives on the OS window.
 */
import { createServer } from "node:http";
import { execFile } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const name = "always-on-top";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const SCRIPT = path.join(HERE, "topmost.ps1");
const HOST = "127.0.0.1";
const PORT = 47321;

function runPowerShell(action) {
  return new Promise((resolve) => {
    execFile(
      "powershell.exe",
      ["-NoProfile", "-NonInteractive", "-ExecutionPolicy", "Bypass", "-File", SCRIPT, action],
      { windowsHide: true, timeout: 15000 },
      (error, stdout) => {
        if (error) {
          resolve({ ok: false, error: String(error.message || error) });
          return;
        }
        const text = String(stdout || "").trim();
        const last = text.split(/\r?\n/).pop() || "";
        if (last === "1" || last === "0") {
          resolve({ ok: true, topmost: last === "1" });
          return;
        }
        resolve({ ok: false, error: text.slice(0, 300) || "no output from topmost.ps1" });
      }
    );
  });
}

export function apply(ctx) {
  ctx.effect(() => {
    const server = createServer((req, res) => {
      const send = (status, body) => {
        res.writeHead(status, {
          "content-type": "application/json; charset=utf-8",
          "cache-control": "no-store",
          "access-control-allow-origin": "*",
        });
        res.end(JSON.stringify(body));
      };

      if (req.method !== "GET") {
        send(405, { ok: false, error: "method not allowed" });
        return;
      }

      let pathname = "/";
      try {
        pathname = new URL(req.url || "/", "http://127.0.0.1").pathname;
      } catch {
        /* keep "/" */
      }

      if (pathname !== "/state" && pathname !== "/toggle") {
        send(404, { ok: false, error: "not found" });
        return;
      }

      runPowerShell(pathname === "/toggle" ? "toggle" : "state").then((result) => {
        send(result.ok ? 200 : 500, result);
      });
    });

    // A busy port must not take DSH down; the button will just show "unavailable".
    server.on("error", () => {});
    try {
      server.listen(PORT, HOST);
    } catch {
      /* ignore */
    }

    return () => {
      try {
        server.close();
      } catch {
        /* ignore */
      }
    };
  });
}
