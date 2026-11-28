// Core utilities, exact timeline helpers, deterministic PRNG, audio reactivity, and crisp pixel-art UI primitives.

export const FPS = 30;
export const TOTAL_SECONDS = 293.0;
export const TOTAL_FRAMES = Math.round(TOTAL_SECONDS * FPS); // 8790

// Native retro pixel canvas (scales cleanly 3x -> 1920x1080 or 2x -> 1280x720)
export const PW = 640;
export const PH = 360;
// 1:1 square viewport inside 640x360: 360x360 centered at x=140..500
export const SQ_X = 140;
export const SQ_Y = 0;
export const SQ_W = 360;
export const SQ_H = 360;

export function clamp(v, lo = 0, hi = 1) {
  return v < lo ? lo : v > hi ? hi : v;
}

export function lerp(a, b, t) {
  return a + (b - a) * t;
}

export function smoothstep(edge0, edge1, x) {
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

export function easeOutCubic(t) {
  t = clamp(t);
  return 1 - Math.pow(1 - t, 3);
}

export function easeInOutCubic(t) {
  t = clamp(t);
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

export function easeOutQuad(t) {
  t = clamp(t);
  return 1 - (1 - t) * (1 - t);
}

export function easeInQuad(t) {
  t = clamp(t);
  return t * t;
}

export function range01(t, t0, t1) {
  return clamp((t - t0) / Math.max(0.0001, t1 - t0), 0, 1);
}

// Deterministic hash & PRNG for glitch patterns and snow/star fields
export function hash2(x, y) {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

export function mulberry32(seed) {
  let a = seed | 0;
  return function () {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function mixColor(c1, c2, t) {
  t = clamp(t);
  return [
    Math.round(lerp(c1[0], c2[0], t)),
    Math.round(lerp(c1[1], c2[1], t)),
    Math.round(lerp(c1[2], c2[2], t)),
  ];
}

export function rgb(c, a = 1) {
  return a >= 1 ? `rgb(${c[0]},${c[1]},${c[2]})` : `rgba(${c[0]},${c[1]},${c[2]},${a.toFixed(3)})`;
}

// Audio reactive state loaded from analysis/audio_features.json
let audioData = null;
export function setAudioFeatures(data) {
  audioData = data;
}

export function getAudio(frame) {
  if (!audioData) return { rms: 0.1, low: 0.05, mid: 0.05, high: 0.03, onset: 0, beatPulse: 0 };
  const idx = clamp(Math.floor(frame), 0, audioData.n_frames - 1);
  const rms = audioData.rms[idx] || 0;
  const low = audioData.low[idx] || 0;
  const mid = audioData.mid[idx] || 0;
  const high = audioData.high[idx] || 0;
  const onset = audioData.onset[idx] || 0;
  // Smoothed 3-frame pulse for musical breathing
  const idxPrev = Math.max(0, idx - 1);
  const idxPrev2 = Math.max(0, idx - 2);
  const beatPulse = clamp(
    (onset * 0.55 + (audioData.onset[idxPrev] || 0) * 0.3 + (audioData.onset[idxPrev2] || 0) * 0.15) * 1.4,
    0,
    1
  );
  return { rms, low, mid, high, onset, beatPulse };
}

// Compute exact whiteout exposure curve matching Skies Forever Blue MV transitions
export function getWhiteFlash(t) {
  // List of [start, peakStart, peakEnd, end] in seconds
  const flashes = [
    [30.5, 31.3, 32.15, 33.1],    // End of Intro ("The End") -> Neighbors
    [54.6, 55.4, 56.2, 57.1],     // End of Neighbors -> Memory A
    [66.6, 67.3, 68.0, 68.8],     // Memory A -> Memory B
    [79.4, 80.1, 80.85, 81.6],    // Memory B -> Moonlit Lake
    [91.4, 92.1, 92.8, 93.5],     // Moonlit Lake -> Sanctuary Hall
    [154.65, 154.82, 155.02, 155.35], // Glitch Void -> Shattering Climax
    [180.0, 180.55, 181.55, 182.6],   // Climax Spell -> Rewritten Neighbors
    [191.4, 192.05, 192.95, 193.9],   // Rewritten Neighbors -> Rewritten Memory A
    [204.2, 204.75, 205.55, 206.4],   // Rewritten Memory A -> Rewritten Memory B
    [215.6, 216.15, 217.0, 217.9],    // Rewritten Memory B -> Lake Submersion
    [249.6, 251.8, 254.34, 254.37],   // Final Confession slow whiteout -> hard cut to black!
  ];
  let w = 0;
  for (const [s, p0, p1, e] of flashes) {
    if (t >= s && t <= e) {
      let v = 0;
      if (t < p0) v = smoothstep(s, p0, t);
      else if (t <= p1) v = 1;
      else v = 1 - smoothstep(p1, e, t);
      if (v > w) w = v;
    }
  }
  return w;
}

// Compute exact blackouts matching MV
export function getBlackFade(t) {
  if (t >= 4.5 && t < 5.53) return 1;
  if (t >= 254.37 && t < 256.5) return 1;
  if (t >= 283.7) return 1;
  return 0;
}

// Determine 1:1 pillarbox vs 16:9 widescreen factor (0 = pure 1:1, 1 = full 16:9)
export function getWideFactor(t) {
  if (t < 154.8) return 0; // Strict 1:1 through Act I & Intermission
  if (t < 155.35) return smoothstep(154.8, 155.35, t); // Shatter out into 16:9!
  if (t < 254.37) return 1; // Full 16:9 through Climax, Act II, Confession!
  return 0; // Snaps back to 1:1 for Credits & Chapter 7 Side B!
}

// Draw crisp integer-scaled pixel art sprite (never blurry!)
export function drawSpr(ctx, img, x, y, scale = 1, opts = {}) {
  if (!img) return;
  const {
    anchorX = 0.5,
    anchorY = 0.5,
    flipX = false,
    flipY = false,
    alpha = 1,
    tint = null,
    rot = 0,
    scaleX = scale,
    scaleY = scale,
  } = opts;
  const doFlipX = Boolean(flipX) !== (scaleX < 0);
  const doFlipY = Boolean(flipY) !== (scaleY < 0);
  const w = Math.round(img.width * Math.abs(scaleX));
  const h = Math.round(img.height * Math.abs(scaleY));
  ctx.save();
  ctx.imageSmoothingEnabled = false;
  if (alpha < 1) ctx.globalAlpha *= alpha;
  ctx.translate(Math.round(x), Math.round(y));
  if (rot !== 0) ctx.rotate(rot);
  if (doFlipX || doFlipY) ctx.scale(doFlipX ? -1 : 1, doFlipY ? -1 : 1);
  ctx.drawImage(img, Math.round(-w * anchorX), Math.round(-h * anchorY), w, h);
  ctx.restore();
}

// Draw authentic retro RPG / Deltarune dialogue box on pixelCanvas (640x360)
export function drawDialogueBox(ctx, lines, progress, opts = {}) {
  const {
    x = SQ_X + 12,
    y = 266,
    w = SQ_W - 24,
    h = 80,
    portrait = null,
    borderColor = '#ffffff',
    bgColor = '#000000',
    textColor = '#ffffff',
    accentWord = null,
    accentColor = '#ff4a68',
    fontSize = 11,
    lineHeight = 18,
    padding = 12,
    borderWidth = 3,
    asterisk = false,
  } = opts;

  ctx.save();
  ctx.imageSmoothingEnabled = false;

  // Outer black margin + crisp pixel border (matching SFB & Deltarune boxes)
  ctx.fillStyle = bgColor;
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));

  // Crisp double-pixel white frame with rounded corner notches (retro GB/Deltarune hybrid)
  ctx.fillStyle = borderColor;
  const bx = Math.round(x);
  const by = Math.round(y);
  const bw = Math.round(w);
  const bh = Math.round(h);
  const b = borderWidth;
  ctx.fillRect(bx + b, by, bw - b * 2, b);
  ctx.fillRect(bx + b, by + bh - b, bw - b * 2, b);
  ctx.fillRect(bx, by + b, b, bh - b * 2);
  ctx.fillRect(bx + bw - b, by + b, b, bh - b * 2);
  // Inner corner pixels
  ctx.fillRect(bx + b, by + b, b, b);
  ctx.fillRect(bx + bw - b * 2, by + b, b, b);
  ctx.fillRect(bx + b, by + bh - b * 2, b, b);
  ctx.fillRect(bx + bw - b * 2, by + bh - b * 2, b, b);

  let textX = bx + padding + 4;
  if (portrait) {
    // Draw authentic Deltarune face portrait on left inside box
    const pScale = Math.min(1.15, (bh - 16) / Math.max(1, portrait.height));
    const pw = Math.round(portrait.width * pScale);
    const ph = Math.round(portrait.height * pScale);
    ctx.drawImage(portrait, bx + 12, by + Math.round((bh - ph) / 2), pw, ph);
    textX = bx + 16 + pw + 8;
  }

  const fullText = lines.join('\n');
  const totalChars = fullText.length;
  const shownChars = Math.floor(clamp(progress, 0, 1) * totalChars);

  ctx.font = `${fontSize}px "PressStart2P", monospace`;
  ctx.textBaseline = 'top';

  let charCount = 0;
  const startY = by + padding + 4;
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const remaining = shownChars - charCount;
    if (remaining <= 0) break;
    const vis = line.slice(0, remaining);
    const prefix = asterisk && i === 0 ? '* ' : asterisk ? '  ' : '';
    const ly = startY + i * lineHeight;

    if (accentWord && vis.includes(accentWord)) {
      const idx = vis.indexOf(accentWord);
      const before = prefix + vis.slice(0, idx);
      const mid = accentWord;
      const after = vis.slice(idx + accentWord.length);
      ctx.fillStyle = textColor;
      ctx.fillText(before, textX, ly);
      const w1 = ctx.measureText(before).width;
      ctx.fillStyle = accentColor;
      ctx.fillText(mid, textX + w1, ly);
      const w2 = ctx.measureText(mid).width;
      ctx.fillStyle = textColor;
      ctx.fillText(after, textX + w1 + w2, ly);
    } else {
      ctx.fillStyle = textColor;
      ctx.fillText(prefix + vis, textX, ly);
    }
    charCount += line.length + 1;
  }

  ctx.restore();
}

// Draw authentic retro choice box with Red SOUL cursor (♥)
export function drawChoiceBox(ctx, options, selectedIdx, heartImg, opts = {}) {
  const {
    x = SQ_X + 12,
    y = 266,
    w = SQ_W - 24,
    h = 80,
    borderColor = '#ffffff',
    fontSize = 11,
    horizontal = false,
    progress = 1,
    highlightSelected = true,
  } = opts;

  ctx.save();
  ctx.imageSmoothingEnabled = false;
  ctx.fillStyle = '#000000';
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));

  // Border
  ctx.fillStyle = borderColor;
  const bx = Math.round(x), by = Math.round(y), bw = Math.round(w), bh = Math.round(h), b = 3;
  ctx.fillRect(bx + b, by, bw - b * 2, b);
  ctx.fillRect(bx + b, by + bh - b, bw - b * 2, b);
  ctx.fillRect(bx, by + b, b, bh - b * 2);
  ctx.fillRect(bx + bw - b, by + b, b, bh - b * 2);

  ctx.font = `${fontSize}px "PressStart2P", monospace`;
  ctx.textBaseline = 'middle';

  for (let i = 0; i < options.length; i++) {
    const label = options[i].slice(0, Math.floor(options[i].length * clamp(progress)));
    const isSel = i === selectedIdx;
    let ox, oy;
    if (horizontal) {
      ox = bx + (i === 0 ? 52 : Math.round(bw * 0.56));
      oy = by + Math.round(bh * 0.5);
    } else {
      ox = bx + 44;
      oy = by + 26 + i * 28;
    }
    if (isSel && heartImg) {
      drawSpr(ctx, heartImg, ox - 20, oy, 1, { anchorX: 0.5, anchorY: 0.5 });
    } else if (isSel) {
      ctx.fillStyle = '#ff1a24';
      ctx.fillText('>', ox - 22, oy);
    }
    ctx.fillStyle = isSel && highlightSelected ? '#fff27a' : '#ffffff';
    ctx.fillText(label, ox, oy);
  }
  ctx.restore();
}

