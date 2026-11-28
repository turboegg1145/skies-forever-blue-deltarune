// ACT III Scenes (03:12.5 - 04:53.0) — POLISHED ART-DIRECTED EDITION!
// Rewritten Sunset Memories -> Empowered Angelic Wings & Proceed -> Ch5 Lake Submersion (50-frame LW20W)
// -> Organic Foaming Splash -> Three.js 3D Sky Inversion Spiral -> Sculpted Sunlit Confession Close-Up
// -> 1:1 Empty File Select, Crisp Credits & Insert Chapter 7 Side B!
import {
  PW, PH, SQ_X, SQ_W, SQ_H,
  clamp, lerp, smoothstep, easeOutCubic, easeInOutCubic, range01,
  hash2, mixColor, rgb,
  drawSpr, drawDialogueBox, drawChoiceBox, drawOverlayLyric,
  drawPixelCloud, drawPixelMountains, drawGlitchBorder, drawSnowParticles, drawGlowingSoul,
} from '../core.js';
import { renderFileSelectScreen } from './act2.js';

// ============================================================================
// SCENE 10 & 11: ACT II REWRITTEN MEMORIES (03:12.5 - 03:36.8, FULL 16:9!)
// ============================================================================
export function renderAct2Memories(ctx, octx, W, H, t, sprites, audio) {
  const pulse = audio.beatPulse;

  if (t < 205.2) {
    // --- REWRITTEN MEMORY A: SEAMLESS SIDE-VIEW CH5 SUNSET LAKE & BEACH PANORAMA (03:12.5 - 03:25.2) ---
    const p = range01(t, 192.5, 205.0);
    const panX = lerp(-24, 28, easeInOutCubic(p));

    // Expansive pastel cerulean -> lavender -> warm peach-gold sunset sky!
    const sg = ctx.createLinearGradient(0, 0, 0, 186);
    sg.addColorStop(0, '#1e76eb');
    sg.addColorStop(0.38, '#66b2ff');
    sg.addColorStop(0.72, '#ffb8a6');
    sg.addColorStop(1, '#ffe4a8');
    ctx.fillStyle = sg;
    ctx.fillRect(0, 0, PW, 188);

    // Sunlit drifting apricot-rose pastel clouds in the upper sky
    drawPixelCloud(ctx, 46 + t * 4.5, 24, 102, 26, '#fff8f2', '#ffd0da');
    drawPixelCloud(ctx, 386 + t * 3.6, 20, 118, 28, '#fff8f2', '#ffd0da');
    drawPixelCloud(ctx, 214 + t * 3.9, 58, 86, 22, '#fff5ec', '#ffc4d2');
    drawPixelCloud(ctx, 518 + t * 3.2, 68, 76, 20, '#fff2e8', '#ffb8c8');

    // Radiant golden setting sun resting low on the lake horizon directly behind Kris & Noelle!
    const sunX = PW / 2 - panX * 0.25;
    const sunY = 166;
    const sunG = ctx.createRadialGradient(sunX, sunY, 10, sunX, sunY, 215);
    sunG.addColorStop(0, 'rgba(255, 253, 228, 0.98)');
    sunG.addColorStop(0.28, 'rgba(255, 206, 138, 0.68)');
    sunG.addColorStop(0.62, 'rgba(255, 134, 128, 0.28)');
    sunG.addColorStop(1, 'rgba(255, 100, 120, 0)');
    ctx.fillStyle = sunG;
    ctx.fillRect(0, 0, PW, 240);
    // Crisp stepped pixel sun disk
    ctx.fillStyle = '#fffce0';
    ctx.beginPath();
    ctx.arc(sunX, sunY, 30, 0, Math.PI * 2);
    ctx.fill();

    // Distant twilight mountains on the far side of Hometown's lake
    drawPixelMountains(ctx, 176, PW, -panX * 0.18, {
      peakDark: '#4f2854',
      peakMid: '#7c3d68',
      peakLight: '#e08a7e',
      snowCap: '#ffe8d0',
    });

    // Natural stepped pointed pine treeline hugging the far lake shore!
    for (let tx = -12; tx < PW + 24; tx += 14) {
      const idx = Math.round(tx / 14);
      const th = 10 + Math.round(hash2(idx, 19) * 14);
      const sx = Math.round(tx - panX * 0.24);
      const col = idx % 2 === 0 ? '#36183c' : '#4a1f48';
      ctx.fillStyle = col;
      // Layered pointed pine tiers (natural lakeside conifers, never flat boxes!)
      ctx.fillRect(sx - 6, 176 - Math.round(th * 0.45), 12, Math.round(th * 0.45) + 2);
      ctx.fillRect(sx - 4, 176 - Math.round(th * 0.78), 8, Math.round(th * 0.4));
      ctx.fillRect(sx - 2, 176 - th, 4, Math.round(th * 0.35));
    }

    // Wide Shimmering Sunset Lake (y = 176 .. 264) reflecting the setting sun & pastel sky!
    const waterTop = 176;
    const waterBot = 266;
    const wg = ctx.createLinearGradient(0, waterTop, 0, waterBot);
    wg.addColorStop(0, '#ffae82');
    wg.addColorStop(0.28, '#e8767e');
    wg.addColorStop(0.65, '#9e436c');
    wg.addColorStop(1, '#582246');
    ctx.fillStyle = wg;
    ctx.fillRect(0, waterTop, PW, waterBot - waterTop);

    // Horizon backlit bright mist ribbon
    ctx.fillStyle = 'rgba(255, 244, 210, 0.55)';
    ctx.fillRect(0, waterTop, PW, 4);

    // Sparkling golden pixel sun-path rippling straight down the lake center!
    for (let y = waterTop + 6; y < waterBot - 4; y += 4) {
      const frac = (y - waterTop) / (waterBot - waterTop);
      const wave = Math.round(Math.sin(t * 4.5 + y * 0.26) * (6 + frac * 10));
      const sw = Math.round(34 + (1 - frac) * 14 + Math.cos(t * 3.2 + y * 0.19) * 8);
      ctx.fillStyle = frac < 0.45 ? 'rgba(255, 250, 212, 0.76)' : 'rgba(255, 218, 168, 0.52)';
      ctx.fillRect(Math.round(sunX - sw + wave), y, sw * 2, 2);
    }
    // Soft ambient horizontal sunset wave glints across the wide lake
    ctx.fillStyle = 'rgba(255, 214, 188, 0.36)';
    for (let i = 0; i < 20; i++) {
      const rx = (((i * 67 + Math.floor(t * 14) * (i % 2 === 0 ? 1 : -1)) % PW) + PW) % PW;
      const ry = waterTop + 10 + (i % 7) * 11;
      ctx.fillRect(rx, ry, 18 + (i % 4) * 10, 2);
    }

    // Gently curving Foreground Sunset Beach Shoreline (y = 256 .. 360) with soft pixel surf foam!
    const shoreBg = ctx.createLinearGradient(0, 256, 0, PH);
    shoreBg.addColorStop(0, '#c4605c');
    shoreBg.addColorStop(0.35, '#963b48');
    shoreBg.addColorStop(1, '#4a182c');
    ctx.fillStyle = shoreBg;
    ctx.fillRect(0, 260, PW, PH - 260);

    // Organic stepped pixel shoreline curve & lapping pale peach-white surf foam!
    const surfPhase = Math.sin(t * 2.4) * 3;
    for (let x = 0; x < PW; x += 6) {
      const curveY = Math.round(258 + Math.sin((x + panX * 0.6) * 0.014) * 7 + Math.cos(x * 0.032) * 3);
      ctx.fillStyle = '#c4605c';
      ctx.fillRect(x, curveY, 6, 18);
      // Wet glossy golden-amber tide rim
      ctx.fillStyle = '#e89678';
      ctx.fillRect(x, curveY - 2, 6, 4);
      // Animated delicate white-peach foam lip
      const foamY = Math.round(curveY - 3 + surfPhase * 0.5);
      ctx.fillStyle = '#ffeae0';
      ctx.fillRect(x, foamY, 6, 2);
    }

    // Subtle warm sunlit beach pebbles & wet sand reflections
    for (let i = 0; i < 18; i++) {
      const px = Math.round(((hash2(i, 41) * (PW + 60) - panX * 0.8) % (PW + 60) + (PW + 60)) % (PW + 60) - 30);
      const py = 276 + Math.floor(hash2(i, 77) * 70);
      ctx.fillStyle = i % 2 === 0 ? '#74293b' : '#b85c5c';
      ctx.fillRect(px, py, 5 + (i % 3) * 2, 3);
    }

    // Centerpiece: Authentic Ch5 Backlit Beach Cutscene Sprites — Noelle beaming, laughing, taking Kris's hands!
    // Positioned cleanly right against the glowing golden sunset water reflection so their golden rim-light POPS!
    const bob = Math.round(pulse * 1.8);
    let pairSpr;
    if (p < 0.36) {
      pairSpr = sprites.get('kris_noelle_beach', Math.floor(t * 5));
    } else if (p < 0.70) {
      pairSpr = sprites.get('noelle_kris_hang_laugh', Math.floor(t * 6));
    } else {
      const tf = Math.min(5, Math.floor(range01(p, 0.70, 0.95) * 6));
      pairSpr = sprites.get('noelle_kris_take_hands', tf);
    }

    const heroX = PW / 2 - panX * 0.28;
    const heroY = 224 - bob;

    // Warm backlit golden-ivory halo behind their silhouettes (blending with the setting sun!)
    const hGlow = ctx.createRadialGradient(heroX, heroY - 6, 12, heroX, heroY - 6, 118);
    hGlow.addColorStop(0, 'rgba(255, 248, 212, 0.72)');
    hGlow.addColorStop(0.45, 'rgba(255, 198, 146, 0.34)');
    hGlow.addColorStop(1, 'rgba(255, 140, 130, 0)');
    ctx.fillStyle = hGlow;
    ctx.fillRect(heroX - 118, heroY - 124, 236, 236);

    // Soft grounded twilight shadow on the wet sand beneath their feet
    ctx.fillStyle = 'rgba(42, 12, 28, 0.45)';
    ctx.beginPath();
    ctx.ellipse(heroX, heroY + 62, 52, 8, 0, 0, Math.PI * 2);
    ctx.fill();

    drawSpr(ctx, pairSpr, heroX, heroY, 3.0);

    // Warm golden motes & rose petals drifting upward in the sunset breeze
    drawSnowParticles(ctx, t, 42, { color: '#fff4d8', speedY: -18, windX: 28, size: 2, alpha: 0.84 });
    drawSnowParticles(ctx, t, 18, { color: '#ffa8c4', speedY: 12, windX: 24, size: 3, alpha: 0.65, seed: 91 });

    // Lyrics now rendered cleanly by unified master lyrics engine (src/lyrics.js)
  } else {
    // --- REWRITTEN MEMORY B: "FEELINGS FLOWING OUT ACROSS THE SCREEN" (03:25.2 - 03:36.8) ---
    // Dramatic low-angle Forever Blue sky-promontory: Kris actively leans & reaches out (kris_hug)
    // at matching scale toward winged Noelle framed by a rotating official rosering halo!
    const p = range01(t, 205.2, 216.2);
    const ep = easeInOutCubic(p);

    // Sweeping cerulean -> cyan -> sunlit apricot-gold horizon sky
    const sg = ctx.createLinearGradient(0, 0, 0, PH);
    sg.addColorStop(0, '#0f6ee8');
    sg.addColorStop(0.48, '#4ec0ff');
    sg.addColorStop(0.82, '#c8ecff');
    sg.addColorStop(1, '#ffdcc6');
    ctx.fillStyle = sg;
    ctx.fillRect(0, 0, PW, PH);

    // Dramatic slanted golden-white sunbeams streaming from upper-left across the open sky
    ctx.save();
    for (let i = 0; i < 6; i++) {
      const rx = -30 + i * 112 + Math.sin(t * 0.7 + i) * 10;
      const rw = 26 + (i % 3) * 16;
      const beamG = ctx.createLinearGradient(rx, 0, rx + 110, PH);
      beamG.addColorStop(0, 'rgba(255, 253, 232, 0.22)');
      beamG.addColorStop(0.65, 'rgba(220, 245, 255, 0.08)');
      beamG.addColorStop(1, 'rgba(220, 245, 255, 0)');
      ctx.fillStyle = beamG;
      ctx.beginPath();
      ctx.moveTo(rx, 0);
      ctx.lineTo(rx + rw, 0);
      ctx.lineTo(rx + rw + 128, PH);
      ctx.lineTo(rx + 128, PH);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();

    // Distant snow-capped alpine horizon far below the cloud sea
    drawPixelMountains(ctx, 306, PW, 36 - p * 44, {
      peakDark: '#4a80cc',
      peakMid: '#72b0ea',
      peakLight: '#bfe2ff',
      snowCap: '#f2faff',
    });

    // Far-layer sunlit clouds drifting gracefully behind the cliff & mountains
    for (let i = 0; i < 8; i++) {
      const cx = ((i * 118 + t * (12 + (i % 3) * 5)) % (PW + 160)) - 80;
      const cy = 28 + (i % 4) * 68;
      drawPixelCloud(ctx, cx, cy, 84 + (i % 3) * 24, 24, '#ffffff', '#bde8ff');
    }

    // Compact, sculptural sunlit rocky promontory on the LOWER-RIGHT (leaving 70% of frame as open sky!)
    const cliffShiftX = Math.round(lerp(14, -8, ep));
    const step = 4;
    for (let y = 224; y < PH; y += step) {
      const dy = y - 224;
      const edgeX = Math.round(362 + cliffShiftX - dy * 0.36 + Math.sin(dy * 0.12) * 8);
      // Warm coral-terracotta cliff body on right
      const tone = dy < 36 ? '#de7e6c' : dy < 84 ? '#c6625e' : '#9c4452';
      ctx.fillStyle = tone;
      ctx.fillRect(edgeX, y, PW - edgeX, step);
      // Crisp shadowed left cliff bevel facing the sky drop
      const shadowW = 28 + Math.round(Math.cos(dy * 0.09) * 10);
      ctx.fillStyle = '#6e2e4c';
      ctx.fillRect(edgeX, y, shadowW, step);
      // Deep twilight indigo rim silhouette along drop edge
      ctx.fillStyle = '#3a183c';
      ctx.fillRect(edgeX, y, 8, step);
    }
    // Natural stepped strata highlights across the right rock face
    for (let i = 0; i < 14; i++) {
      const ry = 238 + Math.floor(hash2(i, 17) * 108);
      const minX = Math.round(378 + cliffShiftX - (ry - 224) * 0.32);
      const rx = minX + Math.floor(hash2(i, 31) * Math.max(24, PW - minX - 44));
      const rw = 22 + Math.floor(hash2(i, 53) * 44);
      ctx.fillStyle = i % 2 === 0 ? '#f0a288' : '#80344e';
      ctx.fillRect(rx, ry, rw, 4);
    }
    // Lush emerald pixel meadow crown along the top of the right promontory
    for (let x = 358 + cliffShiftX; x < PW; x += 6) {
      const gy = 220 + Math.round(Math.sin(x * 0.045) * 3);
      ctx.fillStyle = '#147a58';
      ctx.fillRect(x, gy + 5, 8, 9);
      ctx.fillStyle = '#24b882';
      ctx.fillRect(x, gy, 8, 7);
      ctx.fillStyle = '#6ef0b4';
      ctx.fillRect(x, gy - 2, 6, 4);
    }
    const cliffFlowers = [
      [442 + cliffShiftX, 216, '#ffe878'],
      [486 + cliffShiftX, 215, '#ff98c8'],
      [538 + cliffShiftX, 217, '#94e4ff'],
      [584 + cliffShiftX, 215, '#ffffff'],
    ];
    for (const [fx, fy, col] of cliffFlowers) {
      ctx.fillStyle = '#187050';
      ctx.fillRect(fx - 1, fy + 2, 3, 5);
      ctx.fillStyle = col;
      ctx.fillRect(fx - 3, fy - 3, 7, 7);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(fx - 1, fy - 1, 3, 3);
    }

    // Foreground drifting cloud wisp passing beneath the cliff overhang (kept well above bottom lyrics!)
    drawPixelCloud(ctx, 36 + p * 68, 258, 122, 28, '#ffffff', '#cdeeff');
    drawPixelCloud(ctx, 182 + p * 54, 282, 98, 22, '#f6fcff', '#b8e4ff');

    // === HEROIC CENTERPIECE: WINGED NOELLE IN SUNLIT SKY + KRIS REACHING OUT FROM THE EDGE ===
    const nx = lerp(218, 258, ep);
    const ny = lerp(152, 132, ep) + Math.sin(t * 3.1) * 4.5;

    // Radiant sunlit halo behind Noelle
    const wgHalo = ctx.createRadialGradient(nx, ny, 10, nx, ny, 118);
    wgHalo.addColorStop(0, 'rgba(255, 255, 245, 0.78)');
    wgHalo.addColorStop(0.45, 'rgba(175, 232, 255, 0.34)');
    wgHalo.addColorStop(1, 'rgba(175, 232, 255, 0)');
    ctx.fillStyle = wgHalo;
    ctx.fillRect(nx - 118, ny - 118, 236, 236);

    // Pure luminous crystal starburst halo rotating gently behind Noelle's sunlit wings!
    const flakeSpr = sprites.get('icespell_flake');
    if (flakeSpr) {
      drawSpr(ctx, flakeSpr, nx, ny + 2, lerp(2.0, 2.5, ep), {
        alpha: smoothstep(0.08, 0.35, p) * 0.34,
        rot: t * 0.45,
      });
    }

    // Smooth single-pass feathered pixel angel wings blooming & beating on the music!
    const wingOpen = easeOutCubic(clamp(0.28 + p * 0.95, 0, 1));
    const flap = Math.sin(t * 4.6) * 6.5;
    drawPixelAngelWings(ctx, nx, ny + 4, wingOpen, flap, 0.96, 0.92);

    // Matching 2.55x scale for BOTH Noelle and Kris!
    const heroScale = 2.55;
    const noelleSpr = p < 0.55
      ? sprites.get('noelle_spell', Math.floor(t * 8))
      : sprites.get('noelle_spell_sp', Math.floor(t * 7));
    drawSpr(ctx, noelleSpr, nx, ny, heroScale);

    // Kris leaning actively forward on the cliff edge with BOTH ARMS REACHING OUT toward Noelle (kris_hug flipped left!)
    const kx = lerp(418, 386, ep) + cliffShiftX * 0.5;
    const ky = 176 - Math.round(pulse * 1.5);
    const krisHugFrame = Math.min(3, Math.floor(smoothstep(0.06, 0.42, p) * 4));
    drawSpr(ctx, sprites.get('kris_hug', krisHugFrame), kx, ky, heroScale, { flipX: true });

    // Glowing red SOUL drifting forward from Kris's chest toward Noelle's outstretched hands!
    const soulX = lerp(kx - 16, (kx + nx) * 0.5 + 10, smoothstep(0.18, 0.85, p));
    const soulY = lerp(ky - 6, (ky + ny) * 0.5 - 6, smoothstep(0.18, 0.85, p)) + Math.sin(t * 5.2) * 3;
    drawGlowingSoul(ctx, sprites.get('heart', 0), soulX, soulY, 1.05, pulse, 0.92);

    // Luminous flowing stream of starlight rings, ice crystals & rose petals bridging their hands!
    for (let i = 0; i < 16; i++) {
      const f = ((i / 16 + t * 0.62) % 1);
      const px = lerp(nx + 28, kx - 26, f);
      const py = lerp(ny - 6, ky - 8, f) - Math.sin(f * Math.PI) * 26 + Math.sin(t * 6.5 + i * 1.3) * 4;
      const sz = f > 0.25 && f < 0.75 ? 4 : 3;
      ctx.fillStyle = i % 3 === 0 ? '#ffc2dc' : i % 3 === 1 ? '#b8f0ff' : '#ffffff';
      ctx.fillRect(Math.round(px), Math.round(py), sz, sz);
    }
    const ringSp = sprites.get('ring_p2', Math.floor(t * 10));
    if (ringSp) {
      drawSpr(ctx, ringSp, (nx + kx) * 0.5, (ny + ky) * 0.5 - 12, 1.35 + pulse * 0.15, { alpha: 0.78 });
    }

    // Wind-blown luminous snow & rose petals sweeping diagonally upward across the sky!
    drawSnowParticles(ctx, t, 54, { color: '#ffffff', speedY: -28, windX: 44, size: 2, alpha: 0.86 });
    drawSnowParticles(ctx, t, 18, { color: '#ffb8d6', speedY: -16, windX: 34, size: 3, alpha: 0.65, seed: 73 });

    // Phase 2 Escalation (210.4 - 216.0: "...screen until the battery runs dry~~~~!"):
    // Crisp corner brackets of the original 1:1 retro screen expanding & shattering outward as
    // translucent 8-bit Sword Route HERO_SWORD & White Cloak break free into the sunlit sky!
    if (t >= 210.4) {
      const bp = range01(t, 210.4, 216.0);
      const bezelA = Math.sin(clamp(bp, 0, 1) * Math.PI) * 0.76;
      const spread = easeOutCubic(bp) * 130;
      const lx = Math.round(SQ_X - spread);
      const rx = Math.round(SQ_X + SQ_W + spread);
      const len = 32;
      ctx.save();
      ctx.globalAlpha = bezelA;
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 3;
      ctx.beginPath();
      // Top-left & bottom-left shattering brackets
      ctx.moveTo(lx + len, 14); ctx.lineTo(lx, 14); ctx.lineTo(lx, 14 + len);
      ctx.moveTo(lx, PH - 14 - len); ctx.lineTo(lx, PH - 14); ctx.lineTo(lx + len, PH - 14);
      // Top-right & bottom-right shattering brackets
      ctx.moveTo(rx - len, 14); ctx.lineTo(rx, 14); ctx.lineTo(rx, 14 + len);
      ctx.moveTo(rx, PH - 14 - len); ctx.lineTo(rx, PH - 14); ctx.lineTo(rx - len, PH - 14);
      ctx.stroke();
      // Translucent Sword Route 8-bit echoes breaking free out of the glass shards!
      drawSpr(ctx, sprites.get('board_deer_r', Math.floor(t * 7)), nx - 64 - bp * 28, ny + 44 - bp * 16, 2.2, { alpha: bezelA * 0.82 });
      drawSpr(ctx, sprites.get('board_kris_l', Math.floor(t * 7)), kx + 64 + bp * 24, ky - 24 - bp * 14, 2.2, { alpha: bezelA * 0.82 });
      ctx.restore();
    }

    // Compact diegetic Ch5 Choice Box in upper-right: "Stop" -> crimson "Proceed",
    // then shatters & dissolves into blinding white light as the sustained final note peaks!
    if (p > 0.22) {
      const fadeIn = smoothstep(0.22, 0.38, p);
      const shatterP = smoothstep(0.76, 0.96, p);
      const forceProceed = p > 0.52;
      const jitterX = shatterP > 0 ? Math.round((hash2(Math.floor(t * 30), 7) - 0.5) * 8 * shatterP) : 0;
      const jitterY = shatterP > 0 ? Math.round((hash2(Math.floor(t * 30), 13) - 0.5) * 6 * shatterP) : 0;
      ctx.save();
      ctx.globalAlpha = fadeIn * (1 - shatterP * 0.85) * 0.95;
      drawChoiceBox(
        ctx,
        [forceProceed ? 'Proceed' : 'Stop', 'Proceed'],
        forceProceed ? 1 : 0,
        sprites.get('heart', 0),
        {
          x: 458 + jitterX, y: 22 + jitterY, w: 160, h: 62,
          fontSize: 9,
          borderColor: shatterP > 0.2 ? '#ffffff' : forceProceed ? '#ff4a68' : '#ffffff',
          highlightSelected: true,
        }
      );
      ctx.restore();
    }

    // Lyrics rendered cleanly by unified master lyrics engine (src/lyrics.js)
  }
}

// Solid, razor-crisp pixel-art feathered angel wings rendered via single-pass stepped polygons
// (ZERO vertical seams or double-blend lines even at translucent alpha!)
function drawPixelAngelWings(ctx, cx, cy, open, flapPx = 0, alphaMul = 1.0, scale = 1.0) {
  if (open <= 0.02) return;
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

  // Helper: trace a stepped staircase polygon across [iStart..iEnd) with topFn(i) & botFn(i) and fill ONCE!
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
  ctx.globalAlpha = clamp(open * alphaMul, 0, 1);

  for (const side of [-1, 1]) {
    ctx.save();
    ctx.scale(side, 1);
    const x0 = Math.round(10 * scale);

    // Pass 1: Soft sky-cyan pixel outer silhouette (1px/3px stepped halo around the entire wing)
    fillSteppedBand(x0 - p, 0, steps, (i) => topY[i] - p, (i) => botY[i] + p, '#8ad6ff');
    fillSteppedBand(x0 + p, 0, steps, (i) => topY[i] - p, (i) => botY[i] + p, '#8ad6ff');

    // Pass 2: Pure solid snow-white main wing canopy (single polygon fill = ZERO vertical stripes!)
    fillSteppedBand(x0, 0, steps, (i) => topY[i], (i) => botY[i], '#ffffff');

    // Pass 3: Delicate pale-sky lower plumage shade & soft blush-rose scalloped feather tips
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

// ============================================================================
// SCENE 12: ONE SINGLE CONTINUOUS CAMERA SHOT — MOONLIT PIER -> WATER PLUNGE ->
// SKY-REFLECTION OPTICAL ILLUSION -> IN-SHOT DARK-WORLD TRANSFORMATION ->
// SEAMLESS FINALE MEADOW TOUCHDOWN! (03:36.60 - 03:49.20, FULL 16:9!)
// ============================================================================
export function renderLakeInversion(ctx, octx, W, H, t, sprites, audio, stage) {
  const pulse = audio.beatPulse;
  const cx = PW / 2;

  // ==========================================================================
  // 1. CONTINUOUS UNIFIED CAMERA & OPTICAL-ILLUSION TIMELINE (ZERO HARD CUTS!)
  //   216.60 - 218.55: Moonlit wooden bridge over deep royal-cobalt lake reflecting stars & clouds
  //   218.55 - 219.45: True physical anticipation + parabolic jump arc over bridge rail -> feet-first splash!
  //   219.45 - 220.65: Velocity-matched continuous downward camera pan straight through waterline into lake!
  //   220.65 - 227.55: Same unbroken cobalt water-sky smoothly brightens -> azure -> Forever Blue!
  //                    (In-shot DELTARUNE Dark-World transformation on "I'll see blue SKY~~~!" at 224.2-225.5!)
  //   227.55 - 229.20: Exact Finale mountains/lake/pines/meadow glide up from bottom as they touch down!
  // ==========================================================================
  const panP = easeInOutCubic(range01(t, 219.45, 220.65));
  const panY = panP * 276;            // Smoothly scrolls pier & horizon cleanly off the top edge!
  const waterY0 = 192;
  const waterY = waterY0 - panY;      // 192 -> -84 (exits top cleanly at t ≈ 220.28)

  // Continuous sky-color evolution: midnight cobalt lake -> azure -> EXACT Finale Forever Blue (#1086f8/#4dbaff/#bcecff)
  const dayT = easeInOutCubic(range01(t, 222.20, 226.70));
  const cTop = mixColor([18, 22, 222], [16, 134, 248], dayT);
  const cMid = mixColor([22, 30, 234], [77, 186, 255], dayT);
  const cBot = mixColor([28, 44, 242], [188, 236, 255], dayT);

  // Cloud colors evolve in lockstep from deep cobalt-lake reflections into pure sunlit white clouds!
  const clTop = rgb(mixColor([68, 92, 228], [255, 255, 255], dayT));
  const clBot = rgb(mixColor([38, 52, 184], [186, 234, 255], dayT));

  // Smooth integrated upward cloud/star scroll (0 while on pier -> accelerates seamlessly on plunge -> decelerates on landing!)
  let skyScrollY = 0;
  if (t > 219.45) {
    const dt = t - 219.45;
    const speedIntegral = (u) => {
      const a = Math.min(u, 1.25);
      const b = clamp(u - 1.25, 0, 6.85);
      const c = Math.max(0, u - 8.10);
      return (a * a * 46) + (b * 124) + (c * 124 * Math.max(0, 1 - c * 0.32));
    };
    skyScrollY = speedIntegral(dt);
  }

  // --- LAYER 1: CONTINUOUS LAKE-WATER / INVERTED-SKY BACKDROP (fills entire frame seamlessly!) ---
  const bgG = ctx.createLinearGradient(0, 0, 0, PH);
  bgG.addColorStop(0, rgb(cTop));
  bgG.addColorStop(0.62, rgb(cMid));
  bgG.addColorStop(1, rgb(cBot));
  ctx.fillStyle = bgG;
  ctx.fillRect(0, 0, PW, PH);

  // Radiant sunlit sky glow blooming gently behind Kris & Noelle as daylight emerges
  if (dayT > 0.05) {
    const sunHalo = ctx.createRadialGradient(cx, 168, 12, cx, 168, 220);
    sunHalo.addColorStop(0, `rgba(255, 255, 246, ${(dayT * 0.42).toFixed(3)})`);
    sunHalo.addColorStop(0.55, `rgba(176, 234, 255, ${(dayT * 0.18).toFixed(3)})`);
    sunHalo.addColorStop(1, 'rgba(176, 234, 255, 0)');
    ctx.fillStyle = sunHalo;
    ctx.fillRect(0, 0, PW, PH);
  }

  // Twinkling pixel stars visible BOTH reflected in the cobalt lake (before plunge!) AND in the starry cobalt sky!
  const starAlpha = (1 - smoothstep(223.0, 225.2, t)) * 0.88;
  if (starAlpha > 0.02) {
    ctx.save();
    for (let i = 0; i < 48; i++) {
      const sx = Math.round(hash2(i, 17) * PW);
      const baseSy = hash2(i, 53) * (PH + 40);
      const sy = Math.round((((baseSy - skyScrollY * (0.25 + (i % 3) * 0.14)) % (PH + 40)) + (PH + 40)) % (PH + 40) - 20);
      if (sy < waterY + 2) continue;
      const tw = 0.45 + 0.55 * Math.sin(t * 5.2 + i * 1.7);
      ctx.fillStyle = i % 3 === 0
        ? `rgba(255, 255, 255, ${(starAlpha * tw).toFixed(3)})`
        : `rgba(146, 212, 255, ${(starAlpha * tw).toFixed(3)})`;
      const sz = i % 5 === 0 ? 3 : 2;
      ctx.fillRect(sx, sy, sz, sz);
      if (i % 9 === 0) {
        ctx.fillRect(sx - 2, sy + 1, 7, 1);
        ctx.fillRect(sx + 1, sy - 2, 1, 7);
      }
    }
    ctx.restore();
  }

  // Multi-layer crisp pixel clouds ALREADY gently reflected in the cobalt lake -> smoothly streaming UPWARD on plunge!
  const fallCloudAlpha = 1 - smoothstep(227.55, 228.65, t);
  if (fallCloudAlpha > 0.01) {
    ctx.save();
    ctx.globalAlpha = fallCloudAlpha;
    const cloudDefs = [
      { x: 42,  y: 238, w: 126, h: 26, pSpd: 0.48, drift: 4 },
      { x: 248, y: 286, w: 138, h: 28, pSpd: 0.45, drift: -3 },
      { x: 474, y: 246, w: 132, h: 26, pSpd: 0.50, drift: 5 },
      { x: 138, y: 360, w: 120, h: 24, pSpd: 0.46, drift: 4 },
      { x: 382, y: 394, w: 142, h: 28, pSpd: 0.44, drift: -4 },
      { x: 24,  y: 264, w: 108, h: 26, pSpd: 0.92, drift: 6 },
      { x: 486, y: 292, w: 118, h: 28, pSpd: 0.88, drift: -5 },
      { x: 184, y: 344, w: 98,  h: 24, pSpd: 0.95, drift: 5 },
      { x: 368, y: 228, w: 104, h: 24, pSpd: 0.86, drift: -4 },
      { x: 544, y: 386, w: 96,  h: 24, pSpd: 0.90, drift: 6 },
      { x: -16, y: 312, w: 112, h: 28, pSpd: 1.38, drift: 7 },
      { x: 516, y: 214, w: 116, h: 28, pSpd: 1.42, drift: -6 },
    ];
    const spanH = PH + 120;
    for (const c of cloudDefs) {
      const cxPos = (((c.x + (t - 216.6) * c.drift) % (PW + 160)) + (PW + 160)) % (PW + 160) - 80;
      const cyRaw = c.y - skyScrollY * c.pSpd;
      const cyPos = panP < 0.02
        ? c.y
        : ((((cyRaw + 60) % spanH) + spanH) % spanH) - 60;
      if (cyPos + c.h * 0.5 < waterY + 4) continue;
      drawPixelCloud(ctx, cxPos, cyPos, c.w, c.h, clTop, clBot);
    }
    ctx.restore();
  }

  // --- LAYER 2: UPPER MOONLIT NIGHT SKY & WOODEN BRIDGE (scrolls continuously UP & OFF TOP!) ---
  if (waterY > -36) {
    const reflAlpha = (1 - smoothstep(0.05, 0.72, panP)) * 0.90;
    if (reflAlpha > 0.02) {
      ctx.save();
      ctx.globalAlpha = reflAlpha;
      const moonReflG = ctx.createRadialGradient(cx, waterY + 28, 12, cx, waterY + 44, 138);
      moonReflG.addColorStop(0, 'rgba(235, 250, 255, 0.88)');
      moonReflG.addColorStop(0.45, 'rgba(142, 204, 255, 0.48)');
      moonReflG.addColorStop(1, 'rgba(20, 26, 224, 0)');
      ctx.fillStyle = moonReflG;
      ctx.fillRect(cx - 140, waterY, 280, 150);

      for (let ry = Math.max(0, Math.round(waterY + 4)); ry < Math.min(PH, Math.round(waterY + 106)); ry += 5) {
        const frac = (ry - waterY) / 106;
        const wave = Math.sin(t * 6.0 + ry * 0.24) * (5 + frac * 6);
        const sw = Math.round((48 + Math.sin(frac * Math.PI) * 18) * (1 - frac * 0.62));
        ctx.fillStyle = frac < 0.42 ? 'rgba(232, 248, 255, 0.80)' : 'rgba(128, 194, 255, 0.44)';
        ctx.fillRect(Math.round(cx - sw + wave), ry, sw * 2, 2);
      }
      ctx.restore();
    }

    if (waterY > 0) {
      const upSkyG = ctx.createLinearGradient(0, Math.min(0, waterY - 195), 0, waterY);
      upSkyG.addColorStop(0, '#0e12bc');
      upSkyG.addColorStop(0.60, '#1824e2');
      upSkyG.addColorStop(1, '#3054f0');
      ctx.fillStyle = upSkyG;
      ctx.fillRect(0, 0, PW, Math.ceil(waterY));

      ctx.fillStyle = 'rgba(180, 225, 255, 0.75)';
      for (let i = 0; i < 24; i++) {
        const sx = Math.round(hash2(i, 91) * PW);
        const sy = Math.round(waterY - 18 - hash2(i, 107) * 155);
        if (sy >= 0 && sy < waterY - 14) {
          ctx.fillRect(sx, sy, 2, 2);
        }
      }

      drawPixelCloud(ctx, 74 + (t - 216.6) * 3, waterY - 118, 108, 22, '#5a78e8', '#2a38a8');
      drawPixelCloud(ctx, 434 - (t - 216.6) * 2.5, waterY - 112, 114, 24, '#5a78e8', '#2a38a8');
      drawPixelCloud(ctx, 188 + (t - 216.6) * 2, waterY - 46, 86, 18, '#7294f2', '#384cc4');
      drawPixelCloud(ctx, 378 - (t - 216.6) * 2, waterY - 42, 92, 18, '#7294f2', '#384cc4');

      const moonY = waterY - 22;
      const moonG = ctx.createRadialGradient(cx, moonY, 8, cx, moonY, 122);
      moonG.addColorStop(0, 'rgba(255, 254, 242, 0.98)');
      moonG.addColorStop(0.36, 'rgba(218, 242, 255, 0.68)');
      moonG.addColorStop(0.72, 'rgba(100, 168, 255, 0.24)');
      moonG.addColorStop(1, 'rgba(24, 36, 226, 0)');
      ctx.fillStyle = moonG;
      ctx.fillRect(cx - 125, moonY - 125, 250, Math.min(250, waterY - (moonY - 125)));

      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, PW, Math.max(0, waterY));
      ctx.clip();
      ctx.fillStyle = '#fffef2';
      ctx.beginPath();
      ctx.arc(cx, moonY, 27, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      ctx.fillStyle = 'rgba(164, 222, 255, 0.72)';
      ctx.fillRect(0, Math.round(waterY - 2), PW, 3);
    }

    // Wooden Bridge Deck & Back Railing (drawn BEHIND Kris & Noelle so they leap cleanly off the front!)
    const pierY = Math.round(waterY - 10);
    ctx.fillStyle = '#220914';
    ctx.fillRect(0, pierY + 14, PW, 12);
    ctx.fillStyle = '#4c1b24';
    ctx.fillRect(0, pierY, PW, 15);
    ctx.fillStyle = '#78343c';
    ctx.fillRect(0, pierY - 2, PW, 3);
    ctx.fillStyle = '#5e242c';
    ctx.fillRect(0, pierY - 18, PW, 4);
    ctx.fillStyle = '#2e0d18';
    for (let px = 8; px < PW; px += 32) {
      ctx.fillRect(px, pierY - 16, 4, 38);
      for (let s = 0; s < 14; s += 2) {
        ctx.fillRect(px + 4 + s * 2, pierY - 14 + s, 2, 2);
        ctx.fillRect(px + 30 - s * 2, pierY - 14 + s, 2, 2);
      }
    }

    const edgeA = clamp(1 - panP * 1.4, 0, 1);
    if (edgeA > 0.02) {
      ctx.save();
      ctx.globalAlpha = edgeA * 0.88;
      const cornerBlocks = [
        [0, 0, 56, 22], [0, 22, 34, 28], [56, 0, 28, 14], [0, 50, 18, 20],
        [PW - 56, 0, 56, 22], [PW - 34, 22, 34, 28], [PW - 84, 0, 28, 14], [PW - 18, 50, 18, 20],
      ];
      for (let i = 0; i < cornerBlocks.length; i++) {
        const [bx, by, bw, bh] = cornerBlocks[i];
        const byShifted = Math.round(by - panY);
        if (byShifted + bh < 0) continue;
        ctx.fillStyle = i % 2 === 0 ? '#18050a' : '#4a0c18';
        ctx.fillRect(bx, byShifted, bw, bh);
        ctx.fillStyle = '#781422';
        ctx.fillRect(bx + 3, byShifted + 3, bw - 6, 4);
      }
      ctx.restore();
    }
  }

  // --- LAYER 3: FINALE MEADOW MATCH-CUT TERRAIN RISING SMOOTHLY FROM BOTTOM (227.55 - 229.20)! ---
  const landP = range01(t, 227.55, 229.20);
  const landEase = easeOutCubic(landP);
  const landCamY = Math.round(lerp(225, 0, landEase));
  if (landP > 0.001) {
    const cloudDrift = t * 5;
    const finaleClouds = [
      { x: 160, y: 24, w: 56, h: 20 },
      { x: 450, y: 38, w: 66, h: 22 },
    ];
    for (const fc of finaleClouds) {
      const fcx = ((fc.x + cloudDrift) % (PW + 120)) - 60;
      drawPixelCloud(ctx, fcx, fc.y + Math.round(landCamY * 0.35), fc.w, fc.h, '#ffffff', '#baeaff');
    }

    const mBase = 152 + landCamY;
    if (mBase < PH + 160) {
      drawPixelMountains(ctx, mBase, PW, 0, {
        peakDark: '#2270ce',
        peakMid: '#429ef0',
        peakLight: '#90daff',
        snowCap: '#e4f8ff',
      });
    }

    const fWaterY = 148 + landCamY;
    if (fWaterY < PH + 60) {
      ctx.fillStyle = '#66e6e8';
      ctx.fillRect(0, fWaterY, PW, 44);
      ctx.fillStyle = '#dcfcff';
      for (let i = 0; i < 24; i++) {
        const wx = ((i * 53 + Math.floor(t * 16) * (i % 2 === 0 ? 1 : -1)) % PW + PW) % PW;
        const wy = fWaterY + 5 + (i % 5) * 7;
        ctx.fillRect(wx, wy, 14 + (i % 3) * 6, 2);
      }
    }

    const hillY = 172 + landCamY;
    if (hillY < PH + 120) {
      const cliffL = 84;
      const cliffR = PW - 84;
      ctx.fillStyle = '#88f894';
      ctx.fillRect(cliffL, hillY, cliffR - cliffL, PH - hillY + 40);
      ctx.fillRect(cliffL + 36, hillY - 12, cliffR - cliffL - 72, 14);
      ctx.fillStyle = '#b8ffb2';
      ctx.fillRect(cliffL + 36, hillY - 12, cliffR - cliffL - 72, 3);
      ctx.fillStyle = '#4e5c98';
      ctx.fillRect(0, hillY + 12, cliffL + 4, PH - hillY + 40);
      ctx.fillRect(cliffR - 4, hillY + 12, PW - cliffR + 4, PH - hillY + 40);
      ctx.fillStyle = '#7686c6';
      ctx.fillRect(cliffL - 10, hillY + 12, 12, PH - hillY + 40);
      ctx.fillRect(cliffR - 2, hillY + 12, 12, PH - hillY + 40);

      ctx.fillStyle = '#36c256';
      for (let i = 0; i < 18; i++) {
        const gx = cliffL + 22 + Math.floor(hash2(i, 12) * (cliffR - cliffL - 44));
        const gy = hillY + 8 + Math.floor(hash2(i, 45) * 140);
        ctx.fillRect(gx, gy, 3, 5);
        ctx.fillRect(gx + 5, gy + 2, 3, 4);
      }
      const drawPine = (tx, ty) => {
        ctx.fillStyle = '#70442a';
        ctx.fillRect(tx - 4, ty - 10, 8, 14);
        const tiers = [
          { w: 36, y: -12, h: 16 },
          { w: 28, y: -24, h: 15 },
          { w: 18, y: -36, h: 14 },
          { w: 10, y: -46, h: 12 },
        ];
        for (const tr of tiers) {
          ctx.fillStyle = '#167638';
          ctx.fillRect(tx - tr.w / 2, ty + tr.y - tr.h, tr.w, tr.h);
          ctx.fillStyle = '#36ba54';
          ctx.fillRect(tx - tr.w / 2 + 2, ty + tr.y - tr.h, tr.w / 2 - 1, tr.h - 3);
        }
      };
      drawPine(cliffL + 16, hillY + 4);
      drawPine(cliffR - 16, hillY + 4);
      drawPine(cliffL - 22, hillY + 14);
      drawPine(cliffR + 22, hillY + 14);

      const meadowFlowers = [
        { x: PW / 2 - 48, y: hillY + 10, c1: '#42a8ff', c2: '#fff4a8' },
        { x: PW / 2 + 34, y: hillY + 6,  c1: '#ff78b8', c2: '#ffffff' },
        { x: PW / 2 - 96, y: hillY + 94, c1: '#ffd864', c2: '#ffffff' },
        { x: PW / 2 + 92, y: hillY + 90, c1: '#8ce0ff', c2: '#fff4a8' },
        { x: PW / 2 - 118, y: hillY + 124, c1: '#ff90c8', c2: '#ffffff' },
        { x: PW / 2 + 114, y: hillY + 126, c1: '#ffe072', c2: '#ffffff' },
        { x: PW / 2 - 14, y: hillY + 114, c1: '#70c4ff', c2: '#ffffff' },
      ];
      for (const fl of meadowFlowers) {
        ctx.fillStyle = '#248844';
        ctx.fillRect(fl.x - 7, fl.y + 3, 14, 4);
        ctx.fillStyle = fl.c1;
        ctx.fillRect(fl.x - 5, fl.y - 5, 10, 10);
        ctx.fillRect(fl.x - 7, fl.y - 3, 14, 6);
        ctx.fillRect(fl.x - 3, fl.y - 7, 6, 14);
        ctx.fillStyle = fl.c2;
        ctx.fillRect(fl.x - 2, fl.y - 2, 4, 4);
      }
    }
  }

  // --- LAYER 4A: BACK HALF OF WATER IMPACT SPLASH & RIPPLES (BEHIND HEROES!) ---
  const impactP = range01(t, 219.30, 221.35);
  if (impactP > 0 && impactP < 1) {
    const upBurstP = range01(t, 219.30, 219.95);
    const upBurstA = Math.sin(clamp(upBurstP, 0, 1) * Math.PI);
    // 1. Back half of upward white pixel splash crown erupting BEHIND them as feet hit waterY!
    if (upBurstA > 0.02 && waterY > -10) {
      ctx.save();
      ctx.globalAlpha = upBurstA * 0.94;
      const fanH = easeOutCubic(Math.min(1, upBurstP * 1.45)) * 76;
      const pSz = 4;
      for (let x = Math.round(cx - 88); x < Math.round(cx + 88); x += pSz) {
        const nx = (x - cx) / 88;
        const env = Math.max(0, 1 - nx * nx);
        const wingL = Math.exp(-Math.pow((nx + 0.52) * 4.2, 2)) * 1.0;
        const wingR = Math.exp(-Math.pow((nx - 0.52) * 4.2, 2)) * 1.0;
        const mid = Math.exp(-Math.pow(nx * 4.5, 2)) * 0.45;
        const h = Math.round((env * 0.22 + Math.max(wingL, wingR, mid) * 0.78 + Math.sin(x * 0.18 + t * 24) * 0.08) * fanH);
        if (h <= 3) continue;
        const yTop = Math.round(waterY + 2 - h);
        ctx.fillStyle = '#1838c8';
        ctx.fillRect(x, yTop - 3, pSz, h + 3);
        ctx.fillStyle = '#9be8ff';
        ctx.fillRect(x, yTop, pSz, h);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(x, yTop + 4, pSz, Math.max(0, h - 4));
      }
      ctx.restore();
    }

    // 2. Back arc of expanding white concentric ripples on waterY
    if (waterY > -20) {
      const ripA = (1 - smoothstep(219.85, 220.45, t)) * 0.92;
      if (ripA > 0.02) {
        for (let r = 0; r < 3; r++) {
          const rp = clamp((t - 219.30 - r * 0.16) * 1.55, 0, 1);
          if (rp <= 0 || rp >= 1) continue;
          ctx.strokeStyle = `rgba(232, 250, 255, ${((1 - rp) * ripA).toFixed(3)})`;
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.ellipse(cx, waterY + 4, 24 + rp * 128, 5 + rp * 20, 0, Math.PI, Math.PI * 2);
          ctx.stroke();
        }
      }
    }

    // 3. Back layer of organic scalloped white splash canopy hanging DOWN from waterY into cobalt sky!
    if (t >= 219.48 && t <= 221.35) {
      const spIn = smoothstep(219.48, 219.85, t);
      const spOut = 1 - smoothstep(220.48, 221.32, t);
      const spA = spIn * spOut;
      const anchorY = Math.max(-4, Math.round(waterY + 2));
      const maxDrop = lerp(28, 160, easeOutCubic(range01(t, 219.48, 220.28))) * (1 - smoothstep(220.52, 221.32, t) * 0.78);

      ctx.save();
      ctx.globalAlpha = spA;
      const pSz = 4;
      const xStart = Math.round(cx - 126);
      const xEnd = Math.round(cx + 126);
      for (let x = xStart; x < xEnd; x += pSz) {
        const nx = (x - cx) / 126;
        const env = Math.max(0, 1 - nx * nx);
        const l1 = Math.exp(-Math.pow((nx + 0.30) * 4.2, 2)) * 1.00;
        const l2 = Math.exp(-Math.pow((nx - 0.28) * 4.0, 2)) * 0.96;
        const l3 = Math.exp(-Math.pow((nx - 0.01) * 5.6, 2)) * 0.72;
        const l4 = Math.exp(-Math.pow((nx + 0.68) * 5.2, 2)) * 0.48;
        const l5 = Math.exp(-Math.pow((nx - 0.70) * 5.2, 2)) * 0.46;
        const ripple = Math.sin(x * 0.14 + t * 14) * 0.08 + Math.cos(x * 0.27 - t * 11) * 0.05;
        const colH = Math.round((env * 0.28 + Math.max(l1, l2, l3, l4, l5) * 0.78 + ripple) * maxDrop);
        if (colH <= 4) continue;

        ctx.fillStyle = '#1838c8';
        ctx.fillRect(x, anchorY, pSz, colH + 4);
        ctx.fillStyle = '#9be8ff';
        ctx.fillRect(x, anchorY, pSz, Math.max(0, colH));
        const coreH = Math.max(0, colH - 8);
        if (coreH > 0) {
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(x, anchorY, pSz, coreH);
        }
        if (colH > 42 && (Math.abs(Math.floor(x / pSz)) % 5 === 0)) {
          const holeY = anchorY + Math.round(colH * 0.56 + Math.sin(x + t * 12) * 6);
          ctx.fillStyle = rgb(cTop);
          ctx.fillRect(x, holeY, pSz, pSz * 2);
        }
      }
      ctx.restore();
    }
  }

  // --- LAYER 4B: 100% PHYSICALLY CONTINUOUS HERO TRAJECTORY WITH REAL WATER-DEPTH GRADIENT & REFRACTION! ---
  const pierY = Math.round(waterY - 10);
  const standY = pierY - 26;
  let heroY = standY;
  let jumpScale = 2.48;
  let jumpTilt = 0;

  if (t < 218.55) {
    heroY = standY;
  } else if (t < 218.75) {
    const cp = Math.sin(range01(t, 218.55, 218.75) * Math.PI);
    heroY = standY + cp * 4.5;
  } else if (t < 219.45) {
    const jp = range01(t, 218.75, 219.45);
    heroY = lerp(standY, waterY + 28, jp * jp) - Math.sin(jp * Math.PI) * 38;
    jumpScale = lerp(2.48, 2.58, jp);
    jumpTilt = Math.sin(jp * Math.PI) * 0.06;
  } else if (t < 227.55) {
    const settleP = easeOutCubic(range01(t, 219.45, 221.15));
    const entryStartY = waterY + lerp(28, 92, smoothstep(219.45, 219.85, t));
    const targetSkyY = 168 + Math.sin(t * 3.1) * 5;
    heroY = Math.max(waterY + 46, lerp(entryStartY, targetSkyY, settleP));
    jumpScale = lerp(2.58, 2.75, settleP) * (1 + pulse * 0.03);
  } else {
    heroY = lerp(168, 224, landEase);
    jumpScale = lerp(2.75, 1.80, landEase);
  }

  // Offscreen reusable buffer for REAL per-pixel water-depth gradient absorption & refraction wobble!
  const drawSubmergedSpr = (spr, sx, sy, sc, alpha, waterLineY, deepVeil = 0, rot = 0) => {
    if (!spr || alpha <= 0.01) return;
    if (!renderLakeInversion._buf) {
      const b = document.createElement('canvas');
      b.width = 220;
      b.height = 220;
      renderLakeInversion._buf = b;
      renderLakeInversion._bctx = b.getContext('2d');
    }
    const buf = renderLakeInversion._buf;
    const bctx = renderLakeInversion._bctx;
    const bw = buf.width;
    const bh = buf.height;
    const mid = bw / 2;

    bctx.setTransform(1, 0, 0, 1, 0, 0);
    bctx.clearRect(0, 0, bw, bh);
    bctx.imageSmoothingEnabled = false;
    bctx.save();
    bctx.translate(mid, mid);
    if (rot) bctx.rotate(rot);
    const dw = Math.round(spr.width * sc);
    const dh = Math.round(spr.height * sc);
    bctx.drawImage(spr, Math.round(-dw / 2), Math.round(-dh / 2), dw, dh);
    bctx.restore();

    // Local waterline coordinate inside the 220x220 buffer
    const localWaterY = waterLineY - (sy - mid);

    // 1. Draw DRY upper portion (strictly ABOVE waterLineY) crisp & untouched!
    if (localWaterY > 0) {
      const dryH = Math.min(bh, Math.ceil(localWaterY));
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.drawImage(buf, 0, 0, bw, dryH, Math.round(sx - mid), Math.round(sy - mid), bw, dryH);
      ctx.restore();
    }

    // 2. Apply REAL vertical cobalt-water absorption gradient (source-atop) to submerged pixels below localWaterY!
    const subTop = Math.max(0, Math.floor(localWaterY));
    if (subTop < bh) {
      bctx.save();
      bctx.globalCompositeOperation = 'source-atop';
      if (localWaterY > 0) {
        // Entry crossing gradient: 0px underwater -> bright cyan surface refraction, deeper -> rich cobalt lake absorption!
        const wg = bctx.createLinearGradient(0, subTop, 0, Math.min(bh, subTop + 92));
        wg.addColorStop(0.0, 'rgba(130, 224, 255, 0.55)');
        wg.addColorStop(0.14, 'rgba(26, 74, 240, 0.52)');
        wg.addColorStop(0.55, 'rgba(16, 26, 218, 0.78)');
        wg.addColorStop(1.0, 'rgba(14, 18, 206, 0.92)');
        bctx.fillStyle = wg;
        bctx.fillRect(0, subTop, bw, bh - subTop);
      } else if (deepVeil > 0.01) {
        // Fully submerged underwater -> smooth gradient veil clearing gradually as water reveals itself as sky!
        const ug = bctx.createLinearGradient(0, 0, 0, bh);
        ug.addColorStop(0.0, `rgba(116, 218, 255, ${(deepVeil * 0.42).toFixed(3)})`);
        ug.addColorStop(0.35, `rgba(22, 66, 236, ${(deepVeil * 0.58).toFixed(3)})`);
        ug.addColorStop(1.0, `rgba(16, 24, 216, ${(deepVeil * 0.76).toFixed(3)})`);
        bctx.fillStyle = ug;
        bctx.fillRect(0, 0, bw, bh);
      }
      bctx.restore();

      // Draw submerged portion in 3px horizontal wave-refracted slices (subtle liquid ripple distortion!)
      const wobbleAmp = localWaterY > 0 ? 2.4 : deepVeil * 2.2;
      ctx.save();
      ctx.globalAlpha = alpha;
      const sliceH = 3;
      for (let ly = subTop; ly < bh; ly += sliceH) {
        const sh = Math.min(sliceH, bh - ly);
        const depthPx = Math.max(0, ly - localWaterY);
        const refrX = wobbleAmp > 0.08
          ? Math.round(Math.sin(depthPx * 0.24 + t * 22) * wobbleAmp * Math.min(1, 0.35 + depthPx * 0.025))
          : 0;
        ctx.drawImage(
          buf,
          0, ly, bw, sh,
          Math.round(sx - mid + refrX), Math.round(sy - mid + ly), bw, sh
        );
      }
      ctx.restore();
    }
  };

  // Paired Bridge-Jump Sprite (216.60 - 219.95): stays ONE unbroken sprite all the way from deck -> leap -> submerged water entry!
  if (t < 219.98) {
    const pairAlpha = 1 - smoothstep(219.62, 219.95, t);
    const handFrame = t < 218.45 ? Math.min(5, Math.floor(range01(t, 216.8, 218.4) * 6)) : 5;
    const pairSpr = sprites.get('noelle_kris_take_hands', handFrame);

    // Rippled upside-down lake reflection while standing/jumping above water
    if (t < 219.35 && waterY > 0 && pairSpr) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, Math.round(waterY), PW, PH - Math.round(waterY));
      ctx.clip();
      const distAbove = Math.max(0, waterY - (heroY + 52));
      drawSpr(ctx, pairSpr, cx, waterY + 48 + distAbove * 0.65, jumpScale, {
        flipY: true,
        alpha: 0.24 * (1 - range01(t, 219.0, 219.35)),
      });
      ctx.restore();
    }

    if (pairSpr && pairAlpha > 0.02) {
      if (t >= 219.22) {
        // REAL physical submersion with vertical cobalt-water absorption gradient & refraction wobble!
        const deepVeil = smoothstep(219.52, 219.85, t) * 0.82;
        drawSubmergedSpr(pairSpr, cx, heroY, jumpScale, pairAlpha, waterY + 2, deepVeil, jumpTilt);
      } else {
        drawSpr(ctx, pairSpr, cx, heroY, jumpScale, { alpha: pairAlpha, rot: jumpTilt });
      }
    }
  }

  // Falling Sky-Inversion Pair (219.62 - 229.20): emerges underwater at EXACT SAME (cx ± 22, heroY) with matching
  // underwater cobalt veil & wave refraction that smoothly clears away (219.95 -> 221.45) as water becomes sky!
  if (t >= 219.62) {
    const emergeA = smoothstep(219.62, 219.95, t);
    const submergeVeil = (1 - smoothstep(219.95, 221.45, t)) * 0.72;
    const transP = range01(t, 224.15, 225.55);
    const isDarkWorld = t >= 224.85;
    const isWhiteFlash = t >= 224.25 && t < 224.85;

    const driftOpen = easeOutCubic(range01(t, 219.65, 221.35));
    const sway = (1 - landEase) * smoothstep(220.2, 221.5, t) * Math.sin((t - 220.5) * 2.2);
    const sep = landP > 0
      ? lerp(48, 118, landEase)
      : lerp(22, 48, driftOpen) - smoothstep(220.5, 221.8, t) * Math.sin((t - 220.5) * 1.4) * 5;
    const kx = cx - sep + sway * 5;
    const nx = cx + sep + sway * 5;

    // Soft cyan-cobalt rim halo behind dark cobalt-sky silhouettes (blooms gently once underwater veil clears!)
    const nightHaloA = smoothstep(220.4, 221.4, t) * (1 - dayT * 0.75) * 0.44;
    if (nightHaloA > 0.02) {
      const nh = ctx.createRadialGradient(cx, heroY, 10, cx, heroY, 126);
      nh.addColorStop(0, `rgba(148, 222, 255, ${nightHaloA.toFixed(3)})`);
      nh.addColorStop(0.55, `rgba(68, 138, 255, ${(nightHaloA * 0.45).toFixed(3)})`);
      nh.addColorStop(1, 'rgba(20, 32, 224, 0)');
      ctx.fillStyle = nh;
      ctx.fillRect(cx - 126, heroY - 126, 252, 252);
    }

    // Graceful UPWARD-STREAMING water-to-wind ribbons trailing cleanly above Kris & Noelle!
    const ribbonA = smoothstep(219.95, 220.65, t) * (1 - smoothstep(227.4, 228.5, t));
    if (ribbonA > 0.02) {
      for (let i = 0; i < 16; i++) {
        const f = i / 16;
        const trailY = heroY - 26 - f * 155;
        if (trailY < waterY + 6) continue;
        const swayK = Math.sin(t * 9 - i * 0.48) * (3 + f * 8);
        const swayN = Math.cos(t * 9 - i * 0.48) * (3 + f * 8);
        const a = (1 - f) * 0.56 * ribbonA;
        const w = Math.max(2, Math.round((1 - f) * 8));
        ctx.fillStyle = `rgba(146, 236, 255, ${a.toFixed(3)})`;
        ctx.fillRect(Math.round(kx + swayK - w / 2), Math.round(trailY), w, 9);
        ctx.fillStyle = `rgba(255, 228, 246, ${a.toFixed(3)})`;
        ctx.fillRect(Math.round(nx + swayN - w / 2), Math.round(trailY), w, 9);
      }
    }

    const soulA = smoothstep(220.45, 221.15, t) * (1 - smoothstep(227.3, 228.3, t)) * 0.88;
    if (soulA > 0.02) {
      drawGlowingSoul(ctx, sprites.get('heart', 0), (kx + nx) * 0.5, heroY - 4 + Math.sin(t * 4.5) * 3, 0.95, pulse, soulA);
    }

    // In-shot Dark-World Transformation Radiant Starlight Wave (224.15 - 225.55)
    if (transP > 0 && transP < 1) {
      const bp = easeOutCubic(transP);
      const ringAlpha = smoothstep(0, 0.16, transP) * (1 - smoothstep(0.35, 1.0, transP));
      const rad = 28 + bp * 245;
      ctx.save();
      ctx.strokeStyle = `rgba(255, 255, 255, ${(ringAlpha * 0.92).toFixed(3)})`;
      ctx.lineWidth = Math.max(2, (1 - bp) * 7);
      ctx.beginPath();
      ctx.arc(cx, heroY, rad, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
      drawSpr(ctx, sprites.get('ring_p2', Math.floor(t * 14)), cx, heroY, 2.2 + bp * 3.8, { alpha: ringAlpha * 0.78 });

      const shedA = Math.sin(transP * Math.PI) * 0.65;
      drawSpr(ctx, sprites.get('board_kris_d', 0), kx - bp * 46, heroY - bp * 54, 2.2, { alpha: shedA });
      drawSpr(ctx, sprites.get('board_deer_d', 0), nx + bp * 46, heroY - bp * 54, 2.2, { alpha: shedA });
    }

    const wingOpen = easeOutCubic(range01(t, 224.35, 225.45));
    const wingFade = 1 - smoothstep(228.15, 228.95, t);
    if (wingOpen > 0.02 && wingFade > 0.02) {
      drawPixelAngelWings(
        ctx,
        nx,
        heroY + 3,
        wingOpen,
        Math.sin(t * 4.8) * 6.5 * wingFade,
        wingFade * 0.92,
        0.92 * (jumpScale / 2.75)
      );
    }

    const landed = landP > 0.86;
    let krisSpr;
    if (landed) {
      krisSpr = sprites.get('kris_dw_d', 0);
    } else if (isDarkWorld) {
      krisSpr = sprites.get('kris_fall_dw', Math.floor(t * 10));
    } else if (isWhiteFlash) {
      krisSpr = sprites.get('kris_fall_white', Math.floor(t * 12));
    } else {
      krisSpr = sprites.get('kris_fall_lw', Math.floor(t * 10));
    }

    let noelleSpr;
    if (landed) {
      noelleSpr = sprites.get('noelle_walk_d_dw', 0);
    } else if (isDarkWorld) {
      noelleSpr = sprites.get('noelle_float_sb', Math.floor(t * 9));
    } else if (isWhiteFlash) {
      noelleSpr = sprites.getTinted('noelle_float_sb', Math.floor(t * 10), '#ffffff');
    } else {
      noelleSpr = sprites.get('noelle_silo_wind', Math.floor(t * 8));
    }

    if (submergeVeil > 0.02) {
      // Smoothly clear underwater cobalt-water absorption & subtle liquid ripple as water reveals itself as sky!
      drawSubmergedSpr(krisSpr, kx, heroY, jumpScale, emergeA, waterY + 2, submergeVeil, 0);
      drawSubmergedSpr(noelleSpr, nx, heroY, jumpScale, emergeA, waterY + 2, submergeVeil, 0);
    } else {
      drawSpr(ctx, krisSpr, kx, heroY, jumpScale, { alpha: emergeA });
      drawSpr(ctx, noelleSpr, nx, heroY, jumpScale, { alpha: emergeA });
    }
  }

  // --- LAYER 5: FOREGROUND WATER-SURFACE FOAM COLLAR, FRONT SPLASH LIP & STREAMING BUBBLES (IN FRONT OF HEROES!) ---
  if (t >= 219.30 && t <= 221.35) {
    // 5A. Front half of expanding white surface ripples + bright foaming entry collar right across waterY IN FRONT of their bodies!
    if (waterY > -20 && t < 220.45) {
      const frontA = smoothstep(219.30, 219.44, t) * (1 - smoothstep(219.88, 220.42, t));
      if (frontA > 0.02) {
        ctx.save();
        ctx.globalAlpha = frontA;
        // Front elliptical ripples (0..PI = foreground half wrapping IN FRONT of submerged bodies!)
        for (let r = 0; r < 3; r++) {
          const rp = clamp((t - 219.30 - r * 0.16) * 1.55, 0, 1);
          if (rp <= 0 || rp >= 1) continue;
          ctx.strokeStyle = `rgba(240, 252, 255, ${((1 - rp) * 0.95).toFixed(3)})`;
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.ellipse(cx, waterY + 4, 24 + rp * 128, 5 + rp * 20, 0, 0, Math.PI);
          ctx.stroke();
        }
        // Sculpted foreground foaming white splash wave lip surging RIGHT ACROSS their legs/waist at waterY!
        const lipW = Math.round(lerp(36, 86, easeOutCubic(range01(t, 219.30, 219.72))));
        const lipH = Math.round(Math.sin(range01(t, 219.30, 220.20) * Math.PI) * 32);
        if (lipH > 2) {
          const pSz = 4;
          for (let x = Math.round(cx - lipW); x < Math.round(cx + lipW); x += pSz) {
            const nx = (x - cx) / Math.max(1, lipW);
            const arch = Math.max(0, 1 - nx * nx);
            const crest = Math.round((arch * 0.72 + Math.sin(x * 0.24 + t * 28) * 0.16 + 0.12) * lipH);
            const y0 = Math.round(waterY + 6 - crest);
            ctx.fillStyle = '#8ce4ff';
            ctx.fillRect(x, y0 - 2, pSz, crest + 6);
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(x, y0 + 2, pSz, Math.max(2, crest));
          }
        }
        ctx.restore();
      }
    }

    // 5B. Translucent foreground white-cyan foam veil & bubble streams rushing IN FRONT of them during the plunge!
    if (t >= 219.50 && t <= 221.35) {
      const fIn = smoothstep(219.50, 219.82, t);
      const fOut = 1 - smoothstep(220.22, 221.25, t);
      const fA = fIn * fOut;
      const anchorY = Math.max(-4, Math.round(waterY + 2));
      ctx.save();
      // Soft translucent foaming white curtain wrapping partially OVER their shoulders inside the splash!
      if (fA > 0.02) {
        const veilH = lerp(24, 118, easeOutCubic(range01(t, 219.50, 220.15))) * (1 - smoothstep(220.35, 221.15, t));
        const vg = ctx.createLinearGradient(0, anchorY, 0, anchorY + Math.max(8, veilH));
        vg.addColorStop(0.0, `rgba(255, 255, 255, ${(fA * 0.68).toFixed(3)})`);
        vg.addColorStop(0.55, `rgba(176, 238, 255, ${(fA * 0.34).toFixed(3)})`);
        vg.addColorStop(1.0, 'rgba(130, 220, 255, 0)');
        ctx.fillStyle = vg;
        ctx.fillRect(cx - 88, anchorY, 176, Math.max(0, veilH));
      }
      // Crisp foreground water-droplet strands & sparkling pixel air bubbles streaming off their bodies!
      ctx.globalAlpha = smoothstep(219.35, 219.65, t) * (1 - smoothstep(220.48, 221.32, t));
      for (let i = 0; i < 52; i++) {
        const r1 = hash2(i, 61);
        const r2 = hash2(i, 83);
        const spread = (r1 - 0.5) * 235;
        const dx = Math.round(cx + spread + Math.sin(t * 8 + i) * 5);
        const dy = Math.round(anchorY + 10 + r2 * 175 - (t - 219.55) * (52 + (i % 4) * 22));
        if (dy < anchorY - 24 || dy > PH) continue;
        if (i % 4 === 0) {
          // Hollow crisp pixel air bubble!
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.arc(dx, dy, 2 + (i % 3), 0, Math.PI * 2);
          ctx.stroke();
        } else {
          ctx.fillStyle = i % 3 === 0 ? '#a8eeff' : '#ffffff';
          ctx.fillRect(dx, dy, 3, i % 2 === 0 ? 9 : 4);
        }
      }
      ctx.restore();
    }
  }

  // Upward-drifting sparkling water-bubbles -> sunlit air motes (continuous across entire plunge!)
  if (t >= 219.85) {
    const moteA = smoothstep(219.85, 220.5, t) * (1 - smoothstep(228.2, 229.1, t)) * 0.85;
    if (moteA > 0.02) {
      drawSnowParticles(ctx, t, 46, {
        color: dayT > 0.5 ? '#ffffff' : '#c6f0ff',
        speedY: -lerp(66, 18, landEase),
        windX: 12,
        size: 2,
        alpha: moteA,
      });
    }
  }

  return {
    threeBlend: 0,
    crt: 0,
    glitch: t < 219.6 ? 0.02 : 0,
    chromatic: t >= 224.2 && t <= 225.2 ? 0.16 : 0.04,
    redTint: 0,
  };
}

// ============================================================================
// SCENE 14: "THE OTHER SIDE OF THE LAKE" — FINAL CONFESSION (04:01.77 - 04:14.37, 16:9!)
// 100% Untouched Official Full-Body Noelle Sprites (23b_blush -> noelle_pray) standing
// serenely on a sunlit mirrored Forever Blue sky-lake horizon -> angelic white bloom!
// ============================================================================
export function renderConfessionCloseup(ctx, octx, W, H, t, sprites, audio) {
  const p = range01(t, 241.77, 254.37);
  const horizonY = 232;
  const cx = PW / 2;
  const drift = (t - 241.77) * 7.5;

  // Upper 64%: Radiant Forever Blue daylight sky gradient
  const sg = ctx.createLinearGradient(0, 0, 0, horizonY);
  sg.addColorStop(0, '#1988f2');
  sg.addColorStop(0.55, '#64c6ff');
  sg.addColorStop(1, '#dcf7ff');
  ctx.fillStyle = sg;
  ctx.fillRect(0, 0, PW, horizonY + 2);

  // Softly drifting sunlit pixel clouds across the upper Forever Blue sky
  const skyClouds = [
    { x: 34,  y: 44,  w: 104, h: 26, sp: 1.0 },
    { x: 472, y: 54,  w: 114, h: 28, sp: 0.85 },
    { x: 144, y: 122, w: 88,  h: 22, sp: 0.65 },
    { x: 424, y: 136, w: 94,  h: 24, sp: 0.72 },
  ];
  for (const c of skyClouds) {
    drawPixelCloud(ctx, c.x + drift * c.sp, c.y, c.w, c.h, '#ffffff', '#c6ecff');
  }

  // Distant mist-washed alpine silhouette resting peacefully on the far horizon
  drawPixelMountains(ctx, horizonY + 4, PW, -drift * 0.14, {
    peakDark: '#7ec6f8',
    peakMid: '#a4dcff',
    peakLight: '#d8f3ff',
    snowCap: '#f5fcff',
  });

  // Lower 36%: Serene Mirror-Sky Lake ("The other side of the lake")!
  const lg = ctx.createLinearGradient(0, horizonY, 0, PH);
  lg.addColorStop(0, '#dcf7ff');
  lg.addColorStop(0.32, '#86d2ff');
  lg.addColorStop(0.76, '#3ea4f6');
  lg.addColorStop(1, '#1d82e8');
  ctx.fillStyle = lg;
  ctx.fillRect(0, horizonY, PW, PH - horizonY);

  // Softly reflected clouds shimmering upside-down beneath the waterline!
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, horizonY, PW, PH - horizonY);
  ctx.clip();
  ctx.globalAlpha = 0.42;
  for (const c of skyClouds) {
    const mirrorY = horizonY + (horizonY - c.y) * 0.56;
    drawPixelCloud(ctx, c.x + drift * c.sp + Math.sin(t * 2 + c.y) * 3, mirrorY, c.w, Math.round(c.h * 0.75), '#ffffff', '#b8e8ff');
  }
  ctx.restore();

  // Soft diagonal warm sunlit god-rays descending gracefully across sky & lake
  ctx.save();
  for (let i = 0; i < 4; i++) {
    const rx = 108 + i * 142 + Math.sin(t * 0.55 + i) * 12;
    const rg = ctx.createLinearGradient(rx, 0, rx + 76, PH);
    rg.addColorStop(0, 'rgba(255, 255, 248, 0.22)');
    rg.addColorStop(0.65, 'rgba(255, 255, 248, 0.08)');
    rg.addColorStop(1, 'rgba(255, 255, 248, 0)');
    ctx.fillStyle = rg;
    ctx.beginPath();
    ctx.moveTo(rx - 26, 0);
    ctx.lineTo(rx + 26, 0);
    ctx.lineTo(rx + 114, PH);
    ctx.lineTo(rx + 42, PH);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();

  // Horizon bright mist veil uniting sky and mirrored water seamlessly
  const mistG = ctx.createLinearGradient(0, horizonY - 22, 0, horizonY + 26);
  mistG.addColorStop(0, 'rgba(255, 255, 255, 0)');
  mistG.addColorStop(0.5, 'rgba(246, 252, 255, 0.78)');
  mistG.addColorStop(1, 'rgba(246, 252, 255, 0)');
  ctx.fillStyle = mistG;
  ctx.fillRect(0, horizonY - 22, PW, 48);

  // Ethereal warm-ivory sunlit halo centered gently behind Noelle!
  const feetY = horizonY + 14;
  const noelleY = feetY - 68;
  const aura = ctx.createRadialGradient(cx, noelleY + 6, 10, cx, noelleY + 6, 165);
  aura.addColorStop(0, 'rgba(255, 254, 245, 0.92)');
  aura.addColorStop(0.38, 'rgba(220, 245, 255, 0.44)');
  aura.addColorStop(1, 'rgba(130, 210, 255, 0)');
  ctx.fillStyle = aura;
  ctx.fillRect(cx - 165, noelleY - 159, 330, 330);

  // Delicate concentric mirror-water ripple rings expanding softly around her feet!
  for (let r = 0; r < 3; r++) {
    const rp = (t * 0.48 + r * 0.33) % 1;
    ctx.strokeStyle = `rgba(255, 255, 255, ${((1 - rp) * 0.65).toFixed(3)})`;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.ellipse(cx, feetY + 2, 18 + rp * 76, 3 + rp * 11, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Soft translucent feathered pixel angel wings unfurling gently as she says "say finally... I love you"!
  const wingOpen = easeOutCubic(range01(t, 244.4, 248.2));
  if (wingOpen > 0.01) {
    const wingFlap = Math.sin(t * 2.4) * 4;
    drawPixelAngelWings(ctx, cx, noelleY + 2, wingOpen, wingFlap, 0.62, 1.08);
  }

  // 100% Untouched Official Toby Fox / Temmie Chang Full-Body Pixel Sprites!
  // 04:01.77 - 04:04.85 ("To finally..."): Official blushing forward-facing Noelle (noelle_23b_blush)
  // 04:04.85 - 04:14.37 ("say finally... I love you."): Official praying Noelle with eyes gently closed & windblown hair (noelle_pray)
  let noelleSpr;
  if (t < 244.85) {
    noelleSpr = sprites.get('noelle_23b_blush', Math.floor(t * 2.5));
  } else {
    noelleSpr = sprites.get('noelle_pray', Math.floor(t * 5));
  }

  // Softly shimmering truly-inverted mirror reflection of Noelle on the sunlit lake surface beneath her feet!
  if (noelleSpr) {
    if (!renderConfessionCloseup._refBuf) {
      const b = document.createElement('canvas');
      b.width = 180;
      b.height = 180;
      renderConfessionCloseup._refBuf = b;
      renderConfessionCloseup._refCtx = b.getContext('2d');
    }
    const buf = renderConfessionCloseup._refBuf;
    const bctx = renderConfessionCloseup._refCtx;
    const mid = 90;
    const dw = Math.round(noelleSpr.width * 3.0);
    const dh = Math.round(noelleSpr.height * 2.75);

    bctx.setTransform(1, 0, 0, 1, 0, 0);
    bctx.clearRect(0, 0, 180, 180);
    bctx.imageSmoothingEnabled = false;
    bctx.save();
    bctx.translate(mid, 0);
    bctx.scale(1, -1);
    bctx.drawImage(noelleSpr, Math.round(-dw / 2), -dh, dw, dh);
    bctx.restore();

    // Subtle sunlit sky-blue mirror tint blending deeper into the lake
    bctx.save();
    bctx.globalCompositeOperation = 'source-atop';
    const rg = bctx.createLinearGradient(0, 0, 0, dh);
    rg.addColorStop(0.0, 'rgba(180, 238, 255, 0.25)');
    rg.addColorStop(0.55, 'rgba(72, 168, 250, 0.45)');
    rg.addColorStop(1.0, 'rgba(30, 120, 232, 0.72)');
    bctx.fillStyle = rg;
    bctx.fillRect(0, 0, 180, dh);
    bctx.restore();

    ctx.save();
    ctx.beginPath();
    ctx.rect(0, feetY + 1, PW, PH - feetY);
    ctx.clip();
    const sliceH = 2;
    for (let ly = 0; ly < dh; ly += sliceH) {
      const frac = ly / Math.max(1, dh);
      const destY = Math.round(feetY + 2 + ly);
      if (destY >= PH) break;
      const wave = Math.round(Math.sin(t * 3.4 + ly * 0.22) * (0.8 + frac * 2.6));
      ctx.globalAlpha = 0.46 * (1 - frac * 0.52);
      ctx.drawImage(buf, 0, ly, 180, sliceH, Math.round(cx - mid + wave), destY, 180, sliceH);
    }
    // Subtle shimmering horizontal sunlight scan-glints cutting lightly across the water reflection
    ctx.globalAlpha = 1;
    ctx.fillStyle = 'rgba(232, 249, 255, 0.45)';
    for (let ry = feetY + 6; ry < PH - 6; ry += 8) {
      const rw = 26 + Math.round(Math.sin(t * 2.8 + ry * 0.25) * 12);
      const rx = cx - rw / 2 + Math.round(Math.cos(t * 2.2 + ry * 0.17) * 6);
      ctx.fillRect(Math.round(rx), ry, rw, 2);
    }
    ctx.restore();

    // Crisp, razor-sharp integer-scaled untouched Noelle standing serenely at center!
    drawSpr(ctx, noelleSpr, cx, noelleY, 3.0);
  }

  // Gentle sunlit sparkle highlights across the tranquil mirror-lake
  ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
  for (let i = 0; i < 16; i++) {
    const sx = Math.round(hash2(i, 61) * PW);
    const sy = horizonY + 8 + Math.floor(hash2(i, 83) * (PH - horizonY - 16));
    const twinkle = Math.sin(t * 3.8 + i * 2.1);
    if (twinkle > 0.1) {
      ctx.fillRect(sx, sy, 6 + (i % 3) * 4, 2);
    }
  }

  // Floating sunlit pollen / diamond snow motes & delicate pale-rose petals drifting skyward
  drawSnowParticles(ctx, t, 46, { color: '#ffffff', speedY: -16, windX: 12, size: 2, alpha: 0.88 });
  drawSnowParticles(ctx, t, 14, { color: '#ffd4e8', speedY: -12, windX: 16, size: 3, alpha: 0.68, seed: 47 });
}

// ============================================================================
// SCENE 15: 1:1 EMPTY FILE SELECT + CLEAN CREDITS -> INSERT CHAPTER 7 SIDE B
// (04:16.50 - 04:53.00)
// ============================================================================
export function renderCreditsAndEpilogue(ctx, octx, W, H, t, sprites, audio) {
  if (t >= 283.7) {
    // 04:43.70 - 04:53.00: Pitch black after hard cut — solitary faint crimson SOUL ember fading out!
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, PW, PH);
    const ember = (1 - smoothstep(284.2, 291.0, t)) * (0.65 + 0.35 * Math.sin(t * 4));
    if (ember > 0.01) {
      ctx.fillStyle = `rgba(255, 24, 44, ${ember.toFixed(3)})`;
      ctx.fillRect(PW / 2 - 1, PH / 2 - 1, 2, 2);
    }
    return { threeBlend: 0, crt: 0.12, glitch: 0, chromatic: 0, blackFade: 0 };
  }

  const glitchRamp = smoothstep(278.0, 283.5, t);
  const showCh7 = t >= 280.4 || (t >= 279.0 && Math.floor(t * 14) % 3 === 0);

  renderFileSelectScreen(ctx, t, sprites, {
    hasSave1: false,
    selected: 0,
    clicked: false,
    glitchBlocks: glitchRamp > 0.05 && !showCh7,
    bezel: false,
    showChapter7B: showCh7,
    ch7Glitch: showCh7 ? glitchRamp * 0.25 : glitchRamp,
  });

  // Symmetrical, ultra-legible pixel credits on left & right black pillarbox bars (04:17.2 - 04:39.0)
  // Zero meaningless labels, zero "//" slashes — strictly authentic SFB credit styling!
  const creditPairs = [
    {
      s: 257.2, e: 261.4,
      left: ['-Music-', 'Toby Fox'],
      right: ['-Vocals &', 'Arrangement-', 'Itoki Hana'],
    },
    {
      s: 261.8, e: 265.8,
      left: ['-Live', 'Instruments-', 'Carlos Eiene'],
      right: ['-Guitar', '& Bass-', 'Jules Conroy'],
    },
    {
      s: 266.2, e: 270.0,
      left: ['-Original', 'Concept-', 'Toby Fox'],
      right: ['-Original', 'Video-', 'OMOCAT'],
    },
    {
      s: 270.4, e: 274.2,
      left: ['-Game &', 'Sprites-', 'DELTARUNE', 'Ch. 1-5'],
      right: ['-Routes-', 'Snowgrave', 'Sword Route', 'Side B'],
    },
    {
      s: 274.6, e: 278.8,
      left: ['-Special', 'Thanks-', 'Toby Fox', 'Temmie Chang'],
      right: ['-Tribute-', 'Skies', 'Forever', 'Blue'],
    },
  ];

  for (const cp of creditPairs) {
    if (t < cp.s || t > cp.e) continue;
    const a = smoothstep(cp.s, cp.s + 0.45, t) * (1 - smoothstep(cp.e - 0.45, cp.e, t));
    const drawSide = (lines, xNorm) => {
      octx.save();
      octx.globalAlpha = a;
      octx.textAlign = 'center';
      octx.textBaseline = 'middle';
      const fs = Math.round(H * 0.026);
      const lh = Math.round(fs * 1.95);
      const startY = H * 0.5 - ((lines.length - 1) * lh) / 2;
      for (let i = 0; i < lines.length; i++) {
        const isHeader = lines[i].startsWith('-') || lines[i].endsWith('-');
        octx.font = `${isHeader ? 400 : 700} ${isHeader ? Math.round(fs * 0.85) : fs}px "PressStart2P", monospace`;
        octx.fillStyle = isHeader ? '#9eb2d4' : '#ffffff';
        octx.fillText(lines[i], W * xNorm, startY + i * lh);
      }
      octx.restore();
    };
    drawSide(cp.left, 0.109);
    drawSide(cp.right, 0.891);
  }

  return {
    threeBlend: 0,
    crt: 0.25 + glitchRamp * 0.55,
    glitch: showCh7 ? glitchRamp * 0.22 : glitchRamp * 0.65,
    chromatic: showCh7 ? glitchRamp * 0.35 : glitchRamp * 0.95,
  };
}
