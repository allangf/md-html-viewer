const state = {
    manifest: null,
    current: null,
    lang: localStorage.getItem("mdv.lang") || "pt-BR",
    theme: localStorage.getItem("mdv.theme") || "light",
    i18n: {},
    themes: {},
};
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const defaultManifest = {
    version: 1,
    root: "markdown",
    generatedAt: null,
    files: [
        {
            path: "00-exemplo/introducao.md",
            title: "Introdução",
            size: 0,
            mtime: null,
        },
    ],
};
async function fetchJson(url, fallback) {
    try {
        const r = await fetch(url, { cache: "no-store" });
        if (!r.ok) throw new Error(`${r.status} ${r.statusText}`);
        return await r.json();
    } catch (e) {
        console.warn(`Falha ao carregar ${url}`, e);
        return fallback;
    }
}
async function boot() {
    state.i18n = await fetchJson("i18n/catalog.json", {});
    state.themes = await fetchJson("themes/themes.json", {});
    state.manifest =
        (await fetchJson("/api/tree", null)) ||
        (await fetchJson("data/manifest.json", defaultManifest));
    setupPreferences();
    renderTree();
    bindEvents();
    applyI18n();
    applyTheme(state.theme);
    const initial = new URL(location.href).searchParams.get("doc");
    if (initial) openDoc(initial);
}
function setupPreferences() {
    const langSel = $("#languageSelect"),
        themeSel = $("#themeSelect");
    Object.keys(state.i18n).forEach((k) => langSel.add(new Option(state.i18n[k].name || k, k)));
    Object.entries(state.themes).forEach(([k, v]) => themeSel.add(new Option(v.label || k, k)));
    if (!state.themes.custom) themeSel.add(new Option("Personalizado", "custom"));
    langSel.value = state.lang;
    themeSel.value = state.theme;
}
function t(key) {
    return state.i18n[state.lang]?.strings?.[key] || state.i18n["pt-BR"]?.strings?.[key] || key;
}
function applyI18n() {
    $$("[data-i18n]").forEach((el) => (el.textContent = t(el.dataset.i18n)));
    $("#searchInput").placeholder = t("searchPlaceholder");
}
function applyTheme(theme) {
    state.theme = theme;
    document.body.dataset.theme = theme;
    localStorage.setItem("mdv.theme", theme);
    const custom = JSON.parse(localStorage.getItem("mdv.customTheme") || "{}");
    Object.entries(custom).forEach(([k, v]) => document.documentElement.style.setProperty(k, v));
    if (window.mermaid)
        mermaid.initialize({
            startOnLoad: false,
            theme: theme === "dark" ? "dark" : "default",
            securityLevel: "strict",
        });
}
function bindEvents() {
    $("#languageSelect").addEventListener("change", (e) => {
        state.lang = e.target.value;
        localStorage.setItem("mdv.lang", state.lang);
        applyI18n();
        renderTree();
    });
    $("#themeSelect").addEventListener("change", (e) => applyTheme(e.target.value));
    $("#sidebarToggle").addEventListener("click", () => $("#sidebar").classList.toggle("open"));
    $("#searchInput").addEventListener("input", renderTree);
    $("#customThemeButton").addEventListener("click", () => $("#customThemeDialog").showModal());
    $("#saveCustomTheme").addEventListener("click", () => {
        const vals = {
            "--custom-bg": $("#customBg").value,
            "--custom-text": $("#customText").value,
            "--custom-primary": $("#customPrimary").value,
            "--custom-surface": $("#customSurface").value,
        };
        localStorage.setItem("mdv.customTheme", JSON.stringify(vals));
        $("#themeSelect").value = "custom";
        applyTheme("custom");
    });
    window.addEventListener("popstate", () => {
        const p = new URL(location.href).searchParams.get("doc");
        if (p) openDoc(p, false);
    });
}
function titleFor(file) {
    return file.title || file.path.split("/").pop().replace(/\.md$/i, "").replace(/[-_]/g, " ");
}
function treeFromFiles(files) {
    const root = { name: "root", dirs: new Map(), files: [] };
    for (const f of files) {
        const parts = f.path.split("/").filter(Boolean);
        let node = root;
        for (const part of parts.slice(0, -1)) {
            if (!node.dirs.has(part))
                node.dirs.set(part, { name: part, dirs: new Map(), files: [] });
            node = node.dirs.get(part);
        }
        node.files.push(f);
    }
    return root;
}
function renderTree() {
    const q = $("#searchInput")?.value?.toLowerCase().trim() || "";
    const files = (state.manifest.files || []).filter(
        (f) => !q || f.path.toLowerCase().includes(q) || titleFor(f).toLowerCase().includes(q),
    );
    const nav = $("#tree");
    nav.innerHTML = "";
    nav.appendChild(renderNode(treeFromFiles(files)));
}
function renderNode(node) {
    const ul = document.createElement("ul");
    [...node.dirs.values()]
        .sort((a, b) => a.name.localeCompare(b.name))
        .forEach((dir) => {
            const li = document.createElement("li");
            li.dataset.collapsed = "false";
            const btn = document.createElement("button");
            btn.innerHTML = `<span aria-hidden="true">▾</span><span class="node-name">${escapeHtml(dir.name)}</span><span class="count">${countFiles(dir)}</span>`;
            btn.addEventListener("click", () => {
                li.dataset.collapsed = li.dataset.collapsed === "true" ? "false" : "true";
                btn.firstChild.textContent = li.dataset.collapsed === "true" ? "▸" : "▾";
            });
            li.append(btn, renderNode(dir));
            ul.appendChild(li);
        });
    node.files
        .sort((a, b) => a.path.localeCompare(b.path))
        .forEach((f) => {
            const li = document.createElement("li");
            const a = document.createElement("a");
            a.href = `?doc=${encodeURIComponent(f.path)}`;
            a.dataset.path = f.path;
            if (state.current === f.path) a.classList.add("active");
            a.innerHTML = `<span aria-hidden="true">◇</span><span class="node-name">${escapeHtml(titleFor(f))}</span>`;
            a.addEventListener("click", (ev) => {
                ev.preventDefault();
                openDoc(f.path);
            });
            li.appendChild(a);
            ul.appendChild(li);
        });
    return ul;
}
function countFiles(node) {
    return node.files.length + [...node.dirs.values()].reduce((s, d) => s + countFiles(d), 0);
}
async function openDoc(path, push = true) {
    state.current = path;
    renderTree();
    const url = `${state.manifest.root || "markdown"}/${path}`;
    let text;
    try {
        const r = await fetch(url, { cache: "no-store" });
        if (!r.ok) throw new Error(`${r.status} ${r.statusText}`);
        text = await r.text();
    } catch (e) {
        text = `# ${t("loadError")}\n\n> ${escapeHtml(e.message)}\n\nArquivo solicitado: \`${path}\`.`;
    }
    renderMarkdown(text, path);
    $("#welcomePanel").hidden = true;
    $("#document").hidden = false;
    $("#content").focus();
    if (push) history.pushState(null, "", `?doc=${encodeURIComponent(path)}`);
}
function markdownRenderer() {
    const md = window.markdownit
        ? window.markdownit({
              html: true,
              linkify: true,
              typographer: true,
              breaks: false,
          })
        : null;
    if (md && window.markdownItAnchor)
        md.use(window.markdownItAnchor, {
            permalink: window.markdownItAnchor.permalink.headerLink(),
        });
    if (md) {
        const fence =
            md.renderer.rules.fence ||
            function (tokens, idx, opts, env, self) {
                return self.renderToken(tokens, idx, opts);
            };
        md.renderer.rules.fence = (tokens, idx, opts, env, self) => {
            const token = tokens[idx];
            if (token.info.trim().toLowerCase() === "mermaid")
                return `<pre class="mermaid">${escapeHtml(token.content)}</pre>`;
            return fence(tokens, idx, opts, env, self);
        };
    }
    return md;
}
async function renderMarkdown(src, path) {
    const md = markdownRenderer();
    let html = md ? md.render(src) : `<pre>${escapeHtml(src)}</pre>`;
    html = window.DOMPurify
        ? DOMPurify.sanitize(html, { ADD_ATTR: ["target", "rel", "class", "id"] })
        : html;
    const doc = $("#document");
    doc.innerHTML =
        `<div class="doc-meta"><span class="badge">${escapeHtml(path)}</span></div>` + html;
    doc.querySelectorAll("a[href]").forEach((a) => {
        const href = a.getAttribute("href");
        if (href && href.endsWith(".md") && !href.startsWith("http")) {
            a.addEventListener("click", (ev) => {
                ev.preventDefault();
                openDoc(new URL(href, `http://x/${path}`).pathname.slice(1));
            });
        } else if (/^https?:/.test(href)) {
            a.target = "_blank";
            a.rel = "noopener noreferrer";
        }
    });
    if (window.mermaid) {
        try {
            await mermaid.run({ nodes: doc.querySelectorAll(".mermaid") });
        } catch (e) {
            console.warn("Mermaid render error", e);
        }
    }
}
function escapeHtml(s) {
    return String(s).replace(
        /[&<>"]/g,
        (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c],
    );
}
boot();
