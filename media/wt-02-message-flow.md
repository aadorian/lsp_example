# Typical message flow

When you work on a shell script, messages look roughly like this (names are simplified):

1. **`initialize` / `initialized`** — Client and server agree on capabilities (e.g. incremental sync, hover).
2. **`textDocument/didOpen`** — You opened a file; the server receives its contents (or a reference after sync).
3. **`textDocument/didChange`** — You typed; the client sends edits (incremental) or the server updates its mirror.
4. **`textDocument/publishDiagnostics`** — The server pushes **Problems** (squiggles) to the editor. This is **server → client** notification.
5. **`textDocument/hover`** — You move the cursor; the client asks **what to show** at that position; the server returns Markdown (or nothing).

Tracing: set **`bashLspExample.trace.server`** to `messages` or `verbose`, then open **Output** and choose channel **Bash LSP Example** to see the real traffic.

```
Extension host (client)              Node (server)
        |                                   |
        |  initialize                         |
        |---------------------------------->|
        |  initialized                      |
        |<----------------------------------|
        |  didOpen / didChange              |
        |---------------------------------->|
        |  publishDiagnostics               |
        |<----------------------------------|
        |  hover (on demand)                |
        |<--------------------------------->|
```
