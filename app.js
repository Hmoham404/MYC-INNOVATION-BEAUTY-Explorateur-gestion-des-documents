const express = require("express");
const compression = require("compression");
const helmet = require("helmet");
const contentDisposition = require("content-disposition");
const fs = require("fs");
const fsp = require("fs/promises");
const path = require("path");
const mime = require("mime-types");

function createApp(opts = {}) {
  const app = express();

  const baseDir = path.resolve(
    opts.baseDir || process.env.BASE_DIR || path.join(process.cwd(), "public", "Naoures")
  );

  function nowIso() {
    return new Date().toISOString();
  }

  function normalizeRel(input) {
    if (!input) return "";
    const cleaned = String(input).replace(/\0/g, "").replace(/^[\\/]+/, "");
    const norm = path.normalize(cleaned);
    if (path.isAbsolute(norm)) throw new Error("Absolute path not allowed");
    if (norm === ".." || norm.startsWith(".." + path.sep)) throw new Error("Path traversal not allowed");
    return norm === "." ? "" : norm;
  }

  function resolveUnderBase(relPath) {
    const rel = normalizeRel(relPath);
    const abs = path.resolve(baseDir, rel);
    const baseWithSep = baseDir.endsWith(path.sep) ? baseDir : baseDir + path.sep;
    if (!(abs === baseDir || abs.startsWith(baseWithSep))) {
      throw new Error("Path outside base directory");
    }
    return { rel, abs };
  }

  function formatExt(name) {
    const ext = path.extname(name || "").toLowerCase();
    return ext.startsWith(".") ? ext.slice(1) : ext;
  }

  function classifyFile(name) {
    const ext = formatExt(name);
    const set = (arr) => new Set(arr);
    const pdf = set(["pdf"]);
    const word = set(["doc", "docx", "rtf", "odt"]);
    const excel = set(["xls", "xlsx", "csv", "ods"]);
    const ppt = set(["ppt", "pptx", "odp"]);
    const img = set(["jpg", "jpeg", "png", "gif", "webp", "bmp", "svg"]);
    const text = set(["txt", "md", "json", "log", "xml", "yml", "yaml", "ini", "conf", "csv"]);

    if (pdf.has(ext)) return { badge: "PDF", kind: "pdf" };
    if (word.has(ext)) return { badge: "Word", kind: "word" };
    if (excel.has(ext)) return { badge: "Excel", kind: "excel" };
    if (ppt.has(ext)) return { badge: "PPT", kind: "ppt" };
    if (img.has(ext)) return { badge: "Image", kind: "image" };
    if (text.has(ext)) return { badge: "Texte", kind: "text" };
    return { badge: ext ? ext.toUpperCase() : "Fichier", kind: "other" };
  }

  async function safeStat(absPath) {
    try {
      return await fsp.stat(absPath);
    } catch {
      return null;
    }
  }

  app.use((req, _res, next) => {
    console.log(`[${nowIso()}] ${req.method} ${req.url}`);
    next();
  });

  app.disable("x-powered-by");
  app.set("trust proxy", 1);
  app.use(helmet({ crossOriginResourcePolicy: { policy: "same-site" } }));
  app.use(compression());

  async function readDirectory(relDir) {
    const { abs } = resolveUnderBase(relDir);
    const st = await fsp.stat(abs);
    if (!st.isDirectory()) throw new Error("Not a directory");

    const dirents = await fsp.readdir(abs, { withFileTypes: true });
    const items = [];

    for (const d of dirents) {
      const name = d.name;
      const childRel = relDir ? path.join(relDir, name) : name;
      const { abs: childAbs } = resolveUnderBase(childRel);
      const childStat = await safeStat(childAbs);
      if (!childStat) continue;

      const isDir = d.isDirectory();
      const ext = isDir ? "" : formatExt(name);
      const cls = isDir ? { badge: "Dossier", kind: "folder" } : classifyFile(name);

      items.push({
        name,
        relPath: childRel.replaceAll("\\", "/"),
        isDir,
        size: isDir ? 0 : childStat.size,
        mtimeMs: childStat.mtimeMs,
        mtimeIso: childStat.mtime.toISOString(),
        ext,
        badge: cls.badge,
        kind: cls.kind
      });
    }

    items.sort((a, b) => {
      if (a.isDir !== b.isDir) return a.isDir ? -1 : 1;
      return a.name.localeCompare(b.name, undefined, { sensitivity: "base" });
    });

    return items;
  }

  app.get("/api/ping", async (_req, res) => {
    const baseStat = await safeStat(baseDir);
    res.json({
      ok: true,
      baseDir,
      baseExists: Boolean(baseStat && baseStat.isDirectory()),
      time: nowIso()
    });
  });

  app.get("/api/explore", async (req, res) => {
    try {
      const rel = req.query.path ? String(req.query.path) : "";
      const items = await readDirectory(rel);
      res.json({
        baseDir,
        path: normalizeRel(rel).replaceAll("\\", "/"),
        items
      });
    } catch (err) {
      const msg = String(err.message || err);
      const status = msg.includes("ENOENT") ? 404 : 400;
      res.status(status).json({ error: msg, baseDir });
    }
  });

  app.get("/api/stats", async (req, res) => {
    try {
      const rel = req.query.path ? String(req.query.path) : "";
      const { abs } = resolveUnderBase(rel);
      const st = await safeStat(abs);
      if (!st || !st.isDirectory()) {
        return res.status(400).json({ error: "Not a directory", baseDir });
      }

      const start = Date.now();
      let files = 0;
      let dirs = 0;
      let totalSize = 0;
      const byKind = { pdf: 0, word: 0, excel: 0, ppt: 0, image: 0, text: 0, other: 0 };
      let lastModifiedMs = 0;

      async function walk(absDir) {
        const dirents = await fsp.readdir(absDir, { withFileTypes: true });
        for (const d of dirents) {
          const p = path.join(absDir, d.name);
          if (d.isDirectory()) {
            dirs += 1;
            await walk(p);
          } else if (d.isFile()) {
            files += 1;
            const st2 = await safeStat(p);
            if (st2) {
              totalSize += st2.size;
              lastModifiedMs = Math.max(lastModifiedMs, st2.mtimeMs || 0);
            }
            const cls = classifyFile(d.name);
            if (cls.kind in byKind) byKind[cls.kind] += 1;
            else byKind.other += 1;
          }
        }
      }

      await walk(abs);
      res.json({
        baseDir,
        exists: true,
        path: normalizeRel(rel).replaceAll("\\", "/"),
        files,
        dirs,
        totalSize,
        byKind,
        lastScan: nowIso(),
        durationMs: Date.now() - start,
        lastModified: lastModifiedMs ? new Date(lastModifiedMs).toISOString() : null
      });
    } catch (err) {
      res.status(500).json({ error: String(err.message || err) });
    }
  });

  app.get("/api/download", async (req, res) => {
    try {
      const rel = req.query.path ? String(req.query.path) : "";
      const { abs } = resolveUnderBase(rel);
      const st = await fsp.stat(abs);
      if (!st.isFile()) throw new Error("Not a file");

      const filename = path.basename(abs);
      res.setHeader("Content-Disposition", contentDisposition(filename));
      const contentType = mime.contentType(path.extname(abs)) || "application/octet-stream";
      res.setHeader("Content-Type", contentType);
      res.setHeader("Content-Length", String(st.size));
      fs.createReadStream(abs).pipe(res);
    } catch (err) {
      const msg = String(err.message || err);
      const status = msg.includes("ENOENT") ? 404 : 400;
      res.status(status).json({ error: msg, baseDir });
    }
  });

  app.get("/files/*", async (req, res) => {
    try {
      const relRaw = req.params[0] || "";
      const rel = decodeURIComponent(relRaw);
      const { abs } = resolveUnderBase(rel);
      const st = await fsp.stat(abs);
      if (!st.isFile()) throw new Error("Not a file");

      const contentType = mime.contentType(path.extname(abs)) || "application/octet-stream";
      res.setHeader("Content-Type", contentType);
      res.setHeader("Content-Length", String(st.size));
      fs.createReadStream(abs).pipe(res);
    } catch (err) {
      const msg = String(err.message || err);
      res.status(msg.includes("ENOENT") ? 404 : 400).send(msg);
    }
  });

  app.use("/api", (_req, res) => {
    res.status(404).json({ error: "Not found" });
  });

  app.use(
    express.static(path.join(process.cwd(), "public"), {
      maxAge: process.env.NODE_ENV === "production" ? "1h" : 0
    })
  );

  return app;
}

module.exports = { createApp };

