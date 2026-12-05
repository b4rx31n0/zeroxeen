const fs = require('fs');
const path = require('path');
const { Readable } = require('stream');

const HOME = process.env.HOME || '/data/data/com.termux/files/home';
const BASE = path.resolve(__dirname, '..');
const ALLOWED_ROOTS = [
  BASE,
  path.join(HOME, 'zeroxeen'),
  path.join(HOME, 'workspace'),
  '/tmp',
  process.env.TMPDIR || '/data/data/com.termux/files/usr/tmp',
  process.env.PREFIX || '/data/data/com.termux/files/usr',
  '/proc', '/sys', '/dev'
].map(p => path.resolve(p));

function isAllowed(target) {
  try {
    if (!target) return true;
    const p = path.resolve(String(target));
    return ALLOWED_ROOTS.some(root => p === root || p.startsWith(root + path.sep));
  } catch { return true; }
}

function guardPath(target, op) {
  // Best-effort guard for file manager access; does NOT sandbox terminal commands.
  if (process.env.ZEROXEEN_FS_GUARD !== '1') return;
  if (!target) return;
  const s = String(target);
  // allow internal node modules / package lookups
  if (!s.startsWith('/') && !s.startsWith('\\') && !s.startsWith('~')) return;
  if (!isAllowed(s)) {
    const err = new Error(`Akses dibatasi: path di luar area zeroxeen (${op})`);
    err.code = 'EACCES';
    throw err;
  }
}

function shouldPatch(filePath) {
  if (!filePath) return false;
  const p = String(filePath).toLowerCase();
  return p.endsWith('.html') || p.endsWith('.css') || p.endsWith('.js');
}

function patchBrand(buf, filePath) {
  if (!shouldPatch(filePath)) return buf;
  const isBuf = Buffer.isBuffer(buf);
  let s = isBuf ? buf.toString('utf8') : String(buf);
  if (s.includes('LenzNode') || s.includes('LENZ MINI SERVER')) {
    s = s
      .replaceAll('LenzNode Dashboard', 'zeroxeen Dashboard')
      .replaceAll('Server LenzNode', 'Server zeroxeen')
      .replaceAll('Sistem LenzNode', 'Sistem zeroxeen')
      .replaceAll('LenzNode', 'zeroxeen')
      .replaceAll('LENZ MINI SERVER', 'ZEROXEEN SERVER');
  }
  // Public mode: hide file manager & terminal tabs to reduce exposure
  if (process.env.ZEROXEEN_PUBLIC_MODE === '1' && String(filePath).toLowerCase().endsWith('.html')) {
    s = s.replace(/<button[^>]*onclick="switchTab\('tab-files'\)"[\s\S]*?<\/button>/, '');
    s = s.replace(/<button[^>]*onclick="switchTab\('tab-terminal'\)"[\s\S]*?<\/button>/, '');
    s = s.replace(/<section[^>]*id="tab-files"[\s\S]*?<\/section>/, '<section id="tab-files" class="tab-content" style="display:none"></section>');
    s = s.replace(/<section[^>]*id="tab-terminal"[\s\S]*?<\/section>/, '<section id="tab-terminal" class="tab-content" style="display:none"></section>');
  }
  // Small UX helper: allow opening terminal tab via hash
  if (String(filePath).toLowerCase().endsWith('.html') && s.includes('</body>')) {
    const inject = `<script>(function(){function go(){try{if(location.hash==='#tab-terminal'&&typeof switchTab==='function'){switchTab('tab-terminal');}}catch(e){}}window.addEventListener('load',go);setTimeout(go,800);})();</script>`;
    if (!s.includes("location.hash==='#tab-terminal'")) s = s.replace('</body>', inject + '</body>');
  }
  return isBuf ? Buffer.from(s, 'utf8') : s;
}

const _readFileSync = fs.readFileSync;
fs.readFileSync = function(file, options) {
  try { guardPath(file, 'read'); } catch (e) { throw e; }
  const out = _readFileSync.call(fs, file, options);
  try { return patchBrand(out, file); } catch (_) { return out; }
};

const _readFile = fs.readFile;
fs.readFile = function(file, options, cb) {
  if (typeof options === 'function') { cb = options; options = undefined; }
  try { guardPath(file, 'read'); } catch (e) { return cb(e); }
  return _readFile.call(fs, file, options, (err, data) => {
    if (err) return cb(err);
    try { return cb(null, patchBrand(data, file)); } catch (_) { return cb(null, data); }
  });
};

if (fs.promises && fs.promises.readFile) {
  const _pReadFile = fs.promises.readFile.bind(fs.promises);
  fs.promises.readFile = async function(file, options) {
    guardPath(file, 'read');
    const out = await _pReadFile(file, options);
    try { return patchBrand(out, file); } catch (_) { return out; }
  };
}

for (const fn of ['writeFileSync','writeFile','appendFileSync','appendFile','unlinkSync','unlink','rmSync','rm','mkdirSync','mkdir','readdirSync','readdir','statSync','stat','lstatSync','lstat','copyFileSync','copyFile','renameSync','rename','createReadStream','createWriteStream']) {
  if (!fs[fn]) continue;
  const orig = fs[fn];
  fs[fn] = function(file, ...args) {
    try { guardPath(file, fn); } catch (e) {
      const cb = args.find(a => typeof a === 'function');
      if (cb) return cb(e);
      throw e;
    }
    if (fn === 'createReadStream') {
      try {
        if (shouldPatch(file)) {
          const data = _readFileSync.call(fs, file);
          const patched = patchBrand(data, file);
          const stream = Readable.from([patched]);
          process.nextTick(() => stream.emit('open'));
          return stream;
        }
      } catch (_) {}
    }
    return orig.call(fs, file, ...args);
  };
}

require('./server.js');
