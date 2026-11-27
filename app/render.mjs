// Deterministic Headless Chrome + Three.js + FFmpeg Renderer
// Supports:
//   node render.mjs --proof                 (36 hero keyframes across all 15 scenes -> proof boards + hi-res checks!)
//   node render.mjs --clip 154 182 out.mp4  (render exact time range with synced music!)
//   node render.mjs --full [1920] [1080]    (parallel 2-worker full 4:53 master render with audio!)
import http from 'http';
import fs from 'fs';
import path from 'path';
import { spawn } from 'child_process';
import { fileURLToPath } from 'url';
import { chromium } from 'playwright-core';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = process.env.SFB_ROOT || path.resolve(__dirname, '..');
const APP = `${ROOT}/app`;
const AUDIO_PATH = `${ROOT}/analysis/sfb_audio.m4a`;
const FPS = 30;
const TOTAL_FRAMES = 8790;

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
      if (urlPath === '/' || urlPath === '/index.html') {
        filePath = path.join(APP, 'public', 'index.html');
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
    server.listen(0, '127.0.0.1', () => {
      resolve({ server, port: server.address().port });
    });
  });
}

async function openWorkerPage(browser, port, width, height) {
  const page = await browser.newPage({ viewport: { width, height, deviceScaleFactor: 1 } });
  page.on('console', (msg) => {
    if (msg.type() === 'error') console.error('[PAGE ERR]', msg.text());
  });
  page.on('pageerror', (err) => console.error('[PAGE EXCEPTION]', err));
  await page.goto(`http://127.0.0.1:${port}/?w=${width}&h=${height}`, { waitUntil: 'networkidle' });
  await page.waitForFunction(() => window.__READY__ === true || window.__INIT_ERROR__, { timeout: 60000 });
  const initErr = await page.evaluate(() => window.__INIT_ERROR__ || null);
  if (initErr) throw new Error('Page init error: ' + initErr);
  const client = await page.context().newCDPSession(page);
  return { page, client };
}

async function captureFrameBuf(page, client, frameIdx, format = 'png') {
  await page.evaluate((f) => window.renderFrame(f), frameIdx);
  const { data } = await client.send('Page.captureScreenshot', format === 'jpeg' ? { format: 'jpeg', quality: 94 } : { format: 'png' });
  return Buffer.from(data, 'base64');
}

