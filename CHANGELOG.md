# Changelog

## 0.0.5

- Bound `alt+left` / `alt+right` to navigate back/forward in navigation locations.
- Moved `workbench.action.navigateBack` / `workbench.action.navigateForward` to
  `ctrl+shift+1` / `ctrl+shift+2` (replacing the auxiliary bar view bindings).
- Rebound `ctrl+l` to `search.action.focusSearchList` (unbinding `ctrl+l` from
  `famakctl.lookTop` and removing `ctrl+alt+insert`), and to
  `list.toggleSelection` when focused on the search results list.

## 0.0.4

- Fixed the Outline view removing the wrong default commands (`-list.focusDown`
  was paired with the Up binding and vice versa).
- Dropped a no-op `alt+home` add/remove pair for `editor.action.commentLine` and a
  duplicate `f12` removal for `editor.action.revealDefinition`.
- Fixed `famakctl.offset` being declared as a string default on a `number` setting.
- Added a `famakctl` command category and unique titles; `Smooth Scroll` and
  `Fast Scroll` no longer share the same palette entry.
- Added `famakctl.placeCursorMiddle`, which was implemented but not exposed.
- Notebook cell scrolling is now clamped to the notebook bounds instead of
  building an out-of-range `NotebookRange`.
- `Select Line With Previous Break` now awaits each cursor command, so the steps
  can no longer interleave.
- Removed dead code (`lookOrScroll`) and collapsed the duplicated command
  registration boilerplate.

## 0.0.3

- Added the `lookTop` command.

## 0.0.2

- First tagged release.
