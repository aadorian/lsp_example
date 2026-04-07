# Bash LSP Example — client and server interaction

This document is the long-form companion to the walkthrough **“Bash LSP: How interaction works”** (Getting Started). It describes how the extension uses the [Language Server Protocol (LSP)](https://microsoft.github.io/language-server-protocol/) to connect VS Code to `server/server.ts`.

## Big picture

```mermaid
sequenceDiagram
  participant User
  participant Host as Extension_host
  participant Client as LanguageClient
  participant Server as Language_server
  User->>Host: Open demo.sh
  Host->>Client: activate extension
  Client->>Server: spawn node out/server/server.js stdio
  Client->>Server: LSP initialize
  Server-->>Client: capabilities hover incremental sync
  Client->>Server: didOpen didChange
  Server->>Client: publishDiagnostics
  User->>Host: Hover on set
  Client->>Server: textDocument/hover
  Server-->>Client: Markdown contents
```

## Responsibilities

| Layer | File | Responsibility |
|--------|------|----------------|
| Client | `client/extension.ts` | Build server `ServerOptions` (`node` + `out/server/server.js`, **stdio**). Create `LanguageClient` with `documentSelector` `shellscript`. `start()` / `stop()`. |
| Server | `server/server.ts` | `createConnection`, `TextDocuments`, validate on open/change, `sendDiagnostics`, `onHover`. |

## Transport

- **Stdio**: the client runs `node /path/to/server.js` and exchanges LSP messages over **stdin/stdout**.
- **Debug**: the debug `ServerOptions` adds `--inspect=6009` so you can **Attach to Language Server** while developing.

## Configuration

| Setting | Purpose |
|---------|---------|
| `bashLspExample.trace.server` | `off` / `messages` / `verbose` — log LSP traffic in **Output → Bash LSP Example**. |

## Related files

- [`README.md`](../README.md) — setup, build, scripts.
- [`examples/demo.sh`](../examples/demo.sh) — sample file for diagnostics and hover.
- [`client/extension.ts`](../client/extension.ts) and [`server/server.ts`](../server/server.ts) — commented source.
