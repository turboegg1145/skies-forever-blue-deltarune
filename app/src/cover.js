// 100% Programmatic 4:3 (1920x1440) Three.js WebGL2 + GLSL + Official DELTARUNE Sprites Cover Renderer
import * as THREE from '../node_modules/three/build/three.module.js';
import { SpriteBank } from './sprites.js';
import {
  clamp, lerp, hash2, mulberry32,
  drawSpr, drawPixelCloud, drawPixelMountains, drawGlowingSoul,
} from './core.js';

const W = 1920;
const H = 1440;     // Exact 4:3 aspect ratio!
const CPW = 480;    // Exact 4:3 pixel buffer -> strictly 4x NearestFilter upscale to 1920x1440!
const CPH = 360;
const HORIZON_P = 236; // y = 944 in 1920x1440

// Only preload sprites actually used by the cover (fast, zero unused network fetches)
const NEEDED_KEYS = [
  'noelle_spell_sp',
  'noelle_walk_d_lw',
  'kris_battle',
  'kris_lw_d',
  'heart',
  'heartbreak',
  'icespell_flake',
  'berdly_ice',
  'ch4_rose',
  'board_kris_r',
  'board_deer_l',
];

// Single-pass razor-crisp feathered pixel angel wings (matching act3.js)
function drawPixelAngelWings(ctx, cx, cy, open = 1.0, flapPx = -4, alphaMul = 0.96, scale = 0.72) {
  const p = 3;
  const maxW = Math.round(92 * open * scale);
  const steps = Math.max(2, Math.floor(maxW / p));

  const topY = new Int16Array(steps);
  const botY = new Int16Array(steps);
  for (let i = 0; i < steps; i++) {
    const xf = i / Math.max(1, steps - 1);
    const lift = Math.round(xf * flapPx);
    const arch = Math.sin(xf * Math.PI * 0.84) * 34 * scale;
    const tipDrop = xf * xf * 14 * scale;
    const yt = Math.round((-14 * scale - arch + tipDrop + lift) / p) * p;
    const notch = Math.round((Math.sin(xf * Math.PI * 4.5) * 5.5 + (xf > 0.78 ? (xf - 0.78) * 28 : 0)) * scale);
    const yb = Math.round((26 * scale - xf * 22 * scale + notch + lift) / p) * p;
    topY[i] = yt;
    botY[i] = Math.max(yt + p * 2, yb);
  }

  const fillSteppedBand = (x0, iStart, iEnd, topFn, botFn, color) => {
    if (iEnd <= iStart) return;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(x0 + iStart * p, topFn(iStart));
    for (let i = iStart; i < iEnd; i++) {
      const x = x0 + i * p;
      const yt = topFn(i);
      ctx.lineTo(x, yt);
      ctx.lineTo(x + p, yt);
    }
    for (let i = iEnd - 1; i >= iStart; i--) {
      const x = x0 + i * p;
      const yb = botFn(i);
      ctx.lineTo(x + p, yb);
      ctx.lineTo(x, yb);
    }
    ctx.closePath();
    ctx.fill();
  };

  ctx.save();
  ctx.translate(Math.round(cx), Math.round(cy));
  ctx.globalAlpha = clamp(alphaMul, 0, 1);

  for (const side of [-1, 1]) {
    ctx.save();
    ctx.scale(side, 1);
    const x0 = Math.round(10 * scale);
    fillSteppedBand(x0 - p, 0, steps, (i) => topY[i] - p, (i) => botY[i] + p, '#7ed0ff');
    fillSteppedBand(x0 + p, 0, steps, (i) => topY[i] - p, (i) => botY[i] + p, '#7ed0ff');
    fillSteppedBand(x0, 0, steps, (i) => topY[i], (i) => botY[i], '#ffffff');
    const covertEnd = Math.floor(steps * 0.78);
    fillSteppedBand(
      x0, 0, covertEnd,
      (i) => topY[i] + Math.round(((botY[i] - topY[i]) * 0.54) / p) * p,
      (i) => Math.max(topY[i] + p, botY[i] - p),
      '#e2f5ff'
    );
    fillSteppedBand(
      x0, 2, steps - 1,
      (i) => Math.max(topY[i] + p, botY[i] - p * 2),
      (i) => Math.max(topY[i] + p, botY[i] - p),
      '#ffe2f2'
    );
    ctx.restore();
  }
  ctx.restore();
}

