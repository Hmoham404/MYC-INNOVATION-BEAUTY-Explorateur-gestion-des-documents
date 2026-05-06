const state = {
  path: "",
  items: [],
  filtered: [],
  stats: null,
  lang: "fr",
  isLoading: false
};

const $ = (sel) => document.querySelector(sel);
const el = (tag, attrs = {}, children = []) => {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k === "class") n.className = v;
    else if (k === "text") n.textContent = v;
    else if (k.startsWith("on") && typeof v === "function") n.addEventListener(k.slice(2).toLowerCase(), v);
    else n.setAttribute(k, v);
  }
  for (const c of children) n.appendChild(typeof c === "string" ? document.createTextNode(c) : c);
  return n;
};

function bytes(n) {
  if (!Number.isFinite(n)) return "—";
  if (n === 0) return "0 B";
  const units = ["B", "KB", "MB", "GB", "TB"];
  let v = n;
  let i = 0;
  while (v >= 1024 && i < units.length - 1) {
    v /= 1024;
    i += 1;
  }
  const d = i === 0 ? 0 : v < 10 ? 2 : v < 100 ? 1 : 0;
  return `${v.toFixed(d)} ${units[i]}`;
}

function dt(iso) {
  try {
    return new Date(iso).toLocaleString();
  } catch {
    return iso || "—";
  }
}

