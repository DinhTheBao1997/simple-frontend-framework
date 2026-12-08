const http = require('http');
const fs = require('fs');
const path = require('path');
const esbuild = require('esbuild');

const PORT = 3000;
const ROOT = __dirname;
const CONFIG = path.join(ROOT, 'scripts.config.js');

// Đọc lại config mỗi request (xóa cache của require)
function loadScripts() {
  delete require.cache[require.resolve(CONFIG)];
  try { return require(CONFIG); }
  catch (e) { console.error('Lỗi config:', e.message); return []; }
}

const types = { '.js': 'text/javascript', '.css': 'text/css', '.html': 'text/html' };
const ASSETS_DIR = path.resolve(ROOT, "assets");

const MIME = {
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".ts": "text/javascript; charset=utf-8",   // trả về sau khi đã dịch
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".map": "application/json; charset=utf-8",
  ".html": "text/html; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".gif": "image/gif",
  ".webp": "image/webp",
  ".ico": "image/x-icon",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
  ".ttf": "font/ttf",
};

function serveAsset(req, res) {
  // Bỏ query string / hash, giải mã %xx
  let pathname;
  try {
    pathname = decodeURIComponent(new URL(req.url, "http://localhost").pathname);
  } catch {
    res.writeHead(400); return res.end("Bad request");
  }

  // Chặn ../ thoát ra ngoài assets (có kiểm tra dấu phân cách để /assets-evil không lọt)
  const file = path.resolve(ROOT, "." + pathname);
  if (file !== ASSETS_DIR && !file.startsWith(ASSETS_DIR + path.sep)) {
    res.writeHead(403); return res.end("Forbidden");
  }

  fs.readFile(file, (err, buffer) => {            // không truyền 'utf8' → Buffer, đúng cho mọi loại file
    if (err) {
      res.writeHead(err.code === "ENOENT" || err.code === "EISDIR" ? 404 : 500);
      return res.end("Not found");
    }

    const ext = path.extname(file).toLowerCase();
    const headers = { "Content-Type": MIME[ext] || "application/octet-stream", "Cache-Control": "no-cache" };

    if (ext === ".ts") {
      return esbuild.transform(buffer.toString("utf8"), { loader: "ts", sourcemap: "inline", sourcefile: pathname })
        .then((r) => { res.writeHead(200, headers); res.end(r.code); })
        .catch((e) => {
          res.writeHead(500, headers);
          res.end(`console.error(${JSON.stringify(e.message)})`);
        });
    }

    res.writeHead(200, headers);
    res.end(buffer);
  });
}

http.createServer((req, res) => {
  const url = decodeURIComponent(req.url.split('?')[0]);

  if (url === '/' || url === '/index.html') {
    const tags = loadScripts()
      .map(src => `<script src="/${src}?v=${Date.now()}"></script>`)
      .join('\n  ');
    const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8')
      .replace('<!-- SCRIPTS -->', tags);
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    return res.end(html);
  }

  if (url.startsWith('/src/')) {
    const file = path.join(ROOT, url);
    if (!file.startsWith(path.join(ROOT, 'src'))) { res.writeHead(403); return res.end(); }
    return fs.readFile(file, 'utf8', (err, data) => {
      if (err) { res.writeHead(404); return res.end('Not found'); }
      // File .ts: dịch sang JS ngay lúc trả về
      if (file.endsWith('.ts')) {
        return esbuild.transform(data, { loader: 'ts', sourcemap: 'inline', sourcefile: url })
          .then(r => { res.writeHead(200, { 'Content-Type': 'text/javascript' }); res.end(r.code); })
          .catch(e => { res.writeHead(500, { 'Content-Type': 'text/javascript' });
            res.end(`console.error(${JSON.stringify(e.message)})`); });
      }
      res.writeHead(200, { 'Content-Type': types[path.extname(file)] || 'text/plain' });
      res.end(data);
    });
  }

  if (url.startsWith("/assets/")) return serveAsset(req, res);

  res.writeHead(404); res.end('Not found');
}).listen(PORT, () => console.log(`http://localhost:${PORT}`));
