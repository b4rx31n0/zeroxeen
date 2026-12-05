const fs = require('fs');
const { Readable } = require('stream');

function shouldPatch(filePath) {
  if (!filePath) return false;
  const p = String(filePath).toLowerCase();
  return p.endsWith('.html') || p.endsWith('.css') || p.endsWith('.js');
}

function patchBrand(buf, filePath) {
  if (!shouldPatch(filePath)) return buf;
  const isBuf = Buffer.isBuffer(buf);
  let s = isBuf ? buf.toString('utf8') : String(buf);
  if (!s.includes('LenzNode') && !s.includes('LENZ MINI SERVER')) return buf;
  s = s
    .replaceAll('LenzNode Dashboard', 'zeroxeen Dashboard')
    .replaceAll('Server LenzNode', 'Server zeroxeen')
    .replaceAll('Sistem LenzNode', 'Sistem zeroxeen')
    .replaceAll('LenzNode', 'zeroxeen')
    .replaceAll('LENZ MINI SERVER', 'ZEROXEEN SERVER');
  return isBuf ? Buffer.from(s, 'utf8') : s;
}

const _readFileSync = fs.readFileSync;
fs.readFileSync = function(file, options) {
  const out = _readFileSync.call(fs, file, options);
  try { return patchBrand(out, file); } catch (_) { return out; }
};

const _readFile = fs.readFile;
fs.readFile = function(file, options, cb) {
  if (typeof options === 'function') { cb = options; options = undefined; }
  return _readFile.call(fs, file, options, (err, data) => {
    if (err) return cb(err);
    try { return cb(null, patchBrand(data, file)); } catch (_) { return cb(null, data); }
  });
};

if (fs.promises && fs.promises.readFile) {
  const _pReadFile = fs.promises.readFile.bind(fs.promises);
  fs.promises.readFile = async function(file, options) {
    const out = await _pReadFile(file, options);
    try { return patchBrand(out, file); } catch (_) { return out; }
  };
}

const _createReadStream = fs.createReadStream;
fs.createReadStream = function(file, options) {
  try {
    if (shouldPatch(file)) {
      const data = _readFileSync.call(fs, file);
      const patched = patchBrand(data, file);
      const stream = Readable.from([patched]);
      // mimic close event behavior some servers expect
      process.nextTick(() => stream.emit('open'));
      return stream;
    }
  } catch (_) {}
  return _createReadStream.call(fs, file, options);
};

require('./server.js');
