// Render 4:3 (1920x1440) Programmatic Three.js + Official DELTARUNE Sprites Cover PNGs
import http from 'http';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { chromium } from 'playwright-core';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = process.env.SFB_ROOT || path.resolve(__dirname, '..');
const APP = `${ROOT}/app`;

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.woff2': 'font/woff2',
  '.css': 'text/css',
};

function startServer() {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const urlPath = decodeURIComponent((req.url || '/').split('?')[0]);
      let filePath;
      if (urlPath === '/' || urlPath === '/cover.html') {
        filePath = path.join(APP, 'public', 'cover.html');
      } else if (urlPath.startsWith('/public/') || urlPath.startsWith('/src/') || urlPath.startsWith('/node_modules/')) {
        filePath = path.join(APP, urlPath);
      } else if (urlPath.startsWith('/assets/') || urlPath.startsWith('/analysis/')) {
        filePath = path.join(ROOT, urlPath);
      } else {
        res.writeHead(404);
        res.end('Not found');
        return;
      }
      fs.readFile(filePath, (err, data) => {
        if (err) {
          res.writeHead(404);
          res.end('Not found: ' + urlPath);
          return;
        }
        const ext = path.extname(filePath).toLowerCase();
        res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
        res.end(data);
      });
    });
    server.listen(0, '127.0.0.1', () => resolve({ server, port: server.address().port }));
  });
}

async function main() {
  const { server, port } = await startServer();
  const browser = await chromium.launch({
    executablePath: '/usr/bin/google-chrome',
    headless: true,
    args: [
      '--no-sandbox',
      '--disable-setuid-sandbox',
      '--disable-dev-shm-usage',
      '--use-gl=angle',
      '--use-angle=swiftshader',
      '--enable-unsafe-swiftshader',
      '--ignore-gpu-blocklist',
    ],
  });

  try {
    const page = await browser.newPage({ viewport: { width: 1920, height: 1440, deviceScaleFactor: 1 } });
    page.on('console', (msg) => {
      if (msg.type() === 'error') console.error('[PAGE ERR]', msg.text());
    });
    page.on('pageerror', (err) => console.error('[PAGE EXCEPTION]', err));

    await page.goto(`http://127.0.0.1:${port}/cover.html`, { waitUntil: 'networkidle' });
    await page.waitForFunction(() => window.__READY__ === true || window.__INIT_ERROR__, { timeout: 60000 });
    const initErr = await page.evaluate(() => window.__INIT_ERROR__ || null);
    if (initErr) throw new Error('Cover init error: ' + initErr);

    const outTitled = path.join(ROOT, 'Skies_Forever_Blue_DELTARUNE_Cover_4x3.png');
    const outClean = path.join(ROOT, 'Skies_Forever_Blue_DELTARUNE_Cover_4x3_Clean.png');

    await page.evaluate(() => window.renderCover(true));
    await page.screenshot({ path: outTitled, type: 'png' });
    console.log('Saved:', outTitled);

    await page.evaluate(() => window.renderCover(false));
    await page.screenshot({ path: outClean, type: 'png' });
    console.log('Saved:', outClean);
  } finally {
    await browser.close();
    server.close();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
