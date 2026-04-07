# Try it yourself

1. **Compile** — In the integrated terminal: `npm run compile` (or `npm run watch` while developing).
2. **Extension Development Host** — Press **F5** or **Run and Debug** → **Launch Extension**. A new VS Code window opens with this extension loaded from source.
3. **Open a shell file** — In that new window, open `examples/demo.sh` (or run command **Bash LSP Example: Open Demo Script** from the Command Palette).

You should see **trailing whitespace** warnings and a **hover** on the word `set` when the cursor is on that word.

Optional: run **`./examples/apply-extension.sh`** from a terminal to compile and launch VS Code with `--extensionDevelopmentPath` pointing at this repo, with the demo file opened.