// Custom 2-tone GLSL Cel-Shaded Snow-White & Cobalt-Ink Monolith Material (matching threeStage.js)
function makeCelMonolithMat(litHex, shadowHex, rimHex) {
  return new THREE.ShaderMaterial({
    uniforms: {
      uLightDir: { value: new THREE.Vector3(0.42, 0.80, 0.50).normalize() },
      uLit: { value: new THREE.Color(litHex) },
      uShadow: { value: new THREE.Color(shadowHex) },
      uRim: { value: new THREE.Color(rimHex) },
    },
    vertexShader: `
      varying vec3 vNormalW;
      varying vec3 vViewDir;
      varying float vWorldY;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldY = wp.y;
        vNormalW = normalize(mat3(modelMatrix) * normal);
        vViewDir = normalize(cameraPosition - wp.xyz);
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      precision highp float;
      varying vec3 vNormalW;
      varying vec3 vViewDir;
      varying float vWorldY;
      uniform vec3 uLightDir;
      uniform vec3 uLit;
      uniform vec3 uShadow;
      uniform vec3 uRim;
      void main() {
        vec3 n = normalize(vNormalW);
        float ndl = dot(n, normalize(uLightDir));
        float cel = smoothstep(-0.12, 0.14, ndl);
        vec3 col = mix(uShadow, uLit, cel);
        float topBoost = smoothstep(0.65, 0.92, n.y);
        col = mix(col, vec3(1.0, 1.0, 1.0), topBoost * 0.68);
        float fres = pow(1.0 - max(0.0, dot(n, normalize(vViewDir))), 2.5);
        col = mix(col, uRim, fres * 0.34);
        float depthTint = clamp((-vWorldY - 2.0) * 0.05, 0.0, 0.25);
        col = mix(col, uShadow * 0.90, depthTint);
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
}

function makeSpriteTexture(img) {
  const tex = new THREE.Texture(img);
  tex.minFilter = THREE.NearestFilter;
  tex.magFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;
  tex.needsUpdate = true;
  return tex;
}

// Render Real Three.js WebGL2 3D Monoliths, Memory Panes & Crimson Crystals (4:3 Camera!)
function renderThreeLayer(sprites) {
  const glCanvas = document.createElement('canvas');
  glCanvas.width = W;
  glCanvas.height = H;

  const renderer = new THREE.WebGLRenderer({
    canvas: glCanvas,
    antialias: true,
    alpha: true,
    preserveDrawingBuffer: true,
  });
  renderer.setSize(W, H, false);
  renderer.setPixelRatio(1);
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(46, W / H, 0.1, 200);
  cam.position.set(0, 1.25, 16.5);
  cam.lookAt(0, 0.45, 0);

  const matMain = makeCelMonolithMat(0xf4fbff, 0x8cc8ff, 0x3a9cff);
  const matDeep = makeCelMonolithMat(0xe2f3ff, 0x5c9ef0, 0x2278e8);
  const edgeMat = new THREE.LineBasicMaterial({ color: 0x0c3484, transparent: true, opacity: 0.78 });

  const addMonolith = (w, h, d, x, y, z, rx, ry, rz, deep = false) => {
    const geo = new THREE.BoxGeometry(w, h, d);
    const mesh = new THREE.Mesh(geo, deep ? matDeep : matMain);
    mesh.position.set(x, y, z);
    mesh.rotation.set(rx, ry, rz);
    mesh.add(new THREE.LineSegments(new THREE.EdgesGeometry(geo), edgeMat));
    scene.add(mesh);
  };

  // Dramatic 4:3 left & right framing shattering cel-shaded monolith canyon
  // Left canyon flank (upper title band kept 100% spotless!)
  addMonolith(2.8, 8.2, 2.8, -8.7, -1.8, 2.2, 0.14, 0.34, 0.22, false);
  addMonolith(2.1, 5.2, 2.1, -6.9, -3.2, 3.8, -0.08, 0.48, 0.16, false);
  addMonolith(2.4, 6.4, 2.4, -8.2, 0.1, -2.5, 0.12, -0.26, 0.28, true);
  addMonolith(1.5, 3.2, 1.5, -5.7, -3.8, 1.0, 0.22, 0.42, 0.12, false);
  addMonolith(1.15, 2.0, 1.15, -7.8, 3.0, -1.2, 0.36, 0.52, -0.28, false);
  addMonolith(0.85, 1.5, 0.85, -8.3, 4.3, -4.6, -0.40, 0.60, 0.32, true);

  // Right canyon flank
  addMonolith(2.9, 8.4, 2.8, 8.8, -1.5, 2.0, -0.10, -0.36, -0.24, false);
  addMonolith(2.1, 5.0, 2.1, 7.0, -3.2, 3.9, 0.10, -0.44, -0.18, false);
  addMonolith(2.4, 6.2, 2.4, 8.3, 0.3, -2.8, -0.14, 0.28, -0.26, true);
  addMonolith(1.5, 3.2, 1.5, 5.8, -3.9, 1.2, -0.20, -0.38, -0.14, false);
  addMonolith(1.15, 2.0, 1.15, 7.7, 2.9, -1.0, -0.34, -0.48, 0.30, false);
  addMonolith(0.85, 1.5, 0.85, 8.4, 4.2, -4.6, 0.38, -0.58, -0.26, true);

  // Distant horizon monoliths strictly along outer flanks
  const rng = mulberry32(4291);
  for (let i = 0; i < 12; i++) {
    const side = i % 2 === 0 ? -1 : 1;
    const x = side * (6.8 + rng() * 6.5);
    const y = -3.8 + rng() * 4.8;
    const z = -10.5 - rng() * 14.0;
    const bw = 0.75 + rng() * 1.25;
    const bh = 1.5 + rng() * 3.2;
    addMonolith(bw, bh, bw, x, y, z, (rng() - 0.5) * 0.45, (rng() - 0.5) * 0.7, side * (0.1 + rng() * 0.22), true);
  }

  // Symmetrical 3D Translucent Crystalline Memory Panes framing left & right
  const addMemoryPane = (sprImg, x, y, z, pw, ph, ry, rz, tintHex, borderHex, alpha = 0.48) => {
    if (!sprImg) return;
    const group = new THREE.Group();
    group.position.set(x, y, z);
    group.rotation.set(0.04, ry, rz);

    const glassGeo = new THREE.PlaneGeometry(pw, ph);
    const glassMat = new THREE.MeshBasicMaterial({
      color: tintHex,
      transparent: true,
      opacity: alpha * 0.52,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    group.add(new THREE.Mesh(glassGeo, glassMat));

    const border = new THREE.LineSegments(
      new THREE.EdgesGeometry(glassGeo),
      new THREE.LineBasicMaterial({ color: borderHex, transparent: true, opacity: Math.min(1, alpha * 1.55) })
    );
    group.add(border);

    const aspect = sprImg.width / Math.max(1, sprImg.height);
    let sw = pw * 0.78;
    let sh = sw / aspect;
    if (sh > ph * 0.80) {
      sh = ph * 0.80;
      sw = sh * aspect;
    }
    const sprMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(sw, sh),
      new THREE.MeshBasicMaterial({
        map: makeSpriteTexture(sprImg),
        transparent: true,
        opacity: Math.min(1, alpha * 1.90),
        side: THREE.DoubleSide,
        depthWrite: false,
      })
    );
    sprMesh.position.z = 0.04;
    group.add(sprMesh);
    scene.add(group);
  };

  // Left Memory Pane: Ch2 Snowgrave Ice Crystal (cleanly above & outside Noelle's left wing!)
  addMemoryPane(sprites.get('berdly_ice'), -6.35, 1.85, 0.3, 2.20, 2.75, 0.36, 0.05, 0x1e5ec8, 0x9ceaff, 0.48);

  // Right Memory Pane: Ch4 Crimson Rose Crack (symmetrical outside Kris!)
  addMemoryPane(sprites.get('ch4_rose', 4), 6.35, 1.85, 0.3, 2.30, 2.68, -0.36, -0.05, 0x2e0e28, 0xff4668, 0.50);

  // Subtle Ch3 Sword Route 8-bit Echo mini pane tucked cleanly in lower-left depth
  const srCanvas = document.createElement('canvas');
  srCanvas.width = 48;
  srCanvas.height = 40;
  const srCtx = srCanvas.getContext('2d');
  srCtx.imageSmoothingEnabled = false;
  const bk = sprites.get('board_kris_r', 0);
  const bd = sprites.get('board_deer_l', 0);
  if (bk) srCtx.drawImage(bk, 6, 12, 16, 16);
  if (bd) srCtx.drawImage(bd, 26, 12, 16, 16);
  addMemoryPane(srCanvas, -6.15, -1.25, -1.6, 1.85, 1.55, 0.28, -0.04, 0x0b1644, 0x6ec0ff, 0.46);

  // Luminous 3D Willpower Halo Rings tilted in perspective behind the central SOUL
  const ring1 = new THREE.Mesh(
    new THREE.TorusGeometry(2.05, 0.020, 10, 96),
    new THREE.MeshBasicMaterial({ color: 0xe6fbff, transparent: true, opacity: 0.52 })
  );
  ring1.position.set(0, 0.58, -1.2);
  ring1.rotation.set(1.18, 0.16, 0.22);
  scene.add(ring1);

  const ring2 = new THREE.Mesh(
    new THREE.TorusGeometry(2.70, 0.014, 10, 96),
    new THREE.MeshBasicMaterial({ color: 0xff5a7e, transparent: true, opacity: 0.34 })
  );
  ring2.position.set(0, 0.58, -1.8);
  ring2.rotation.set(1.26, -0.22, -0.18);
  scene.add(ring2);

  // Exploding 3D Crimson Crystal Tetrahedra Shards & Icy Blue Debris Fragments (keeping title zone spotless)
  const shardGeo = new THREE.TetrahedronGeometry(0.14, 0);
  const redShardMat = new THREE.MeshBasicMaterial({ color: 0xff2242 });
  const iceShardMat = new THREE.MeshBasicMaterial({ color: 0xdaf6ff });
  for (let i = 0; i < 28; i++) {
    const isRed = i < 14;
    const m = new THREE.Mesh(shardGeo, isRed ? redShardMat : iceShardMat);
    const ang = rng() * Math.PI * 2;
    const rad = isRed ? (1.7 + rng() * 4.4) : (2.8 + rng() * 5.4);
    const sx = Math.cos(ang) * rad * 1.25;
    let sy = 0.45 + Math.sin(ang) * rad * 0.48;
    if (Math.abs(sx) < 4.8 && sy > 2.5) sy -= 2.4;
    m.position.set(sx, sy, -2.5 + rng() * 5.8);
    const sc = isRed ? (0.45 + rng() * 0.85) : (0.55 + rng() * 1.0);
    m.scale.set(sc, sc * (1.2 + rng() * 0.5), sc);
    m.rotation.set(rng() * 6, rng() * 6, rng() * 6);
    scene.add(m);
  }

  // Subtle 3D White Speed-Line Ribbons sweeping outward along monolith canyon
  const speedMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.24, side: THREE.DoubleSide });
  for (let i = 0; i < 10; i++) {
    const side = i % 2 === 0 ? -1 : 1;
    const ribbon = new THREE.Mesh(new THREE.PlaneGeometry(3.0 + rng() * 2.4, 0.032), speedMat);
    ribbon.position.set(side * (4.0 + rng() * 4.6), -1.4 + rng() * 4.0, -1.5 + rng() * 4.0);
    ribbon.rotation.set(0, 0, side * (0.14 + rng() * 0.16));
    scene.add(ribbon);
  }

  renderer.render(scene, cam);
  return glCanvas;
}

// Draw Back Pixel Layer (480x360): Forever Blue Sky, Sunbeams, Alpine Peaks, Pixel Clouds, Cobalt Mirror Lake
function renderBackPixelLayer() {
  const cv = document.createElement('canvas');
  cv.width = CPW;
  cv.height = CPH;
  const ctx = cv.getContext('2d');
  ctx.imageSmoothingEnabled = false;

  // 1. Upper Forever Blue Daylight Sky
  const sg = ctx.createLinearGradient(0, 0, 0, HORIZON_P);
  sg.addColorStop(0.00, '#0746d4');
  sg.addColorStop(0.28, '#1478f2');
  sg.addColorStop(0.62, '#50baff');
  sg.addColorStop(0.88, '#b4ebff');
  sg.addColorStop(1.00, '#e8fbff');
  ctx.fillStyle = sg;
  ctx.fillRect(0, 0, CPW, HORIZON_P + 2);

  // 2. Radiant sunlit center-sky halo behind Noelle & Kris
  const halo = ctx.createRadialGradient(CPW / 2, 170, 14, CPW / 2, 170, 195);
  halo.addColorStop(0.0, 'rgba(255, 255, 255, 0.64)');
  halo.addColorStop(0.45, 'rgba(182, 240, 255, 0.26)');
  halo.addColorStop(1.0, 'rgba(120, 200, 255, 0)');
  ctx.fillStyle = halo;
  ctx.fillRect(0, 0, CPW, HORIZON_P);

  // 3. Soft diagonal sunlit god-rays
  ctx.save();
  for (let i = 0; i < 5; i++) {
    const rx = -16 + i * 108;
    const rw = 22 + (i % 3) * 12;
    const bg = ctx.createLinearGradient(rx, 0, rx + 88, HORIZON_P);
    bg.addColorStop(0.0, 'rgba(255, 255, 250, 0.16)');
    bg.addColorStop(0.7, 'rgba(220, 248, 255, 0.05)');
    bg.addColorStop(1.0, 'rgba(220, 248, 255, 0)');
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.moveTo(rx, 0);
    ctx.lineTo(rx + rw, 0);
    ctx.lineTo(rx + rw + 96, HORIZON_P);
    ctx.lineTo(rx + 96, HORIZON_P);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();

  // 4. Crisp pixel clouds framing upper-left, upper-right & lower-mid horizon
  drawPixelCloud(ctx, 10, 22, 86, 20, '#ffffff', '#bce8ff');
  drawPixelCloud(ctx, 384, 20, 88, 22, '#ffffff', '#bce8ff');
  drawPixelCloud(ctx, 76, 112, 74, 18, '#f8fdff', '#b8e6ff');
  drawPixelCloud(ctx, 336, 116, 76, 18, '#f8fdff', '#b8e6ff');
  drawPixelCloud(ctx, 198, 128, 84, 18, '#ffffff', '#cceeff');

  // 5. Snow-capped pixel alpine mountains along the horizon
  drawPixelMountains(ctx, HORIZON_P + 2, CPW, 24, {
    peakDark: '#367ee0',
    peakMid: '#64b0fa',
    peakLight: '#b6e2ff',
    snowCap: '#f5fcff',
  });

  // 6. Lower Mirror-Sky Cobalt Lake (HORIZON_P .. CPH)
  const lg = ctx.createLinearGradient(0, HORIZON_P, 0, CPH);
  lg.addColorStop(0.00, '#e6fbff');
  lg.addColorStop(0.11, '#78ccff');
  lg.addColorStop(0.35, '#246ee8');
  lg.addColorStop(0.70, '#1236be');
  lg.addColorStop(1.00, '#081776');
  ctx.fillStyle = lg;
  ctx.fillRect(0, HORIZON_P, CPW, CPH - HORIZON_P);

  // Subtle mirrored deep-cobalt clouds & starry glints inside the lake
  ctx.save();
  ctx.globalAlpha = 0.20;
  drawPixelCloud(ctx, 22, HORIZON_P + 74, 80, 16, '#88d4ff', '#2864da');
  drawPixelCloud(ctx, 378, HORIZON_P + 68, 84, 16, '#88d4ff', '#2864da');
  ctx.restore();

  for (let i = 0; i < 40; i++) {
    const sx = Math.floor(hash2(i, 11) * CPW);
    const sy = HORIZON_P + 18 + Math.floor(hash2(i, 23) * (CPH - HORIZON_P - 24));
    const bright = hash2(i, 37) > 0.68;
    ctx.fillStyle = bright ? 'rgba(255, 255, 255, 0.85)' : 'rgba(150, 224, 255, 0.55)';
    ctx.fillRect(sx, sy, bright ? 2 : 1, bright ? 2 : 1);
    if (i % 8 === 0) {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
      ctx.fillRect(sx - 2, sy, 5, 1);
      ctx.fillRect(sx, sy - 2, 1, 5);
    }
  }

  return cv;
}

// Draw reflected Light-World pixel sprite with per-pixel cobalt water absorption + subtle 2px wave slices!
function drawLakeReflectionSpr(ctx, spr, cx, cy, scale, opts = {}) {
  if (!spr) return;
  const buf = document.createElement('canvas');
  buf.width = 180;
  buf.height = 180;
  const bctx = buf.getContext('2d');
  bctx.imageSmoothingEnabled = false;
  const mid = 90;

  bctx.save();
  bctx.translate(mid, mid);
  bctx.scale(opts.flipX ? -1 : 1, -1);
  const dw = Math.round(spr.width * scale);
  const dh = Math.round(spr.height * scale);
  bctx.drawImage(spr, Math.round(-dw / 2), Math.round(-dh / 2), dw, dh);
  bctx.restore();

  bctx.save();
  bctx.globalCompositeOperation = 'source-atop';
  const wg = bctx.createLinearGradient(0, mid - dh / 2, 0, mid + dh / 2);
  wg.addColorStop(0.0, 'rgba(142, 228, 255, 0.28)');
  wg.addColorStop(0.45, 'rgba(34, 96, 240, 0.46)');
  wg.addColorStop(1.0, 'rgba(12, 24, 168, 0.72)');
  bctx.fillStyle = wg;
  bctx.fillRect(0, 0, 180, 180);
  bctx.restore();

  ctx.save();
  ctx.beginPath();
  ctx.rect(0, HORIZON_P + 2, CPW, CPH - HORIZON_P - 2);
  ctx.clip();
  ctx.globalAlpha = opts.alpha !== undefined ? opts.alpha : 0.84;
  const sliceH = 2;
  for (let ly = 0; ly < 180; ly += sliceH) {
    const destY = Math.round(cy - mid + ly);
    if (destY < HORIZON_P + 2 || destY >= CPH) continue;
    const depth = destY - HORIZON_P;
    const waveX = Math.round(Math.sin(depth * 0.28 + (opts.phase || 0)) * (0.9 + depth * 0.015));
    ctx.drawImage(buf, 0, ly, 180, sliceH, Math.round(cx - mid + waveX), destY, 180, sliceH);
  }
  ctx.restore();
}

// Draw Foreground Crisp Pixel Layer (480x360)
function renderHeroPixelLayer(sprites) {
  const cv = document.createElement('canvas');
  cv.width = CPW;
  cv.height = CPH;
  const ctx = cv.getContext('2d');
  ctx.imageSmoothingEnabled = false;

  const cx = CPW / 2; // 240
  const nx = 156;     // Winged Noelle (clean separation from central SOUL!)
  const ny = 176;
  const kx = 326;     // Dark-World Kris (cleanly balances Noelle across the SOUL!)
  const ky = 185;

  // 1. Gleaming Sunlit Mirror-Lake Horizon Light Band & Water Shimmers
  const hGlow = ctx.createLinearGradient(0, HORIZON_P - 10, 0, HORIZON_P + 16);
  hGlow.addColorStop(0.0, 'rgba(255, 255, 255, 0)');
  hGlow.addColorStop(0.45, 'rgba(244, 253, 255, 0.94)');
  hGlow.addColorStop(0.60, 'rgba(210, 246, 255, 0.65)');
  hGlow.addColorStop(1.0, 'rgba(130, 210, 255, 0)');
  ctx.fillStyle = hGlow;
  ctx.fillRect(0, HORIZON_P - 10, CPW, 26);

  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, HORIZON_P, CPW, 2);

  for (let i = 0; i < 20; i++) {
    const gx = Math.floor(hash2(i, 71) * (CPW - 32));
    const gy = HORIZON_P + 6 + Math.floor(hash2(i, 89) * 108);
    const gw = 10 + Math.floor(hash2(i, 97) * 28);
    ctx.fillStyle = gy < HORIZON_P + 36 ? 'rgba(235, 252, 255, 0.45)' : 'rgba(140, 216, 255, 0.25)';
    ctx.fillRect(gx, gy, gw, 1);
  }

  const drawRipples = (rx, ry, baseW, baseH) => {
    for (let r = 0; r < 3; r++) {
      ctx.strokeStyle = `rgba(232, 252, 255, ${(0.56 - r * 0.16).toFixed(2)})`;
      ctx.lineWidth = r === 0 ? 1.5 : 1;
      ctx.beginPath();
      ctx.ellipse(rx, ry, baseW + r * 16, baseH + r * 3.5, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
  };
  drawRipples(nx, HORIZON_P + 8, 22, 3.5);
  drawRipples(kx, HORIZON_P + 8, 22, 3.5);
  drawRipples(cx, HORIZON_P + 10, 38, 5.5);

  // 2. DUAL-WORLD MIRROR REFLECTION BELOW HORIZON!
  // Light-World Noelle (red-green sweater) + Light-World Kris (green-yellow sweater) + Cracked Heartbreak SOUL!
  drawLakeReflectionSpr(ctx, sprites.get('noelle_walk_d_lw', 0), nx, HORIZON_P + 56, 2.15, { alpha: 0.86, phase: 0.4 });
  drawLakeReflectionSpr(ctx, sprites.get('kris_lw_d', 0), kx, HORIZON_P + 56, 2.55, { alpha: 0.88, phase: 1.8 });

  const hbSpr = sprites.get('heartbreak', 0);
  if (hbSpr) {
    const hbY = HORIZON_P + 54;
    const hbGlow = ctx.createRadialGradient(cx, hbY, 2, cx, hbY, 34);
    hbGlow.addColorStop(0.0, 'rgba(255, 36, 72, 0.64)');
    hbGlow.addColorStop(0.5, 'rgba(255, 24, 64, 0.22)');
    hbGlow.addColorStop(1.0, 'rgba(255, 24, 64, 0)');
    ctx.fillStyle = hbGlow;
    ctx.fillRect(cx - 34, hbY - 34, 68, 68);
    drawSpr(ctx, hbSpr, cx, hbY, 1.58, { alpha: 0.92 });
  }

  // 3. HEROIC DARK-WORLD CENTERPIECE ABOVE HORIZON!
  const nHalo = ctx.createRadialGradient(nx, ny, 8, nx, ny, 86);
  nHalo.addColorStop(0.0, 'rgba(255, 255, 255, 0.78)');
  nHalo.addColorStop(0.45, 'rgba(184, 238, 255, 0.34)');
  nHalo.addColorStop(1.0, 'rgba(184, 238, 255, 0)');
  ctx.fillStyle = nHalo;
  ctx.fillRect(nx - 86, ny - 86, 172, 172);

  const flakeSpr = sprites.get('icespell_flake');
  if (flakeSpr) {
    drawSpr(ctx, flakeSpr, nx, ny + 2, 2.05, { alpha: 0.36, rot: 0.26 });
  }

  // Crisp single-pass feathered pixel angel wings (clean separation from central SOUL!)
  drawPixelAngelWings(ctx, nx, ny + 3, 1.0, -4, 0.96, 0.74);

  // Official Dark-World Noelle levitating / spell-casting
  drawSpr(ctx, sprites.get('noelle_spell_sp', 0), nx, ny, 2.28);

  // Soft cool-cyan rim aura behind Kris
  const kHalo = ctx.createRadialGradient(kx, ky, 6, kx, ky, 68);
  kHalo.addColorStop(0.0, 'rgba(220, 248, 255, 0.66)');
  kHalo.addColorStop(0.55, 'rgba(130, 214, 255, 0.24)');
  kHalo.addColorStop(1.0, 'rgba(130, 214, 255, 0)');
  ctx.fillStyle = kHalo;
  ctx.fillRect(kx - 68, ky - 68, 136, 136);

  // Official Dark-World Kris (kris_battle[3] flipped left)
  drawSpr(ctx, sprites.get('kris_battle', 3), kx, ky, 2.52, { flipX: true });

  // Delicate pixel starlight & blush-petal arc linking Noelle and Kris across the glowing SOUL
  for (let i = 0; i < 14; i++) {
    const f = i / 13;
    const px = Math.round(lerp(nx + 28, kx - 28, f));
    const py = Math.round(lerp(ny - 4, ky - 8, f) - Math.sin(f * Math.PI) * 16 + Math.sin(i * 1.6) * 2.5);
    ctx.fillStyle = i % 3 === 0 ? '#ffc4de' : i % 3 === 1 ? '#ccf4ff' : '#ffffff';
    ctx.fillRect(px, py, i % 2 === 0 ? 3 : 2, i % 2 === 0 ? 3 : 2);
  }

  // Fiercely Glowing Official Pixel Crimson SOUL Heart dead-center in open Forever Blue sky!
  drawGlowingSoul(ctx, sprites.get('heart', 0), cx, 174, 1.44, 0.72, 1.0);

  // Crisp rising snow & blush-rose pixel motes
  for (let i = 0; i < 44; i++) {
    const sx = Math.floor(hash2(i, 101) * CPW);
    const sy = Math.floor(hash2(i, 107) * (HORIZON_P - 6));
    const isPetal = i % 5 === 0;
    ctx.fillStyle = isPetal ? 'rgba(255, 186, 214, 0.80)' : 'rgba(255, 255, 255, 0.86)';
    const sz = isPetal ? 3 : (i % 3 === 0 ? 2 : 1);
    ctx.fillRect(sx, sy, sz, sz);
  }

  return cv;
}

// Native 1920x1440 Typography & Authentic DELTARUNE UI Layer (STRICTLY ZERO '//' SYMBOLS!)
function drawCoverTypography(ctx, sprites) {
  ctx.save();

  // Gentle top-sky depth gradient so title pops effortlessly even at tiny 4:3 feed thumbnail size
  const topGrad = ctx.createLinearGradient(0, 0, 0, 380);
  topGrad.addColorStop(0.0, 'rgba(4, 24, 96, 0.56)');
  topGrad.addColorStop(0.55, 'rgba(6, 36, 128, 0.24)');
  topGrad.addColorStop(1.0, 'rgba(6, 36, 128, 0)');
  ctx.fillStyle = topGrad;
  ctx.fillRect(0, 0, W, 380);

  // Subtle cohesive movie-poster edge vignette
  const vig = ctx.createRadialGradient(W / 2, H * 0.48, H * 0.36, W / 2, H * 0.5, W * 0.72);
  vig.addColorStop(0.0, 'rgba(4, 14, 52, 0)');
  vig.addColorStop(1.0, 'rgba(4, 12, 48, 0.34)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, W, H);

  const cx = W / 2;

  // 1. Clean tracked uppercase pixel kicker (ZERO slashes!)
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '400 24px "PressStart2P", monospace';
  const kicker = 'DELTARUNE   WEIRD & SWORD ROUTE';
  ctx.lineWidth = 7;
  ctx.strokeStyle = 'rgba(5, 22, 78, 0.92)';
  ctx.strokeText(kicker, cx, 108);
  ctx.fillStyle = '#ccf4ff';
  ctx.fillText(kicker, cx, 108);

  // 2. Grand Iconic Hero Title: "Skies Forever Blue"
  ctx.font = 'italic 700 162px "CormorantGaramond", Georgia, serif';
  const title = 'Skies Forever Blue';

  ctx.save();
  ctx.shadowColor = 'rgba(130, 226, 255, 0.88)';
  ctx.shadowBlur = 38;
  ctx.fillStyle = 'rgba(255, 255, 255, 0.35)';
  ctx.fillText(title, cx, 224);
  ctx.restore();

  ctx.save();
  ctx.shadowColor = 'rgba(5, 22, 84, 0.94)';
  ctx.shadowBlur = 20;
  ctx.shadowOffsetX = 0;
  ctx.shadowOffsetY = 7;
  ctx.lineWidth = 11;
  ctx.lineJoin = 'round';
  ctx.strokeStyle = '#0a2b78';
  ctx.strokeText(title, cx, 224);
  ctx.restore();

  const tg = ctx.createLinearGradient(0, 148, 0, 286);
  tg.addColorStop(0.0, '#ffffff');
  tg.addColorStop(0.68, '#f4fcff');
  tg.addColorStop(1.0, '#c8eeff');
  ctx.fillStyle = tg;
  ctx.fillText(title, cx, 224);

  // 3. Delicate horizontal hairline + crimson pixel diamond accent
  const ruleY = 304;
  const ruleW = 540;
  const rg = ctx.createLinearGradient(cx - ruleW / 2, ruleY, cx + ruleW / 2, ruleY);
  rg.addColorStop(0.0, 'rgba(200, 242, 255, 0)');
  rg.addColorStop(0.25, 'rgba(220, 248, 255, 0.85)');
  rg.addColorStop(0.5, 'rgba(255, 255, 255, 1.0)');
  rg.addColorStop(0.75, 'rgba(220, 248, 255, 0.85)');
  rg.addColorStop(1.0, 'rgba(200, 242, 255, 0)');
  ctx.fillStyle = rg;
  ctx.fillRect(cx - ruleW / 2, ruleY - 1, ruleW, 3);

  ctx.save();
  ctx.translate(cx, ruleY);
  ctx.rotate(Math.PI / 4);
  ctx.fillStyle = '#0a2870';
  ctx.fillRect(-10, -10, 20, 20);
  ctx.fillStyle = '#ff2244';
  ctx.fillRect(-7, -7, 14, 14);
  ctx.restore();

  // --- BOTTOM-LEFT: AUTHENTIC MINI DELTARUNE CHOICE BOX ---
  const bx = 56;
  const by = H - 178;
  const bw = 336;
  const bh = 114;

  ctx.save();
  ctx.shadowColor = 'rgba(255, 32, 64, 0.36)';
  ctx.shadowBlur = 24;
  ctx.fillStyle = 'rgba(0, 0, 0, 0.90)';
  ctx.fillRect(bx, by, bw, bh);
  ctx.restore();

  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 5;
  ctx.strokeRect(bx + 2, by + 2, bw - 4, bh - 4);
  ctx.strokeStyle = 'rgba(255, 42, 74, 0.72)';
  ctx.lineWidth = 2;
  ctx.strokeRect(bx + 10, by + 10, bw - 20, bh - 20);

  const heartSpr = sprites.get('heart', 0);
  if (heartSpr) {
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(heartSpr, bx + 28, by + 25, 32, 32);
    ctx.restore();
  }

  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.font = '400 24px "PressStart2P", monospace';
  ctx.fillStyle = '#fff042';
  ctx.fillText('Proceed', bx + 78, by + 43);
  ctx.fillStyle = '#e6f6ff';
  ctx.fillText('Side B', bx + 78, by + 82);

  ctx.restore();
}

async function init() {
  try {
    await document.fonts.ready;
    const manifestResp = await fetch('/src/assetManifest.json');
    const fullManifest = await manifestResp.json();
    const subset = {};
    for (const k of NEEDED_KEYS) {
      if (fullManifest[k]) subset[k] = fullManifest[k];
    }
    const sprites = new SpriteBank();
    await sprites.loadAll(subset, '/assets');

    const bgPixel = renderBackPixelLayer();
    const threeCanvas = renderThreeLayer(sprites);
    const heroPixel = renderHeroPixelLayer(sprites);

    const outCanvas = document.getElementById('cover');
    const ctx = outCanvas.getContext('2d');

    window.renderCover = (withText = true) => {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, W, H);

      // 1. Crisp 4x NearestFilter Back Pixel Layer (480x360 -> 1920x1440)
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(bgPixel, 0, 0, W, H);

      // 2. Real Three.js 3D Monoliths ABOVE horizon
      const horizonY = HORIZON_P * 4; // y = 944
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, W, horizonY + 2);
      ctx.clip();
      ctx.imageSmoothingEnabled = true;
      ctx.drawImage(threeCanvas, 0, 0, W, H);
      ctx.restore();

      // 3. Silky Wave-Refracted Reflection of 3D Monoliths INSIDE Cobalt Mirror Lake
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, horizonY + 2, W, H - horizonY - 2);
      ctx.clip();
      const maxReflH = H - horizonY;
      const stripH = 4;
      for (let dy = 0; dy < maxReflH; dy += stripH) {
        const srcY = horizonY - dy - stripH;
        if (srcY < 0) break;
        const frac = dy / maxReflH;
        const wave = Math.round(Math.sin(dy * 0.12) * (1.8 + frac * 4.5));
        ctx.globalAlpha = 0.28 * (1 - frac * 0.62);
        ctx.save();
        ctx.translate(wave, horizonY + dy + stripH);
        ctx.scale(1, -1);
        ctx.drawImage(threeCanvas, 0, srcY, W, stripH, 0, 0, W, stripH);
        ctx.restore();
      }
      ctx.restore();

      // 4. Crisp 4x NearestFilter Foreground Hero Pixel Layer
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(heroPixel, 0, 0, W, H);

      // 5. Optional Native 1920x1440 Typography & DELTARUNE Choice Box
      if (withText) {
        ctx.imageSmoothingEnabled = true;
        drawCoverTypography(ctx, sprites);
      }
      return true;
    };

    window.renderCover(true);
    window.__READY__ = true;
  } catch (err) {
    console.error(err);
    window.__INIT_ERROR__ = err.message || String(err);
  }
}

init();