const I18N = {
  fr: {
    brand_title: "MYC INNOVATION BEAUTY",
    brand_subtitle: "Explorateur & gestion des documents",
    kpi_files: "Fichiers",
    kpi_files_hint: "Total fichiers",
    kpi_dirs: "Dossiers",
    kpi_dirs_hint: "Total dossiers",
    kpi_size: "Taille totale",
    kpi_size_hint: "Somme des tailles",
    kpi_scan: "Dernière analyse",
    search_ph: "Rechercher (temps réel)...",
    clear: "Effacer",
    refresh: "Actualiser",
    th_name: "Nom",
    th_type: "Type",
    th_size: "Taille",
    th_mtime: "Modifié",
    th_actions: "Actions",
    root: "Racine",
    open: "Ouvrir",
    view: "Voir",
    download: "Télécharger",
    preview: "Prévisualisation",
    close: "Fermer",
    empty_title: "Aucun résultat.",
    empty_hint: "Essaie un autre terme de recherche.",
    path_base: (base, rel) => `Base: ${base} • Chemin: /${rel || ""}`,
    path_only: (rel) => `Chemin: /${rel || ""}`,
    count: (n) => `${n} élément(s)`,
    unsupported_title: "Prévisualisation non supportée pour ce type de fichier.",
    unsupported_hint: "Utilise le bouton Télécharger pour l’ouvrir localement.",
    load_error: "Erreur de chargement."
    ,
    folder: "Dossier",
    file: "Fichier",
    loading: "Chargement…",
    opening: "Ouverture…",
    open_tab: "Ouvrir",
    ping_btn: "Ping",
    base_btn: "Base",
    ping: "Tester le serveur",
    copy_base: "Copier le chemin racine",
    loading_word: "Chargement Word…",
    loading_excel: "Chargement Excel…",
    sheet_preview: (name) => `${name} — aperçu (limité)`,
    server_ok: (base) => `Serveur OK • Base: ${base}`,
    server_ok_missing: (base) => `Serveur OK mais base introuvable • Base: ${base}`,
    not_express: (origin) => `Tu n'es pas sur le serveur Express (tu es sur: ${origin}). Ouvre l'app via http://localhost:3000 (après npm start).`,
    copied: (base) => `Copié: ${base}`,
    base_unknown: "Base inconnue"
  },
  en: {
    brand_title: "MYC INNOVATION BEAUTY",
    brand_subtitle: "Document explorer & manager",
    kpi_files: "Files",
    kpi_files_hint: "Total files",
    kpi_dirs: "Folders",
    kpi_dirs_hint: "Total folders",
    kpi_size: "Total size",
    kpi_size_hint: "Sum of sizes",
    kpi_scan: "Last scan",
    search_ph: "Search (real-time)...",
    clear: "Clear",
    refresh: "Refresh",
    th_name: "Name",
    th_type: "Type",
    th_size: "Size",
    th_mtime: "Modified",
    th_actions: "Actions",
    root: "Root",
    open: "Open",
    view: "View",
    download: "Download",
    preview: "Preview",
    close: "Close",
    empty_title: "No results.",
    empty_hint: "Try a different search term.",
    path_base: (base, rel) => `Base: ${base} • Path: /${rel || ""}`,
    path_only: (rel) => `Path: /${rel || ""}`,
    count: (n) => `${n} item(s)`,
    unsupported_title: "Preview not supported for this file type.",
    unsupported_hint: "Use Download to open it locally.",
    load_error: "Failed to load.",
    folder: "Folder",
    file: "File",
    loading: "Loading…",
    opening: "Opening…",
    open_tab: "Open",
    ping_btn: "Ping",
    base_btn: "Base",
    ping: "Test server",
    copy_base: "Copy base path",
    loading_word: "Loading Word…",
    loading_excel: "Loading Excel…",
    sheet_preview: (name) => `${name} — preview (limited)`,
    server_ok: (base) => `Server OK • Base: ${base}`,
    server_ok_missing: (base) => `Server OK but base not found • Base: ${base}`,
    not_express: (origin) => `You're not on the Express server (current: ${origin}). Open the app via http://localhost:3000 (after npm start).`,
    copied: (base) => `Copied: ${base}`,
    base_unknown: "Unknown base"
  },
  ar: {
    brand_title: "MYC INNOVATION BEAUTY",
    brand_subtitle: "مستكشف وإدارة المستندات",
    kpi_files: "الملفات",
    kpi_files_hint: "إجمالي الملفات",
    kpi_dirs: "المجلدات",
    kpi_dirs_hint: "إجمالي المجلدات",
    kpi_size: "الحجم الإجمالي",
    kpi_size_hint: "مجموع الأحجام",
    kpi_scan: "آخر فحص",
    search_ph: "بحث (مباشر)...",
    clear: "مسح",
    refresh: "تحديث",
    th_name: "الاسم",
    th_type: "النوع",
    th_size: "الحجم",
    th_mtime: "آخر تعديل",
    th_actions: "إجراءات",
    root: "الجذر",
    open: "فتح",
    view: "عرض",
    download: "تنزيل",
    preview: "معاينة",
    close: "إغلاق",
    empty_title: "لا توجد نتائج.",
    empty_hint: "جرّب كلمة بحث أخرى.",
    path_base: (base, rel) => `المسار: /${rel || ""} • الأساس: ${base}`,
    path_only: (rel) => `المسار: /${rel || ""}`,
    count: (n) => `${n} عنصر`,
    unsupported_title: "المعاينة غير مدعومة لهذا النوع من الملفات.",
    unsupported_hint: "استخدم زر التنزيل لفتحه محليًا.",
    load_error: "فشل التحميل.",
    folder: "مجلد",
    file: "ملف",
    loading: "جارٍ التحميل…",
    opening: "جارٍ الفتح…",
    open_tab: "فتح",
    ping_btn: "فحص",
    base_btn: "الأساس",
    ping: "اختبار الخادم",
    copy_base: "نسخ مسار الأساس",
    loading_word: "جارٍ تحميل Word…",
    loading_excel: "جارٍ تحميل Excel…",
    sheet_preview: (name) => `${name} — معاينة (محدودة)`,
    server_ok: (base) => `الخادم يعمل • الأساس: ${base}`,
    server_ok_missing: (base) => `الخادم يعمل لكن الأساس غير موجود • الأساس: ${base}`,
    not_express: (origin) => `أنت لست على خادم Express (الحالي: ${origin}). افتح عبر http://localhost:3000 بعد تشغيل npm start.`,
    copied: (base) => `تم النسخ: ${base}`,
    base_unknown: "الأساس غير معروف"
  },
  zh: {
    brand_title: "MYC INNOVATION BEAUTY",
    brand_subtitle: "文档浏览与管理",
    kpi_files: "文件",
    kpi_files_hint: "文件总数",
    kpi_dirs: "文件夹",
    kpi_dirs_hint: "文件夹总数",
    kpi_size: "总大小",
    kpi_size_hint: "大小合计",
    kpi_scan: "上次统计",
    search_ph: "实时搜索…",
    clear: "清除",
    refresh: "刷新",
    th_name: "名称",
    th_type: "类型",
    th_size: "大小",
    th_mtime: "修改时间",
    th_actions: "操作",
    root: "根目录",
    open: "打开",
    view: "查看",
    download: "下载",
    preview: "预览",
    close: "关闭",
    empty_title: "没有结果。",
    empty_hint: "请尝试其他关键词。",
    path_base: (base, rel) => `根目录: ${base} • 路径: /${rel || ""}`,
    path_only: (rel) => `路径: /${rel || ""}`,
    count: (n) => `${n} 项`,
    unsupported_title: "不支持预览该文件类型。",
    unsupported_hint: "请使用下载在本地打开。",
    load_error: "加载失败。",
    folder: "文件夹",
    file: "文件",
    loading: "加载中…",
    opening: "正在打开…",
    open_tab: "打开",
    ping_btn: "检测",
    base_btn: "根目录",
    ping: "检测服务",
    copy_base: "复制根目录路径",
    loading_word: "正在加载 Word…",
    loading_excel: "正在加载 Excel…",
    sheet_preview: (name) => `${name} — 预览（有限）`,
    server_ok: (base) => `服务正常 • 根目录: ${base}`,
    server_ok_missing: (base) => `服务正常但根目录不存在 • 根目录: ${base}`,
    not_express: (origin) => `当前不是 Express 服务（当前: ${origin}）。请用 http://localhost:3000 打开（先 npm start）。`,
    copied: (base) => `已复制: ${base}`,
    base_unknown: "根目录未知"
  },
  it: {
    brand_title: "MYC INNOVATION BEAUTY",
    brand_subtitle: "Esplora e gestisci documenti",
    kpi_files: "File",
    kpi_files_hint: "Totale file",
    kpi_dirs: "Cartelle",
    kpi_dirs_hint: "Totale cartelle",
    kpi_size: "Dimensione totale",
    kpi_size_hint: "Somma dimensioni",
    kpi_scan: "Ultima analisi",
    search_ph: "Cerca (in tempo reale)...",
    clear: "Pulisci",
    refresh: "Aggiorna",
    th_name: "Nome",
    th_type: "Tipo",
    th_size: "Dimensione",
    th_mtime: "Modificato",
    th_actions: "Azioni",
    root: "Root",
    open: "Apri",
    view: "Vedi",
    download: "Scarica",
    preview: "Anteprima",
    close: "Chiudi",
    empty_title: "Nessun risultato.",
    empty_hint: "Prova un termine diverso.",
    path_base: (base, rel) => `Base: ${base} • Percorso: /${rel || ""}`,
    path_only: (rel) => `Percorso: /${rel || ""}`,
    count: (n) => `${n} elemento/i`,
    unsupported_title: "Anteprima non supportata per questo tipo di file.",
    unsupported_hint: "Usa Scarica per aprirlo localmente.",
    load_error: "Caricamento fallito.",
    folder: "Cartella",
    file: "File",
    loading: "Caricamento…",
    opening: "Apertura…",
    open_tab: "Apri",
    ping_btn: "Ping",
    base_btn: "Base",
    ping: "Test server",
    copy_base: "Copia percorso base",
    loading_word: "Caricamento Word…",
    loading_excel: "Caricamento Excel…",
    sheet_preview: (name) => `${name} — anteprima (limitata)`,
    server_ok: (base) => `Server OK • Base: ${base}`,
    server_ok_missing: (base) => `Server OK ma base non trovata • Base: ${base}`,
    not_express: (origin) => `Non sei sul server Express (attuale: ${origin}). Apri via http://localhost:3000 (dopo npm start).`,
    copied: (base) => `Copiato: ${base}`,
    base_unknown: "Base sconosciuta"
  }
};

