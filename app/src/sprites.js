// Asset preloader with frame-accurate animation lookup and cached monochrome white-ink silhouette generation.

export class SpriteBank {
  constructor() {
    this.images = new Map();       // key -> Image | Image[]
    this.meta = new Map();         // key -> manifest entry
    this.whiteCache = new Map();   // `${key}:${idx}` -> HTMLCanvasElement (white-chalk outline/silhouette)
    this.tintCache = new Map();    // `${key}:${idx}:${color}` -> HTMLCanvasElement
  }

  async loadAll(manifest, assetBaseUrl = '/assets') {
    const entries = Object.entries(manifest);
    const loadOne = (url, attempt = 0) =>
      new Promise((resolve, reject) => {
        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.onload = () => resolve(img);
        img.onerror = () => {
          if (attempt < 3) {
            setTimeout(() => loadOne(url, attempt + 1).then(resolve, reject), 120 * (attempt + 1));
          } else {
            reject(new Error(`Failed to load ${url}`));
          }
        };
        img.src = attempt > 0 ? `${url}?r=${attempt}` : url;
      });

    // Load in batches of 24 so Chrome stays snappy
    const tasks = [];
    for (const [key, entry] of entries) {
      this.meta.set(key, entry);
      if (entry.type === 'single') {
        tasks.push(async () => {
          const img = await loadOne(`${assetBaseUrl}/${entry.src}`);
          this.images.set(key, img);
        });
      } else {
        tasks.push(async () => {
          const imgs = await Promise.all(entry.frames.map((f) => loadOne(`${assetBaseUrl}/${f}`)));
          this.images.set(key, imgs);
        });
      }
    }

    const BATCH = 20;
    for (let i = 0; i < tasks.length; i += BATCH) {
      await Promise.all(tasks.slice(i, i + BATCH).map((fn) => fn()));
    }
  }

  get(key, frameIdx = 0) {
    const v = this.images.get(key);
    if (!v) return null;
    if (Array.isArray(v)) {
      const n = v.length;
      const idx = ((Math.floor(frameIdx) % n) + n) % n;
      return v[idx];
    }
    return v;
  }

  frameCount(key) {
    const v = this.images.get(key);
    if (!v) return 0;
    return Array.isArray(v) ? v.length : 1;
  }

  // Generate high-contrast white-on-black chalk/edge sketch variant (for Intermission 2:08-2:29!)
  getWhiteSketch(key, frameIdx = 0) {
    const v = this.images.get(key);
    if (!v) return null;
    const idx = Array.isArray(v) ? ((Math.floor(frameIdx) % v.length) + v.length) % v.length : 0;
    const cacheKey = `${key}:${idx}`;
    if (this.whiteCache.has(cacheKey)) return this.whiteCache.get(cacheKey);

    const img = Array.isArray(v) ? v[idx] : v;
    const w = img.width;
    const h = img.height;
    const cv = document.createElement('canvas');
    cv.width = w;
    cv.height = h;
    const ctx = cv.getContext('2d');
    ctx.drawImage(img, 0, 0);
    const id = ctx.getImageData(0, 0, w, h);
    const d = id.data;
    const out = ctx.createImageData(w, h);
    const od = out.data;

    // Edge-detect + luminance outline so sprites look hand-sketched in white chalk on pure black!
    const alphaAt = (x, y) => {
      if (x < 0 || y < 0 || x >= w || y >= h) return 0;
      return d[(y * w + x) * 4 + 3];
    };
    const lumaAt = (x, y) => {
      if (x < 0 || y < 0 || x >= w || y >= h) return 0;
      const i = (y * w + x) * 4;
      return 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
    };

    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const i = (y * w + x) * 4;
        const a = d[i + 3];
        if (a < 20) continue;
        // Boundary pixel or internal contrast edge
        const isEdge =
          alphaAt(x - 1, y) < 20 ||
          alphaAt(x + 1, y) < 20 ||
          alphaAt(x, y - 1) < 20 ||
          alphaAt(x, y + 1) < 20;
        const lum = lumaAt(x, y);
        const grad =
          Math.abs(lum - lumaAt(x + 1, y)) + Math.abs(lum - lumaAt(x, y + 1));

        if (isEdge || grad > 68) {
          od[i] = 242;
          od[i + 1] = 244;
          od[i + 2] = 250;
          od[i + 3] = 245;
        } else {
          // Dark charcoal fill so overlapping relics occlude cleanly just like SFB's junk pile!
          od[i] = 8;
          od[i + 1] = 8;
          od[i + 2] = 12;
          od[i + 3] = 255;
        }
      }
    }
    ctx.putImageData(out, 0, 0);
    this.whiteCache.set(cacheKey, cv);
    return cv;
  }

  // Generate solid-color silhouette tint (for flashes, shadows, pastel close-up tinting)
  getTinted(key, frameIdx = 0, color = '#ffffff') {
    const v = this.images.get(key);
    if (!v) return null;
    const idx = Array.isArray(v) ? ((Math.floor(frameIdx) % v.length) + v.length) % v.length : 0;
    const cacheKey = `${key}:${idx}:${color}`;
    if (this.tintCache.has(cacheKey)) return this.tintCache.get(cacheKey);

    const img = Array.isArray(v) ? v[idx] : v;
    const cv = document.createElement('canvas');
    cv.width = img.width;
    cv.height = img.height;
    const ctx = cv.getContext('2d');
    ctx.drawImage(img, 0, 0);
    ctx.globalCompositeOperation = 'source-in';
    ctx.fillStyle = color;
    ctx.fillRect(0, 0, cv.width, cv.height);
    this.tintCache.set(cacheKey, cv);
    return cv;
  }
}
