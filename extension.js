const vscode = require("vscode");

/** Lines between the top of the viewport and the cursor placed by `placeCursorUp`. */
const CURSOR_UP_OFFSET = 11;

/** Lines moved per step by the conditional cursor commands. */
const CONDITIONAL_STEP = 3;

/** Commands backed by a plain handler function. */
const HANDLERS = {
    'famakctl.lookDown': () => look('down'),
    'famakctl.lookUp': () => look('up'),
    'famakctl.lookMiddle': () => revealCurrentLine('center'),
    'famakctl.lookTop': () => revealCurrentLine('top'),
    'famakctl.moveDown': () => move('down'),
    'famakctl.moveUp': () => move('up'),
    'famakctl.scrollDown': () => scroll('down'),
    'famakctl.scrollUp': () => scroll('up'),
    'famakctl.scrollFastDown': () => fastScroll('down'),
    'famakctl.scrollFastUp': () => fastScroll('up'),
    'famakctl.placeCursorUp': () => placeCursorUp(),
    'famakctl.placeCursorMiddle': () => placeCursorMiddle(),
    'famakctl.moveCursorConditionalDown': () => moveCursorConditional('down'),
    'famakctl.moveCursorConditionalUp': () => moveCursorConditional('up'),
    'famakctl.selectLineWithPreviousBreakDown': () => selectLineWithPreviousBreak('down'),
    'famakctl.selectLineWithPreviousBreakUp': () => selectLineWithPreviousBreak('up'),
    'famakctl.revealCellAtTop': () => revealSelectedCell(vscode.NotebookEditorRevealType.AtTop),
    'famakctl.revealCellInCenter': () => revealSelectedCell(vscode.NotebookEditorRevealType.InCenter),
    'famakctl.cellScrollDown': () => cellScroll(1),
    'famakctl.cellScrollUp': () => cellScroll(-1),
    'famakctl.selectCellAtTop': () => selectCellAtTop(),
};

/** Commands that just run a fixed list of other commands in order. */
const SEQUENCES = {
    'famakctl.upWithFocus': [
        'list.focusUp',
        'list.selectAndPreserveFocus',
    ],
    'famakctl.downWithFocus': [
        'list.focusDown',
        'list.selectAndPreserveFocus',
    ],
    'famakctl.focusFirstEditorGroup': [
        ...hideChrome(),
        'workbench.action.focusFirstEditorGroup',
        'famakctl.placeCursorUp',
    ],
    'famakctl.focusFirstEditorGroupFast': [
        'workbench.action.closePanel',
        'workbench.action.focusFirstEditorGroup',
    ],
    'famakctl.focusSecondEditorGroup': [
        ...hideChrome(),
        'workbench.action.focusSecondEditorGroup',
        'famakctl.placeCursorUp',
    ],
    'famakctl.focusSecondEditorGroupFast': [
        'workbench.action.closePanel',
        'workbench.action.focusSecondEditorGroup',
    ],
    'famakctl.showPanelFromFirstEditorGroup': [
        'workbench.action.togglePanel',
        'workbench.action.focusFirstEditorGroup',
    ],
    'famakctl.showPanelFromSecondEditorGroup': [
        'workbench.action.togglePanel',
        'workbench.action.focusSecondEditorGroup',
    ],
    'famakctl.focusTerminal': [
        'workbench.action.closeSidebar',
        'workbench.action.closeAuxiliaryBar',
        'workbench.action.activityBarLocation.hide',
        'workbench.action.closePanel',
        'workbench.action.toggleMaximizedPanel',
    ],
};

/** Collapse everything around the editor so only the editor group is left. */
function hideChrome() {
    return [
        'workbench.action.maximizeEditorHideSidebar',
        'workbench.action.closePanel',
        'workbench.action.closeSidebar',
        'workbench.action.activityBarLocation.hide',
        'workbench.action.focusAuxiliaryBar',
    ];
}

function activate(context) {
    for (const [command, handler] of Object.entries(HANDLERS)) {
        context.subscriptions.push(vscode.commands.registerCommand(command, handler));
    }

    for (const [command, sequence] of Object.entries(SEQUENCES)) {
        context.subscriptions.push(vscode.commands.registerCommand(command, async () => {
            for (const step of sequence) {
                await vscode.commands.executeCommand(step);
            }
        }));
    }
}

function setting(name) {
    return vscode.workspace.getConfiguration('famakctl').get(name);
}

// --- text editor ---------------------------------------------------------

/** Scroll so the cursor ends up `famakctl.offset` lines from the top (down) or bottom (up). */
function look(direction) {
    const editor = vscode.window.activeTextEditor;
    if (!editor) return;

    const offset = setting('offset');
    const current = editor.selection.start.line;

    return vscode.commands.executeCommand('revealLine', {
        lineNumber: direction === 'down' ? current - offset : current + offset,
        at: direction === 'down' ? 'top' : 'bottom',
    });
}