function t(key, ...args) {
  const dict = I18N[state.lang] || I18N.fr;
  const v = dict[key] ?? I18N.fr[key] ?? key;
  return typeof v === "function" ? v(...args) : v;
}

function applyLanguage(lang) {
  state.lang = lang in I18N ? lang : "fr";

  document.documentElement.lang = state.lang === "zh" ? "zh" : state.lang;
  document.documentElement.dir = state.lang === "ar" ? "rtl" : "ltr";

  document.querySelectorAll("[data-i18n]").forEach((n) => {
    const k = n.getAttribute("data-i18n");
    n.textContent = t(k);
  });
  document.querySelectorAll("[data-i18n-ph]").forEach((n) => {
    const k = n.getAttribute("data-i18n-ph");
    n.setAttribute("placeholder", t(k));
  });
  document.querySelectorAll("[data-i18n-title]").forEach((n) => {
    const k = n.getAttribute("data-i18n-title");
    n.setAttribute("title", t(k));
  });

  setBreadcrumb(state.path);
  renderTable();
}

function iconFor(item) {
  if (item.isDir) return { cls: "i-folder", i: "fa-regular fa-folder" };
  switch (item.kind) {
    case "pdf":
      return { cls: "i-pdf", i: "fa-regular fa-file-pdf" };
    case "image":
      return { cls: "i-image", i: "fa-regular fa-image" };
    case "word":
      return { cls: "i-word", i: "fa-regular fa-file-word" };
    case "excel":
      return { cls: "i-excel", i: "fa-regular fa-file-excel" };
    case "ppt":
      return { cls: "i-ppt", i: "fa-regular fa-file-powerpoint" };
    default:
      return { cls: "", i: "fa-regular fa-file" };
  }
}

