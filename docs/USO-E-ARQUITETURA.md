# Uso e arquitetura

![Status](https://img.shields.io/badge/status-Pronto%20para%20uso-brightgreen) ![Formato](https://img.shields.io/badge/formato-HTML%2BCSS%2BJS-black) ![Markdown](https://img.shields.io/badge/markdown-din%C3%A2mico-blue) ![Plataformas](https://img.shields.io/badge/plataformas-Windows%20%7C%20macOS%20%7C%20Linux-purple)

## Apresentação bilíngue da documentação

A documentação principal está disponível em português e inglês, com a mesma estrutura de seções para facilitar revisão, manutenção e comparação entre versões. Este arquivo é a versão PT-BR; a versão EN-US correspondente está em [`USAGE-AND-ARCHITECTURE.en-US.md`](USAGE-AND-ARCHITECTURE.en-US.md).

## Finalidade

O Markdown Dynamic HTML Viewer é um visualizador portátil de documentação em HTML capaz de renderizar arquivos Markdown com riqueza visual, diagramas Mermaid, tabelas, blocos de código, imagens e navegação lateral dinâmica em árvore.

O visualizador funciona em dois modos:

1. **Modo dinâmico com servidor local**, recomendado para diretórios de documentação que mudam com frequência.
2. **Modo estático com manifesto**, recomendado para publicação em servidor estático, intranet, pacote de artefatos ou ZIP.

## Estrutura de diretórios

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

## Requisitos

| Plataforma | Modo servidor dinâmico                     | Modo manifesto estático                           |
| ---------- | ------------------------------------------ | ------------------------------------------------- |
| Windows    | Python 3 e PowerShell ou Prompt de Comando | Python 3 apenas para regerar `data/manifest.json` |
| macOS      | Python 3 e Terminal                        | Python 3 apenas para regerar `data/manifest.json` |
| Linux      | Python 3 e Bash                            | Python 3 apenas para regerar `data/manifest.json` |

O visualizador HTML não exige Node.js, empacotador ou etapa de build.

## Execução no Windows

### PowerShell

```powershell
cd md-html-viewer
.\tools\commands\serve.ps1
```

Para selecionar outro diretório Markdown:

```powershell
.\tools\commands\serve.ps1 -Port 8080 -MarkdownDir "C:\docs\markdown"
```

### Prompt de Comando

```bat
cd md-html-viewer
tools\commands\serve.bat
```

Para selecionar outro diretório Markdown:

```bat
set MARKDOWN_DIR=C:\docs\markdown
set PORT=8080
tools\commands\serve.bat
```

Acesse `http://127.0.0.1:8080` no navegador.

Para encerrar, retorne ao terminal e pressione `Ctrl+C`. O servidor captura a interrupção, exibe uma mensagem `[OK]` e finaliza sem traceback.

## Execução no macOS

```bash
cd md-html-viewer
./tools/commands/serve.sh
```

Alternativa para uso pelo Finder: execute `tools/commands/serve.command`.

Para selecionar outro diretório Markdown:

```bash
MARKDOWN_DIR=/Users/usuario/docs/markdown PORT=8080 ./tools/commands/serve.sh
```

Acesse `http://127.0.0.1:8080` no navegador.

Para encerrar, retorne ao terminal e pressione `Ctrl+C`. O servidor captura a interrupção, exibe uma mensagem `[OK]` e finaliza sem traceback.

## Execução no Linux

```bash
cd md-html-viewer
./tools/commands/serve.sh
```

Para selecionar outro diretório Markdown:

```bash
MARKDOWN_DIR=/opt/docs/markdown PORT=8080 ./tools/commands/serve.sh
```

Acesse `http://127.0.0.1:8080` no navegador.

Para encerrar, retorne ao terminal e pressione `Ctrl+C`. O servidor captura a interrupção, exibe uma mensagem `[OK]` e finaliza sem traceback.

## Como encerrar a aplicação

| Ambiente                  | Ação recomendada                                                                     | Resultado esperado                                                   |
| ------------------------- | ------------------------------------------------------------------------------------ | -------------------------------------------------------------------- |
| Windows PowerShell        | Pressionar `Ctrl+C` no terminal do servidor                                          | Mensagem de encerramento limpo e código de saída sem erro.           |
| Windows Prompt de Comando | Pressionar `Ctrl+C` no terminal do servidor                                          | Encerramento do processo Python sem relatório de falha da aplicação. |
| macOS Terminal/Finder     | Pressionar `Ctrl+C` no Terminal aberto pelo comando ou fechar a janela após encerrar | Mensagem `[OK] Server stopped cleanly`.                              |
| Linux Bash                | Pressionar `Ctrl+C`                                                                  | O wrapper converte interrupção controlada em saída bem-sucedida.     |

## Apresentação de erros no terminal

A saída do terminal foi padronizada para facilitar diagnóstico operacional:

| Prefixo   | Significado                           | Exemplo de uso                                                        |
| --------- | ------------------------------------- | --------------------------------------------------------------------- |
| `[OK]`    | Operação concluída ou estado saudável | Servidor iniciado ou encerrado corretamente.                          |
| `[INFO]`  | Orientação operacional                | URL de acesso, diretório Markdown e instrução de encerramento.        |
| `[WARN]`  | Problema não bloqueante               | Arquivo Markdown ilegível ignorado durante a varredura.               |
| `[ERROR]` | Falha bloqueante                      | Diretório Markdown inexistente, porta indisponível ou Python ausente. |
| `[HTTP]`  | Registro de requisições locais        | Acesso a páginas e manifesto dinâmico.                                |

Falhas previsíveis usam mensagens diretas e código de saída adequado, evitando rastros de exceção desnecessários para o usuário final.

## Modo estático com manifesto

Use o modo estático quando o pacote será publicado sem o servidor Python local.

### Windows PowerShell

```powershell
.\tools\commands\generate_manifest.ps1 -MarkdownDir .\markdown -OutputFile .\data\manifest.json
```

### Windows Prompt de Comando

```bat
tools\commands\generate_manifest.bat .\markdown .\data\manifest.json
```

### macOS ou Linux

```bash
./tools/commands/generate_manifest.sh ./markdown ./data/manifest.json
```

Depois de gerar o manifesto, publique estes itens juntos:

```text
index.html
assets/
data/
i18n/
markdown/
themes/
```

## Fluxo dinâmico

No modo dinâmico, o navegador chama `/api/tree`. O servidor Python varre recursivamente o diretório Markdown configurado e retorna um manifesto JSON. Ao adicionar, remover ou renomear arquivos, basta atualizar a página para reconstruir a árvore de navegação.

```mermaid
flowchart LR
  A[Arquivos .md] --> B[Servidor Python]
  B --> C["/api/tree"]
  C --> D["Menu lateral expansível"]
  D --> E[Renderização HTML rica]
```

## Fluxo estático

No modo estático, a árvore de navegação é carregada a partir de `data/manifest.json`.

```mermaid
flowchart LR
  A[Arquivos .md] --> B[Gerador de manifesto]
  B --> C["data/manifest.json"]
  C --> D["index.html"]
```

## Contrato do manifesto

```json
{
    "version": 1,
    "root": "markdown",
    "generatedAt": "2026-07-01T22:00:00-0300",
    "files": [
        {
            "path": "00-exemplo/introducao.md",
            "title": "Introdução",
            "size": 1024,
            "mtime": 1782957600
        }
    ]
}
```

## Idiomas

Idiomas iniciais:

- `pt-BR`
- `en-US`
- `es-US`

Para adicionar um novo idioma, edite `i18n/catalog.json` e inclua uma nova chave de topo. Não é necessário alterar o núcleo da aplicação.

## Temas

Temas iniciais:

- Claro
- Escuro
- Daltônico
- Personalizado pelo usuário

Para adicionar um novo tema:

1. Registre o tema em `themes/themes.json`.
2. Adicione as variáveis CSS em `assets/css/themes.css` usando `body[data-theme="id-do-tema"]`.

## Arquitetura e princípios de desenho

| Princípio ou padrão             | Aplicação prática                                                                                           |
| ------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| SOLID adaptado para Shell       | Scripts pequenos, coesos e com responsabilidade clara.                                                      |
| DRY                             | Funções Bash comuns em `tools/lib/common.sh`; lógica multiplataforma concentrada em Python quando possível. |
| KISS                            | Sem empacotador, gerenciador de pacotes ou framework obrigatório.                                           |
| YAGNI                           | Apenas recursos necessários para execução e publicação.                                                     |
| Command Pattern                 | Ações executáveis isoladas em `tools/commands/`.                                                            |
| Strategy Pattern                | Servidor dinâmico e manifesto estático como estratégias intercambiáveis.                                    |
| Template Method                 | Comandos seguem fluxo consistente: validar, executar e reportar.                                            |
| Factory Pattern                 | Idiomas e temas registrados declarativamente por JSON e variáveis CSS.                                      |
| Fail Fast                       | Diretórios ausentes ou dependências inexistentes interrompem a execução imediatamente.                      |
| Defensive Programming           | Bloqueio de path traversal no servidor e sanitização de HTML no navegador.                                  |
| Idempotência                    | A geração do manifesto pode ser repetida com segurança.                                                     |
| Baixa complexidade cognitiva    | Separação entre UI, servidor, geração de manifesto, temas e traduções.                                      |
| Alta coesão e baixo acoplamento | A UI consome um contrato JSON simples, independente da origem da lista de arquivos.                         |

## Observações operacionais

- A listagem dinâmica completa não funciona via `file://`, pois navegadores bloqueiam varredura de diretórios locais por segurança.
- Use o servidor local para navegação viva do diretório.
- Use o manifesto para hospedagem estática ou pacotes anexados.
- Mesmo com sanitização no navegador, mantenha revisão sobre conteúdos Markdown não confiáveis.

## Referências oficiais recomendadas

- HTML Living Standard — WHATWG.
- MDN Web Docs — HTML, CSS, JavaScript, Fetch API e Web Storage API.
- Python Standard Library — `http.server`, `pathlib` e `argparse`.
- Bash Reference Manual — práticas de shell scripting.
- Microsoft PowerShell Documentation — scripts multiplataforma e execução no Windows.
- Mermaid Documentation — sintaxe e renderização de diagramas.
- OWASP Cheat Sheet Series — prevenção contra XSS e defesa em profundidade.

## Registro de alterações

O histórico bilíngue de mudanças está disponível em [`CHANGELOG.md`](../CHANGELOG.md).
