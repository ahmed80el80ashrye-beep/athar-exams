import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import { spawn } from 'node:child_process';

const cwd = process.cwd();
const distDir = path.resolve(cwd, 'dist');
const chromeBin = '/ms-playwright/chromium_headless_shell-1247/chrome-headless-shell-linux64/chrome-headless-shell';

const mimeTypes = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2',
};

const server = http.createServer((req, res) => {
  const reqPath = (req.url || '/').split('?')[0];
  let filePath = path.join(distDir, reqPath === '/' ? 'index.html' : reqPath);
  if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
    filePath = path.join(distDir, 'index.html');
  }
  const ext = path.extname(filePath).toLowerCase();
  res.writeHead(200, { 'Content-Type': mimeTypes[ext] || 'application/octet-stream' });
  fs.createReadStream(filePath).pipe(res);
});

await new Promise((r) => server.listen(4190, '127.0.0.1', r));

const chrome = spawn(chromeBin, [
  '--headless',
  '--remote-debugging-port=9240',
  '--no-sandbox',
  '--disable-gpu',
], { stdio: 'ignore' });

const cleanup = () => {
  try { server.close(); } catch {}
  try { chrome.kill('SIGKILL'); } catch {}
};
process.on('exit', cleanup);

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function waitForPort(url) {
  for (let i = 0; i < 40; i++) {
    try {
      const res = await fetch(url);
      if (res.ok) return;
    } catch {}
    await sleep(150);
  }
  throw new Error(`Timeout ${url}`);
}

class CDP {
  constructor(wsUrl) {
    this.ws = new WebSocket(wsUrl);
    this.id = 0;
    this.pending = new Map();
    this.ready = new Promise((res, rej) => {
      this.ws.addEventListener('open', res, { once: true });
      this.ws.addEventListener('error', rej, { once: true });
    });
    this.ws.addEventListener('message', (ev) => {
      const msg = JSON.parse(ev.data.toString());
      if (msg.id && this.pending.has(msg.id)) {
        const { resolve, reject } = this.pending.get(msg.id);
        this.pending.delete(msg.id);
        if (msg.error) reject(new Error(JSON.stringify(msg.error)));
        else resolve(msg.result);
      }
    });
  }
  async send(method, params = {}) {
    await this.ready;
    const id = ++this.id;
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }
  close() { this.ws.close(); }
}

try {
  await waitForPort('http://127.0.0.1:9240/json/version');

  async function testNativePrint(seat, filename) {
    const target = await (await fetch(`http://127.0.0.1:9240/json/new?http://127.0.0.1:4190/?seat=${seat}`, { method: 'PUT' })).json();
    const cdp = new CDP(target.webSocketDebuggerUrl);
    await cdp.send('Page.enable');
    await cdp.send('Runtime.enable');
    for (let i = 0; i < 30; i++) {
      const r = await cdp.send('Runtime.evaluate', { expression: `!!document.querySelector('.print-site-header')`, returnByValue: true });
      if (r.result?.value) break;
      await sleep(150);
    }
    // Wait for fonts & images
    await sleep(700);

    const pdfRes = await cdp.send('Page.printToPDF', {
      paperWidth: 8.27, // A4 width inches
      paperHeight: 11.69, // A4 height inches
      marginTop: 0.3937, // 10mm
      marginBottom: 0.3937, // 10mm
      marginLeft: 0.433, // 11mm
      marginRight: 0.433, // 11mm
      printBackground: true,
      preferCSSPageSize: true,
    });
    const pdfBuf = Buffer.from(pdfRes.data, 'base64');
    fs.writeFileSync(filename, pdfBuf);
    console.log(`Saved native print PDF for seat ${seat} -> ${filename} (${pdfBuf.length} bytes)`);
    cdp.close();
    await fetch(`http://127.0.0.1:9240/json/close/${target.id}`);
  }

  await testNativePrint(37001, '.tmp_check/print_37001.pdf');
  await testNativePrint(32001, '.tmp_check/print_32001.pdf');
  await testNativePrint(32460, '.tmp_check/print_32460.pdf');
} finally {
  cleanup();
  process.exit(0);
}
