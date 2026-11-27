// Master timeline router connecting ThreeStage + Crisp Pixel Canvas2D + Full-Res Overlay Canvas2D
import {
  FPS, PW, PH,
  setAudioFeatures, getAudio, getWhiteFlash, getBlackFade, getWideFactor,
} from './core.js';
import { SpriteBank } from './sprites.js';
import { ThreeStage } from './threeStage.js';
import {
  renderOpeningBoss,
  renderHilltopScene,
  renderNeighborsScene,
  renderAct1Memories,
  renderLakeAndHall,
} from './scenes/act1.js';
import { renderIntermission, renderClimaxShatter } from './scenes/act2.js';
import {
  renderAct2Memories,
  renderLakeInversion,
  renderConfessionCloseup,
  renderCreditsAndEpilogue,
} from './scenes/act3.js';
import { renderMasterLyrics } from './lyrics.js';

const params = new URLSearchParams(window.location.search);
const OUT_W = parseInt(params.get('w') || '1280', 10);
const OUT_H = parseInt(params.get('h') || '720', 10);

const glCanvas = document.getElementById('stage');
glCanvas.width = OUT_W;
glCanvas.height = OUT_H;

const pixelCanvas = document.createElement('canvas');
pixelCanvas.width = PW;
pixelCanvas.height = PH;
const pctx = pixelCanvas.getContext('2d', { alpha: true });
pctx.imageSmoothingEnabled = false;

const overlayCanvas = document.createElement('canvas');
overlayCanvas.width = OUT_W;
overlayCanvas.height = OUT_H;
const octx = overlayCanvas.getContext('2d', { alpha: true });

const stage = new ThreeStage(glCanvas, OUT_W, OUT_H);
stage.bindCanvases(pixelCanvas, overlayCanvas);

const sprites = new SpriteBank();

async function init() {
  // Ensure all external pixel & calligraphy fonts are completely loaded before rendering frame 0!
  await document.fonts.ready;
  await Promise.all([
    document.fonts.load('12px "PressStart2P"'),
    document.fonts.load('48px "GreatVibes"'),
    document.fonts.load('700 28px "PixelifySans"'),
    document.fonts.load('600 italic 48px "CormorantGaramond"'),
  ]);

  const [manifest, audioFeatures] = await Promise.all([
    fetch('/src/assetManifest.json').then((r) => r.json()),
    fetch('/analysis/audio_features.json').then((r) => r.json()),
  ]);
  setAudioFeatures(audioFeatures);
  await sprites.loadAll(manifest, '/assets');

  window.renderFrame = function renderFrame(frameIdx) {
    const t = frameIdx / FPS;
    const audio = getAudio(frameIdx);

    // Clear both 2D layers cleanly each frame
    pctx.setTransform(1, 0, 0, 1, 0, 0);
    pctx.imageSmoothingEnabled = false;
    pctx.clearRect(0, 0, PW, PH);

    octx.setTransform(1, 0, 0, 1, 0, 0);
    octx.clearRect(0, 0, OUT_W, OUT_H);

    let post = {
      threeBlend: 0,
      crt: 0,
      glitch: 0,
      chromatic: 0,
      vignette: 0.12,
      redTint: 0,
    };

    // Route strictly to the exact Skies Forever Blue MV timeline!
    if (t < 4.5) {
      renderOpeningBoss(pctx, octx, OUT_W, OUT_H, t, sprites, audio);
      post.vignette = 0.0;
    } else if (t < 5.53) {
      pctx.fillStyle = '#000000';
      pctx.fillRect(0, 0, PW, PH);
    } else if (t < 32.15) {
      renderHilltopScene(pctx, octx, OUT_W, OUT_H, t, sprites, audio, 'intro');
      post.vignette = 0.08;
    } else if (t < 56.2) {
      renderNeighborsScene(pctx, octx, OUT_W, OUT_H, t, sprites, audio, false);
      post.vignette = 0.08;
    } else if (t < 80.85) {
      renderAct1Memories(pctx, octx, OUT_W, OUT_H, t, sprites, audio);
      post.vignette = 0.22;
      post.chromatic = t > 74.8 ? 0.22 : 0.05;
    } else if (t < 102.5) {
      renderLakeAndHall(pctx, octx, OUT_W, OUT_H, t, sprites, audio);
      post.vignette = 0.18;
    } else if (t < 127.8) {
      renderHilltopScene(pctx, octx, OUT_W, OUT_H, t, sprites, audio, 'reprise');
      post.vignette = 0.14;
    } else if (t < 154.95) {
      const p2 = renderIntermission(pctx, octx, OUT_W, OUT_H, t, sprites, audio, stage);
      Object.assign(post, p2);
    } else if (t < 181.55) {
      const p2 = renderClimaxShatter(pctx, octx, OUT_W, OUT_H, t, sprites, audio, stage);
      Object.assign(post, p2);
    } else if (t < 192.6) {
      renderNeighborsScene(pctx, octx, OUT_W, OUT_H, t, sprites, audio, true);
      post.vignette = 0.14;
      post.chromatic = 0.1;
    } else if (t < 216.6) {
      renderAct2Memories(pctx, octx, OUT_W, OUT_H, t, sprites, audio);
      post.vignette = 0.16;
      post.chromatic = 0.06;
    } else if (t < 229.2) {
      const p2 = renderLakeInversion(pctx, octx, OUT_W, OUT_H, t, sprites, audio, stage);
      Object.assign(post, p2);
    } else if (t < 241.77) {
      renderHilltopScene(pctx, octx, OUT_W, OUT_H, t, sprites, audio, 'finale');
      post.vignette = 0.08;
    } else if (t < 254.37) {
      renderConfessionCloseup(pctx, octx, OUT_W, OUT_H, t, sprites, audio);
      post.vignette = 0.06;
    } else if (t < 256.5) {
      pctx.fillStyle = '#000000';
      pctx.fillRect(0, 0, PW, PH);
    } else {
      const p2 = renderCreditsAndEpilogue(pctx, octx, OUT_W, OUT_H, t, sprites, audio);
      Object.assign(post, p2);
    }

    // Master precision-timed vocal lyrics overlay (scene-aware, zero dialogue box collisions!)
    renderMasterLyrics(octx, OUT_W, OUT_H, t, audio);

    const whiteFlash = getWhiteFlash(t);
    const blackFade = post.blackFade !== undefined ? post.blackFade : getBlackFade(t);
    const wideFactor = getWideFactor(t);

    stage.composite({
      ...post,
      time: t,
      wideFactor,
      whiteFlash,
      blackFade,
    });
  };

  // Render frame 0 once as warmup
  window.renderFrame(0);
  window.__READY__ = true;
}

window.__READY_PROMISE__ = init().catch((err) => {
  console.error('INIT FAILED:', err);
  window.__INIT_ERROR__ = String(err);
});
