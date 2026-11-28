// High-Speed Multi-Worker Colab GPU + Multi-Core Renderer
// Auto-probes real NVIDIA Hardware WebGL2 (ANGLE-EGL / Vulkan) + h264_nvenc,
// and picks the fastest 100% lossless pixel-art capture mode automatically:
//   - Hardware NVIDIA GPU -> gl.readPixels raw RGBA over loopback HTTP + vflip + NVENC/x264
//   - Multi-core CPU fallback -> parallel CDP PNG across all vCPUs + NVENC/x264
import http from 'http';
import fs from 'fs';
import path from 'path';
import os from 'os';
import { spawn, execSync } from 'child_process';
import { chromium } from 'playwright-core';

const ROOT = process.env.SFB_ROOT || '/content/sfb_deltarune';
const APP = path.join(ROOT, 'app');
const AUDIO_PATH = path.join(ROOT, 'analysis', 'sfb_audio.m4a');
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

function findChrome() {
  const candidates = [
    process.env.CHROME_PATH,
    '/usr/bin/google-chrome',
    '/usr/bin/google-chrome-stable',
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser',
  ].filter(Boolean);
  for (const c of candidates) {
    if (fs.existsSync(c)) return c;
  }
  return undefined;
}

function hasNvenc() {
  try {
    const out = execSync('ffmpeg -hide_banner -encoders 2>/dev/null', { encoding: 'utf8' });
    if (!out.includes('h264_nvenc')) return false;
    execSync('ffmpeg -y -v error -f lavfi -i color=c=black:s=256x256:d=0.1 -c:v h264_nvenc -f null -', { stdio: 'ignore' });
    return true;
  } catch {
    return false;
  }
}

function findFirstExisting(paths) {
  for (const p of paths) {
    if (p && fs.existsSync(p)) return p;
  }
  return null;
}

function buildNvidiaGpuEnv() {
  const env = { ...process.env };
  const eglJson = findFirstExisting([
    '/usr/share/glvnd/egl_vendor.d/10_nvidia.json',
    '/etc/glvnd/egl_vendor.d/10_nvidia.json',
    '/usr/local/share/glvnd/egl_vendor.d/10_nvidia.json',
  ]);
  const vkJson = findFirstExisting([
    '/usr/share/vulkan/icd.d/nvidia_icd.json',
    '/etc/vulkan/icd.d/nvidia_icd.json',
    '/usr/local/share/vulkan/icd.d/nvidia_icd.json',
  ]);
  if (eglJson) env.__EGL_VENDOR_LIBRARY_FILENAMES = eglJson;
  if (vkJson) {
    env.VK_ICD_FILENAMES = vkJson;
    env.VK_DRIVER_FILES = vkJson;
  }
  env.__GLX_VENDOR_LIBRARY_NAME = 'nvidia';
  env.LIBGL_ALWAYS_SOFTWARE = '0';
  return { env, eglJson, vkJson };
}

