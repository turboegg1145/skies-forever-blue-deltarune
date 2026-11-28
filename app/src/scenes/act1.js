// ACT I Scenes (00:00.0 - 02:07.8) + Reusable Hilltop & Neighbor scenes for Act II/Finale
import {
  PW, PH, SQ_X, SQ_W, SQ_H,
  clamp, lerp, smoothstep, easeOutCubic, easeInOutCubic, range01,
  hash2, mixColor, rgb,
  drawSpr, drawDialogueBox, drawChoiceBox, drawOverlayLyric,
  drawPixelCloud, drawPixelMountains, drawGlitchBorder, drawSnowParticles, drawGlowingSoul,
} from '../core.js';

// ============================================================================
// SCENE 01: Opening 8-Bit RPG Boss Defeat (00:00.00 - 00:04.50)
// Roaring Knight + ERAM echo vs HERO_SWORD & White Cloak, HP/MP sum = 74
// ============================================================================
export function renderOpeningBoss(ctx, octx, W, H, t, sprites, audio) {
  ctx.fillStyle = '#000000';
  ctx.fillRect(0, 0, PW, PH);

  // Beat timings:
  // 0.00 - 1.35: Boss hovers menacingly
  // 1.35 - 2.35: Crimson slash & impact hit-flash (ERAM flash echo!)
  // 2.35 - 3.35: Boss pixel-strip dissolve downward
  // 3.35 - 3.85: Victory stillness with stat boxes
  // 3.85 - 4.50: Stat boxes vanish, two tiny heroes alone in the dark
  const cx = PW / 2;

  // Boss sprite: ERAM / Shadow Mantle Holder (whose hit SFX is literally SFB's dragon death SFX!)
  // backed by the Roaring Knight's skeletal winged silhouette!
  if (t < 3.35) {
    const isHit = t >= 1.35 && t < 2.35;
    const isDissolve = t >= 2.35;
    const shakeX = isHit ? Math.round(Math.sin(t * 78) * 6) : 0;
    const shakeY = isHit ? Math.round(Math.cos(t * 62) * 3) : Math.round(Math.sin(t * 3.5) * 3);

    const knightKey = isHit ? 'knight_hurt' : (t < 0.85 ? 'knight_pose' : 'knight_roar');
    const knightImg = sprites.get(knightKey, Math.floor(t * 6));
    const mantleKey = isHit ? 'mantle_fire' : (t < 0.85 ? 'mantle_idle' : 'mantle_laugh');
    const mantleImg = sprites.get(mantleKey, Math.floor(t * 8));

    if (!isDissolve) {
      const flickerHide = isHit && Math.floor(t * 30) % 3 === 0;
      if (!flickerHide) {
        // Skeletal Roaring Knight wings looming behind
        drawSpr(ctx, knightImg, cx + shakeX, 112 + shakeY, 2.0, { alpha: 0.92 });
        // Shadow Mantle / ERAM burning grin centered at the core!
        if (mantleImg) {
          drawSpr(ctx, mantleImg, cx + shakeX, 120 + shakeY, 2.85, {
            alpha: isHit ? 1.0 : 0.95,
          });
        }
      }
    } else if (knightImg) {
      // Classic 8-bit scanline pixel dissolve downward
      const dp = range01(t, 2.35, 3.32);
      const scale = 2;
      const bw = knightImg.width * scale;
      const bh = knightImg.height * scale;
      const bx = Math.round(cx - bw / 2);
      const by = Math.round(112 - bh / 2);
      ctx.save();
      ctx.imageSmoothingEnabled = false;
      ctx.globalAlpha = 1 - dp * 0.9;
      for (let sy = 0; sy < knightImg.height; sy += 2) {
        const r = hash2(sy, 74);
        if (r < dp) continue;
        const drop = Math.round(dp * dp * 38 * (0.4 + r));
        const drift = Math.round((r - 0.5) * dp * 28);
        ctx.drawImage(knightImg, 0, sy, knightImg.width, 2, bx + drift, by + sy * scale + drop, bw, 4);
      }
      if (mantleImg && dp < 0.55) {
        drawSpr(ctx, mantleImg, cx, 120 + dp * 28, 2.85, { alpha: (1 - dp / 0.55) * 0.72 });
      }
      ctx.restore();
    }

    // Crimson Sword/Knight slash arc on impact
    if (t >= 1.25 && t < 1.85) {
      const slashIdx = Math.floor(range01(t, 1.25, 1.85) * sprites.frameCount('knight_slash'));
      const slash = sprites.get('knight_slash', slashIdx);
      drawSpr(ctx, slash, cx, 116, 1.6, { alpha: 0.95 });
    }
  }

  // Two 16x16 Sword Route Heroes (HERO_SWORD + White Cloak) facing up
  const heroY = 204;
  const heroBob = t > 3.35 ? 0 : Math.round(Math.sin(t * 5) * 1);
  const isStriking = t >= 1.15 && t < 1.75;
  const krisBoard = isStriking
    ? sprites.get('board_kris_strike_u', Math.floor(range01(t, 1.15, 1.75) * sprites.frameCount('board_kris_strike_u')))
    : sprites.get('board_kris_u', Math.floor(t * 3));
  const deerBoard = sprites.get('board_deer_u', Math.floor(t * 3));
  drawSpr(ctx, krisBoard, cx - 72, heroY + heroBob - (isStriking ? 12 : 0), 2);
  drawSpr(ctx, deerBoard, cx + 72, heroY + heroBob, 2);

  // Classic 8-bit Stat Boxes: HP 35 / MP 12 & HP 23 / MP 4 (Sum = 74!)
  if (t < 3.85) {
    const drawStatBox = (x, hp, mp) => {
      const y = 236, w = 132, h = 68, b = 3;
      ctx.fillStyle = '#000000';
      ctx.fillRect(x, y, w, h);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(x + b, y, w - b * 2, b);
      ctx.fillRect(x + b, y + h - b, w - b * 2, b);
      ctx.fillRect(x, y + b, b, h - b * 2);
      ctx.fillRect(x + w - b, y + b, b, h - b * 2);

      ctx.font = '13px "PressStart2P", monospace';
      ctx.textBaseline = 'top';
      ctx.fillStyle = '#ffffff';
      ctx.fillText('HP', x + 16, y + 14);
      ctx.fillText('MP', x + 16, y + 40);
      ctx.fillStyle = '#f45d6a';
      ctx.fillText(String(hp).padStart(2, ' '), x + 78, y + 14);
      ctx.fillText(String(mp).padStart(2, ' '), x + 78, y + 40);
    };
    drawStatBox(cx - 144, 35, 12);
    drawStatBox(cx + 12, 23, 4);
  }
}

