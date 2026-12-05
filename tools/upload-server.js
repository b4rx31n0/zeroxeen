const http = require('http');
const fs = require('fs');
const path = require('path');
const os = require('os');

const PORT = parseInt(process.env.UPLOAD_PORT || '9090', 10);
const TOKEN = process.env.UPLOAD_TOKEN || 'ubah-token-ini';
const ROOT = path.resolve(process.env.UPLOAD_DIR || path.join(os.homedir(), 'workspace', 'www'));
fs.mkdirSync(ROOT, { recursive: true });

function safeName(name) {
  return path.basename(String(name || 'file')).replace(/[^a-zA-Z0-9._-]/g, '_').slice(0, 120) || 'file';
}

function html(msg = '') {
  return `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>zeroxeen upload</title>
<style>body{font-family:system-ui,-apple-system,sans-serif;background:#0b1220;color:#e5e7eb;max-width:720px;margin:24px auto;padding:0 16px}
.card{background:#111827;border:1px solid #263042;border-radius:14px;padding:18px}
input,button{font:inherit}input[type=file],input[type=password]{width:100%;margin:8px 0 12px}
button{background:#0ea5e9;color:#001018;border:0;padding:10px 14px;border-radius:10px;font-weight:700;cursor:pointer}
.muted{color:#9ca3af;font-size:13px}.ok{color:#86efac}.err{color:#fca5a5}code{background:#0b1220;padding:2px 6px;border-radius:6px}</style></head>
<body><div class="card"><h2 style="margin:0 0 6px">zeroxeen Upload</h2>
<p class="muted">Upload file ke folder web. Tidak ada daftar file / tidak bisa lihat isi perangkat.</p>
${msg}
<form method="POST" action="/upload" enctype="multipart/form-data">
<label>Token</label><input type="password" name="token" placeholder="token upload" required>
<label>Pilih file</label><input type="file" name="file" required>
<button type="submit">Upload</button>
</form>
<p class="muted">Target: <code>${ROOT}</code></p></div></body></html>`;
}

function parseMultipart(req, cb) {
  const ct = req.headers['content-type'] || '';
  const m = ct.match(/boundary=(?:"([^"]+)"|([^;]+))/i);
  if (!m) return cb(new Error('Bad form'));
  const boundary = Buffer.from('--' + (m[1] || m[2]));
  const chunks = [];
  req.on('data', c => { chunks.push(c); if (chunks.reduce((n,b)=>n+b.length,0) > 200 * 1024 * 1024) { req.destroy(); } });
  req.on('end', () => {
    const buf = Buffer.concat(chunks);
    let token = '', filename = '', fileBuf = null;
    let pos = 0;
    while (true) {
      const i = buf.indexOf(boundary, pos); if (i < 0) break;
      let j = buf.indexOf(boundary, i + boundary.length); if (j < 0) j = buf.length;
      const part = buf.slice(i + boundary.length, j);
      const headerEnd = part.indexOf('\r\n\r\n'); if (headerEnd > -1) {
        const headers = part.slice(0, headerEnd).toString('utf8');
        const body = part.slice(headerEnd + 4, part.length - 2); // trim \r\n
        const nameM = headers.match(/name="([^"]+)"/);
        const fileM = headers.match(/filename="([^"]*)"/);
        const name = nameM ? nameM[1] : '';
        if (fileM && fileM[1]) { filename = fileM[1]; fileBuf = body; }
        else if (name === 'token') token = body.toString('utf8').trim();
      }
      pos = j;
    }
    cb(null, { token, filename, fileBuf });
  });
  req.on('error', cb);
}

const server = http.createServer((req, res) => {
  if (req.method === 'GET' && req.url === '/') {
    res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
    return res.end(html());
  }
  if (req.method === 'POST' && req.url === '/upload') {
    return parseMultipart(req, (err, data) => {
      if (err) { res.writeHead(400); return res.end('Bad request'); }
      if (!data.token || data.token !== TOKEN) {
        res.writeHead(401, { 'content-type': 'text/html; charset=utf-8' });
        return res.end(html('<p class="err">Token salah.</p>'));
      }
      if (!data.fileBuf || !data.filename) {
        res.writeHead(400, { 'content-type': 'text/html; charset=utf-8' });
        return res.end(html('<p class="err">File kosong.</p>'));
      }
      const name = safeName(data.filename);
      const target = path.join(ROOT, name);
      fs.writeFileSync(target, data.fileBuf);
      res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
      return res.end(html(`<p class="ok">Berhasil upload: <code>${name}</code></p>`));
    });
  }
  res.writeHead(404); res.end('Not found');
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`zeroxeen upload server: http://127.0.0.1:${PORT}`);
  console.log(`target dir: ${ROOT}`);
});