/** Scroll the current line to `top` or `center` without moving the cursor. */
function revealCurrentLine(at) {
    const editor = vscode.window.activeTextEditor;
    if (!editor) return;

    return vscode.commands.executeCommand('revealLine', { lineNumber: editor.selection.start.line, at });
}

/** Smooth scroll: many single-line steps, so the viewport visibly travels. */
async function scroll(direction) {
    const editor = vscode.window.activeTextEditor;
    if (!editor) return;

    const command = direction === 'down' ? 'scrollLineDown' : 'scrollLineUp';

    for (let i = 0; i < setting('scrollDistance'); i++) {
        await vscode.commands.executeCommand(command);
    }
}

/** Jump the viewport by `famakctl.distance` lines in one step. */
function fastScroll(direction) {
    const editor = vscode.window.activeTextEditor;
    if (!editor) return;

    return vscode.commands.executeCommand('editorScroll', {
        to: direction,
        by: 'wrappedLine',
        value: setting('distance'),
    });
}

/** Move viewport and cursor together by `famakctl.distance` lines. */
async function move(direction) {
    const editor = vscode.window.activeTextEditor;
    if (!editor) return;

    const args = { to: direction, by: 'wrappedLine', value: setting('distance') };

    await vscode.commands.executeCommand('editorScroll', args);
    await vscode.commands.executeCommand('cursorMove', args);
}

/** Put the cursor near the top of the viewport, at the end of that line. */
function placeCursorUp() {
    const editor = vscode.window.activeTextEditor;
    if (!editor) return;

    const { start } = editor.visibleRanges[0];
    const line = Math.min(start.line + CURSOR_UP_OFFSET - 1, editor.document.lineCount - 1);
    const position = new vscode.Position(line, editor.document.lineAt(line).text.length);

    editor.selection = new vscode.Selection(position, position);
    editor.revealRange(new vscode.Range(position, position), vscode.TextEditorRevealType.Default);
}

/** Put the cursor in the middle of the viewport. */
function placeCursorMiddle() {
    const editor = vscode.window.activeTextEditor;
    if (!editor) return;

    const { start, end } = editor.visibleRanges[0];
    const line = Math.min(Math.floor((start.line + end.line) / 2) + 1, editor.document.lineCount - 1);
    const position = new vscode.Position(line, 0);

    editor.selection = new vscode.Selection(position, position);
}

/**
 * Step the cursor while it is on screen; once it has scrolled out of view,
 * bring it back to the middle of the viewport instead.
 */
function moveCursorConditional(direction) {
    const editor = vscode.window.activeTextEditor;
    if (!editor) return;

    const { start, end } = editor.visibleRanges[0];
    const current = editor.selection.start.line;

    if (current < start.line || current > end.line) {
        return placeCursorMiddle();
    }

    return vscode.commands.executeCommand('cursorMove', {
        to: direction,
        by: 'wrappedLine',
        value: CONDITIONAL_STEP,
    });
}

/** Grow the selection by whole lines, keeping the trailing line break inside it. */
async function selectLineWithPreviousBreak(direction) {
    const editor = vscode.window.activeTextEditor;
    if (!editor) return;

    if (editor.selection.isEmpty) {
        if (direction === 'down') await vscode.commands.executeCommand('cursorUp');
        await vscode.commands.executeCommand('cursorEnd');
    }

    await vscode.commands.executeCommand(direction === 'down' ? 'cursorDownSelect' : 'cursorUpSelect');
    await vscode.commands.executeCommand('cursorEndSelect');
}

// --- notebook ------------------------------------------------------------

function revealSelectedCell(revealType) {
    const notebook = vscode.window.activeNotebookEditor;
    if (!notebook) return;

    notebook.revealRange(notebook.selections[0], revealType);
}

/** Scroll the notebook by one cell, without changing the selection. */
function cellScroll(delta) {
    const notebook = vscode.window.activeNotebookEditor;
    if (!notebook) return;

    const visible = notebook.visibleRanges[0];
    if (!visible) return;

    const index = clampCell(notebook, visible.start + delta);
    notebook.revealRange(new vscode.NotebookRange(index, index), vscode.NotebookEditorRevealType.AtTop);
}

/** Select the topmost visible cell. */
function selectCellAtTop() {
    const notebook = vscode.window.activeNotebookEditor;
    if (!notebook) return;

    const visible = notebook.visibleRanges[0];
    if (!visible) return;

    notebook.selections = [new vscode.NotebookRange(visible.start, visible.start)];
}

function clampCell(notebook, index) {
    return Math.max(0, Math.min(index, notebook.notebook.cellCount - 1));
}

exports.activate = activate;
exports.deactivate = () => { };