// Draw clean outlined lyric text on high-res overlay canvas (matching Skies Forever Blue's iconic pixel lyric overlay)
export function drawOverlayLyric(octx, W, H, lines, progress, opts = {}) {
  const {
    xNorm = 0.25,
    yNorm = 0.78,
    align = 'left',
    fontSize = Math.round(H * 0.036),
    color = '#ffffff',
    outlineColor = '#283664',
    outlineWidth = Math.max(4, Math.round(H * 0.008)),
    alpha = 1,
    wideMode = false,
  } = opts;

  if (alpha <= 0.001) return;
  const full = lines.join('\n');
  const shown = Math.floor(clamp(progress, 0, 1) * full.length);

  octx.save();
  octx.globalAlpha = clamp(alpha);
  octx.font = `700 ${fontSize}px "PressStart2P", monospace`;
  octx.textAlign = align;
  octx.textBaseline = 'top';
  octx.lineJoin = 'round';

  const baseX = Math.round(W * xNorm);
  const baseY = Math.round(H * yNorm);
  const lh = Math.round(fontSize * 1.58);

  let count = 0;
  for (let i = 0; i < lines.length; i++) {
    const rem = shown - count;
    if (rem <= 0) break;
    const txt = lines[i].slice(0, rem);
    const ly = baseY + i * lh;
    // Crisp dark pixel-style outline + subtle drop shadow
    octx.strokeStyle = outlineColor;
    octx.lineWidth = outlineWidth;
    octx.strokeText(txt, baseX, ly);
    octx.fillStyle = outlineColor;
    octx.fillText(txt, baseX + Math.round(outlineWidth * 0.35), ly + Math.round(outlineWidth * 0.35));
    octx.fillStyle = color;
    octx.fillText(txt, baseX, ly);
    count += lines[i].length + 1;
  }
  octx.restore();
}

