const vscode = require('vscode');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

/** Registers the command and opens a sandboxed webview. */
function activate(context) {
    const command = vscode.commands.registerCommand('algorithmVisualizer.open', () => {
        const editor = vscode.window.activeTextEditor;
        const selection = editor ? editor.document.getText(editor.selection) : '';
        const body = selection.trim().match(/^\{([\s\S]*)\}$/);
        const raw = body ? body[1].trim() : selection.trim();
        // Accept only a list of integers, never executable source code.
        const valid = /^-?\d+(?:\s*,\s*-?\d+)*$/.test(raw);
        const values = valid ? raw.split(',').map(Number) : [];
        const initial = values.length && values.length <= 50 && values.every(v => Number.isInteger(v) && Math.abs(v) <= 999) ? values : [7,3,9,2,6,4,8,1,5];
        if (selection.trim() && initial !== values) vscode.window.showWarningMessage('Select 1–50 integers from -999 to 999, separated by commas. Using default array.');
        const panel = vscode.window.createWebviewPanel('algorithmVisualizer', 'Algorithm Visualizer', vscode.ViewColumn.Beside, { enableScripts: true, localResourceRoots: [context.extensionUri] });
        const nonce = crypto.randomBytes(16).toString('hex');
        const uri = name => panel.webview.asWebviewUri(vscode.Uri.joinPath(context.extensionUri, name)).toString();
        const html = fs.readFileSync(path.join(context.extensionPath, 'index.html'), 'utf8');
        panel.webview.html = html.replaceAll('{{NONCE}}', nonce).replaceAll('{{CSP}}', panel.webview.cspSource).replace('{{CSS}}', uri('style.css')).replace('{{ALGORITHMS}}', uri('algorithms.js')).replace('{{UI}}', uri('visualizer.js')).replace('{{INITIAL}}', initial.join(', '));
    });
    context.subscriptions.push(command);
}
function deactivate() {}
module.exports = { activate, deactivate };