function badgeClass(item) {
  if (item.isDir) return "b-folder";
  switch (item.kind) {
    case "pdf":
      return "b-pdf";
    case "image":
      return "b-image";
    case "word":
      return "b-word";
    case "excel":
      return "b-excel";
    case "ppt":
      return "b-ppt";
    default:
      return "";
  }
}

function ensureLibsForPreview(kind) {
  if (kind === "excel" && typeof window.XLSX === "undefined") {
    throw new Error("Librairie Excel (XLSX) introuvable. Vérifie la connexion Internet / CDN.");
  }
  if (kind === "word" && (!window.docx || typeof window.docx.renderAsync !== "function")) {
    throw new Error("Librairie Word (docx-preview) introuvable. Vérifie la connexion Internet / CDN.");
  }
}

function renderTableHtmlFromAoa(aoa, maxRows = 200, maxCols = 30) {
  const rows = Array.isArray(aoa) ? aoa.slice(0, maxRows) : [];
  const colCount = Math.min(
    maxCols,
    rows.reduce((m, r) => Math.max(m, Array.isArray(r) ? r.length : 0), 0)
  );

  const wrap = el("div", { style: "overflow:auto; max-height:60vh;" });
  const table = el("table", {
    style:
      "width:100%; border-collapse:separate; border-spacing:0; font-size:13px; border:1px solid rgba(0,0,0,.08); border-radius:14px; overflow:hidden; background:#fff;",
    class: "xlsx-table"
  });

  const tbody = el("tbody");
  for (let i = 0; i < rows.length; i += 1) {
    const tr = el("tr");
    const r = rows[i] || [];
    for (let c = 0; c < colCount; c += 1) {
      const v = r[c] ?? "";
      const td = el("td", {
        style:
          "padding:10px 12px; border-bottom:1px solid rgba(0,0,0,.06); border-right:1px solid rgba(0,0,0,.06); white-space:nowrap;"
      });
      td.textContent = String(v);
      tr.appendChild(td);
    }
    tbody.appendChild(tr);
  }

  table.appendChild(tbody);
  wrap.appendChild(table);
  return wrap;
}

async function apiJson(url) {
  const r = await fetch(url);
  if (!r.ok) {
    const txt = await r.text().catch(() => "");
    let msg = txt || `HTTP ${r.status}`;
    try {
      const j = JSON.parse(txt);
      if (j && typeof j.error === "string") msg = j.error;
    } catch {
      // ignore
    }
    throw new Error(msg);
  }
  return await r.json();
}

function encodePathForUrl(relPath) {
  const parts = String(relPath || "")
    .split("/")
    .filter((p) => p.length);
  return parts.map((p) => encodeURIComponent(p)).join("/");
}

async function loadStats(relPath = "") {
  const stats = await apiJson(`/api/stats?path=${encodeURIComponent(relPath || "")}`);
  state.stats = stats;
  $("#kpiFiles").textContent = String(stats.files ?? "—");
  $("#kpiDirs").textContent = String(stats.dirs ?? "—");
  $("#kpiSize").textContent = bytes(stats.totalSize ?? 0);
  $("#kpiScan").textContent = stats.lastScan ? dt(stats.lastScan) : "—";

  const by = stats.byKind || {};
  $("#kpiPdf").textContent = String(by.pdf ?? "—");
  $("#kpiWord").textContent = String(by.word ?? "—");
  $("#kpiExcel").textContent = String(by.excel ?? "—");
  $("#kpiPpt").textContent = String(by.ppt ?? "—");
  $("#kpiImg").textContent = String(by.image ?? "—");
  $("#kpiTxt").textContent = String(by.text ?? "—");
  $("#kpiOther").textContent = String(by.other ?? "—");
}