// Draw authentic crisp pixel clouds (retro Game Boy / Deltarune palette)
export function drawPixelCloud(ctx, x, y, w, h, mainColor = '#ffffff', shadeColor = '#bfe8ff') {
  ctx.save();
  const px = Math.round(x);
  const py = Math.round(y);
  const p = 4; // crisp pixel unit
  const cols = Math.max(4, Math.round(w / p));
  const rows = Math.max(2, Math.round(h / p));
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const nx = (c / (cols - 1)) * 2 - 1;
      const ny = (r / (rows - 1)) * 2 - 1;
      // Puff silhouette: flatter bottom, bumpy top
      const bump = Math.sin(c * 0.85) * 0.22;
      const dist = nx * nx * 0.95 + (ny - 0.15 - bump) * (ny - 0.15 - bump) * 1.4;
      if (dist < 0.78 && ny < 0.85) {
        ctx.fillStyle = r >= rows - 1 || ny > 0.35 ? shadeColor : mainColor;
        ctx.fillRect(px + c * p, py + r * p, p, p);
      }
    }
  }
  ctx.restore();
}

// Draw layered crisp pixel mountains (faithful to SFB's cobalt/cyan alpine peaks + Deltarune Glacier echo)
export function drawPixelMountains(ctx, yBase, width, scrollX = 0, palette = {}) {
  const {
    peakDark = '#1854b8',
    peakMid = '#287ae6',
    peakLight = '#68c3ff',
    snowCap = '#d9f4ff',
  } = palette;

  const peaks = [
    { cx: 95, w: 220, h: 105 },
    { cx: 260, w: 260, h: 128 },
    { cx: 430, w: 240, h: 112 },
    { cx: 575, w: 210, h: 98 },
  ];
  const p = 3;
  ctx.save();
  for (const pk of peaks) {
    const cx = pk.cx + scrollX;
    for (let dy = 0; dy < pk.h; dy += p) {
      const frac = dy / pk.h;
      const halfW = Math.round((pk.w * 0.5) * frac);
      const y = Math.round(yBase - pk.h + dy);
      const xL = Math.round(cx - halfW);
      // Left sunlit face, right shaded face with jagged ridge
      const ridgeOff = Math.round(Math.sin(dy * 0.17 + pk.cx) * 5);
      ctx.fillStyle = frac < 0.24 ? snowCap : peakMid;
      ctx.fillRect(xL, y, Math.max(p, halfW + ridgeOff), p);
      ctx.fillStyle = frac < 0.2 ? '#a5e1ff' : peakDark;
      ctx.fillRect(Math.round(cx + ridgeOff), y, Math.max(p, halfW - ridgeOff), p);
      // Crisp highlight pixel striations
      if (frac >= 0.24 && frac < 0.7 && (dy / p) % 3 === 0) {
        ctx.fillStyle = peakLight;
        ctx.fillRect(xL + p * 2, y, Math.max(p, Math.round(halfW * 0.25)), p);
      }
    }
  }
  ctx.restore();
}

