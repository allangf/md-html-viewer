# Markdown Dynamic HTML Viewer

![Status](https://img.shields.io/badge/status-Pronto%20para%20uso-brightgreen) ![Format](https://img.shields.io/badge/formato-HTML%2BCSS%2BJS-black) ![Markdown](https://img.shields.io/badge/markdown-din%C3%A2mico-blue) ![Platforms](https://img.shields.io/badge/plataformas-Windows%20%7C%20macOS%20%7C%20Linux-purple) ![i18n](https://img.shields.io/badge/i18n-pt--BR%20%7C%20en--US%20%7C%20es--US-orange)

## PT-BR — Finalidade

Este pacote entrega um conjunto HTML para publicar e navegar arquivos Markdown com renderização rica, menu lateral em árvore, suporte a diagramas Mermaid, internacionalização inicial e temas extensíveis.

## EN-US — Purpose

This package delivers an HTML-based Markdown documentation viewer with rich rendering, expandable tree navigation, Mermaid diagram support, initial internationalization and extensible themes.

## Documentação / Documentation

- [PT-BR — Uso, arquitetura e operação](docs/USO-E-ARQUITETURA.md)
- [EN-US — Usage, architecture and operation](docs/USAGE-AND-ARCHITECTURE.en-US.md)
- [PT-BR/EN-US — Changelog / Registro de alterações](CHANGELOG.md)

## PT-BR — Como usar

### Linux

```bash
cd md-html-viewer
./tools/commands/serve.sh
```

### macOS

```bash
cd md-html-viewer
./tools/commands/serve.sh
```

Também é possível executar pelo Finder com `tools/commands/serve.command`.

### Windows PowerShell

```powershell
cd md-html-viewer
.\tools\commands\serve.ps1
```

### Windows Command Prompt

```bat
cd md-html-viewer
tools\commands\serve.bat
```

Acesse `http://127.0.0.1:8080`.

Para encerrar, volte ao terminal onde o servidor está em execução e pressione `Ctrl+C`. A aplicação exibirá uma mensagem de encerramento limpo e finalizará sem erro.

## EN-US — How to use

### Linux

```bash
cd md-html-viewer
./tools/commands/serve.sh
```

### macOS

```bash
cd md-html-viewer
./tools/commands/serve.sh
```

Finder users can also run `tools/commands/serve.command`.

### Windows PowerShell

```powershell
cd md-html-viewer
.\tools\commands\serve.ps1
```

### Windows Command Prompt

```bat
cd md-html-viewer
tools\commands\serve.bat
```

Open `http://127.0.0.1:8080`.

To stop the application, return to the terminal where the server is running and press `Ctrl+C`. The application will print a clean shutdown message and exit without error.

## Diretório Markdown customizado / Custom Markdown directory

Linux/macOS:

```bash
MARKDOWN_DIR=/caminho/dos/markdowns PORT=8080 ./tools/commands/serve.sh
```

Windows PowerShell:

```powershell
.\tools\commands\serve.ps1 -Port 8080 -MarkdownDir "C:\docs\markdown"
```

Windows Command Prompt:

```bat
set MARKDOWN_DIR=C:\docs\markdown
set PORT=8080
tools\commands\serve.bat
```

## Modo estático com manifesto / Static manifest mode

Linux/macOS:

```bash
./tools/commands/generate_manifest.sh ./markdown ./data/manifest.json
```

Windows PowerShell:

```powershell
.\tools\commands\generate_manifest.ps1 -MarkdownDir .\markdown -OutputFile .\data\manifest.json
```

Windows Command Prompt:

```bat
tools\commands\generate_manifest.bat .\markdown .\data\manifest.json
```

Depois publique `index.html`, `assets/`, `i18n/`, `themes/`, `data/` e `markdown/` no mesmo diretório base.

Publish `index.html`, `assets/`, `i18n/`, `themes/`, `data/` and `markdown/` together under the same base directory.

## Recursos / Features

- Renderização de Markdown com tabelas, blocos de código, links, imagens e HTML sanitizado.
- Mermaid diagrams rendered from fenced `mermaid` code blocks.
- Menu lateral em árvore, expansível, seguindo a estrutura real dos diretórios.
- Search by document name, title or path.
- Idiomas iniciais: `pt-BR`, `en-US`, `es-US`.
- Initial themes: light, dark, colorblind-friendly and custom.
- Preferências persistidas no `localStorage`.
- Windows, macOS and Linux execution without a build step.
- Terminal output with clearer `[OK]`, `[INFO]`, `[WARN]` and `[ERROR]` messages.
- Clean shutdown on `Ctrl+C` without noisy tracebacks.

## Extensão de idiomas / Adding languages

Edite `i18n/catalog.json` e adicione uma nova chave de idioma. O mecanismo usa um catálogo declarativo, portanto novos idiomas não exigem alteração no núcleo da aplicação.

Edit `i18n/catalog.json` and add a new top-level language key. The application uses a declarative catalog, so new languages do not require core code changes.

## Extensão de temas / Adding themes

1. Adicione o tema em `themes/themes.json`.
2. Crie as variáveis CSS em `assets/css/themes.css` usando `body[data-theme="novo-tema"]`.

3. Add the theme in `themes/themes.json`.
4. Create the CSS variables in `assets/css/themes.css` using `body[data-theme="new-theme"]`.

## Padrões aplicados / Applied standards

| Padrão / Pattern                | Aplicação prática / Practical implementation                                                             |
| ------------------------------- | -------------------------------------------------------------------------------------------------------- |
| SOLID adaptado para Shell       | Scripts pequenos, coesos e com responsabilidade única.                                                   |
| DRY                             | Funções comuns em `tools/lib/common.sh`; lógica multiplataforma centralizada em Python quando aplicável. |
| KISS                            | Fluxo simples: servir diretório ou gerar manifesto.                                                      |
| YAGNI                           | Sem framework pesado ou build obrigatório.                                                               |
| Command Pattern                 | Cada ação executável fica em `tools/commands/`.                                                          |
| Strategy Pattern                | Estratégia servidor dinâmico ou manifesto estático.                                                      |
| Template Method                 | Scripts seguem validação, execução e saída padronizadas.                                                 |
| Factory Pattern                 | Registro declarativo de idiomas e temas por JSON/CSS.                                                    |
| Fail Fast                       | Falha imediata quando diretório ou dependência obrigatória não existe.                                   |
| Defensive Programming           | Normalização de caminhos, bloqueio de path traversal e sanitização no navegador.                         |
| Idempotência / Idempotency      | Gerar manifesto várias vezes sobrescreve somente o artefato esperado.                                    |
| Baixa complexidade cognitiva    | Separação clara entre UI, manifesto, servidor e scripts.                                                 |
| Alta coesão e baixo acoplamento | UI consome contrato JSON simples, independente da origem dos arquivos.                                   |

## Referências oficiais recomendadas / Recommended official references

- HTML Living Standard — WHATWG.
- MDN Web Docs — HTML, CSS, JavaScript, Web Storage API e Fetch API.
- Python Standard Library — `http.server`, `pathlib`, `argparse`.
- Bash Reference Manual — shell scripting e tratamento de erros.
- Microsoft PowerShell Documentation — execução de scripts no Windows.
- Mermaid Documentation — sintaxe de diagramas.
- OWASP Cheat Sheet Series — sanitização, XSS e defesa em profundidade.

## Observações importantes / Important notes

Navegadores bloqueiam a listagem dinâmica de diretórios locais quando o arquivo é aberto diretamente via `file://`. Por isso, para dinamismo total, use o servidor local incluído. Para hospedagem estática pura, use o manifesto gerado.

Browsers block dynamic local directory listing from `file://`. For full dynamic behavior, use the included local server. For static hosting, use the generated manifest.
