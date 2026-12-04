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

  res.writeHead(404); res.end('Not found');
}).listen(PORT, () => console.log(`http://localhost:${PORT}`));
