# vscode-famakctl

`vscode-famakctl` is a personal VS Code keybinding extension based on the **famak** keyboard layout, focused on fast editor navigation.

This has evolved over many iterations for my own workflow. It might not fit everyone, but you can try it and decide if it feels good for you.

## Install from source

1. Clone or download this repository.
2. Build a VSIX package:

   ```bash
   npx @vscode/vsce package
   ```

3. Open VS Code.
4. Open the Command Palette (`Ctrl+Shift+P`).
5. Run **Extensions: Install from VSIX...**
6. Choose the generated `famakctl-<version>.vsix` file.
7. Reload VS Code if prompted.

Terminal install also works:

```bash
code --install-extension famakctl-<version>.vsix
```

> The repository does not keep a committed `.vsix` file, and existing GitHub releases may not include a VSIX asset yet.

## How to use

1. Open any project in VS Code.
2. Start using the remapped keys from this extension.
3. If something conflicts with your setup, disable/remove the extension or test it in a separate VS Code profile first.

## Commands

All commands are listed in the Command Palette under the **famakctl** category.

| Group | Commands |
| --- | --- |
| Viewport | `Look Top`, `Look Middle`, `Look Up`, `Look Down` |
| Scrolling | `Fast Scroll Up/Down`, `Smooth Scroll Up/Down`, `Move Viewport And Cursor Up/Down` |
| Cursor | `Place Cursor Near Top Of Viewport`, `Place Cursor In Middle Of Viewport`, `Move Cursor Conditional Up/Down` |
| Selection | `Select Line With Previous Break Up/Down` |
| Layout | `Focus First/Second Editor Group` (plus `(Fast)` variants), `Show Panel From First/Second Editor Group`, `Focus Maximized Terminal` |
| Lists | `Focus Previous/Next List Item And Preview` (bound to `up`/`down` in the Outline view) |
| Notebooks | `Reveal Notebook Cell At Top/In Center`, `Select Top Visible Notebook Cell`, `Scroll Notebook Up/Down One Cell` |

## Settings

- `famakctl.offset` - lines kept between the cursor and the viewport edge by Look Up / Look Down
- `famakctl.distance` - lines travelled per step by Fast Scroll and Move Viewport And Cursor
- `famakctl.scrollDistance` - single-line steps performed by Smooth Scroll Up / Smooth Scroll Down

## Optional companion extension

A few contributed keybindings target the separate **Kinetic Scroll** extension and do nothing without it installed:

- `PageUp` / `PageDown` - `kineticScroll.startKineticScrollUp` / `...Down`
- `Insert` - `kineticScroll.placeCursorMiddle`

famakctl ships its own equivalents (`Fast Scroll Up/Down`, `Place Cursor In Middle Of Viewport`) if you would rather not install it.
