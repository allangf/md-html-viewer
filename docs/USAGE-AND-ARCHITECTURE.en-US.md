# Usage and architecture

![Status](https://img.shields.io/badge/status-Ready%20to%20use-brightgreen) ![Format](https://img.shields.io/badge/format-HTML%2BCSS%2BJS-black) ![Markdown](https://img.shields.io/badge/markdown-dynamic-blue) ![Platforms](https://img.shields.io/badge/platforms-Windows%20%7C%20macOS%20%7C%20Linux-purple)

## Bilingual documentation layout

The main documentation is available in Portuguese and English with the same section structure to simplify review, maintenance and version comparison. This file is the EN-US version; the matching PT-BR version is available at [`USO-E-ARQUITETURA.md`](USO-E-ARQUITETURA.md).

## Purpose

Markdown Dynamic HTML Viewer is a portable HTML documentation viewer designed to render Markdown files with rich formatting, Mermaid diagrams, tables, code blocks, images and a dynamic expandable navigation tree.

The viewer can work in two modes:

1. **Dynamic local server mode**, recommended for local documentation folders that change frequently.
2. **Static manifest mode**, recommended for hosting on a static web server, intranet, artifact bundle or compressed package.

## Directory structure

```text
md-html-viewer/
├── index.html
├── assets/
│   ├── css/
│   └── js/
├── data/
│   └── manifest.json
├── docs/
├── i18n/
│   └── catalog.json
├── markdown/
├── themes/
│   └── themes.json
└── tools/
    ├── commands/
    ├── lib/
    └── server.py
```

## Requirements

| Platform | Dynamic server mode                       | Static manifest mode                                 |
| -------- | ----------------------------------------- | ---------------------------------------------------- |
| Windows  | Python 3 and PowerShell or Command Prompt | Python 3 only when regenerating `data/manifest.json` |
| macOS    | Python 3 and Terminal                     | Python 3 only when regenerating `data/manifest.json` |
| Linux    | Python 3 and Bash                         | Python 3 only when regenerating `data/manifest.json` |

The HTML viewer itself has no build step and does not require Node.js.

## Running on Windows

### PowerShell

```powershell
cd md-html-viewer
.\tools\commands\serve.ps1
```

To select another Markdown directory:

```powershell
.\tools\commands\serve.ps1 -Port 8080 -MarkdownDir "C:\docs\markdown"
```

### Command Prompt

```bat
cd md-html-viewer
tools\commands\serve.bat
```

To select another Markdown directory:

```bat
set MARKDOWN_DIR=C:\docs\markdown
set PORT=8080
tools\commands\serve.bat
```

Open `http://127.0.0.1:8080` in the browser.

To stop the application, return to the terminal and press `Ctrl+C`. The server handles the interrupt, prints an `[OK]` message and exits without a traceback.

## Running on macOS

```bash
cd md-html-viewer
./tools/commands/serve.sh
```

Alternative for Finder users: double-click `tools/commands/serve.command`.

To select another Markdown directory:

```bash
MARKDOWN_DIR=/Users/user/docs/markdown PORT=8080 ./tools/commands/serve.sh
```

Open `http://127.0.0.1:8080` in the browser.

To stop the application, return to the terminal and press `Ctrl+C`. The server handles the interrupt, prints an `[OK]` message and exits without a traceback.

## Running on Linux

```bash
cd md-html-viewer
./tools/commands/serve.sh
```

To select another Markdown directory:

```bash
MARKDOWN_DIR=/opt/docs/markdown PORT=8080 ./tools/commands/serve.sh
```

Open `http://127.0.0.1:8080` in the browser.

To stop the application, return to the terminal and press `Ctrl+C`. The server handles the interrupt, prints an `[OK]` message and exits without a traceback.

## How to stop the application

| Environment            | Recommended action                                                                       | Expected result                                                      |
| ---------------------- | ---------------------------------------------------------------------------------------- | -------------------------------------------------------------------- |
| Windows PowerShell     | Press `Ctrl+C` in the server terminal                                                    | Clean shutdown message and non-error exit.                           |
| Windows Command Prompt | Press `Ctrl+C` in the server terminal                                                    | Python process stops without an application failure report.          |
| macOS Terminal/Finder  | Press `Ctrl+C` in the Terminal opened by the command, or close the window after stopping | `[OK] Server stopped cleanly` message.                               |
| Linux Bash             | Press `Ctrl+C`                                                                           | The wrapper converts controlled interruption into a successful exit. |

## Terminal error presentation

Terminal output is standardized to simplify operational diagnosis:

| Prefix    | Meaning                              | Example use                                                             |
| --------- | ------------------------------------ | ----------------------------------------------------------------------- |
| `[OK]`    | Completed operation or healthy state | Server started or stopped correctly.                                    |
| `[INFO]`  | Operational guidance                 | Access URL, Markdown directory and shutdown instruction.                |
| `[WARN]`  | Non-blocking issue                   | Unreadable Markdown file skipped during scanning.                       |
| `[ERROR]` | Blocking failure                     | Missing Markdown directory, unavailable port or missing Python runtime. |
| `[HTTP]`  | Local request log                    | Page and dynamic manifest requests.                                     |

Predictable failures use direct messages and appropriate exit codes, avoiding unnecessary exception traces for end users.

## Static manifest mode

Use static mode when the package will be published without the Python local server.

### Windows PowerShell

```powershell
.\tools\commands\generate_manifest.ps1 -MarkdownDir .\markdown -OutputFile .\data\manifest.json
```

### Windows Command Prompt

```bat
tools\commands\generate_manifest.bat .\markdown .\data\manifest.json
```

### macOS or Linux

```bash
./tools/commands/generate_manifest.sh ./markdown ./data/manifest.json
```

After generating the manifest, publish these items together:

```text
index.html
assets/
data/
i18n/
markdown/
themes/
```

## Dynamic navigation

In dynamic server mode, the browser calls `/api/tree`. The Python server scans the configured Markdown directory recursively and returns a JSON manifest. When files are added, removed or renamed, refreshing the page updates the navigation tree.

```mermaid
flowchart LR
  A[Markdown files] --> B[Python local server]
  B --> C["/api/tree"]
  C --> D["Expandable side menu"]
  D --> E[Rich HTML rendering]
```

## Static navigation

In static mode, the navigation tree is loaded from `data/manifest.json`.

```mermaid
flowchart LR
  A[Markdown files] --> B[Manifest generator]
  B --> C["data/manifest.json"]
  C --> D["index.html"]
```

## Manifest contract

```json
{
    "version": 1,
    "root": "markdown",
    "generatedAt": "2026-07-01T22:00:00-0300",
    "files": [
        {
            "path": "00-example/introduction.md",
            "title": "Introduction",
            "size": 1024,
            "mtime": 1782957600
        }
    ]
}
```

## Languages

Initial languages:

- `pt-BR`
- `en-US`
- `es-US`

To add a new language, edit `i18n/catalog.json` and add a new top-level key. No application core change is required.

## Themes

Initial themes:

- Light
- Dark
- Colorblind-friendly
- Custom user theme

To add a new theme:

1. Register it in `themes/themes.json`.
2. Add the CSS variable set in `assets/css/themes.css` using `body[data-theme="theme-id"]`.

## Architecture and design principles

| Principle or pattern           | Practical implementation                                                                                                      |
| ------------------------------ | ----------------------------------------------------------------------------------------------------------------------------- |
| SOLID adapted to Shell         | Small scripts with one clear responsibility.                                                                                  |
| DRY                            | Shared Bash functions are centralized in `tools/lib/common.sh`; cross-platform logic is centralized in Python where possible. |
| KISS                           | No mandatory bundler, package manager or framework.                                                                           |
| YAGNI                          | Only the required runtime features are included.                                                                              |
| Command Pattern                | Executable actions are isolated in `tools/commands/`.                                                                         |
| Strategy Pattern               | Dynamic server and static manifest are interchangeable delivery strategies.                                                   |
| Template Method                | Commands follow a consistent flow: validate, execute, report.                                                                 |
| Factory Pattern                | Languages and themes are registered declaratively through JSON and CSS variables.                                             |
| Fail Fast                      | Missing directories or Python runtime errors stop execution immediately.                                                      |
| Defensive Programming          | Path traversal is blocked in the local server; Markdown output is sanitized in the browser.                                   |
| Idempotency                    | Manifest generation can be safely repeated.                                                                                   |
| Low cognitive complexity       | UI, server, manifest generation, themes and translations are separated.                                                       |
| High cohesion and low coupling | The UI consumes a simple JSON contract regardless of where the file list came from.                                           |

## Operational notes

- Full dynamic directory listing cannot work from `file://` because browsers block local directory scanning for security reasons.
- Use the local server for live folder navigation.
- Use manifest mode for static hosting or attachment bundles.
- Keep untrusted Markdown content under review even with browser-side sanitization.

## Official documentation references

- WHATWG HTML Living Standard.
- MDN Web Docs for HTML, CSS, JavaScript, Fetch API and Web Storage API.
- Python Standard Library documentation for `http.server`, `pathlib` and `argparse`.
- Bash Reference Manual for shell scripting practices.
- Microsoft PowerShell documentation for cross-platform scripting on Windows.
- Mermaid documentation for diagram syntax and rendering.
- OWASP Cheat Sheet Series for XSS prevention and defense-in-depth guidance.

## Changelog

The bilingual change history is available in [`CHANGELOG.md`](../CHANGELOG.md).