async function pingServer() {
  const dot = $("#statusDot");
  const txt = $("#statusText");
  dot.classList.remove("ok", "bad");
  txt.textContent = t("loading");

  try {
    const data = await apiJson("/api/ping");
    if (data.baseExists) {
      dot.classList.add("ok");
      txt.textContent = t("server_ok", data.baseDir);
    } else {
      dot.classList.add("bad");
      txt.textContent = t("server_ok_missing", data.baseDir);
    }
    state.stats = state.stats || {};
    state.stats.baseDir = data.baseDir;
    return data;
  } catch (err) {
    dot.classList.add("bad");
    const raw = String(err.message || err);
    const looksLikeExpressHtml =
      raw.includes("Cannot GET /api/ping") || raw.toLowerCase().includes("<!doctype html");

    if (looksLikeExpressHtml) {
      const origin = window.location.origin;
      txt.textContent = t("not_express", origin);
    } else {
      txt.textContent = `Serveur indisponible • ${raw}`;
    }
    return null;
  }
}

function setBreadcrumb(relPath) {
  const bc = $("#breadcrumb");
  bc.innerHTML = "";

  const parts = (relPath || "").split("/").filter(Boolean);
  const rootLink = el("a", {
    href: "#",
    onClick: (e) => {
      e.preventDefault();
      navigate("");
    }
  }, [t("root")]);

  bc.appendChild(el("span", { class: "crumb" }, [rootLink]));

  let acc = "";
  for (const p of parts) {
    acc = acc ? `${acc}/${p}` : p;
    bc.appendChild(el("span", { class: "crumb" }, [
      el("i", { class: "fa-solid fa-chevron-right" }),
      el("a", {
        href: "#",
        onClick: (e) => {
          e.preventDefault();
          navigate(acc);
        }
      }, [p])
    ]));
  }
}

function applyFilter() {
  const q = ($("#searchInput").value || "").trim().toLowerCase();
  if (!q) state.filtered = state.items.slice();
  else {
    state.filtered = state.items.filter((it) => {
      const s = `${it.name} ${it.badge} ${it.ext}`.toLowerCase();
      return s.includes(q);
    });
  }
  renderTable();
}

function renderTable() {
  const tb = $("#tableBody");
  tb.innerHTML = "";

  $("#pathHint").textContent = state.stats?.baseDir
    ? t("path_base", state.stats.baseDir, state.path)
    : t("path_only", state.path);
  $("#countHint").textContent = t("count", state.filtered.length);

  if (state.filtered.length === 0) {
    tb.appendChild(
      el("tr", {}, [
        el("td", { colspan: "5" }, [
          el("div", { class: "empty" }, [
            el("strong", { text: t("empty_title") }),
            el("div", { class: "muted", style: "margin-top:8px" }, [t("empty_hint")])
          ])
        ])
      ])
    );
    return;
  }

  for (const item of state.filtered) {
    const ico = iconFor(item);
    const nameMain = el(
      "a",
      {
        href: "#",
        class: "main",
        style: "color:inherit; text-decoration:none;",
        onClick: (e) => {
          e.preventDefault();
          e.stopPropagation();
          if (item.isDir) navigate(item.relPath);
          else openPreview(item);
        }
      },
      [item.name]
    );

    const nameCell = el("div", { class: "namecell" }, [
      el("div", { class: `fileicon ${ico.cls}` }, [el("i", { class: ico.i })]),
      el("div", { class: "name" }, [
        nameMain,
        el("div", { class: "sub", text: item.isDir ? t("folder") : (item.ext ? `.${item.ext}` : t("file")) })
      ])
    ]);

    const badge = el("span", { class: `badge ${badgeClass(item)}` }, [
      el("span", { text: item.badge })
    ]);

    const viewBtn = el(
      item.isDir ? "button" : "button",
      {
        class: "btn",
        type: "button",
        onClick: (e) => {
          if (e && e.stopPropagation) e.stopPropagation();
          if (item.isDir) navigate(item.relPath);
          else openPreview(item);
        }
      },
      [el("i", { class: item.isDir ? "fa-solid fa-folder-tree" : "fa-regular fa-eye" }), item.isDir ? t("open") : t("view")]
    );

    const openFileUrl = `/files/${encodePathForUrl(item.relPath)}`;
    const openBtn = el(
      "a",
      {
        class: "btn",
        href: openFileUrl,
        target: "_blank",
        rel: "noreferrer",
        onClick: (e) => {
          if (e && e.stopPropagation) e.stopPropagation();
        }
      },
      [el("i", { class: "fa-solid fa-arrow-up-right-from-square" }), t("open_tab")]
    );

    const dlUrl = `/api/download?path=${encodeURIComponent(item.relPath)}`;
    const dlBtn = el(
      "a",
      { class: "btn", href: dlUrl },
      [el("i", { class: "fa-solid fa-download" }), t("download")]
    );

    const actions = el("div", { class: "row-actions" }, item.isDir ? [viewBtn] : [viewBtn, openBtn, dlBtn]);

    const tr = el("tr", {
      onClick: (e) => {
        const target = e.target;
        if (target && target.closest && target.closest("a,button")) return;
        if (item.isDir) navigate(item.relPath);
        else openPreview(item);
      },
      onDblclick: () => {
        if (item.isDir) navigate(item.relPath);
        else openPreview(item);
      }
    });
    tr.appendChild(el("td", {}, [nameCell]));
    tr.appendChild(el("td", {}, [badge]));
    tr.appendChild(el("td", { class: "num", text: item.isDir ? "—" : bytes(item.size) }));
    tr.appendChild(el("td", { text: dt(item.mtimeIso) }));
    tr.appendChild(el("td", { class: "actions-col" }, [actions]));
    tb.appendChild(tr);
  }
}

