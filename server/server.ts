/**
 * Language server entry (the "language server" side of LSP).
 *
 * This file is executed by Node as a standalone process (started by the extension client).
 * It creates a JSON-RPC connection on stdio, advertises capabilities during initialize, then
 * handles requests/notifications from the client.
 *
 * Document state: we use `TextDocuments` from `vscode-languageserver-textdocument`, which keeps
 * a mirror of open documents and supports incremental sync — the client sends only edits, not the
 * full file each time, when possible.
 */

import {
  createConnection,
  TextDocuments,
  Diagnostic,
  DiagnosticSeverity,
  ProposedFeatures,
  InitializeParams,
  TextDocumentSyncKind,
  TextDocumentPositionParams,
  Hover,
  MarkupKind,
  Position,
} from 'vscode-languageserver/node';
import { TextDocument } from 'vscode-languageserver-textdocument';

/**
 * `createConnection` wraps stdin/stdout as LSP message transport.
 * `ProposedFeatures.all` opts in to newer LSP features if the client supports them (safe default).
 */
const connection = createConnection(ProposedFeatures.all);

/**
 * Manages all open text documents the client has synced to this server.
 * Generic parameter is the document implementation (here, the standard LSP text document).
 */
const documents: TextDocuments<TextDocument> = new TextDocuments(TextDocument);

/**
 * First handshake: client sends `initialize` with client capabilities; we reply with server
 * capabilities — what this server can do for this session.
 *
 * - `textDocumentSync: Incremental` — we accept incremental document updates (not only full text).
 * - `hoverProvider: true` — we will answer `textDocument/hover` requests.
 */
connection.onInitialize((_params: InitializeParams) => {
  return {
    capabilities: {
      textDocumentSync: TextDocumentSyncKind.Incremental,
      hoverProvider: true,
    },
  };
});

/**
 * Runs our example analysis on one document and pushes diagnostics to the editor.
 *
 * Diagnostics are "problems" (squiggles): each has a range, severity, message, and optional
 * `source` / `code` for identification. The client merges what we send for this URI with other
 * providers; we replace the whole list for this server each time via `sendDiagnostics`.
 */
function validateTextDocument(textDocument: TextDocument): void {
  const text = textDocument.getText();
  const diagnostics: Diagnostic[] = [];
  const lines = text.split(/\r?\n/);

  lines.forEach((line, lineIndex) => {
    // Example rule: flag trailing spaces (common style check in shell scripts).
    if (/[ \t]+$/.test(line)) {
      const startChar = line.search(/[ \t]+$/);
      diagnostics.push({
        severity: DiagnosticSeverity.Warning,
        range: {
          start: { line: lineIndex, character: startChar },
          end: { line: lineIndex, character: line.length },
        },
        message: 'Trailing whitespace example for the LSP demo.',
        source: 'bash-lsp-example',
        code: 'trailing-ws',
      });
    }
  });

  // Example rule for `*.sh`: if the first non-empty-looking line is not a shebang, suggest one.
  // Note: a line that starts with `#` but not `#!` still triggers this hint (demo limitation).
  const uri = textDocument.uri;
  if (uri.endsWith('.sh') && lines.length > 0) {
    const first = lines[0];
    if (first.trim().length > 0 && !first.trimStart().startsWith('#!')) {
      diagnostics.push({
        severity: DiagnosticSeverity.Hint,
        range: {
          start: { line: 0, character: 0 },
          end: { line: 0, character: first.length },
        },
        message: 'Consider adding a shebang (e.g. #!/usr/bin/env bash) as the first line.',
        source: 'bash-lsp-example',
        code: 'shebang',
      });
    }
  }

  connection.sendDiagnostics({ uri: textDocument.uri, diagnostics });
}

// Re-validate when the user types (incremental updates are applied to the document model first).
documents.onDidChangeContent((change) => {
  validateTextDocument(change.document);
});

// Re-validate when a file is first opened so diagnostics appear without an edit.
documents.onDidOpen((e) => {
  validateTextDocument(e.document);
});

/**
 * Returns the "word" at the cursor using a simple [A-Za-z0-9_] definition, for hover targeting.
 * If the cursor is not on such a character, returns undefined (no hover from this server).
 */
function wordAt(line: string, pos: Position): string | undefined {
  if (pos.character < 0 || pos.character > line.length) {
    return undefined;
  }
  const isWordChar = (c: string) => /[a-zA-Z0-9_]/.test(c);
  if (!isWordChar(line[pos.character] ?? '')) {
    return undefined;
  }
  let start = pos.character;
  let end = pos.character;
  while (start > 0 && isWordChar(line[start - 1]!)) {
    start--;
  }
  while (end < line.length && isWordChar(line[end]!)) {
    end++;
  }
  return line.slice(start, end);
}

/**
 * Hover: client asks "what is at this position?" We return Markdown content or null (no hover).
 * Example: when the word under the cursor is `set`, show a short builtin description.
 */
connection.onHover((params: TextDocumentPositionParams): Hover | null => {
  const doc = documents.get(params.textDocument.uri);
  if (!doc) {
    return null;
  }
  const line = doc.getText({
    start: { line: params.position.line, character: 0 },
    end: { line: params.position.line, character: Number.MAX_SAFE_INTEGER },
  });
  const w = wordAt(line, params.position);
  if (w?.toLowerCase() === 'set') {
    const hover: Hover = {
      contents: {
        kind: MarkupKind.Markdown,
        value:
          '**set** — Set or unset shell options and positional parameters.\n\nSee `help set` in bash.',
      },
    };
    return hover;
  }
  return null;
});

/**
 * Wire the document manager to this connection (registers sync handlers).
 * Must be called before `connection.listen()` so the server is ready to receive messages.
 */
documents.listen(connection);

/**
 * Start reading messages from stdin and writing responses to stdout (blocking tail of the process).
 */
connection.listen();