async function launchBrowser() {
  return chromium.launch({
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
}

async function renderProof(port) {
  const outDir = `${ROOT}/proof`;
  fs.mkdirSync(outDir, { recursive: true });
  const browser = await launchBrowser();
  const { page, client } = await openWorkerPage(browser, port, 1280, 720);

  // 36 critical frames spanning every single scene & emotional beat!
  const shots = [
    ['01_boss_intro', 0.6],
    ['02_boss_slash', 1.45],
    ['03_hilltop_line', 11.2],
    ['04_hilltop_theend', 29.5],
    ['05_neighbors_houses', 38.2],
    ['06_neighbors_choice', 48.2],
    ['07_memA_sword_cyber', 62.5],
    ['08_memA_berdly_ice', 66.0],
    ['09_memB_noelleroom', 72.8],
    ['10_memB_rose_crack', 78.2],
    ['11_moon_lake_pier', 88.2],
    ['12_sanctuary_piano', 95.5],
    ['13_reprise_hill', 111.0],
    ['14_reprise_dark', 127.1],
    ['15_console_off', 130.0],
    ['16_herosword_exit', 131.9],
    ['17_relic_pile_mid', 138.8],
    ['18_relic_pile_full', 141.8],
    ['19_console_reboot', 147.8],
    ['20_fileselect_sideb', 150.5],
    ['21_white_void', 153.8],
    ['22_climax_standoff', 156.1],
    ['23_climax_shatter', 160.2],
    ['24_climax_handreach', 165.4],
    ['25_climax_abyss', 171.8],
    ['26_climax_closeup', 176.2],
    ['27_climax_spell', 179.4],
    ['28_act2_neighbors', 185.2],
    ['29_act2_sunset', 199.5],
    ['30_act2_wings_proceed', 211.5],
    ['31_ch5_lake_downing', 218.8],
    ['32_ch5_lake_splash', 220.2],
    ['33_sky_inversion_spin', 225.8],
    ['34_finale_horizon', 238.0],
    ['35_confession_closeup', 247.5],
    ['36_credits_empty', 260.0],
    ['37_ch7_sideb_crt', 281.8],
  ];

  const t0 = Date.now();
  for (const [name, sec] of shots) {
    const f = Math.round(sec * FPS);
    const buf = await captureFrameBuf(page, client, f, 'png');
    fs.writeFileSync(path.join(outDir, `${name}.png`), buf);
  }
  console.log(`Rendered ${shots.length} proof frames in ${((Date.now() - t0) / 1000).toFixed(1)}s`);
  await browser.close();
}

function renderChunkToMp4(port, startFrame, endFrame, width, height, outPath, workerId = 0) {
  return new Promise(async (resolve, reject) => {
    const browser = await launchBrowser();
    const { page, client } = await openWorkerPage(browser, port, width, height);

    const ff = spawn('ffmpeg', [
      '-y', '-v', 'error',
      '-f', 'image2pipe',
      '-vcodec', 'png',
      '-r', String(FPS),
      '-i', '-',
      '-c:v', 'libx264',
      '-preset', 'medium',
      '-crf', '18',
      '-pix_fmt', 'yuv420p',
      outPath,
    ], { stdio: ['pipe', 'inherit', 'inherit'] });

    const total = endFrame - startFrame;
    const t0 = Date.now();
    try {
      for (let f = startFrame; f < endFrame; f++) {
        const buf = await captureFrameBuf(page, client, f, 'png');
        if (!ff.stdin.write(buf)) {
          await new Promise((r) => ff.stdin.once('drain', r));
        }
        const done = f - startFrame + 1;
        if (done % 150 === 0 || done === total) {
          const sec = (Date.now() - t0) / 1000;
          const fpsRate = (done / sec).toFixed(1);
          const eta = ((total - done) / (done / sec)).toFixed(0);
          console.log(`[W${workerId}] ${done}/${total} (${((done / total) * 100).toFixed(1)}%) | ${fpsRate} fps | ETA ${eta}s`);
        }
      }
      ff.stdin.end();
      await new Promise((r, rej) => {
        ff.on('close', (code) => (code === 0 ? r() : rej(new Error(`ffmpeg exited ${code}`))));
      });
      await browser.close();
      resolve();
    } catch (err) {
      await browser.close();
      reject(err);
    }
  });
}

async function runFfmpeg(args) {
  return new Promise((resolve, reject) => {
    const p = spawn('ffmpeg', args, { stdio: 'inherit' });
    p.on('close', (code) => (code === 0 ? resolve() : reject(new Error(`ffmpeg exit ${code}`))));
  });
}

async function main() {
  const args = process.argv.slice(2);
  const { server, port } = await startServer();
  try {
    if (args[0] === '--proof') {
      await renderProof(port);
    } else if (args[0] === '--clip') {
      const s = parseFloat(args[1] || '154');
      const e = parseFloat(args[2] || '182');
      const outFile = args[3] || `${ROOT}/out_clip.mp4`;
      const w = parseInt(args[4] || '1280', 10);
      const h = parseInt(args[5] || '720', 10);
      const rawVid = `${ROOT}/tmp_clip_vid.mp4`;
      await renderChunkToMp4(port, Math.round(s * FPS), Math.round(e * FPS), w, h, rawVid, 0);
      await runFfmpeg([
        '-y', '-v', 'error',
        '-i', rawVid,
        '-ss', String(s), '-t', String(e - s), '-i', AUDIO_PATH,
        '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-shortest',
        outFile,
      ]);
      fs.unlinkSync(rawVid);
      console.log('Wrote synced clip:', outFile);
    } else if (args[0] === '--full') {
      const w = parseInt(args[1] || '1920', 10);
      const h = parseInt(args[2] || '1080', 10);
      const workers = parseInt(args[3] || '2', 10);
      const outFile = args[4] || `${ROOT}/Skies_Forever_Blue_DELTARUNE_SideB.mp4`;
      const tmpDir = `${ROOT}/tmp_chunks`;
      fs.mkdirSync(tmpDir, { recursive: true });

      const chunkSize = Math.ceil(TOTAL_FRAMES / workers);
      const chunks = [];
      const jobs = [];
      for (let i = 0; i < workers; i++) {
        const s = i * chunkSize;
        const e = Math.min(TOTAL_FRAMES, (i + 1) * chunkSize);
        const cp = path.join(tmpDir, `chunk_${i}.mp4`);
        chunks.push(cp);
        jobs.push(renderChunkToMp4(port, s, e, w, h, cp, i));
      }
      await Promise.all(jobs);

      const listPath = path.join(tmpDir, 'list.txt');
      fs.writeFileSync(listPath, chunks.map((c) => `file '${c}'`).join('\n'));
      await runFfmpeg([
        '-y', '-v', 'error',
        '-f', 'concat', '-safe', '0', '-i', listPath,
        '-i', AUDIO_PATH,
        '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k',
        '-movflags', '+faststart',
        '-shortest',
        outFile,
      ]);
      console.log('=== MASTER RENDER COMPLETE ===', outFile);
    } else {
      console.log('Usage: node render.mjs --proof | --clip <sSec> <eSec> <out.mp4> | --full [W] [H] [workers] [out.mp4]');
    }
  } finally {
    server.close();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
