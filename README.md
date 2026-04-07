# Bash LSP Example

A minimal [VS Code](https://code.visualstudio.com/) extension that embeds a [Language Server Protocol (LSP)](https://microsoft.github.io/language-server-protocol/) server for **Bash / shell scripts**. It demonstrates the usual split: a **language client** (runs in the extension host) and a **language server** (separate Node process), communicating over **stdio**.

Use it as a starting point for richer tooling (e.g. [ShellCheck](https://www.shellcheck.net/), completions, go-to-definition) without changing the overall shape of the project.

---

## What it does

| Feature | Description |
|--------|-------------|
| **Diagnostics** | Warns about **trailing whitespace** on a line. For `*.sh` files, shows a **hint** if the first line is non-empty and does not start with a proper shebang (`#!`). |
| **Hover** | When the cursor is on the word `set`, shows a short Markdown blurb about the `set` builtin. |

The extension activates when you open a file whose language mode is **Shell Script** (`shellscript` in VS Code — typically `*.sh`).

---

## Architecture

```mermaid
flowchart LR
  subgraph vscode [VS Code]
    Client[client/extension.ts]
  end
  subgraph node [Node process]
    Server[server/server.ts]
  end
  Client -->|"JSON-RPC over stdio"| Server
```

1. **Client** ([`client/extension.ts`](client/extension.ts)) — Loads when `onLanguage:shellscript` fires. Spawns `node out/server/server.js` and forwards LSP traffic.
2. **Server** ([`server/server.ts`](server/server.ts)) — Handles `initialize`, incremental document sync, `textDocument/publishDiagnostics`, and `textDocument/hover`.

Source files include inline comments that walk through each part.

### Interaction walkthrough (built into the extension)

This project contributes a VS Code **Walkthrough** so you can step through how the client and server interact:

1. Open the **Command Palette** (`Cmd+Shift+P` / `Ctrl+Shift+P`).
2. Run **Welcome: Open Walkthrough…** (or **Get Started with…** depending on your VS Code version).
3. Choose **Bash LSP: How interaction works**.

The walkthrough has three steps (two processes, message flow, try the sample) with side panels backed by files under [`media/`](media/). You can also run **Bash LSP Example: Open Interaction Guide** from the Command Palette to open [`media/lsp-interaction.md`](media/lsp-interaction.md) (includes a sequence diagram).

---

## Repository layout

| Path | Purpose |
|------|---------|
| [`client/extension.ts`](client/extension.ts) | Extension activation: `LanguageClient`, stdio transport, document selector `shellscript`. |
| [`server/server.ts`](server/server.ts) | LSP connection, `TextDocuments`, validation, hover. |
| [`package.json`](package.json) | Extension manifest, `main` → `./out/client/extension.js`, scripts, contributed settings. |
| [`tsconfig.json`](tsconfig.json) | Compiles `client/` and `server/` into `out/`. |
| [`.vscode/launch.json`](.vscode/launch.json) | **Launch Extension** and **Attach to Language Server** (port `6009`). |
| [`.vscode/tasks.json`](.vscode/tasks.json) | Default build task: `npm run watch`. |
| [`scripts/launch.sh`](scripts/launch.sh) | Compiles then opens VS Code with `--extensionDevelopmentPath` set to this repo. |
| [`examples/demo.sh`](examples/demo.sh) | Sample script to exercise hover (`set`) and trailing-whitespace diagnostics. |
| [`examples/apply-extension.sh`](examples/apply-extension.sh) | Compiles, launches VS Code in extension-dev mode, and opens `examples/demo.sh`. |
| [`media/`](media/) | Walkthrough step content and [`lsp-interaction.md`](media/lsp-interaction.md) (detailed LSP flow). |

---

## Prerequisites

- **Node.js** (for `npm` and running the server)
- **VS Code** ≥ 1.85 (see `engines.vscode` in [`package.json`](package.json))
- The **`code` CLI** on your `PATH` (in VS Code: **Command Palette** → **Shell Command: Install `code` command in PATH**)

---

## Install and build

```bash
cd /path/to/this/repo
npm install
npm run compile
```

For development, leave the TypeScript compiler watching:

```bash
npm run watch
```

---

## Run the extension (three ways)

### 1. Run and Debug inside VS Code

1. Open this folder in VS Code.
2. **Run and Debug** → **Launch Extension** (F5).  
   The default **preLaunchTask** runs `npm run watch` so `out/` stays up to date.
3. In the **Extension Development Host** window, open a `.sh` file (or [`examples/demo.sh`](examples/demo.sh)).

### 2. Shell script: compile and open VS Code

```bash
npm run launch
```

This runs [`scripts/launch.sh`](scripts/launch.sh): `npm run compile`, then `code --extensionDevelopmentPath=<repo>`.

### 3. Open the sample and the extension together

```bash
./examples/apply-extension.sh
```

Compiles, then starts VS Code with the extension loaded and opens [`examples/demo.sh`](examples/demo.sh).

---

## Configuration

| Setting | Values | Purpose |
|---------|--------|---------|
| `bashLspExample.trace.server` | `off`, `messages`, `verbose` | Logs LSP traffic between the editor and the server (**Output** → pick **Bash LSP Example**). |

---

## Debug the language server

The client’s **debug** profile starts Node with `--inspect=6009` on the server. After **Launch Extension**, run the **Attach to Language Server** configuration in the **main** VS Code window to attach a debugger to `server.js`.

---

## Extending this example

- **Stronger diagnostics**: run [ShellCheck](https://www.shellcheck.net/) on stdin (`shellcheck --format json1 -`), map JSON issues to LSP `Diagnostic` ranges; if `shellcheck` is missing, skip gracefully.
- **More LSP features**: register `completion`, `definition`, `documentSymbol`, etc., in `onInitialize` and implement the matching handlers in [`server/server.ts`](server/server.ts).
- **Publishing**: package with [`vsce`](https://github.com/microsoft/vscode-vsce) when you are ready for the Marketplace or a `.vsix` file.

---

## npm scripts

| Script | Command |
|--------|---------|
| `compile` | `tsc -p ./` |
| `watch` | `tsc -watch -p ./` |
| `launch` | `bash scripts/launch.sh` |
| `vscode:prepublish` | `npm run compile` (used before packaging) |

---

## License

This sample is provided as-is for learning and extension; add a license file if you redistribute.