// Draw Act II corrupted "out-of-bounds" glitch border tiles (exact SFB NG+ & Ch3 Sword Route OOB tribute!)
export function drawGlitchBorder(ctx, timeSec, sprites, intensity = 1, seedBase = 101) {
  if (intensity <= 0.01) return;
  const tile = 24;
  const tStep = Math.floor(timeSec * 6); // crispy 6fps memory flicker
  const glitchColors = [
    '#163824', '#2e7d32', '#642018', '#b84a1e', '#1a2f6e',
    '#4d2478', '#0d1522', '#266680', '#8c2038', '#3c6e3c',
  ];
  const sprKeys = [
    'board_iceblock', 'board_tree_withered', 'board_cactus_cold', 'board_tree_dead',
    'board_b2tree_l', 'board_manhole', 'board_waterfall', 'board_blue_bird',
    'board_icedoor', 'icespell_hex',
  ];

  ctx.save();
  ctx.imageSmoothingEnabled = false;
  const cols = Math.ceil(PW / tile);
  const rows = Math.ceil(PH / tile);

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      // Only outer perimeter columns (left 0..3 and right cols-4..cols-1) and occasional top/bottom corners
      const edgeDist = Math.min(c, cols - 1 - c);
      const yDist = Math.min(r, rows - 1 - r);
      const onSide = edgeDist < 3;
      const onCorner = edgeDist < 5 && yDist < 2;
      if (!onSide && !onCorner) continue;

      const h = hash2(c * 17 + seedBase, r * 31 + Math.floor(tStep * 0.25));
      const threshold = onSide ? (edgeDist === 0 ? 0.85 : edgeDist === 1 ? 0.62 : 0.34) : 0.42;
      if (h > threshold * intensity) continue;

      const x = c * tile;
      const y = r * tile;
      const colIdx = Math.floor(hash2(c + tStep * 0, r * 7 + seedBase) * glitchColors.length);
      ctx.fillStyle = glitchColors[colIdx];
      ctx.globalAlpha = 0.88 * intensity;
      ctx.fillRect(x, y, tile, tile);

      // Sub-tile pixel texture (out-of-bounds RPG tile noise)
      const h2 = hash2(c * 5 + tStep, r * 11 + seedBase);
      if (h2 < 0.45) {
        ctx.fillStyle = glitchColors[(colIdx + 3) % glitchColors.length];
        ctx.fillRect(x + 4, y + 4, tile - 8, 6);
        ctx.fillRect(x + 2, y + 14, 10, 6);
      } else if (h2 < 0.72 && sprites) {
        const sk = sprKeys[Math.floor(h2 * 100) % sprKeys.length];
        const im = sprites.get(sk, tStep);
        if (im) {
          ctx.globalAlpha = 0.78 * intensity;
          ctx.drawImage(im, x + 2, y + 2, tile - 4, tile - 4);
        }
      }
    }
  }
  ctx.restore();
}

