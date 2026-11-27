import { chromium } from 'playwright-core';

async function bench(width, height, useWebGL) {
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
    ]
  });
  const page = await browser.newPage({ viewport: { width, height, deviceScaleFactor: 1 } });
  await page.setContent(`
    <!DOCTYPE html><html><body style="margin:0;overflow:hidden;background:#000">
    <canvas id="c" width="${width}" height="${height}"></canvas>
    <script>
      const canvas = document.getElementById('c');
      const useWebGL = ${useWebGL};
      let ctx, gl;
      if (useWebGL) {
        gl = canvas.getContext('webgl2', { preserveDrawingBuffer: true });
      } else {
        ctx = canvas.getContext('2d');
      }
      window.draw = (f) => {
        if (useWebGL && gl) {
          gl.viewport(0, 0, ${width}, ${height});
          gl.clearColor((f%30)/30, 0.2, 0.8, 1);
          gl.clear(gl.COLOR_BUFFER_BIT);
        } else {
          ctx.fillStyle = '#0a1830';
          ctx.fillRect(0, 0, ${width}, ${height});
          ctx.fillStyle = '#55b8ff';
          for (let i = 0; i < 60; i++) {
            ctx.fillRect((i*37 + f*5) % ${width}, (i*23 + f*3) % ${height}, 24, 24);
          }
        }
      };
    </script></body></html>
  `);

  // Warmup
  await page.evaluate(() => window.draw(0));

  // Method A: CDP Page.captureScreenshot (PNG) vs Method B: canvas.toDataURL / WebGL readPixels / binary
  const N = 20;
  let t0 = Date.now();
  const client = await page.context().newCDPSession(page);
  for (let i = 0; i < N; i++) {
    await page.evaluate((f) => window.draw(f), i);
    await client.send('Page.captureScreenshot', { format: 'jpeg', quality: 92 });
  }
  const msJpeg = (Date.now() - t0) / N;

  t0 = Date.now();
  for (let i = 0; i < N; i++) {
    await page.evaluate((f) => window.draw(f), i);
    await client.send('Page.captureScreenshot', { format: 'png' });
  }
  const msPng = (Date.now() - t0) / N;

  console.log(`${width}x${height} webgl=${useWebGL}: jpeg=${msJpeg.toFixed(1)}ms/f (${(8790*msJpeg/60000).toFixed(1)}m total, 2-core ~${(8790*msJpeg/120000).toFixed(1)}m), png=${msPng.toFixed(1)}ms/f (${(8790*msPng/60000).toFixed(1)}m total)`);
  await browser.close();
}

await bench(1280, 720, false);
await bench(1280, 720, true);
await bench(1920, 1080, true);
