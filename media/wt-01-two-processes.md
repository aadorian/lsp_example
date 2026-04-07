# Two separate programs

| Piece | Where it runs | Role |
|--------|----------------|------|
| **Language client** | `client/extension.ts` → compiled to `out/client/extension.js` | Lives in the **VS Code extension host**. Starts the server and forwards LSP messages. |
| **Language server** | `server/server.ts` → `out/server/server.js` | A **child Node process** spawned with `node`. Holds document text (via LSP sync) and runs validation, hover, etc. |

They are connected by **stdin / stdout**: JSON-RPC messages, not HTTP. That is why the Debug configuration can attach to the server with `--inspect=6009` — it is an ordinary Node process.

**Why split?** The editor stays responsive; heavy work runs out-of-process. Crashes in the server can be recovered without taking down VS Code.