async function detectBestBrowserArgs() {
  const execPath = findChrome();
  const { env: gpuEnv, eglJson, vkJson } = buildNvidiaGpuEnv();
  console.log(`[GPU ENV] eglJson=${eglJson || 'none'} | vkJson=${vkJson || 'none'} | DISPLAY=${process.env.DISPLAY || 'none'} | execPath=${execPath || 'playwright-chromium'}`);

  const baseArgs = [
    '--no-sandbox',
    '--disable-setuid-sandbox',
    '--disable-dev-shm-usage',
    '--ignore-gpu-blocklist',
    '--disable-gpu-sandbox',
    '--enable-gpu-rasterization',
    '--enable-webgl',
  ];

  // Try full Chromium (--headless=new via channel: 'chromium' when using Playwright's browser)
  // AND NVIDIA Vulkan/EGL backends before falling back to SwiftShader CPU!
  const profiles = [
    {
      name: 'NVIDIA-Vulkan-HeadlessNew',
      useChannelChromium: !execPath,
      env: gpuEnv,
      args: [...baseArgs, '--headless=new', '--use-gl=angle', '--use-angle=vulkan', '--enable-features=Vulkan', '--disable-vulkan-surface', '--use-cmd-decoder=passthrough'],
    },
    {
      name: 'NVIDIA-EGL-HeadlessNew',
      useChannelChromium: !execPath,
      env: gpuEnv,
      args: [...baseArgs, '--headless=new', '--use-gl=angle', '--use-angle=gl-egl', '--use-cmd-decoder=passthrough', '--ozone-platform=headless'],
    },
    {
      name: 'NVIDIA-EGL-Xvfb',
      useChannelChromium: !execPath,
      env: gpuEnv,
      headless: false,
      requiresDisplay: true,
      args: [...baseArgs, '--use-gl=angle', '--use-angle=gl-egl', '--use-cmd-decoder=passthrough'],
    },
    {
      name: 'NVIDIA-Vulkan-Xvfb',
      useChannelChromium: !execPath,
      env: gpuEnv,
      headless: false,
      requiresDisplay: true,
      args: [...baseArgs, '--use-gl=angle', '--use-angle=vulkan', '--enable-features=Vulkan', '--disable-vulkan-surface'],
    },
    {
      name: 'ANGLE-EGL-GPU',
      useChannelChromium: false,
      env: gpuEnv,
      args: [...baseArgs, '--use-gl=angle', '--use-angle=gl-egl'],
    },
    {
      name: 'SwiftShader-CPU',
      useChannelChromium: false,
      env: process.env,
      args: [...baseArgs, '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
    },
  ];

  for (const prof of profiles) {
    if (prof.requiresDisplay && !process.env.DISPLAY) continue;
    let browser;
    try {
      const launchOpts = {
        headless: prof.headless !== undefined ? prof.headless : true,
        args: prof.args,
        env: prof.env,
      };
      if (execPath) {
        launchOpts.executablePath = execPath;
      } else if (prof.useChannelChromium) {
        launchOpts.channel = 'chromium';
      }
      browser = await chromium.launch(launchOpts);
      const page = await browser.newPage({ viewport: { width: 320, height: 180 } });
      const info = await page.evaluate(() => {
        const cv = document.createElement('canvas');
        const gl = cv.getContext('webgl2');
        if (!gl) return null;
        const ext = gl.getExtension('WEBGL_debug_renderer_info');
        const renderer = ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER);
        return String(renderer || '');
      });
      await browser.close();
      if (info) {
        const isHw = !/swiftshader|llvmpipe|software/i.test(info);
        console.log(`[GL PROBE] ${prof.name} -> ${info} (hw=${isHw})`);
        if (isHw || prof.name === 'SwiftShader-CPU') {
          return {
            name: prof.name,
            renderer: info,
            isHw,
            launchOpts,
          };
        }
      }
    } catch (e) {
      if (browser) await browser.close().catch(() => {});
      console.log(`[GL PROBE] ${prof.name} failed: ${e.message.split('\n')[0]}`);
    }
  }
  const fallbackOpts = {
    headless: true,
    args: [...baseArgs, '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
  };
  if (execPath) fallbackOpts.executablePath = execPath;
  return {
    name: 'SwiftShader-CPU',
    renderer: 'SwiftShader',
    isHw: false,
    launchOpts: fallbackOpts,
  };
}

function startServer(workerSinks) {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const urlPath = decodeURIComponent((req.url || '/').split('?')[0]);

      if (req.method === 'POST' && urlPath.startsWith('/push/')) {
        const wid = urlPath.slice(6);
        const sink = workerSinks.get(wid);
        if (!sink) {
          res.writeHead(404);
          res.end('no sink');
          return;
        }
        const chunks = [];
        req.on('data', (c) => chunks.push(c));
        req.on('end', () => {
          const buf = Buffer.concat(chunks);
          const ok = sink.stdin.write(buf);
          if (ok) {
            res.writeHead(200);
            res.end('ok');
          } else {
            sink.stdin.once('drain', () => {
              res.writeHead(200);
              res.end('ok');
            });
          }
        });
        return;
      }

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

async function renderRangeWorker(port, workerSinks, browserCfg, useNvenc, useRawPipe, startFrame, endFrame, width, height, outPath, workerId) {
  const browser = await chromium.launch(browserCfg.launchOpts);

  const ffArgs = ['-y', '-v', 'error'];
  if (useRawPipe) {
    ffArgs.push('-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', `${width}x${height}`, '-r', String(FPS), '-i', '-', '-vf', 'vflip');
  } else {
    ffArgs.push('-f', 'image2pipe', '-vcodec', 'png', '-r', String(FPS), '-i', '-');
  }
  if (useNvenc) {
    ffArgs.push('-c:v', 'h264_nvenc', '-preset', 'p4', '-rc', 'vbr', '-cq', '16', '-b:v', '0', '-profile:v', 'main', '-level:v', '4.0', '-pix_fmt', 'yuv420p', '-video_track_timescale', '15360', outPath);
  } else {
    ffArgs.push('-c:v', 'libx264', '-preset', 'fast', '-crf', '16', '-profile:v', 'main', '-level:v', '4.0', '-pix_fmt', 'yuv420p', '-video_track_timescale', '15360', outPath);
  }

  const ff = spawn('ffmpeg', ffArgs, { stdio: ['pipe', 'inherit', 'inherit'] });
  const widStr = String(workerId);
  workerSinks.set(widStr, ff);

  const page = await browser.newPage({ viewport: { width, height, deviceScaleFactor: 1 } });
  page.on('console', (msg) => {
    if (msg.type() === 'error') console.error(`[W${workerId} ERR]`, msg.text());
  });
  page.on('pageerror', (err) => console.error(`[W${workerId} EXC]`, err));

  await page.goto(`http://127.0.0.1:${port}/?w=${width}&h=${height}`, { waitUntil: 'networkidle' });
  await page.waitForFunction(() => window.__READY__ === true || window.__INIT_ERROR__, { timeout: 60000 });
  const initErr = await page.evaluate(() => window.__INIT_ERROR__ || null);
  if (initErr) throw new Error(`Worker ${workerId} init error: ${initErr}`);

  const total = endFrame - startFrame;
  const t0 = Date.now();
  try {
    if (useRawPipe) {
      await page.evaluate(({ w, h, p, wid }) => {
        const canvas = document.getElementById('stage');
        const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
        const rgba = new Uint8Array(w * h * 4);
        const pushUrl = `http://127.0.0.1:${p}/push/${wid}`;
        window.__renderBatch__ = async function (fStart, fEnd) {
          for (let f = fStart; f < fEnd; f++) {
            window.renderFrame(f);
            gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, rgba);
            const resp = await fetch(pushUrl, { method: 'POST', body: rgba });
            if (!resp.ok) throw new Error('Push failed: ' + resp.status);
          }
        };
      }, { w: width, h: height, p: port, wid: widStr });

      const BATCH = 60;
      for (let f = startFrame; f < endFrame; f += BATCH) {
        const batchEnd = Math.min(endFrame, f + BATCH);
        await page.evaluate(({ s, e }) => window.__renderBatch__(s, e), { s: f, e: batchEnd });
        const done = batchEnd - startFrame;
        if (done % 240 === 0 || done === total) {
          const sec = (Date.now() - t0) / 1000;
          const rate = done / Math.max(0.01, sec);
          const eta = Math.round((total - done) / Math.max(0.01, rate));
          console.log(`[W${workerId}] ${done}/${total} (${((done / total) * 100).toFixed(1)}%) | ${rate.toFixed(1)} fps | ETA ${eta}s`);
        }
      }
    } else {
      const client = await page.context().newCDPSession(page);
      for (let f = startFrame; f < endFrame; f++) {
        await page.evaluate((idx) => window.renderFrame(idx), f);
        const { data } = await client.send('Page.captureScreenshot', { format: 'png' });
        const buf = Buffer.from(data, 'base64');
        if (!ff.stdin.write(buf)) {
          await new Promise((r) => ff.stdin.once('drain', r));
        }
        const done = f - startFrame + 1;
        if (done % 180 === 0 || done === total) {
          const sec = (Date.now() - t0) / 1000;
          const rate = done / Math.max(0.01, sec);
          const eta = Math.round((total - done) / Math.max(0.01, rate));
          console.log(`[W${workerId}] ${done}/${total} (${((done / total) * 100).toFixed(1)}%) | ${rate.toFixed(1)} fps | ETA ${eta}s`);
        }
      }
    }
    ff.stdin.end();
    await new Promise((r, rej) => ff.on('close', (code) => (code === 0 ? r() : rej(new Error(`ffmpeg exited ${code}`)))));
  } finally {
    workerSinks.delete(widStr);
    await browser.close();
  }
}

async function runFfmpeg(args) {
  return new Promise((resolve, reject) => {
    const p = spawn('ffmpeg', args, { stdio: 'inherit' });
    p.on('close', (code) => (code === 0 ? resolve() : reject(new Error(`ffmpeg exit ${code}`))));
  });
}

async function main() {
  const args = process.argv.slice(2);
  const mode = args[0] || '--full';
  const width = parseInt(args[1] || '1920', 10);
  const height = parseInt(args[2] || '1080', 10);
  const cpuCount = os.cpus().length;
  const browserCfg = await detectBestBrowserArgs();
  const useNvenc = hasNvenc();
  // Hardware GPU -> raw RGBA pipe (no PNG overhead!); Software CPU -> CDP PNG across all cores!
  const useRawPipe = process.env.FORCE_RAW === '1' ? true : process.env.FORCE_PNG === '1' ? false : browserCfg.isHw;
  const defaultWorkers = browserCfg.isHw ? Math.min(6, Math.max(4, cpuCount)) : Math.min(10, Math.max(2, cpuCount));
  const workers = parseInt(args[3] || String(defaultWorkers), 10);
  const outFile = args[4] || '/content/Skies_Forever_Blue_DELTARUNE_SideB_1080p.mp4';

  console.log(`[CONFIG] ${width}x${height} | CPUs=${cpuCount} | workers=${workers} | GL=${browserCfg.name} (${browserCfg.renderer}) | rawPipe=${useRawPipe} | NVENC=${useNvenc}`);

  const workerSinks = new Map();
  const { server, port } = await startServer(workerSinks);

  try {
    if (mode === '--full') {
      const tmpDir = path.join(ROOT, 'tmp_chunks_gpu');
      fs.rmSync(tmpDir, { recursive: true, force: true });
      fs.mkdirSync(tmpDir, { recursive: true });

      const t0 = Date.now();
      const chunkSize = Math.ceil(TOTAL_FRAMES / workers);
      const chunks = [];
      const jobs = [];
      for (let i = 0; i < workers; i++) {
        const s = i * chunkSize;
        const e = Math.min(TOTAL_FRAMES, (i + 1) * chunkSize);
        if (s >= e) continue;
        const cp = path.join(tmpDir, `chunk_${i}.mp4`);
        chunks.push(cp);
        jobs.push(renderRangeWorker(port, workerSinks, browserCfg, useNvenc, useRawPipe, s, e, width, height, cp, i));
      }
      await Promise.all(jobs);

      const listPath = path.join(tmpDir, 'list.txt');
      fs.writeFileSync(listPath, chunks.map((c) => `file '${c}'`).join('\n'));
      await runFfmpeg([
        '-y', '-v', 'error',
        '-f', 'concat', '-safe', '0', '-i', listPath,
        '-i', AUDIO_PATH,
        '-c:v', 'copy', '-c:a', 'aac', '-b:a', '256k',
        '-movflags', '+faststart',
        '-shortest',
        outFile,
      ]);
      fs.rmSync(tmpDir, { recursive: true, force: true });
      const totalSec = ((Date.now() - t0) / 1000).toFixed(1);
      const sizeMb = (fs.statSync(outFile).size / 1024 / 1024).toFixed(1);
      console.log(`=== MASTER RENDER COMPLETE in ${totalSec}s (${sizeMb} MB): ${outFile} ===`);
    } else if (mode === '--patch') {
      // Usage: node colab_render.mjs --patch 1920 1080 8 1849:2448,4646:5396,5995:7094 /content/patches
      const rangesArg = args[4] || '1849:2448,4646:5396,5995:7094';
      const patchOutDir = args[5] || '/content/patches';
      const ranges = rangesArg.split(',').map((r, idx) => {
        const [s, e] = r.split(':').map((n) => parseInt(n, 10));
        return { idx: idx + 1, s, e, len: e - s };
      });
      const totalPatchFrames = ranges.reduce((acc, r) => acc + r.len, 0);
      console.log(`[PATCH] Rendering ONLY ${totalPatchFrames} frames across ${ranges.length} spans using ${workers} workers!`);

      const tmpDir = path.join(ROOT, 'tmp_patch_chunks');
      fs.rmSync(tmpDir, { recursive: true, force: true });
      fs.mkdirSync(tmpDir, { recursive: true });
      fs.mkdirSync(patchOutDir, { recursive: true });

      // Split the 3 spans proportionally across the 8 workers (each sub-chunk belongs strictly to one span!)
      const t0 = Date.now();
      const jobs = [];
      const spanChunks = new Map();
      let wid = 0;
      for (const r of ranges) {
        // Allocate workers proportional to span length (at least 2 workers per span)
        const wAlloc = Math.max(1, Math.round((r.len / totalPatchFrames) * workers));
        const subLen = Math.ceil(r.len / wAlloc);
        const list = [];
        for (let k = 0; k < wAlloc; k++) {
          const s = r.s + k * subLen;
          const e = Math.min(r.e, r.s + (k + 1) * subLen);
          if (s >= e) continue;
          const cp = path.join(tmpDir, `p${r.idx}_sub_${k}.mp4`);
          list.push(cp);
          jobs.push(renderRangeWorker(port, workerSinks, browserCfg, useNvenc, useRawPipe, s, e, width, height, cp, wid++));
        }
        spanChunks.set(r.idx, list);
      }
      console.log(`[PATCH] Launched ${jobs.length} parallel browser+NVENC workers...`);
      await Promise.all(jobs);

      for (const r of ranges) {
        const list = spanChunks.get(r.idx);
        const dest = path.join(patchOutDir, `patch_${r.idx}.mp4`);
        if (list.length === 1) {
          fs.copyFileSync(list[0], dest);
        } else {
          const listPath = path.join(tmpDir, `list_${r.idx}.txt`);
          fs.writeFileSync(listPath, list.map((c) => `file '${c}'`).join('\n'));
          await runFfmpeg(['-y', '-v', 'error', '-f', 'concat', '-safe', '0', '-i', listPath, '-c:v', 'copy', dest]);
        }
        const mb = (fs.statSync(dest).size / 1024 / 1024).toFixed(2);
        console.log(`[PATCH] Ready: ${dest} (${mb} MB, ${r.len} frames [${r.s}..${r.e}))`);
      }
      fs.rmSync(tmpDir, { recursive: true, force: true });
      const totalSec = ((Date.now() - t0) / 1000).toFixed(1);
      console.log(`=== ALL PATCH SPANS COMPLETE in ${totalSec}s ===`);
    }
  } finally {
    server.close();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