// ============================================================================
// SCENE 02 / 06 / 13: The Ending Hilltop (Intro 1:1, Reprise 1:1, Finale 16:9)
// ============================================================================
export function renderHilltopScene(ctx, octx, W, H, t, sprites, audio, mode = 'intro') {
  const isFinale = mode === 'finale';
  const isReprise = mode === 'reprise';

  // Vertical sky pan in intro (00:23.5 -> 00:29.8)
  const panP = mode === 'intro' ? easeInOutCubic(range01(t, 23.4, 29.8)) : 0;
  const camY = Math.round(panP * 305);

  // Nightfall dim at the end of Reprise (02:06.1 -> 02:07.8)
  const nightP = isReprise ? smoothstep(126.1, 127.6, t) : 0;

  // Sky gradient — brighter pastel Forever Blue in Finale!
  const skyTop = isFinale ? [52, 174, 255] : [18, 132, 242];
  const skyBot = isFinale ? [168, 234, 255] : [76, 186, 255];
  const grad = ctx.createLinearGradient(0, 0, 0, PH);
  grad.addColorStop(0, rgb(mixColor(skyTop, [4, 8, 22], nightP)));
  grad.addColorStop(1, rgb(mixColor(skyBot, [10, 18, 42], nightP)));
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, PW, PH);

  // Radiant Pixel Sun (revealed as camera pans up into the sky in Intro!)
  const sunY = -148 + camY;
  if (sunY > -100 && sunY < PH + 100) {
    const sx = PW / 2;
    const rings = [
      { r: 54, col: 'rgba(130, 214, 255, 0.45)' },
      { r: 40, col: 'rgba(182, 234, 255, 0.72)' },
      { r: 28, col: 'rgba(225, 248, 255, 0.92)' },
      { r: 19, col: '#fffde0' },
    ];
    for (const rg of rings) {
      ctx.fillStyle = rg.col;
      ctx.beginPath();
      ctx.arc(sx, sunY, rg.r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Drifting pixel clouds
  const cloudDrift = t * 5;
  const clouds = [
    { x: 185, y: -220, w: 68, h: 24 },
    { x: 390, y: -185, w: 80, h: 26 },
    { x: 240, y: -105, w: 64, h: 22 },
    { x: 430, y: -72, w: 72, h: 24 },
    { x: 160, y: 24, w: 56, h: 20 },
    { x: 450, y: 38, w: 66, h: 22 },
  ];
  for (const c of clouds) {
    const cx = ((c.x + cloudDrift) % (PW + 120)) - 60;
    const cy = c.y + camY;
    if (cy > -40 && cy < PH + 40) {
      drawPixelCloud(
        ctx, cx, cy, c.w, c.h,
        rgb(mixColor([255, 255, 255], [40, 56, 94], nightP)),
        rgb(mixColor([186, 234, 255], [22, 32, 62], nightP))
      );
    }
  }

  // Twin Birds soaring across the sky (Intro 00:25.2 - 00:30.6 -> Kris cobalt & Noelle snow-white!)
  if (mode === 'intro' && t >= 24.8 && t <= 31.2) {
    const bp = range01(t, 24.8, 30.8);
    const flap = Math.sin(t * 14) > 0;
    const drawBird = (x, y, col) => {
      ctx.fillStyle = col;
      const px = Math.round(x), py = Math.round(y);
      if (flap) {
        ctx.fillRect(px - 8, py - 4, 6, 3);
        ctx.fillRect(px - 3, py - 1, 6, 3);
        ctx.fillRect(px + 2, py - 4, 6, 3);
      } else {
        ctx.fillRect(px - 8, py + 1, 6, 3);
        ctx.fillRect(px - 3, py - 1, 6, 3);
        ctx.fillRect(px + 2, py + 1, 6, 3);
      }
    };
    drawBird(lerp(240, 440, bp), lerp(-60, -142, bp) + camY, '#1d3da8');
    drawBird(lerp(262, 464, bp), lerp(-50, -134, bp) + camY, '#fff3f8');
  }

  // Alpine / Glacier Mountains
  const mBase = 152 + camY;
  if (mBase < PH + 160) {
    drawPixelMountains(ctx, mBase, PW, 0, {
      peakDark: rgb(mixColor(isFinale ? [34, 112, 206] : [20, 82, 186], [8, 16, 40], nightP)),
      peakMid: rgb(mixColor(isFinale ? [66, 158, 240] : [38, 128, 232], [14, 26, 56], nightP)),
      peakLight: rgb(mixColor(isFinale ? [144, 218, 255] : [102, 198, 255], [24, 42, 80], nightP)),
      snowCap: rgb(mixColor([228, 248, 255], [40, 54, 86], nightP)),
    });
  }

  // Shimmering Glacier Lake band behind the hilltop
  const waterY = 148 + camY;
  if (waterY < PH + 60) {
    ctx.fillStyle = rgb(mixColor(isFinale ? [102, 230, 232] : [64, 212, 224], [10, 28, 46], nightP));
    ctx.fillRect(0, waterY, PW, 44);
    // Horizontal pixel wave highlights
    ctx.fillStyle = rgb(mixColor([220, 252, 255], [26, 54, 80], nightP));
    for (let i = 0; i < 24; i++) {
      const wx = ((i * 53 + Math.floor(t * 16) * (i % 2 === 0 ? 1 : -1)) % PW + PW) % PW;
      const wy = waterY + 5 + (i % 5) * 7;
      ctx.fillRect(wx, wy, 14 + (i % 3) * 6, 2);
    }
  }

  // Hilltop Meadow Platform (vibrant mint/emerald in daylight, deep indigo-pine in nightfall)
  const hillY = 172 + camY;
  if (hillY < PH + 120) {
    // Left & right cliff drop edges
    const cliffL = isFinale ? 84 : SQ_X + 18;
    const cliffR = isFinale ? PW - 84 : SQ_X + SQ_W - 18;

    // Meadow surface
    ctx.fillStyle = rgb(mixColor(isFinale ? [136, 248, 148] : [108, 240, 122], [12, 34, 24], nightP));
    ctx.fillRect(cliffL, hillY, cliffR - cliffL, PH - hillY + 40);
    // Raised crown in center
    ctx.fillRect(cliffL + 36, hillY - 12, cliffR - cliffL - 72, 14);
    // Crisp top grass trim
    ctx.fillStyle = rgb(mixColor([184, 255, 178], [22, 52, 38], nightP));
    ctx.fillRect(cliffL + 36, hillY - 12, cliffR - cliffL - 72, 3);

    // Rocky cliff walls on sides
    const rockDark = rgb(mixColor([78, 92, 152], [10, 12, 24], nightP));
    const rockMid = rgb(mixColor([118, 134, 198], [16, 20, 38], nightP));
    ctx.fillStyle = rockDark;
    ctx.fillRect(0, hillY + 12, cliffL + 4, PH - hillY + 40);
    ctx.fillRect(cliffR - 4, hillY + 12, PW - cliffR + 4, PH - hillY + 40);
    ctx.fillStyle = rockMid;
    ctx.fillRect(cliffL - 10, hillY + 12, 12, PH - hillY + 40);
    ctx.fillRect(cliffR - 2, hillY + 12, 12, PH - hillY + 40);

    // Grass tufts
    ctx.fillStyle = rgb(mixColor([54, 194, 86], [8, 22, 16], nightP));
    for (let i = 0; i < 18; i++) {
      const gx = cliffL + 22 + Math.floor(hash2(i, 12) * (cliffR - cliffL - 44));
      const gy = hillY + 8 + Math.floor(hash2(i, 45) * 140);
      ctx.fillRect(gx, gy, 3, 5);
      ctx.fillRect(gx + 5, gy + 2, 3, 4);
    }

    // Pine trees flanking the cliff (classic crisp RPG pixel pines!)
    const drawPine = (tx, ty) => {
      const leafDark = rgb(mixColor([22, 118, 56], [5, 16, 14], nightP));
      const leafBright = rgb(mixColor([54, 186, 84], [10, 28, 22], nightP));
      const trunk = rgb(mixColor([112, 68, 42], [18, 12, 10], nightP));
      ctx.fillStyle = trunk;
      ctx.fillRect(tx - 4, ty - 10, 8, 14);
      const tiers = [
        { w: 36, y: -12, h: 16 },
        { w: 28, y: -24, h: 15 },
        { w: 18, y: -36, h: 14 },
        { w: 10, y: -46, h: 12 },
      ];
      for (const tr of tiers) {
        ctx.fillStyle = leafDark;
        ctx.fillRect(tx - tr.w / 2, ty + tr.y - tr.h, tr.w, tr.h);
        ctx.fillStyle = leafBright;
        ctx.fillRect(tx - tr.w / 2 + 2, ty + tr.y - tr.h, tr.w / 2 - 1, tr.h - 3);
      }
    };
    drawPine(cliffL + 16, hillY + 4);
    drawPine(cliffR - 16, hillY + 4);
    if (isFinale) {
      drawPine(cliffL - 22, hillY + 14);
      drawPine(cliffR + 22, hillY + 14);
    }

    // Crisp retro pixel meadow blossoms (matching SFB's iconic blue/rose/gold hilltop flowers!)
    const sway = Math.round(Math.sin(t * 2.2) * 1);
    const meadowFlowers = [
      { x: PW / 2 - 48, y: hillY + 10, c1: '#42a8ff', c2: '#fff4a8' },
      { x: PW / 2 + 34, y: hillY + 6,  c1: '#ff78b8', c2: '#ffffff' },
      { x: PW / 2 - 96, y: hillY + 94, c1: '#ffd864', c2: '#ffffff' },
      { x: PW / 2 + 92, y: hillY + 90, c1: '#8ce0ff', c2: '#fff4a8' },
      { x: PW / 2 - 118, y: hillY + 124, c1: '#ff90c8', c2: '#ffffff' },
      { x: PW / 2 + 114, y: hillY + 126, c1: '#ffe072', c2: '#ffffff' },
      { x: PW / 2 - 14, y: hillY + 114, c1: '#70c4ff', c2: '#ffffff' },
    ];
    ctx.save();
    ctx.globalAlpha = 1 - nightP * 0.85;
    for (const fl of meadowFlowers) {
      const fx = Math.round(fl.x + sway);
      const fy = Math.round(fl.y);
      // Leaf base
      ctx.fillStyle = '#248844';
      ctx.fillRect(fx - 7, fy + 3, 14, 4);
      // 4 crisp petals
      ctx.fillStyle = fl.c1;
      ctx.fillRect(fx - 5, fy - 5, 10, 10);
      ctx.fillRect(fx - 7, fy - 3, 14, 6);
      ctx.fillRect(fx - 3, fy - 7, 6, 14);
      // Center pistil
      ctx.fillStyle = fl.c2;
      ctx.fillRect(fx - 2, fy - 2, 4, 4);
    }
    ctx.restore();

    // Haunting Ch3 Sword Route Glacier Door / Shelter arch quietly materializing as nightfall consumes the hill!
    if (isReprise && nightP > 0.25) {
      const doorA = smoothstep(0.25, 0.9, nightP) * 0.62;
      drawSpr(ctx, sprites.get('board_icedoor', Math.floor(t * 2)), PW / 2, hillY + 8, 1.5, { alpha: doorA });
    }

    // Characters standing on the hilltop!
    const charY = hillY + 52;
    const sep = isFinale ? 118 : 88;

    if (isFinale) {
      // Finale (16:9): Full Dark World Kris & Noelle facing forward in radiant sunlight
      const kris = sprites.get('kris_dw_d', 0);
      const noelle = sprites.get('noelle_walk_d_dw', 0);
      drawSpr(ctx, kris, PW / 2 - sep, charY, 1.8);
      drawSpr(ctx, noelle, PW / 2 + sep, charY, 1.8);
    } else {
      // Intro & Reprise (1:1): Classic 16x16 Sword Route HERO_SWORD & White Cloak!
      // In Reprise nightfall, Kris vanishes first while Noelle stays glowing in the dark!
      const krisAlpha = isReprise ? 1 - smoothstep(126.4, 127.3, t) : 1;
      const kris = sprites.get('board_kris_d', 0);
      const deer = sprites.get('board_deer_d', 0);
      if (krisAlpha > 0.02) {
        drawSpr(ctx, kris, PW / 2 - sep, charY, 2.2, { alpha: krisAlpha });
      }
      drawSpr(ctx, deer, PW / 2 + sep, charY, 2.2);

      // Tiny crimson SOUL dot pulsing silently in Noelle's chest as night closes in!
      if (isReprise && t > 126.8) {
        const dotA = smoothstep(126.8, 127.6, t);
        ctx.fillStyle = `rgba(255, 28, 48, ${dotA})`;
        ctx.fillRect(Math.round(PW / 2 + sep - 2), Math.round(charY - 2), 4, 4);
      }
    }
  }

  // Gentle snowfall motes in Reprise and Finale
  if (isReprise && nightP < 0.7) {
    drawSnowParticles(ctx, t, 28, { xMin: SQ_X, xMax: SQ_X + SQ_W, alpha: 0.55 * (1 - nightP), speedY: 18 });
  } else if (isFinale) {
    drawSnowParticles(ctx, t, 36, { color: '#ffffff', alpha: 0.72, speedY: -14, windX: 10 });
    // Quiet subtle glitch squares in bottom corners (exact SFB 03:49-04:01 detail!)
    const gStep = Math.floor(t * 4);
    ctx.fillStyle = '#1462e0';
    ctx.fillRect(28, PH - 44, 24, 24);
    ctx.fillRect(PW - 58, PH - 48, 26, 26);
    if (gStep % 2 === 0) {
      ctx.fillStyle = '#2498ff';
      ctx.fillRect(6, PH - 22, 18, 18);
      ctx.fillRect(PW - 26, PH - 24, 18, 18);
    }
  }

  // Handwritten "The End" floating in the radiant blue sky (00:27.6 - 00:31.5)
  if (mode === 'intro' && t >= 27.4 && t <= 31.6) {
    const endAlpha = smoothstep(27.4, 28.6, t);
    const endY = lerp(0.11, 0.19, panP);
    octx.save();
    octx.globalAlpha = endAlpha;
    octx.font = `400 ${Math.round(H * 0.135)}px "GreatVibes", cursive`;
    octx.textAlign = 'center';
    octx.textBaseline = 'middle';
    octx.fillStyle = 'rgba(20, 74, 160, 0.35)';
    octx.fillText('The End', W * 0.5 + 3, H * endY + 4);
    octx.fillStyle = '#ffffff';
    octx.fillText('The End', W * 0.5, H * endY);
    octx.restore();
  }

  // Dialogue Box Choreography
  if (mode === 'intro') {
    const boxOpts = { x: SQ_X + 12, y: 264, w: SQ_W - 24, h: 82, fontSize: 11, lineHeight: 20 };
    if (t >= 8.5 && t < 13.4) {
      drawDialogueBox(ctx, ['Seems our journey', 'is now through.'], range01(t, 8.5, 11.8), boxOpts);
    } else if (t >= 14.5 && t < 19.3) {
      drawDialogueBox(ctx, ['All is saved in', 'thanks to you.'], range01(t, 14.5, 17.8), boxOpts);
    } else if (t >= 20.4 && t < 24.8) {
      drawDialogueBox(ctx, ['There was something', 'I should say but'], range01(t, 20.4, 23.8), boxOpts);
    } else if (t >= 24.8 && t < 26.8) {
      drawDialogueBox(ctx, ['Surely it can', 'wait'], range01(t, 24.8, 26.3), boxOpts);
    } else if (t >= 26.8 && t < 31.2) {
      drawDialogueBox(ctx, ['Another', 'day...'], range01(t, 26.8, 29.8), boxOpts);
    }
  } else if (mode === 'reprise') {
    const boxOpts = { x: SQ_X + 12, y: 264, w: SQ_W - 24, h: 82, fontSize: 11, lineHeight: 20 };
    if (t >= 104.3 && t < 108.5) {
      drawDialogueBox(ctx, ['Seems our journey', 'is now through.'], range01(t, 104.3, 107.2), boxOpts);
    } else if (t >= 108.7 && t < 112.9) {
      drawDialogueBox(ctx, ['All is saved in', 'thanks to you.'], range01(t, 108.7, 111.7), boxOpts);
    } else if (t >= 113.1 && t < 115.6) {
      drawDialogueBox(ctx, ['There was', 'something'], range01(t, 113.1, 115.0), boxOpts);
    } else if (t >= 115.6 && t < 118.6) {
      drawDialogueBox(ctx, ['I should say', 'but...'], range01(t, 115.6, 117.7), boxOpts);
    } else if (t >= 118.8 && t < 121.3) {
      drawDialogueBox(ctx, ['I should say', 'but...'], range01(t, 118.8, 120.5), boxOpts);
    } else if (t >= 121.5 && t < 123.7) {
      drawDialogueBox(ctx, ['surely it can', 'wait'], range01(t, 121.5, 123.2), boxOpts);
    } else if (t >= 123.7 && t < 126.1) {
      drawDialogueBox(ctx, ['another', 'day...'], range01(t, 123.7, 125.4), boxOpts);
    }
  } else if (mode === 'finale') {
    // Full 16:9 authentic Deltarune dialogue box with glowing serene Noelle portrait!
    const portrait = sprites.get('face_ext', 13);
    const boxOpts = {
      x: 78, y: 262, w: PW - 156, h: 82,
      portrait, fontSize: 11, lineHeight: 20, asterisk: true,
    };
    if (t >= 229.7 && t < 232.9) {
      drawDialogueBox(ctx, ['Seems our journey is now', 'through...'], range01(t, 229.7, 232.2), boxOpts);
    } else if (t >= 233.0 && t < 235.9) {
      drawDialogueBox(ctx, ['All is saved in thanks', 'to you.'], range01(t, 233.0, 235.3), boxOpts);
    } else if (t >= 236.0 && t < 239.5) {
      drawDialogueBox(ctx, ['There is something I should', 'say...'], range01(t, 236.0, 238.7), {
        ...boxOpts,
        accentWord: 'is',
        accentColor: '#9ce6ff',
      });
    }
  }
}

// ============================================================================
// SCENE 03 / 09: Two Neighbor Houses ("Girl Next Door" — Dreemurr & Holiday)
// Authentic Hometown Autumn Palette + Matching-Scale Transparent Official Houses!
// Act I (00:32.3-00:56.4, 1:1) & Act II Rewritten (03:01.7-03:12.5, 16:9 + OOB Glitch!)
// ============================================================================
export function renderNeighborsScene(ctx, octx, W, H, t, sprites, audio, act2 = false) {
  // Camera pans down from sky -> Hometown autumn street
  const panP = act2
    ? easeOutCubic(range01(t, 181.6, 184.2))
    : easeInOutCubic(range01(t, 32.3, 39.2));
  const walkScroll = act2
    ? easeInOutCubic(range01(t, 189.0, 192.2)) * 88
    : easeInOutCubic(range01(t, 51.6, 55.6)) * 84;

  // In Act I (1:1), nudge horizontal framing slightly right (+22) so Holiday Manor's doorway sits cleanly inside 1:1
  // while Dreemurr House remains clearly visible on the left; in Act II (16:9), camX = 0 reveals both full estates!
  const camX = act2 ? 0 : Math.round(lerp(0, 24, panP));
  const camY = Math.round(lerp(0, 236, panP) + walkScroll);

  // Bright Forever Blue Sky at top (graduating gently into crisp autumn horizon)
  const skyG = ctx.createLinearGradient(0, 0, 0, Math.max(40, 165 - camY));
  skyG.addColorStop(0, '#1890f4');
  skyG.addColorStop(1, '#6ec8ff');
  ctx.fillStyle = skyG;
  ctx.fillRect(0, 0, PW, PH);

  drawPixelCloud(ctx, 185 + t * 3 - camX * 0.3, 44 - camY, 76, 24);
  drawPixelCloud(ctx, 355 + t * 2.2 - camX * 0.3, 80 - camY, 64, 22);
  drawPixelCloud(ctx, 84 + t * 2.5 - camX * 0.3, 62 - camY, 60, 20);

  // Official Hometown Warm Autumn Grass Ground (sampled directly from bg_towntiles.png: #beb050!)
  const hillTop = 148 - camY;
  ctx.fillStyle = '#beb050';
  ctx.fillRect(0, hillTop + 18, PW, 540);
  // Subtle organic autumn meadow contour bands & tiny Hometown grass tufts
  ctx.fillStyle = '#b4a648';
  for (let sy = hillTop + 42; sy < hillTop + 540; sy += 32) {
    ctx.fillRect(0, sy, PW, 10);
  }
  ctx.fillStyle = '#928434';
  for (let i = 0; i < 48; i++) {
    const gx = Math.floor(hash2(i, 71) * (PW + 60)) - camX;
    const gy = hillTop + 48 + Math.floor(hash2(i, 89) * 410);
    ctx.fillRect(gx, gy, 3, 2);
    ctx.fillRect(gx + 4, gy - 1, 2, 3);
  }

  // Official Hometown Orange-Gold Autumn Treeline framing the street horizon!
  const treeY = 176 - camY;
  const treePair = sprites.get('hometown_tree_pair');
  const treeSingle = sprites.get('hometown_tree_single');
  const treeRow = [
    { img: treePair, x: 56, y: treeY, sc: 0.92 },
    { img: treeSingle, x: 148, y: treeY + 4, sc: 0.88 },
    { img: treeSingle, x: 242, y: treeY + 2, sc: 0.90 },
    { img: treePair, x: 356, y: treeY - 2, sc: 0.92 },
    { img: treeSingle, x: 468, y: treeY + 4, sc: 0.88 },
    { img: treePair, x: 576, y: treeY, sc: 0.92 },
  ];
  for (const tr of treeRow) {
    drawSpr(ctx, tr.img, tr.x - camX, tr.y, tr.sc);
  }

  // Crisp Hometown Wooden Backyard Fence behind the houses
  const fenceY = 208 - camY;
  ctx.fillStyle = '#6a3b26';
  ctx.fillRect(0, fenceY + 6, PW, 3);
  ctx.fillRect(0, fenceY + 15, PW, 3);
  for (let fx = -24; fx < PW + 48; fx += 14) {
    const rx = fx - (camX % 14);
    ctx.fillStyle = '#9e5d38';
    ctx.fillRect(rx, fenceY, 6, 22);
    ctx.fillStyle = '#c47c4e';
    ctx.fillRect(rx + 1, fenceY + 1, 3, 18);
  }

  // Official Hometown Lavender-Rose Stone Sidewalk (sampled from bg_towntiles.png: #dec9d1!)
  // Runs cleanly along both houses' front doors and leads south down Hometown's street!
  const yardBase = 390; // Shared bottom baseline for BOTH houses!
  const walkY = yardBase + 14 - camY;
  // Horizontal connecting Hometown sidewalk
  ctx.fillStyle = '#4a3b44';
  ctx.fillRect(0, walkY - 2, PW, 36);
  ctx.fillStyle = '#dec9d1';
  ctx.fillRect(0, walkY, PW, 32);
  ctx.fillStyle = '#c2aeb6';
  ctx.fillRect(0, walkY + 28, PW, 4);
  for (let sx = -32; sx < PW + 64; sx += 24) {
    const tx = sx - (camX % 24);
    ctx.fillStyle = '#a8939d';
    ctx.fillRect(tx, walkY, 2, 32);
  }
  // Short paved walkways connecting each front doormat cleanly to the main sidewalk!
  const krisDoorWorldX = 186;
  const noelleDoorWorldX = 434;
  for (const dx of [krisDoorWorldX, noelleDoorWorldX]) {
    const rx = dx - camX;
    ctx.fillStyle = '#4a3b44';
    ctx.fillRect(rx - 18, yardBase - 4 - camY, 36, 20);
    ctx.fillStyle = '#dec9d1';
    ctx.fillRect(rx - 16, yardBase - 4 - camY, 32, 20);
    ctx.fillStyle = '#a8939d';
    ctx.fillRect(rx - 16, yardBase + 5 - camY, 32, 2);
  }
  // Vertical south avenue descending toward Hometown center (for walk-away transition!)
  const aveX = 312 - camX;
  ctx.fillStyle = '#4a3b44';
  ctx.fillRect(aveX - 24, walkY + 30, 48, 220);
  ctx.fillStyle = '#dec9d1';
  ctx.fillRect(aveX - 22, walkY + 30, 44, 220);
  for (let sy = walkY + 48; sy < walkY + 240; sy += 24) {
    ctx.fillStyle = '#a8939d';
    ctx.fillRect(aveX - 22, sy, 44, 2);
  }

  // Quiet Hometown Pond nestled on the bottom-left lawn (stepped rounded pixel corners + warm earthy bank!)
  const pondX = 120 - camX;
  const pondY = 468 - camY;
  ctx.fillStyle = '#7e7030';
  ctx.fillRect(pondX + 4, pondY - 4, 92, 76);
  ctx.fillRect(pondX - 4, pondY + 4, 108, 60);
  ctx.fillStyle = '#2472de';
  ctx.fillRect(pondX + 6, pondY, 88, 68);
  ctx.fillRect(pondX, pondY + 6, 100, 56);
  ctx.fillStyle = '#5ebcf8';
  ctx.fillRect(pondX + 8, pondY + 4, 84, 5);
  ctx.fillRect(pondX + 18 + Math.round(Math.sin(t * 3) * 4), pondY + 24, 24, 3);
  ctx.fillRect(pondX + 44 - Math.round(Math.sin(t * 2.5) * 4), pondY + 46, 20, 3);
  // Two tiny autumn leaves floating peacefully on the pond
  ctx.fillStyle = '#f48c28';
  ctx.fillRect(pondX + 26, pondY + 38, 4, 3);
  ctx.fillRect(pondX + 74, pondY + 18, 4, 3);

  // Official Hometown Orange-Gold Autumn Trees framing the houses & peeking cleanly behind the rooflines!
  drawSpr(ctx, treeSingle, 98 - camX, yardBase - 120 - camY, 0.92);
  drawSpr(ctx, treeSingle, 244 - camX, yardBase - 134 - camY, 0.88);
  drawSpr(ctx, treeSingle, 616 - camX, yardBase - 122 - camY, 0.92);

  // Soft natural ground shadows anchoring BOTH transparent houses cleanly onto the autumn grass!
  ctx.fillStyle = 'rgba(72, 62, 24, 0.34)';
  ctx.fillRect(102 - camX, yardBase - 6 - camY, 128, 12);
  ctx.fillRect(256 - camX, yardBase - 6 - camY, 356, 12);

  // OFFICIAL TRANSPARENT DELTARUNE HOUSES AT EXACT MATCHING 0.66x PIXEL SCALE!!
  // Zero opaque black rectangles, zero mismatched sub-pixel sticker boxes!
  const houseScale = 0.66;
  const krisHouse = sprites.get('kris_house');
  const noelleHouse = sprites.get('noelle_house_clean');
  if (krisHouse) {
    // 195x190 * 0.66 = 129x125 -> bottom at yardBase
    drawSpr(ctx, krisHouse, 166 - camX, yardBase - Math.round((krisHouse.height * houseScale) / 2) - camY, houseScale);
  }
  if (noelleHouse) {
    // 564x235 * 0.66 = 372x155 -> bottom at yardBase
    drawSpr(ctx, noelleHouse, 434 - camX, yardBase - Math.round((noelleHouse.height * houseScale) / 2) - camY, houseScale);
  }

  // Subtle falling orange-gold Hometown autumn leaves drifting gently across the street!
  for (let i = 0; i < 14; i++) {
    const lx = ((hash2(i, 31) * PW + t * (16 + (i % 3) * 5)) % PW);
    const ly = ((hash2(i, 67) * PH + t * (12 + (i % 2) * 6)) % PH);
    ctx.fillStyle = i % 2 === 0 ? '#f48c28' : '#e05a28';
    ctx.fillRect(Math.round(lx), Math.round(ly), 3, 2);
  }

  // Character Choreography (1.08x crisp Light World sprites matching door proportions!)
  const stepF = Math.floor(t * 5);
  const charScale = 1.08;
  if (!act2) {
    // ACT I (00:32.3 - 00:56.4): Kris visits Holiday Manor's front door -> chooses "Come with me" -> Noelle follows!
    let kx = noelleDoorWorldX, ky = yardBase + 32, kKey = 'kris_lw_u', kf = 0;
    let nx = noelleDoorWorldX, ny = yardBase + 4, nKey = 'noelle_walk_d_lw', nf = 0;

    if (t >= 51.4) {
      const wp = range01(t, 51.4, 55.5);
      if (wp < 0.42) {
        const sp = wp / 0.42;
        kKey = 'kris_lw_l'; kf = stepF;
        nKey = 'noelle_walk_l_lw'; nf = stepF;
        kx = lerp(noelleDoorWorldX, 312, sp);
        ky = yardBase + 30;
        nx = lerp(noelleDoorWorldX, 344, clamp(sp - 0.08, 0, 1));
        ny = lerp(yardBase + 4, yardBase + 28, clamp(sp * 1.4, 0, 1));
      } else {
        const dp = (wp - 0.42) / 0.58;
        kKey = 'kris_lw_d'; kf = stepF;
        nKey = 'noelle_walk_d_lw'; nf = stepF;
        kx = 312;
        ky = lerp(yardBase + 30, 540, dp);
        nx = lerp(344, 312, clamp(dp * 2.5, 0, 1));
        ny = lerp(yardBase + 28, 502, dp);
      }
    }

    drawSpr(ctx, sprites.get(nKey, nf), nx - camX, ny - camY, charScale);
    drawSpr(ctx, sprites.get(kKey, kf), kx - camX, ky - camY, charScale);

    // Exclamation "!" bubble when "Come with me" is selected!
    if (t >= 50.6 && t < 51.8) {
      const bx = Math.round(nx - camX - 9), by = Math.round(ny - camY - 40);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(bx, by, 18, 18);
      ctx.fillStyle = '#000000';
      ctx.fillRect(bx + 2, by + 2, 14, 14);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(bx + 7, by + 4, 4, 6);
      ctx.fillRect(bx + 7, by + 12, 4, 2);
    }

    // Dialogue & Choice Box
    const boxOpts = { x: SQ_X + 12, y: 266, w: SQ_W - 24, h: 80, fontSize: 10, lineHeight: 19 };
    if (t >= 35.0 && t < 39.2) {
      drawDialogueBox(ctx, ["You're going on a", 'journey...?'], range01(t, 35.0, 38.2), {
        ...boxOpts, portrait: sprites.get('noelle_face_ch2', 3),
      });
    } else if (t >= 41.4 && t < 45.4) {
      drawDialogueBox(ctx, ['I suppose this is', 'goodbye then...'], range01(t, 41.4, 44.5), {
        ...boxOpts, portrait: sprites.get('noelle_face_ch2', 10),
      });
    } else if (t >= 45.7 && t < 50.7) {
      const sel = t >= 47.4 ? 1 : 0;
      drawChoiceBox(ctx, ['Goodbye', 'Come with me'], sel, sprites.get('heart', 0), {
        ...boxOpts, progress: range01(t, 45.7, 46.6),
      });
    }
  } else {
    // ACT II REWRITTEN (03:01.7 - 03:12.5, FULL 16:9 + CORRUPTED OUT-OF-BOUNDS BORDER!)
    // BOTH HOUSES IN FULL 16:9 AT MATCHING SCALE — NOELLE MARCHES ACROSS TO KRIS'S DOOR AND LEADS!
    let kx = krisDoorWorldX, ky = yardBase + 6, kKey = 'kris_lw_d', kf = 0;
    let nx = krisDoorWorldX, ny = yardBase + 36, nKey = 'noelle_walk_u_lw', nf = 0;

    if (t < 183.4) {
      // Noelle hurrying across the lavender sidewalk from Holiday Manor to Dreemurr House!
      const ap = easeOutCubic(range01(t, 181.7, 183.4));
      nx = lerp(noelleDoorWorldX, krisDoorWorldX, ap);
      ny = yardBase + 32;
      nKey = 'noelle_walk_l_lw';
      nf = stepF;
    } else if (t >= 188.8) {
      // Noelle leads confidently down Hometown's avenue, Kris follows!
      const wp = range01(t, 188.8, 192.0);
      if (wp < 0.42) {
        const sp = wp / 0.42;
        nKey = 'noelle_walk_r_lw'; nf = stepF;
        kKey = 'kris_lw_r'; kf = stepF;
        nx = lerp(krisDoorWorldX, 312, sp);
        ny = yardBase + 32;
        kx = lerp(krisDoorWorldX, 276, clamp(sp - 0.08, 0, 1));
        ky = lerp(yardBase + 6, yardBase + 30, clamp(sp * 1.4, 0, 1));
      } else {
        const dp = (wp - 0.42) / 0.58;
        nKey = 'noelle_walk_d_lw'; nf = stepF;
        kKey = 'kris_lw_d'; kf = stepF;
        nx = 312;
        ny = lerp(yardBase + 32, 548, dp);
        kx = lerp(276, 312, clamp(dp * 2.5, 0, 1));
        ky = lerp(yardBase + 30, 512, dp);
      }
    }

    drawSpr(ctx, sprites.get(kKey, kf), kx - camX, ky - camY, charScale);
    drawSpr(ctx, sprites.get(nKey, nf), nx - camX, ny - camY, charScale);

    // Out-of-bounds corrupted memory tile borders (exact SFB NG+ & Ch3 Sword Route echo!)
    drawGlitchBorder(ctx, t, sprites, 1.0, 202);

    // Empowered Noelle dialogue!
    const boxOpts = {
      x: 78, y: 266, w: PW - 156, h: 80,
      fontSize: 10, lineHeight: 19, asterisk: true,
    };
    if (t >= 182.8 && t < 186.8) {
      drawDialogueBox(ctx, ['How could I ever let you', 'go off someplace alone?'], range01(t, 182.8, 185.8), {
        ...boxOpts, portrait: sprites.get('face_beach', 2),
      });
    } else if (t >= 186.9 && t < 191.5) {
      drawDialogueBox(ctx, ["I'm coming whether you", 'like it or not!'], range01(t, 186.9, 189.6), {
        ...boxOpts, portrait: sprites.get('noelle_face_ch2', 31),
      });
    }
  }
}

// ============================================================================
// SCENE 04: Act I Illustrated Memory Pans (00:56.4 - 01:21.1, 1:1)
// 00:56.4-01:07.6: Cyber City Snowgrave + Frozen Berdly in the background mist
// 01:07.6-01:21.1: Holiday House Side B Bedroom + Reaching Hand + Crimson Rose
// ============================================================================
export function renderAct1Memories(ctx, octx, W, H, t, sprites, audio) {
  if (t < 67.8) {
    // --- MEMORY A: DUAL-LAYER CH3 SWORD ROUTE ICE PALACE + CH2 CYBER CITY SNOWGRAVE (00:56.4 - 01:07.6) ---
    const p = range01(t, 56.4, 67.6);
    const panX = lerp(0, 128, easeInOutCubic(p));

    // Upper Sky: Dreamy deep-violet to cyber-cyan night sky
    const sg = ctx.createLinearGradient(0, 0, 0, PH);
    sg.addColorStop(0, '#070b26');
    sg.addColorStop(0.48, '#162d6b');
    sg.addColorStop(0.75, '#194578');
    sg.addColorStop(1, '#0b1838');
    ctx.fillStyle = sg;
    ctx.fillRect(0, 0, PW, PH);

    // Cyber starry sky + Cyber City skyline & Ferris Wheel in upper parallax
    const sky = sprites.get('cyber_sky');
    if (sky) {
      for (let x = SQ_X - 40; x < SQ_X + SQ_W + 40; x += sky.width) {
        drawSpr(ctx, sky, x - panX * 0.15, 68, 1, { anchorX: 0, anchorY: 0.5, alpha: 0.92 });
      }
    }
    const city = sprites.get('cyber_city');
    if (city) {
      drawSpr(ctx, city, SQ_X + 195 - panX * 0.3, 182, 0.95, { alpha: 0.78 });
    }
    const ferris = sprites.get('ferris_dw');
    if (ferris) {
      drawSpr(ctx, ferris, SQ_X + 275 - panX * 0.42, 114, 1.05, { alpha: 0.75 });
    }

    // Upper Cyber City Midground Deck: DW Kris leading shy DW Noelle toward frozen Berdly in mist!
    ctx.fillStyle = '#0e193d';
    ctx.fillRect(SQ_X, 178, SQ_W, 32);
    ctx.fillStyle = '#4ad8ff';
    ctx.fillRect(SQ_X, 178, SQ_W, 2);

    const treeF = Math.floor(t * 3);
    drawSpr(ctx, sprites.get('cyber_tree_glow', treeF), SQ_X + 76 - panX * 0.55, 148, 1.45, { alpha: 0.85 });
    drawSpr(ctx, sprites.get('cyber_tree_glow', treeF + 1), SQ_X + 356 - panX * 0.55, 148, 1.45, { alpha: 0.85 });

    // Frozen Berdly crystal quietly revealed in the Cyber City frost as the camera pans right!
    const berdlyX = SQ_X + 365 - panX * 0.75;
    const iceGlow = ctx.createRadialGradient(berdlyX, 152, 4, berdlyX, 152, 42);
    iceGlow.addColorStop(0, 'rgba(130, 232, 255, 0.42)');
    iceGlow.addColorStop(1, 'rgba(130, 232, 255, 0)');
    ctx.fillStyle = iceGlow;
    ctx.fillRect(berdlyX - 42, 110, 84, 84);
    drawSpr(ctx, sprites.get('berdly_ice'), berdlyX, 154, 0.95);

    const walkF = Math.floor(t * 5.5);
    const bob = Math.round(audio.beatPulse * 1.5);
    const dwKrisX = SQ_X + lerp(168, 224, p);
    drawSpr(ctx, sprites.get('noelle_walk_r_blush_dw', walkF), dwKrisX - 36, 162 - bob, 1.5);
    drawSpr(ctx, sprites.get('kris_dw_r', walkF), dwKrisX, 164 - bob, 1.5);

    // === LOWER FOREGROUND: AUTHENTIC CH3 SWORD ROUTE 8-BIT ICE PALACE BOARD! ===
    // Mirroring Cyber City Snowgrave directly below in crisp 16x16 retro Board art!
    const boardTop = 204;
    ctx.fillStyle = '#070a1c';
    ctx.fillRect(SQ_X, boardTop, SQ_W, PH - boardTop);

    // Glowing Ice Palace grid floor & glacier border
    ctx.fillStyle = '#183072';
    ctx.fillRect(SQ_X, boardTop, SQ_W, 4);
    ctx.fillStyle = '#101d48';
    ctx.fillRect(SQ_X, boardTop + 4, SQ_W, 88);
    // Subtle retro 16px tile grid lines
    ctx.fillStyle = 'rgba(102, 178, 255, 0.14)';
    for (let gx = -32; gx < SQ_W + 64; gx += 32) {
      const rx = SQ_X + Math.round(((gx - panX) % (SQ_W + 64) + SQ_W + 64) % (SQ_W + 64) - 32);
      ctx.fillRect(rx, boardTop + 4, 2, 88);
    }

    // Sword Route Ice Palace Props scrolling in crisp pixel sync!
    const bScroll = panX * 0.92;
    drawSpr(ctx, sprites.get('board_icedoor', Math.floor(t * 2)), SQ_X + 66 - bScroll * 0.6, boardTop + 26, 1.25);
    drawSpr(ctx, sprites.get('board_cactus_cold', Math.floor(t * 2)), SQ_X + 138 - bScroll * 0.7, boardTop + 34, 1.8);
    drawSpr(ctx, sprites.get('board_chest', p > 0.35 ? 1 : 0), SQ_X + 216 - bScroll * 0.75, boardTop + 30, 1.7);
    if (p > 0.32 && p < 0.72) {
      // Glowing Ice Key rising above the opened chest!
      drawSpr(ctx, sprites.get('board_icekey', Math.floor(t * 6)), SQ_X + 216 - bScroll * 0.75, boardTop + 10 - Math.sin(t * 6) * 3, 1.5);
    }

    // 8-bit Blue Bird (Berdly's Sword Route mirror!) freezing inside hexagonal ice crystal!
    const birdX = SQ_X + 356 - bScroll * 0.82;
    drawSpr(ctx, sprites.get('board_blue_bird', Math.floor(t * 4)), birdX, boardTop + 46, 1.65);
    if (p > 0.48) {
      drawSpr(ctx, sprites.get('board_iceblock', Math.floor(t * 5)), birdX, boardTop + 46, 2.2, {
        alpha: smoothstep(0.48, 0.65, p) * 0.85,
      });
    }

    // HERO_SWORD leading White Cloak across the Ice Palace right underneath DW Kris & Noelle!
    const swKrisX = SQ_X + lerp(164, 238, p);
    const strikingNow = p > 0.56 && p < 0.66;
    const swKrisSpr = strikingNow
      ? sprites.get('board_kris_strike_r', Math.floor(t * 14))
      : sprites.get('board_kris_r', Math.floor(t * 6));
    drawSpr(ctx, sprites.get('board_deer_r', Math.floor(t * 6)), swKrisX - 38, boardTop + 56, 2.0);
    drawSpr(ctx, swKrisSpr, swKrisX + (strikingNow ? 10 : 0), boardTop + 56, 2.0);

    // Floating crystalline ice hexagons & snowfall binding both layers together!
    drawSpr(ctx, sprites.get('icespell_hex'), SQ_X + 74 + Math.sin(t * 1.4) * 8, 72 + Math.cos(t * 1.9) * 6, 1.0, { alpha: 0.45 });
    drawSpr(ctx, sprites.get('icespell_flake'), SQ_X + 298 - Math.sin(t * 1.2) * 8, 66 + Math.cos(t * 1.6) * 6, 1.0, { alpha: 0.55 });
    drawSnowParticles(ctx, t, 52, { xMin: SQ_X, xMax: SQ_X + SQ_W, color: '#d8f6ff', speedY: 32, windX: -22 });

    // Lyrics now rendered cleanly by unified master lyrics engine (src/lyrics.js)
  } else {
    // --- MEMORY B: HOLIDAY HOUSE SIDE B / THORNRING & ROSE (01:07.8 - 01:20.85) ---
    // Room & characters strictly locked to the EXACT same pixel scale (1.00:1.00 native DELTARUNE ratio!)
    // so Kris & Noelle sit naturally ON the pink couch as the camera gently dollies in.
    const p = range01(t, 67.8, 80.6);
    const ep = easeInOutCubic(p);

    ctx.fillStyle = '#0e0c1f';
    ctx.fillRect(0, 0, PW, PH);

    // Smooth camera dolly-in focused cleanly on the pink couch & bedroom interior
    const roomScale = lerp(1.92, 2.38, ep);
    const focusX = lerp(162, 178, ep); // native room px (pink couch center = 178)
    const focusY = lerp(132, 118, ep); // native room px (pink couch seat = 118..134)
    const originX = PW / 2 - focusX * roomScale;
    const originY = PH / 2 - focusY * roomScale;

    // Authentic Noelle Bedroom background (320x240)
    const room = sprites.get('noelle_room');
    if (room) {
      drawSpr(ctx, room, originX + 160 * roomScale, originY + 120 * roomScale, roomScale);
    }

    // Softly falling snowflakes clipped neatly INSIDE the bedroom window pane (room px x=136..179, y=64..88)
    ctx.save();
    ctx.beginPath();
    ctx.rect(
      Math.round(originX + 136 * roomScale),
      Math.round(originY + 64 * roomScale),
      Math.round(43 * roomScale),
      Math.round(24 * roomScale)
    );
    ctx.clip();
    drawSnowParticles(ctx, t, 18, {
      xMin: originX + 132 * roomScale,
      xMax: originX + 184 * roomScale,
      yMin: originY + 60 * roomScale,
      yMax: originY + 92 * roomScale,
      color: '#f0f8ff',
      alpha: 0.78,
      speedY: 14,
      size: 2,
    });
    ctx.restore();

    // Official twinkling snowflake lights along upper wall at exact room scale
    const flakes = sprites.get('noelle_snowflakes', Math.floor(t * 2.5));
    if (flakes) {
      drawSpr(ctx, flakes, originX + 160 * roomScale, originY + 70 * roomScale, roomScale * 0.85, { alpha: 0.55 });
    }

    // Subtle Chapter 4 cold midnight-blue Side B room atmosphere deepening as the ThornRing moment unfolds
    const tintP = smoothstep(70.0, 76.2, t);
    ctx.fillStyle = `rgba(14, 26, 78, ${(0.18 + tintP * 0.36).toFixed(3)})`;
    ctx.fillRect(SQ_X, 0, SQ_W, PH);

    // Authentic Chapter 4 Side B couch progression — ALL sprites rendered at EXACT roomScale
    // and baseline-aligned to the pink couch seat (room px x=178, feet y=135) with ZERO pop/jump!
    const couchX = 178;
    const couchFeetY = 135;
    let poseImg;
    let dx = 0;
    let dyBot = 22.5;
    if (t < 70.2) {
      poseImg = sprites.get('ch4_sit');
      dx = -3.5;
      dyBot = 22.0;
    } else if (t < 73.0) {
      const f = Math.min(sprites.frameCount('ch4_reach') - 1, Math.floor(range01(t, 70.2, 72.9) * sprites.frameCount('ch4_reach')));
      poseImg = sprites.get('ch4_reach', f);
      dx = 4.0;
      dyBot = 22.5;
    } else if (t < 75.4) {
      const f = Math.min(sprites.frameCount('ch4_hand_on_hand') - 1, Math.floor(range01(t, 73.0, 75.3) * sprites.frameCount('ch4_hand_on_hand')));
      poseImg = sprites.get('ch4_hand_on_hand', f);
      dx = 4.0;
      dyBot = 22.5;
    } else if (t < 78.4) {
      const f = Math.min(sprites.frameCount('ch4_hand_alt') - 1, Math.floor(range01(t, 75.4, 78.3) * sprites.frameCount('ch4_hand_alt')));
      poseImg = sprites.get('ch4_hand_alt', f);
      dx = 4.5;
      dyBot = 24.5;
    } else {
      poseImg = sprites.get('ch4_hair_both', Math.floor(t * 7));
      dx = 3.0;
      dyBot = 24.5;
    }

    const couchScreenX = originX + couchX * roomScale;
    const couchScreenY = originY + (couchFeetY - 22) * roomScale;

    // Gentle window moonlight & intimate focus glow on the couch
    const spot = ctx.createRadialGradient(couchScreenX, couchScreenY, 8, couchScreenX, couchScreenY, 105 * (roomScale / 2));
    spot.addColorStop(0, 'rgba(210, 232, 255, 0.22)');
    spot.addColorStop(1, 'rgba(14, 20, 56, 0)');
    ctx.fillStyle = spot;
    ctx.fillRect(SQ_X, 0, SQ_W, PH);

    drawSpr(
      ctx,
      poseImg,
      originX + (couchX - dx) * roomScale,
      originY + (couchFeetY - dyBot) * roomScale,
      roomScale
    );

    // Subtle pulsing crimson SOUL hovering quietly near Kris's side at matching room proportion
    const soulA = smoothstep(69.6, 72.4, t) * 0.85;
    if (soulA > 0.01) {
      drawGlowingSoul(
        ctx,
        sprites.get('heart', 0),
        originX + (couchX - 24) * roomScale,
        originY + (couchFeetY - 40) * roomScale + Math.sin(t * 3.2) * 2.5,
        0.72 * (roomScale / 2),
        audio.beatPulse,
        soulA
      );
    }

    // Iconic crimson rose / ThornRing fracture slowly blooming across the dimmed room on "then I knew"!
    if (t >= 74.8) {
      const roseP = range01(t, 74.8, 79.4);
      const roseF = Math.min(4, Math.floor(roseP * 5));
      drawSpr(
        ctx,
        sprites.get('ch4_rose', roseF),
        couchScreenX,
        couchScreenY - 8,
        lerp(1.25, 1.85, roseP),
        { alpha: smoothstep(74.8, 76.4, t) * 0.80 }
      );
    }

    // Lyrics now rendered cleanly by unified master lyrics engine (src/lyrics.js)
  }
}

// ============================================================================
// SCENE 05: Moonlit Hometown Lake & Dark Sanctuary Piano Hall (01:21.1 - 01:42.5, 1:1)
// ============================================================================
export function renderLakeAndHall(ctx, octx, W, H, t, sprites, audio) {
  if (t < 92.6) {
    // --- MOONLIT LAKE PIER (01:21.1 - 01:32.6) ---
    // Deep indigo starry night sky
    const skyG = ctx.createLinearGradient(0, 0, 0, 175);
    skyG.addColorStop(0, '#070a24');
    skyG.addColorStop(0.6, '#141e64');
    skyG.addColorStop(1, '#2a46b2');
    ctx.fillStyle = skyG;
    ctx.fillRect(0, 0, PW, 178);

    // Crisp twinkling stars
    for (let i = 0; i < 32; i++) {
      const sx = SQ_X + Math.floor(hash2(i, 9) * SQ_W);
      const sy = 10 + Math.floor(hash2(i, 21) * 110);
      const tw = Math.sin(t * 3.5 + i * 1.7) > 0.2 ? 2 : 1;
      ctx.fillStyle = i % 4 === 0 ? '#a8d8ff' : '#ffffff';
      ctx.fillRect(sx, sy, tw, tw);
    }

    // Glowing Full Moon resting on the horizon
    const mx = PW / 2, my = 152;
    const mRings = [
      { r: 58, col: 'rgba(84, 152, 255, 0.28)' },
      { r: 44, col: 'rgba(130, 198, 255, 0.50)' },
      { r: 32, col: 'rgba(196, 234, 255, 0.80)' },
      { r: 23, col: '#ffffff' },
    ];
    for (const r of mRings) {
      ctx.fillStyle = r.col;
      ctx.beginPath();
      ctx.arc(mx, my, r.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Night clouds drifting softly past moon
    drawPixelCloud(ctx, SQ_X + 26 + t * 1.8, 72, 68, 20, '#5a70b8', '#2a397a');
    drawPixelCloud(ctx, SQ_X + 245 - t * 1.4, 88, 74, 20, '#5a70b8', '#2a397a');

    // Deep shimmering royal-indigo Lake Water
    const waterY = 172;
    const wg = ctx.createLinearGradient(0, waterY, 0, PH);
    wg.addColorStop(0, '#2a32c8');
    wg.addColorStop(0.5, '#1e20a6');
    wg.addColorStop(1, '#12106e');
    ctx.fillStyle = wg;
    ctx.fillRect(0, waterY, PW, PH - waterY);

    // Moon shimmer reflection column on water
    for (let y = waterY + 8; y < PH - 6; y += 5) {
      const wave = Math.sin(t * 4.2 + y * 0.18) * 6;
      const spread = 16 + (y - waterY) * 0.14;
      ctx.fillStyle = y < waterY + 60 ? 'rgba(206, 238, 255, 0.55)' : 'rgba(130, 178, 255, 0.35)';
      ctx.fillRect(Math.round(mx - spread + wave), y, Math.round(spread * 2), 3);
    }

    // Subtle Ch3 Sword Route Raft drifting across the open moonlit lake beneath the pier!
    const raftX = SQ_X + 42 + (t - 81) * 5.2;
    const raftY = waterY + 68 + Math.sin(t * 2.8) * 1.5;
    drawSpr(ctx, sprites.get('board_raft'), raftX, raftY, 1.35, { alpha: 0.82 });
    drawSpr(ctx, sprites.get('board_kris_r', Math.floor(t * 2)), raftX + 5, raftY - 9, 1.15, { alpha: 0.78 });
    drawSpr(ctx, sprites.get('board_deer_r', Math.floor(t * 2)), raftX - 9, raftY - 9, 1.15, { alpha: 0.78 });

    // Truly inverted, indigo-tinted, horizontally wave-rippled water reflections of Noelle & Kris!
    const noelleU = sprites.get('noelle_walk_u_lw', 0);
    const krisU = sprites.get('kris_lw_u', 0);
    const drawMoonReflection = (spr, rx, topY, scX, scY, phase) => {
      if (!spr) return;
      if (!renderLakeAndHall._refBuf) {
        const b = document.createElement('canvas');
        b.width = 140;
        b.height = 140;
        renderLakeAndHall._refBuf = b;
        renderLakeAndHall._refCtx = b.getContext('2d');
      }
      const buf = renderLakeAndHall._refBuf;
      const bctx = renderLakeAndHall._refCtx;
      const mid = 70;
      const dw = Math.round(spr.width * scX);
      const dh = Math.round(spr.height * scY);

      bctx.setTransform(1, 0, 0, 1, 0, 0);
      bctx.clearRect(0, 0, 140, 140);
      bctx.imageSmoothingEnabled = false;
      // Draw sprite truly UPSIDE-DOWN (feet at top, head downward into the lake!)
      bctx.save();
      bctx.translate(mid, 0);
      bctx.scale(1, -1);
      bctx.drawImage(spr, Math.round(-dw / 2), -dh, dw, dh);
      bctx.restore();

      // Apply moonlit indigo water absorption gradient strictly over reflected sprite pixels
      bctx.save();
      bctx.globalCompositeOperation = 'source-atop';
      const wgRef = bctx.createLinearGradient(0, 0, 0, dh);
      wgRef.addColorStop(0.0, 'rgba(72, 118, 255, 0.34)');
      wgRef.addColorStop(0.5, 'rgba(34, 52, 206, 0.56)');
      wgRef.addColorStop(1.0, 'rgba(18, 20, 128, 0.84)');
      bctx.fillStyle = wgRef;
      bctx.fillRect(0, 0, 140, dh);
      bctx.restore();

      // Composite in 2px horizontal animated wave-rippled slices with natural depth fade!
      ctx.save();
      const sliceH = 2;
      for (let ly = 0; ly < dh; ly += sliceH) {
        const frac = ly / Math.max(1, dh);
        const destY = Math.round(topY + ly);
        if (destY < waterY + 26 || destY >= PH) continue;
        const wave = Math.round(Math.sin(t * 4.4 + ly * 0.26 + phase) * (1.2 + frac * 3.4));
        ctx.globalAlpha = 0.44 * (1 - frac * 0.62);
        ctx.drawImage(buf, 0, ly, 140, sliceH, Math.round(rx - mid + wave), destY, 140, sliceH);
      }
      ctx.restore();
    };
    drawMoonReflection(noelleU, mx - 30, 198, 1.55, 1.32, 0.0);
    drawMoonReflection(krisU, mx + 30, 198, 1.55, 1.32, 1.4);

    // Wooden Pier stretching horizontally across water
    const pierY = 164;
    ctx.fillStyle = '#3d1c24';
    ctx.fillRect(SQ_X, pierY + 20, SQ_W, 18);
    ctx.fillStyle = '#6c3438';
    ctx.fillRect(SQ_X, pierY + 12, SQ_W, 10);
    ctx.fillStyle = '#8e4c48';
    ctx.fillRect(SQ_X, pierY + 10, SQ_W, 3);
    // Pier railing & cross-braces
    for (let px = SQ_X; px < SQ_X + SQ_W; px += 28) {
      ctx.fillStyle = '#5a2a30';
      ctx.fillRect(px, pierY + 12, 6, 36);
      ctx.fillStyle = '#240f18';
      ctx.fillRect(px + 2, pierY + 46, 4, 24);
    }

    // Noelle & Kris standing side-by-side gazing across the moonlit lake!
    drawSpr(ctx, noelleU, mx - 30, pierY - 8, 1.55);
    drawSpr(ctx, krisU, mx + 30, pierY - 8, 1.55);

    // Dialogue boxes
    const boxOpts = { x: SQ_X + 12, y: 266, w: SQ_W - 24, h: 80, fontSize: 10, lineHeight: 19 };
    if (t >= 81.7 && t < 83.8) {
      drawDialogueBox(ctx, ["Isn't it pretty?"], range01(t, 81.7, 83.2), {
        ...boxOpts, portrait: sprites.get('face_beach', 0),
      });
    } else if (t >= 84.0 && t < 85.8) {
      drawDialogueBox(ctx, ['If only I could...'], range01(t, 84.0, 85.4), {
        ...boxOpts, portrait: sprites.get('face_beach', 6),
      });
    } else if (t >= 86.0 && t < 91.2) {
      drawDialogueBox(ctx, ['See the other side', 'of the lake...'], range01(t, 86.0, 89.2), {
        ...boxOpts, portrait: sprites.get('face_beach', 8),
      });
    }
  } else {
    // --- DARK SANCTUARY MUSICAL HALL (01:32.6 - 01:42.5) ---
    // Deep royal plum & crimson gothic sanctuary (faithful to SFB's magenta music hall + Ch4 Dark Sanctuary!)
    ctx.fillStyle = '#1b0d30';
    ctx.fillRect(0, 0, PW, PH);

    // Checkered pastel-violet sanctuary floor
    const floorY = 204;
    const tile = 18;
    for (let y = floorY; y < PH; y += tile) {
      for (let x = SQ_X; x < SQ_X + SQ_W; x += tile) {
        const alt = ((Math.floor(x / tile) + Math.floor(y / tile)) % 2) === 0;
        ctx.fillStyle = alt ? '#8d55c8' : '#b284e8';
        ctx.fillRect(x, y, tile, tile);
      }
    }

    // Crimson & gold sanctuary wall panels
    ctx.fillStyle = '#5a1646';
    ctx.fillRect(SQ_X, 0, SQ_W, floorY);
    ctx.fillStyle = '#8c1e58';
    ctx.fillRect(SQ_X + 16, 16, SQ_W - 32, floorY - 20);
    ctx.fillStyle = '#330c2e';
    ctx.fillRect(SQ_X, floorY - 6, SQ_W, 8);

    // Towering Official Chapter 4 Dark Sanctuary Stained Glass Angel Windows!
    const winImg = sprites.get('church_win');
    if (winImg) {
      drawSpr(ctx, winImg, PW / 2, 108, 0.56, { alpha: 0.96 });
      drawSpr(ctx, winImg, PW / 2 - 118, 114, 0.42, { alpha: 0.82 });
      drawSpr(ctx, winImg, PW / 2 + 118, 114, 0.42, { alpha: 0.82 });
    }

    // Diagonal stained-glass light shafts streaming onto the floor
    ctx.save();
    const lg = ctx.createLinearGradient(PW / 2, 40, PW / 2, 290);
    lg.addColorStop(0, 'rgba(138, 210, 255, 0.28)');
    lg.addColorStop(1, 'rgba(255, 160, 224, 0.02)');
    ctx.fillStyle = lg;
    ctx.beginPath();
    ctx.moveTo(PW / 2 - 46, 36);
    ctx.lineTo(PW / 2 + 46, 36);
    ctx.lineTo(PW / 2 + 108, 300);
    ctx.lineTo(PW / 2 - 108, 300);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Crimson woven runner carpet
    ctx.fillStyle = '#e03e78';
    ctx.fillRect(PW / 2 - 92, floorY + 10, 184, 54);
    ctx.strokeStyle = '#ffd2e6';
    ctx.lineWidth = 2;
    ctx.strokeRect(PW / 2 - 86, floorY + 15, 172, 44);

    // Foreground Sanctuary Pillars left & right
    ctx.fillStyle = '#5a1e5c';
    ctx.fillRect(SQ_X + 12, floorY + 40, 28, 120);
    ctx.fillRect(SQ_X + SQ_W - 40, floorY + 40, 28, 120);
    ctx.fillStyle = '#a4489e';
    ctx.fillRect(SQ_X + 16, floorY + 40, 8, 120);
    ctx.fillRect(SQ_X + SQ_W - 36, floorY + 40, 8, 120);

    // Kris playing the Dark Sanctuary Piano & shy Noelle listening beside!
    const pianoF = Math.floor(t * 6);
    drawSpr(ctx, sprites.get('church_piano_kris', pianoF), PW / 2 - 34, floorY + 26, 1.55);

    // Noelle steps back shyly when asked to dance (t >= 97.6)
    const stepBack = smoothstep(97.6, 98.8, t) * 14;
    const noellePose = t >= 97.6 ? sprites.get('noelle_walk_l_dw', Math.floor(t * 4)) : sprites.get('noelle_walk_l_dw', 0);
    drawSpr(ctx, noellePose, PW / 2 + 42 + stepBack, floorY + 28, 1.55);

    // Floating Luminous Musical Notes drifting upward on the beat!
    const note1 = sprites.get('gerson_note');
    const note2 = sprites.get('gerson_note2');
    for (let i = 0; i < 10; i++) {
      const r1 = hash2(i, 33);
      const nx = SQ_X + 44 + r1 * (SQ_W - 88) + Math.sin(t * 2.4 + i) * 12;
      const ny = 185 - (((t * 34 + i * 31) % 175) + 175) % 175;
      const nScale = 0.42 + (i % 3) * 0.1 + audio.beatPulse * 0.1;
      drawSpr(ctx, i % 2 === 0 ? note1 : note2, nx, ny, nScale, {
        alpha: clamp(Math.sin(((185 - ny) / 175) * Math.PI) * 0.95, 0, 1),
      });
    }

    // Dialogue Boxes
    const boxOpts = { x: SQ_X + 12, y: 266, w: SQ_W - 24, h: 80, fontSize: 10, lineHeight: 19 };
    if (t >= 93.3 && t < 96.7) {
      drawDialogueBox(ctx, ['Oh, what a pretty', 'melody...'], range01(t, 93.3, 95.8), {
        ...boxOpts, portrait: sprites.get('noelle_face_ch2', 4),
      });
    } else if (t >= 97.7 && t < 101.8) {
      drawDialogueBox(ctx, ['What? Dance? Um,', "but I'm no good."], range01(t, 97.7, 100.8), {
        ...boxOpts, portrait: sprites.get('noelle_face_ch2', 3),
      });
    }
  }
}
