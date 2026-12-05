const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = parseInt(process.env.LANDING_PORT || '7070', 10);
const FILE = path.join(__dirname, '..', 'landing', 'index.html');

const server = http.createServer((req, res) => {
  if (req.url === '/' || req.url.startsWith('/?') || req.url.startsWith('/index.html')) {
    fs.readFile(FILE, (err, data) => {
      if (err) { res.writeHead(500); return res.end('landing not found'); }
      res.writeHead(200, { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' });
      res.end(data);
    });
    return;
  }
  res.writeHead(302, { Location: '/' });
  res.end();
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`zeroxeen landing: http://127.0.0.1:${PORT}`);
});