async function navigate(relPath) {
  try {
    state.isLoading = true;
    $("#countHint").textContent = t("loading");
    state.path = relPath || "";
    setBreadcrumb(state.path);

    const data = await apiJson(`/api/explore?path=${encodeURIComponent(state.path)}`);
    state.items = data.items || [];
    await loadStats(state.path);
    applyFilter();
  } catch (err) {
    console.error(err);
    state.items = [];
    state.filtered = [];
    renderTable();
    $("#tableBody").innerHTML = "";
    $("#tableBody").appendChild(
      el("tr", {}, [
        el("td", { colspan: "5" }, [
          el("div", { class: "empty" }, [
            el("strong", { text: t("load_error") }),
            el("div", { class: "muted", style: "margin-top:8px" }, [
              "API /api/explore: " + String(err.message || err)
            ]),
            el("div", { class: "muted", style: "margin-top:8px" }, [
              "Vérifie que le serveur Node est lancé (npm start) et que le dossier racine existe."
            ])
          ])
        ])
      ])
    );
  } finally {
    state.isLoading = false;
  }
}

function showModal(open) {
  const m = $("#previewModal");
  m.setAttribute("aria-hidden", open ? "false" : "true");
  if (!open) {
    $("#modalBody").innerHTML = "";
    $("#modalTitle").textContent = t("preview");
    $("#modalDownload").setAttribute("href", "#");
  }
}

function isTextExt(ext) {
  const e = String(ext || "").toLowerCase();
  return ["txt", "md", "json", "log", "xml", "yml", "yaml", "ini", "conf", "csv"].includes(e);
}

