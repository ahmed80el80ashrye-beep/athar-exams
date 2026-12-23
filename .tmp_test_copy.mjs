import { spawn } from 'node:child_process';
const chromeBin = '/ms-playwright/chromium_headless_shell-1247/chrome-headless-shell-linux64/chrome-headless-shell';
const chrome = spawn(chromeBin, ['--headless', '--remote-debugging-port=9233', '--no-sandbox', '--disable-gpu'], { stdio: 'ignore' });
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
const cleanup = () => { try { chrome.kill('SIGKILL'); } catch {} };
process.on('exit', cleanup);
for (let i=0;i<40;i++) { try { if ((await fetch('http://127.0.0.1:9233/json/version')).ok) break; } catch {} await sleep(150); }

// Test text extraction from .tmp_cairo_test.pdf via pdfjs
console.log("Checking if pdfjs or chromium can read it");
cleanup();
