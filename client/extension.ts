/**
 * VS Code extension entry (the "language client").
 *
 * The Language Server Protocol splits work into two processes:
 * - This file runs inside the VS Code extension host. It starts the server and forwards editor
 *   events (open, change, save, cursor, etc.) over JSON-RPC.
 * - ../server/server.ts runs as a separate Node process. It analyzes documents and sends back
 *   results (diagnostics, hovers, completions, …).
 *
 * Transport: we use stdio — the client spawns `node path/to/server.js` and talks to it over
 * stdin/stdout. That matches the plan and is easy to debug (see --inspect on the debug config).
 */

import * as path from 'path';
import {
  Disposable,
  ExtensionContext,
  commands,
  window,
  workspace,
} from 'vscode';
import {
  LanguageClient,
  LanguageClientOptions,
  ServerOptions,
  TransportKind,
} from 'vscode-languageclient/node';

/** Holds the client so `deactivate` can stop the server when the extension unloads. */
let client: LanguageClient | undefined;

/**
 * Called once when the extension activates (see package.json `activationEvents`).
 * Here we configure how to launch the language server and which documents it should handle.
 */
export function activate(context: ExtensionContext): void {
  // Absolute path to the compiled server bundle (out/server/server.js after `npm run compile`).
  // `asAbsolutePath` resolves relative to the extension installation folder.
  const serverModule = context.asAbsolutePath(
    path.join('out', 'server', 'server.js')
  );

  /**
   * How to start the server process.
   * - `run`: used in normal "Run Extension" sessions.
   * - `debug`: used when VS Code attaches a debugger (Launch Extension with debug); we pass
   *   `--inspect=6009` so you can attach to the server with "Attach to Language Server".
   * Both use the same transport: stdio via spawning `node` with the server script as an argument.
   */
  const serverOptions: ServerOptions = {
    run: {
      command: 'node',
      args: [serverModule],
      transport: TransportKind.stdio,
    },
    debug: {
      command: 'node',
      args: ['--nolazy', '--inspect=6009', serverModule],
      transport: TransportKind.stdio,
    },
  };

  /**
   * Which resources this LSP session applies to, plus optional workspace sync hints.
   * - `documentSelector`: only `shellscript` files on the `file` scheme — i.e. real files on disk
   *   that VS Code classifies as Bash/shell (typically `*.sh`). The server will not run for
   *   unsaved buffers with other language IDs unless you add them here.
   * - `synchronize.fileEvents`: when matching files change on disk, the client can notify the
   *   server (useful if you later add features that depend on other files).
   */
  const clientOptions: LanguageClientOptions = {
    documentSelector: [{ scheme: 'file', language: 'shellscript' }],
    synchronize: {
      fileEvents: workspace.createFileSystemWatcher('**/*.{sh,bash}'),
    },
  };

  /**
   * First string is the internal ID (used in logs / `bashLspExample.trace.server` setting).
   * Second string is the human-readable name shown in the Output channel.
   */
  client = new LanguageClient(
    'bashLspExample',
    'Bash LSP Example',
    serverOptions,
    clientOptions
  );

  /**
   * `start()` returns a Promise in vscode-languageclient v9+; we fire-and-forget with `void`.
   * We register a Disposable so VS Code disposes the client when the extension deactivates.
   * (We cannot push `client.start()` into subscriptions — it is not a Disposable by itself.)
   */
  void client.start();
  context.subscriptions.push(
    new Disposable(() => {
      void client?.stop();
    })
  );

  context.subscriptions.push(
    commands.registerCommand('bashLspExample.openDemo', async () => {
      const demo = context.asAbsolutePath(path.join('examples', 'demo.sh'));
      const doc = await workspace.openTextDocument(demo);
      await window.showTextDocument(doc);
    }),
    commands.registerCommand('bashLspExample.openInteractionGuide', async () => {
      const md = context.asAbsolutePath(path.join('media', 'lsp-interaction.md'));
      const doc = await workspace.openTextDocument(md);
      await window.showTextDocument(doc, { preview: false });
    })
  );
}

/**
 * Called when VS Code shuts down the extension. Stopping the client terminates the server process.
 */
export function deactivate(): Thenable<void> | undefined {
  return client?.stop();
}