async function openPreview(item) {
  $("#modalTitle").textContent = item.name;

  const downloadHref = `/api/download?path=${encodeURIComponent(item.relPath)}`;
  $("#modalDownload").setAttribute("href", downloadHref);

  const fileUrl = `/files/${encodePathForUrl(item.relPath)}`;
  const body = $("#modalBody");
  body.innerHTML = "";

  try {
    if (item.kind === "pdf") {
      body.appendChild(el("iframe", { class: "preview-frame", src: fileUrl, title: item.name }));
      showModal(true);
      return;
    }

    if (item.kind === "image") {
      body.appendChild(el("img", { class: "preview-image", src: fileUrl, alt: item.name }));
      showModal(true);
      return;
    }

    if (item.kind === "text" || isTextExt(item.ext)) {
      const txt = await fetch(fileUrl).then((r) => r.text());
      body.appendChild(el("pre", { class: "preview-text" }, [txt]));
      showModal(true);
      return;
    }

    if (item.kind === "word" && String(item.ext || "").toLowerCase() === "docx") {
      ensureLibsForPreview("word");
      body.appendChild(el("div", { class: "preview-loading" }, [t("loading_word")]));
      const ab = await fetch(fileUrl).then((r) => r.arrayBuffer());
      body.innerHTML = "";
      const host = el("div", {
        style:
          "background:#fff; border:1px solid rgba(0,0,0,.08); border-radius:14px; padding:12px; overflow:auto; max-height:60vh;"
      });
      body.appendChild(host);
      await window.docx.renderAsync(ab, host, null, {
        className: "docx",
        inWrapper: false,
        ignoreWidth: false,
        ignoreHeight: false,
        ignoreFonts: false,
        breakPages: true
      });
      showModal(true);
      return;
    }

    if (item.kind === "excel" && (String(item.ext || "").toLowerCase() === "xlsx" || String(item.ext || "").toLowerCase() === "xls")) {
      ensureLibsForPreview("excel");
      body.appendChild(el("div", { class: "preview-loading" }, [t("loading_excel")]));
      const ab = await fetch(fileUrl).then((r) => r.arrayBuffer());
      body.innerHTML = "";
      const wb = window.XLSX.read(ab, { type: "array" });
      const sheetName = wb.SheetNames?.[0];
      const ws = wb.Sheets?.[sheetName];
      if (!ws) throw new Error("Feuille Excel introuvable.");
      const aoa = window.XLSX.utils.sheet_to_json(ws, { header: 1, blankrows: false, defval: "" });

      body.appendChild(
        el("div", { class: "muted", style: "margin-bottom:10px" }, [
          t("sheet_preview", sheetName)
        ])
      );
      body.appendChild(renderTableHtmlFromAoa(aoa));
      showModal(true);
      return;
    }

    if (item.kind === "excel" && String(item.ext || "").toLowerCase() === "csv") {
      const txt = await fetch(fileUrl).then((r) => r.text());
      body.appendChild(el("pre", { class: "preview-text" }, [txt]));
      showModal(true);
      return;
    }

    body.appendChild(
      el("div", { class: "empty" }, [
        el("strong", { text: t("unsupported_title") }),
        el("div", { class: "muted", style: "margin-top:8px" }, [t("unsupported_hint")])
      ])
    );
    showModal(true);
  } catch (err) {
    console.error(err);
    body.appendChild(
      el("div", { class: "empty" }, [
        el("strong", { text: t("load_error") }),
        el("div", { class: "muted", style: "margin-top:8px" }, [
          "Preview /files: " + String(err.message || err)
        ])
      ])
    );
    showModal(true);
  }
}

function wireUi() {
  $("#refreshBtn").addEventListener("click", async () => {
    await loadStats(state.path);
    await navigate(state.path);
  });

  $("#searchInput").addEventListener("input", applyFilter);
  $("#clearSearch").addEventListener("click", () => {
    $("#searchInput").value = "";
    applyFilter();
  });

  $("#previewModal").addEventListener("click", (e) => {
    const t = e.target;
    if (t && t.getAttribute && t.getAttribute("data-close") === "1") showModal(false);
  });

  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape") showModal(false);
  });

  document.querySelectorAll(".langbtn").forEach((b) => {
    b.addEventListener("click", () => {
      document.querySelectorAll(".langbtn").forEach((x) => x.classList.remove("is-active"));
      b.classList.add("is-active");
      applyLanguage(b.getAttribute("data-lang") || "fr");
    });
  });

  $("#pingBtn")?.addEventListener("click", async () => {
    await pingServer();
  });
  $("#copyBaseBtn")?.addEventListener("click", async () => {
    const base = state.stats?.baseDir || "";
    try {
      await navigator.clipboard.writeText(base);
      $("#statusText").textContent = t("copied", base);
    } catch {
      $("#statusText").textContent = base ? `Base: ${base}` : t("base_unknown");
    }
  });
}

async function main() {
  wireUi();
  applyLanguage("fr");
  await pingServer();
  await loadStats("");
  await navigate("");
}

main().catch((err) => {
  console.error(err);
  $("#tableBody").innerHTML = "";
  $("#tableBody").appendChild(
    el("tr", {}, [
      el("td", { colspan: "5" }, [
        el("div", { class: "empty" }, [
          el("strong", { text: t("load_error") }),
          el("div", { class: "muted", style: "margin-top:8px" }, [String(err.message || err)])
        ])
      ])
    ])
  );
});