// Draw pixel snowfall / floating motes
export function drawSnowParticles(ctx, timeSec, count = 48, opts = {}) {
  const {
    xMin = 0,
    xMax = PW,
    yMin = 0,
    yMax = PH,
    speedY = 26,
    windX = -12,
    color = '#e8f7ff',
    size = 2,
    alpha = 0.85,
    seed = 74,
  } = opts;

  ctx.save();
  ctx.fillStyle = color;
  const spanX = xMax - xMin;
  const spanY = yMax - yMin;
  for (let i = 0; i < count; i++) {
    const r1 = hash2(i, seed);
    const r2 = hash2(i, seed + 13);
    const r3 = hash2(i, seed + 29);
    const spd = 0.6 + r3 * 0.8;
    const px = xMin + (((r1 * spanX + timeSec * windX * spd + Math.sin(timeSec * 1.8 + i) * 8) % spanX) + spanX) % spanX;
    const py = yMin + (((r2 * spanY + timeSec * speedY * spd) % spanY) + spanY) % spanY;
    const sz = r3 > 0.75 ? size + 1 : size;
    ctx.globalAlpha = alpha * (0.45 + 0.55 * r3);
    ctx.fillRect(Math.round(px), Math.round(py), sz, sz);
  }
  ctx.restore();
}

// Draw glowing pixel red SOUL with soft aura
export function drawGlowingSoul(ctx, heartImg, x, y, scale = 1, pulse = 0, alpha = 1) {
  ctx.save();
  ctx.globalAlpha = alpha;
  // Soft crimson pixel halo
  const grad = ctx.createRadialGradient(x, y, 2, x, y, 22 * scale * (1 + pulse * 0.25));
  grad.addColorStop(0, 'rgba(255, 36, 56, 0.55)');
  grad.addColorStop(0.5, 'rgba(255, 20, 48, 0.18)');
  grad.addColorStop(1, 'rgba(255, 20, 48, 0)');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(x, y, 24 * scale * (1 + pulse * 0.25), 0, Math.PI * 2);
  ctx.fill();
  if (heartImg) {
    drawSpr(ctx, heartImg, x, y, scale * (1 + pulse * 0.08), { alpha });
  }
  ctx.restore();
}
