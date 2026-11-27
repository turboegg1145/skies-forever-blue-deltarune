// ACT II PART 1: Intermission (Ch3 Console / Monochrome Relic Pile / Side B File Select)
// + Climax (FULL 16:9 Three.js 3D Shattering World & Abyss Fall, 02:07.8 - 03:01.7)
import {
  PW, PH, SQ_X, SQ_W, SQ_H,
  clamp, lerp, smoothstep, easeOutCubic, easeInOutCubic, range01,
  hash2, mixColor, rgb,
  drawSpr, drawPixelCloud, drawSnowParticles, drawGlowingSoul,
} from '../core.js';

// ============================================================================
// SCENE 07: Intermission — Ch3 Console Shutoff, Monochrome Weird Route Relic Pile,
// Silence, Reboot, Glitch FILE SELECT & White Void (02:07.80 - 02:35.00)
// ============================================================================
export function renderIntermission(ctx, octx, W, H, t, sprites, audio, stage) {
  // Default: opaque pixel canvas unless Three.js 3D console is active
  if (t < 128.93) {
    // 02:07.80 - 02:08.93: Pure velvet black beat after Noelle fades alone
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, PW, PH);
    return { threeBlend: 0, crt: 0, glitch: 0, chromatic: 0 };
  }

  if (t < 134.17) {
    // 02:08.93 - 02:14.17: Pull back from the 1:1 retro screen into the Ch3 Backstage Console!
    // Brief black cuts matching exact SFB rhythm: 131.03-131.33, 132.33-133.13
    if ((t >= 131.03 && t < 131.33) || (t >= 132.33 && t < 133.13)) {
      ctx.fillStyle = '#000000';
      ctx.fillRect(0, 0, PW, PH);
      return { threeBlend: 0, crt: 0, glitch: 0, chromatic: 0 };
    }

    if (t < 131.03) {
      // 02:08.93 - 02:11.03: Inside the chalk-sketched screen bezel, White Cloak deer sprite flickers off!
      ctx.fillStyle = '#000000';
      ctx.fillRect(0, 0, PW, PH);
      const p = range01(t, 128.93, 131.03);
      // Hand-sketched jittering chalk bezel (exact SFB 2:09 tribute!)
      const j = Math.floor(t * 8);
      ctx.strokeStyle = '#e8ecf6';
      ctx.lineWidth = 2;
      for (let k = 0; k < 3; k++) {
        const ox = Math.round((hash2(k, j) - 0.5) * 4);
        const oy = Math.round((hash2(k + 9, j) - 0.5) * 4);
        ctx.strokeRect(SQ_X + 26 + ox, 26 + oy, SQ_W - 52, SQ_H - 52);
      }
      // Subtle console outline
      ctx.strokeStyle = 'rgba(232,236,246,0.45)';
      ctx.strokeRect(SQ_X + 6, 6, SQ_W - 12, SQ_H - 12);

      // Lone White Cloak deer & tiny glowing red dot flickering out as screen shuts off!
      const deerAlpha = p < 0.72 ? (1 - p * 0.65) : (Math.floor(t * 24) % 2 === 0 ? 0.35 : 0);
      drawSpr(ctx, sprites.get('board_deer_d', 0), SQ_X + 128, 226, 2.2, { alpha: deerAlpha });
      if (p > 0.78) {
        // Horizontal CRT collapse flash line!
        const lineH = Math.max(1, Math.round((1 - range01(t, 130.5, 131.0)) * 12));
        ctx.fillStyle = '#d8e8ff';
        ctx.fillRect(SQ_X + 36, Math.round(PH / 2 - lineH / 2), SQ_W - 72, lineH);
      }
      return { threeBlend: 0, crt: 0.55, glitch: 0.08, chromatic: 0.1 };
    } else if (t < 132.33) {
      // 02:11.33 - 02:12.33: ICONIC CH3 SWORD ROUTE MOMENT — HERO_SWORD STEPS OUT OF THE SCREEN!
      stage.renderConsole3D(t, 'pullout');
      ctx.clearRect(0, 0, PW, PH);
      const stepP = range01(t, 131.33, 132.33);
      const krisSketch = sprites.getWhiteSketch(stepP > 0.45 ? 'kris_holdctrl_hurt' : 'kris_holdctrl_lookr');
      const heroSpr = stepP > 0.65
        ? sprites.get('board_kris_strike_l', Math.floor(t * 14))
        : sprites.get('board_kris_l', Math.floor(t * 9));
      const ctrlDrop = sprites.get('ch3_controller_lay');

      // Kris recoils cleanly inside the 1:1 frame left of the console (zero pillarbox clipping & zero D-pad overlap!)
      const krisX = PW / 2 - 134 - stepP * 10;
      drawSpr(ctx, krisSketch, krisX, 214, 2.15, { alpha: 0.96 });
      if (stepP > 0.32) {
        drawSpr(ctx, ctrlDrop, krisX + 30, 254 + stepP * 6, 2.4, { alpha: smoothstep(0.32, 0.65, stepP) * 0.96 });
      }

      // HERO_SWORD bursts straight LEFT out across the CRT screen edge in crisp glowing pixel color + scanline trail!
      const heroX = lerp(PW / 2 - 18, PW / 2 - 86, easeOutCubic(stepP));
      const heroY = 162;
      const crtGlow = ctx.createRadialGradient(heroX, heroY, 4, heroX, heroY, 46);
      crtGlow.addColorStop(0, 'rgba(130, 224, 255, 0.55)');
      crtGlow.addColorStop(1, 'rgba(40, 110, 255, 0)');
      ctx.fillStyle = crtGlow;
      ctx.fillRect(heroX - 46, heroY - 46, 92, 92);
      // Horizontal CRT glitch tether lines trailing back into the monitor screen
      ctx.fillStyle = 'rgba(180, 236, 255, 0.72)';
      for (let i = 0; i < 4; i++) {
        const ly = heroY - 12 + i * 8;
        ctx.fillRect(Math.round(heroX + 16), ly, Math.round(PW / 2 - 14 - heroX), 2);
      }
      drawSpr(ctx, heroSpr, heroX, heroY, 2.5, { alpha: 0.98 });

      return { threeBlend: 1, crt: 0.22, glitch: 0.14, chromatic: 0.22 };
    } else {
      // 02:13.13 - 02:14.17: Console set down into the dark with dropped OddController & Shadow Mantle chest
      stage.renderConsole3D(t, 'pullout');
      ctx.clearRect(0, 0, PW, PH);
      drawSpr(ctx, sprites.getWhiteSketch('ch3_controller_lay'), PW / 2 + 126, 248, 3.0, { alpha: 0.88 });
      drawSpr(ctx, sprites.getWhiteSketch('board_chest', 1), PW / 2 - 134, 250, 2.0, { alpha: 0.78 });
      return { threeBlend: 1, crt: 0, glitch: 0, chromatic: 0 };
    }
  }

  if (t < 135.9) {
    // 02:14.17 - 02:15.90: Black beat before strings crescendo!
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, PW, PH);
    return { threeBlend: 0, crt: 0, glitch: 0, chromatic: 0 };
  }

  if (t < 142.33) {
    // 02:15.90 - 02:22.33: MONOCHROME WHITE-ON-BLACK RELIC PILE (Exact SFB 2:16-2:22 emotional crescendo!)
    // As Toby Fox's strings swell, abandoned relics from Ch3 Sword Route + Ch2 Snowgrave + Ch4 Side B
    // materialize piece-by-piece around the dark backstage console!
    ctx.fillStyle = '#020204';
    ctx.fillRect(0, 0, PW, PH);

    // Subtle film dust specks (exact SFB chalk/paper dust atmosphere!)
    const dustSeed = Math.floor(t * 6);
    ctx.fillStyle = 'rgba(235, 240, 255, 0.35)';
    for (let i = 0; i < 42; i++) {
      const dx = SQ_X + Math.floor(hash2(i, dustSeed) * SQ_W);
      const dy = Math.floor(hash2(i + 50, dustSeed) * PH);
      ctx.fillRect(dx, dy, 1, 1);
    }

    const p = range01(t, 135.9, 142.2);
    const cx = PW / 2, cy = 228;

    // Layer 0 (appears at p > 0.58): Open Shelter looming like a phantom behind the pile!
    if (p > 0.56) {
      drawSpr(ctx, sprites.getWhiteSketch('shelter_open'), cx, cy - 66, 1.08, {
        alpha: smoothstep(0.56, 0.75, p) * 0.58,
      });
    }

    // Center anchor (always present from 02:15.9): Abandoned Sword Route Console & Dropped OddController
    drawSpr(ctx, sprites.getWhiteSketch('gameshow_console'), cx, cy + 16, 1.38, { alpha: 0.96 });
    drawSpr(ctx, sprites.getWhiteSketch('ch3_controller_lay'), cx - 22, cy + 40, 2.5, { alpha: 0.92 });

    // Relics piling up rhythmically as the strings rise (rich Sword Route + Snowgrave + Side B tableau!)
    const relics = [
      { at: 0.06, key: 'board_sword', x: cx + 56, y: cy + 20, sc: 1.75 },
      { at: 0.13, key: 'board_icekey', x: cx - 64, y: cy + 18, sc: 1.75 },
      { at: 0.20, key: 'board_chest', x: cx + 104, y: cy + 36, sc: 1.7 },
      { at: 0.26, key: 'board_blue_bird', x: cx - 102, y: cy + 10, sc: 1.65 },
      { at: 0.33, key: 'board_susie_dead', x: cx + 88, y: cy + 6, sc: 2.0 },
      { at: 0.40, key: 'board_ralsei_dead', x: cx + 124, y: cy + 22, sc: 2.0 },
      { at: 0.46, key: 'board_tenna', x: cx - 126, y: cy + 32, sc: 1.45 },
      { at: 0.52, key: 'ramb_half_stone', x: cx - 118, y: cy - 22, sc: 1.45 },
      { at: 0.58, key: 'mantle_item', x: cx + 22, y: cy + 36, sc: 1.6 },
      { at: 0.64, key: 'berdly_ice', x: cx + 70, y: cy - 38, sc: 1.05 },
      { at: 0.72, key: 'ch4_trash_kick', x: cx - 54, y: cy - 34, sc: 1.65 },
      { at: 0.80, key: 'ch4_sleepless_red', x: cx + 4, y: cy - 48, sc: 1.6 },
      { at: 0.87, key: 'ch4_rose', x: cx + 2, y: cy - 12, sc: 0.88 },
    ];
    for (const r of relics) {
      if (p < r.at) continue;
      const a = smoothstep(r.at, r.at + 0.08, p);
      drawSpr(ctx, sprites.getWhiteSketch(r.key, 0), r.x, r.y, r.sc, { alpha: a * 0.94 });
    }

    // One tiny glowing red pixel / heart pulsing quietly in the dead center of the monochrome pile
    if (p > 0.72) {
      const ha = smoothstep(0.72, 0.9, p);
      drawGlowingSoul(ctx, sprites.get('board_heart'), cx, cy - 12, 1.6, audio.beatPulse, ha * 0.92);
    }

    return { threeBlend: 0, crt: 0.18, glitch: 0, chromatic: 0 };
  }

  if (t < 145.37) {
    // 02:22.33 - 02:25.37: Complete silent blackness
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, PW, PH);
    return { threeBlend: 0, crt: 0, glitch: 0, chromatic: 0 };
  }

  if (t < 149.43) {
    // 02:25.37 - 02:29.43: Chime! 3D Wireframe Console powers back ON & zooms into the screen!
    stage.renderConsole3D(t, 'poweron');
    ctx.clearRect(0, 0, PW, PH);
    // Faint white dust around the turning-on console
    const dustSeed = Math.floor(t * 5);
    ctx.fillStyle = 'rgba(220, 236, 255, 0.28)';
    for (let i = 0; i < 28; i++) {
      ctx.fillRect(SQ_X + Math.floor(hash2(i, dustSeed) * SQ_W), Math.floor(hash2(i + 20, dustSeed) * PH), 1, 1);
    }
    return { threeBlend: 1, crt: 0.25, glitch: 0, chromatic: 0 };
  }

  if (t < 151.67) {
    // 02:29.43 - 02:31.67: FILE SELECT inside Console Bezel (with creeping black glitch squares!)
    renderFileSelectScreen(ctx, t, sprites, {
      hasSave1: true,
      selected: 0,
      clicked: t >= 151.25,
      glitchBlocks: true,
      bezel: true,
    });
    return {
      threeBlend: 0,
      crt: 0.55,
      glitch: t >= 151.1 ? 0.55 : 0.12,
      chromatic: t >= 151.1 ? 0.8 : 0.15,
    };
  }

  // 02:31.67 - 02:35.00: Static glitch -> Pure White Void inside Bezel -> Heroes materialize!
  ctx.fillStyle = '#06070a';
  ctx.fillRect(0, 0, PW, PH);

  // White screen interior framed by chalk bezel
  const bx = SQ_X + 18, by = 18, bw = SQ_W - 36, bh = SQ_H - 36;
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(bx, by, bw, bh);
  ctx.strokeStyle = '#e0e6f2';
  ctx.lineWidth = 3;
  ctx.strokeRect(bx - 3, by - 3, bw + 6, bh + 6);

  if (t < 152.35) {
    // Glitch static burst flashing Ch3 Sword Route casualties as the game breaks open!
    const gs = Math.floor(t * 30);
    const ghosts = ['board_susie_dead', 'board_ralsei_dead', 'board_tenna', 'board_tree_dead'];
    drawSpr(ctx, sprites.get(ghosts[gs % ghosts.length], 0), PW / 2 + ((gs % 3) - 1) * 58, PH / 2 - 12, 2.5, { alpha: 0.55 });
    for (let i = 0; i < 65; i++) {
      const gx = bx + Math.floor(hash2(i, gs) * (bw - 24));
      const gy = by + Math.floor(hash2(i + 70, gs) * (bh - 12));
      ctx.fillStyle = i % 5 === 0 ? '#ff2442' : i % 3 === 0 ? '#1e88ff' : '#0a0a10';
      ctx.fillRect(gx, gy, 8 + Math.floor(hash2(i, gs + 3) * 32), 4 + (i % 4) * 3);
    }
  } else {
    // Pure white void — HERO_SWORD & White Cloak materialize facing each other!
    const matP = smoothstep(152.35, 153.2, t);
    const kris = sprites.get('board_kris_d', 0);
    const deer = sprites.get('board_deer_d', 0);
    const jx = matP < 0.9 ? Math.round((hash2(Math.floor(t * 24), 1) - 0.5) * 14 * (1 - matP)) : 0;
    // Crisp subtle ground shadows & faint dark rim contrast so White Cloak reads cleanly on pure white!
    ctx.save();
    ctx.globalAlpha = matP * 0.24;
    ctx.fillStyle = '#182442';
    ctx.beginPath();
    ctx.ellipse(PW / 2 - 84 + jx, 244, 18, 5, 0, 0, Math.PI * 2);
    ctx.ellipse(PW / 2 + 84 - jx, 244, 18, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    // Subtle dark-blue silhouette offset behind White Cloak (so white robe pops against pure white!)
    drawSpr(ctx, sprites.getTinted('board_deer_d', 0, '#1e3068'), PW / 2 + 84 - jx, 224, 2.38, { alpha: matP * 0.85 });
    drawSpr(ctx, kris, PW / 2 - 84 + jx, 224, 2.2, { alpha: matP });
    drawSpr(ctx, deer, PW / 2 + 84 - jx, 224, 2.2, { alpha: matP });
  }

  return {
    threeBlend: 0,
    crt: 0.4,
    glitch: t < 152.6 ? 0.72 : 0.05,
    chromatic: t < 152.6 ? 1.1 : 0.1,
  };
}

// Reusable authentic FILE SELECT screen (used at 02:29-02:31 AND 04:16-04:43 Credits!)
export function renderFileSelectScreen(ctx, t, sprites, opts = {}) {
  const {
    hasSave1 = true,
    selected = 0,
    clicked = false,
    glitchBlocks = false,
    bezel = false,
    showChapter7B = false,
    ch7Glitch = 0,
  } = opts;

  ctx.fillStyle = '#000000';
  ctx.fillRect(0, 0, PW, PH);

  const bx = bezel ? SQ_X + 18 : SQ_X + 4;
  const by = bezel ? 18 : 4;
  const bw = bezel ? SQ_W - 36 : SQ_W - 8;
  const bh = bezel ? SQ_H - 36 : SQ_H - 8;

  // Classic Skies Forever Blue sky backdrop inside File Select
  ctx.save();
  ctx.beginPath();
  ctx.rect(bx, by, bw, bh);
  ctx.clip();

  if (showChapter7B) {
    // Pure pitch black CRT screen for "Insert Chapter 7 Side B"!
    ctx.fillStyle = '#000000';
    ctx.fillRect(bx, by, bw, bh);
    const promptImg = sprites.get('ch7_prompt');
    if (promptImg) {
      const jitterX = ch7Glitch > 0.2 ? Math.round((hash2(Math.floor(t * 24), 7) - 0.5) * 6 * ch7Glitch) : 0;
      drawSpr(ctx, promptImg, PW / 2 + jitterX, PH / 2 - 8, 1.45);
    }
    // Single iconic glowing crimson SOUL pixel beneath!
    const pulse = 0.6 + 0.4 * Math.sin(t * 7);
    drawGlowingSoul(ctx, sprites.get('board_heart'), PW / 2, PH / 2 + 54, 1.5, pulse * 0.4, 0.95);
  } else {
    // Bright sky blue with scrolling pixel clouds (exact SFB File Select!)
    ctx.fillStyle = '#1490f8';
    ctx.fillRect(bx, by, bw, bh);
    const drift = (t * 8) % (bw + 90);
    drawPixelCloud(ctx, bx + ((40 + drift) % (bw + 80)) - 60, by + 44, 62, 22);
    drawPixelCloud(ctx, bx + ((210 + drift * 0.7) % (bw + 80)) - 60, by + 112, 74, 24);
    drawPixelCloud(ctx, bx + ((110 + drift * 1.1) % (bw + 80)) - 60, by + 236, 68, 22);
    drawPixelCloud(ctx, bx + ((260 + drift * 0.85) % (bw + 80)) - 60, by + 286, 60, 20);

    // Header pill: FILE SELECT
    const hw = 184, hh = 34, hx = Math.round(PW / 2 - hw / 2), hy = by + 16;
    ctx.fillStyle = '#000000';
    ctx.fillRect(hx, hy, hw, hh);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3;
    ctx.strokeRect(hx + 1.5, hy + 1.5, hw - 3, hh - 3);
    ctx.font = '12px "PressStart2P", monospace';
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('FILE SELECT', PW / 2, hy + hh / 2 + 1);

    // Main Black Save List Box
    const mw = 248, mh = 250, mx = Math.round(PW / 2 - mw / 2), my = hy + hh + 12;
    ctx.fillStyle = '#000000';
    ctx.fillRect(mx, my, mw, mh);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3;
    ctx.strokeRect(mx + 1.5, my + 1.5, mw - 3, mh - 3);

    const rows = [
      { title: 'Save 1', sub: hasSave1 ? 'LV 99  SIDE B' : 'No Data', y: my + 32 },
      { title: 'Save 2', sub: 'No Data', y: my + 98 },
      { title: 'Save 3', sub: 'No Data', y: my + 164 },
      { title: 'Erase', sub: '', y: my + 222 },
    ];

    ctx.textAlign = 'left';
    for (let i = 0; i < rows.length; i++) {
      const r = rows[i];
      const isSel = i === selected;
      if (isSel) {
        const blink = clicked && Math.floor(t * 20) % 2 === 0;
        if (!blink) {
          drawSpr(ctx, sprites.get('heart', 0), mx + 22, r.y + 4, 1.0);
        }
      }
      ctx.font = '12px "PressStart2P", monospace';
      ctx.fillStyle = isSel && clicked ? '#fff27a' : '#ffffff';
      ctx.fillText(r.title, mx + 40, r.y);
      if (r.sub) {
        ctx.font = '10px "PressStart2P", monospace';
        ctx.fillStyle = hasSave1 && i === 0 ? '#ff6478' : '#b8c4d8';
        ctx.fillText(r.sub, mx + 40, r.y + 22);
      }
    }
  }

  // Creeping black corruption blocks around corners (exact SFB 2:29-2:31 detail!)
  if (glitchBlocks) {
    const gt = Math.floor(t * 8);
    ctx.fillStyle = '#000000';
    const blocks = [
      [bx + 4, by + 6, 36, 36],
      [bx + bw - 42, by + 12, 38, 32],
      [bx + 10, by + bh - 56, 32, 42],
      [bx + bw - 34, by + bh - 44, 30, 38],
      [bx + 26, by + 148, 22, 22],
    ];
    for (let i = 0; i < blocks.length; i++) {
      if (hash2(i, gt) > 0.32) {
        const [x, y, w, h] = blocks[i];
        ctx.fillRect(x, y, w, h);
      }
    }
  }
  ctx.restore();

  if (bezel) {
    ctx.strokeStyle = '#d6dce8';
    ctx.lineWidth = 3;
    ctx.strokeRect(bx - 3, by - 3, bw + 6, bh + 6);
  }
}

// ============================================================================
// SCENE 08: THE CLIMAX — FULL 16:9 THREE.JS 3D SHATTERING WORLD & GLITCH ABYSS
// (02:35.00 - 03:01.67)
// ============================================================================
export function renderClimaxShatter(ctx, octx, W, H, t, sprites, audio, stage) {
  const pulse = audio.beatPulse;
  const threeBlend = 1;
  let glitch = 0;
  let chromatic = 0.08;
  let redTint = 0;
  let vignette = 0.28;

  // ONE CONTINUOUS, UNBROKEN THREE.JS 3D SHATTERING WORLD ACROSS THE ENTIRE CLIMAX (2:35.00 - 3:01.67)!
  stage.renderShatterWorld(t, audio, sprites);
  ctx.clearRect(0, 0, PW, PH);

  if (t < 157.45) {
    // 02:35.00 - 02:37.45 (Shot 0): Rhythmic Drum-Fill Standoff Cuts on the cracking white 3D floor!
    // First 0.48s impact flashes 8-bit Sword Route HERO_SWORD vs White Cloak breaking out of 1:1 into 16:9,
    // snapping on the next drum hits into full-scale Dark World Kris & Noelle!
    const cutIdx = Math.floor((t - 155.0) / 0.48);
    const punch = 1 + pulse * 0.08;

    if (cutIdx <= 0) {
      drawSpr(ctx, sprites.get('board_deer_l', Math.floor(t * 6)), 436, 178, 3.2 * punch);
      drawSpr(ctx, sprites.get('board_kris_strike_r', Math.floor(t * 12)), 154, 224, 5.2 * punch);
    } else if (cutIdx % 2 === 1) {
      drawSpr(ctx, sprites.get('kris_dw_r', 0), 186, 178, 2.2 * punch);
      drawSpr(ctx, sprites.get('noelle_spell_sp', Math.floor(t * 6)), 474, 212, 3.3 * punch, { flipX: true });
    } else {
      drawSpr(ctx, sprites.get('noelle_float_sb', Math.floor(t * 6)), 430, 168, 2.0 * punch);
      drawSpr(ctx, sprites.get('kris_battle', Math.floor(t * 6)), 142, 232, 3.6 * punch);
    }
    chromatic = 0.25 + pulse * 0.4;
    vignette = 0.24;
  } else if (t < 163.65) {
    // 02:37.45 - 02:43.65 (Shots 1-3): Floor Shatter -> Canyon Monolith Leaps -> Over-Shoulder Launch!
    // Three.js renders the entire 3D cel-shaded monolith canyon, exploding debris, 3D crystal memory slabs,
    // 3D speed-lines, and 3D Kris & Noelle billboards; 2D adds crisp wind-snow & shatter impact flash!
    if (t < 157.72) {
      const fa = (1 - range01(t, 157.45, 157.72)) * 0.72;
      ctx.fillStyle = `rgba(232, 248, 255, ${fa.toFixed(3)})`;
      ctx.fillRect(0, 0, PW, PH);
    }
    drawSnowParticles(ctx, t, 36, { color: '#ffffff', speedY: -22, windX: -62, size: 2, alpha: 0.76 });
    chromatic = (t < 158.1 ? 0.38 : 0.10) + pulse * 0.14;
    vignette = 0.20;
  } else if (t < 167.80) {
    // 02:43.65 - 02:47.80 (Shot 4): Slow-Motion Side-Profile Reach & 3D Crimson Heartbreak Shatter!
    const rp = range01(t, 163.65, 167.80);
    // Razor-crisp 0.16s impact flash right as the crimson SOUL snaps into heartbreak at p = 0.46 (~165.55s)!
    if (rp >= 0.455 && rp < 0.51) {
      const snapFlash = 1 - range01(rp, 0.455, 0.51);
      ctx.fillStyle = `rgba(255, 224, 234, ${(snapFlash * 0.46).toFixed(3)})`;
      ctx.fillRect(0, 0, PW, PH);
    }
    // Suspended slow-motion snowflakes drifting softly in the cool Forever Blue air
    drawSnowParticles(ctx, t * 0.35, 32, { color: '#eaf7ff', speedY: 16, windX: -14, size: 2, alpha: 0.72 });
    chromatic = rp > 0.46 ? lerp(0.38, 0.16, range01(rp, 0.46, 1.0)) : 0.08;
    redTint = rp > 0.46 ? (1 - range01(rp, 0.46, 0.72)) * 0.16 : 0;
    vignette = lerp(0.20, 0.34, smoothstep(0.45, 0.9, rp));
  } else if (t < 170.85) {
    // 02:47.80 - 02:50.85 (Shot 5): Vertigo High-Angle Drop -> Sheer Diagonal White Cliff Dive!
    drawSnowParticles(ctx, t, 46, { color: '#ffffff', speedY: -92, windX: 16, size: 2, alpha: 0.82 });
    chromatic = 0.14 + pulse * 0.12;
    vignette = 0.22;
  } else if (t < 173.80) {
    // 02:50.85 - 02:53.80 (Shot 6): Wide Plunge into 110 Obsidian 3D Glitch Spikes + Dark Fountain + ERAM!
    const fp = range01(t, 170.85, 173.80);
    // Chapter 5 rising crimson-black thorns framing ONLY the very bottom edge (leaving 3D abyss wide open!)
    const thornY = Math.round(lerp(PH + 36, PH - 26, easeOutCubic(Math.min(1, fp * 1.25))));
    const thornF = Math.floor(t * 7);
    for (let tx = 44; tx < PW + 60; tx += 118) {
      drawSpr(ctx, sprites.get('thorns_a', thornF), tx, thornY, 1.5, { alpha: 0.86 });
    }
    drawSnowParticles(ctx, t, 36, { color: '#d8f2ff', speedY: -54, windX: -20, size: 2, alpha: 0.72 });
    glitch = lerp(0.08, 0.28, fp);
    chromatic = lerp(0.16, 0.44, fp);
    redTint = fp * 0.14;
    vignette = 0.34;
  } else if (t < 175.60) {
    // 02:53.80 - 02:55.60: 4-Chapter Rapid 0.45s Emotional Portraits embedded over the live roaring 3D Glitch Abyss!
    ctx.fillStyle = 'rgba(5, 8, 18, 0.78)';
    ctx.fillRect(0, 0, PW, PH);
    const sub = t - 173.80;
    if (sub < 0.45) {
      drawSpr(ctx, sprites.get('noelle_face_ch2', 14), PW / 2, PH / 2, 5.2);
    } else if (sub < 0.90) {
      drawSpr(ctx, sprites.get('board_title_sword'), PW / 2, PH / 2, 2.25, { alpha: 0.42 });
      drawSpr(ctx, sprites.get('mantle_laugh', Math.floor(t * 10)), PW / 2, PH / 2 - 4, 5.2);
      redTint = 0.32;
    } else if (sub < 1.35) {
      drawSpr(ctx, sprites.get('ch4_rose', Math.min(4, Math.floor((sub - 0.90) * 11))), PW / 2, PH / 2, 3.2);
      redTint = 0.42;
    } else {
      drawSpr(ctx, sprites.get('face_water', 8), PW / 2, PH / 2, 5.4);
    }
    glitch = 0.26;
    chromatic = 0.52;
    vignette = 0.38;
  } else if (t < 178.40) {
    // 02:55.60 - 02:58.40: Wind-Swept Noelle inside the 3D Orbiting Willpower Torus Vortex & Obsidian Abyss!
    const kf = Math.floor(t * 7);
    const isSilo = t < 177.0;
    const bgHalo = ctx.createRadialGradient(PW / 2, 194, 12, PW / 2, 194, 132);
    bgHalo.addColorStop(0, 'rgba(222, 248, 255, 0.82)');
    bgHalo.addColorStop(0.45, 'rgba(130, 212, 255, 0.34)');
    bgHalo.addColorStop(1, 'rgba(6, 10, 24, 0)');
    ctx.fillStyle = bgHalo;
    ctx.fillRect(0, 0, PW, PH);

    if (isSilo) {
      drawSpr(ctx, sprites.get('noelle_silo_wind', kf), PW / 2, 200, 4.3);
    } else {
      drawSpr(ctx, sprites.get('ch4_rose', 4), PW / 2, 188, 2.5, { alpha: 0.66 });
      drawSpr(ctx, sprites.get('noelle_spell_sp', kf), PW / 2, 188, 4.1);
    }
    drawSnowParticles(ctx, t, 64, { color: '#e8f8ff', speedY: -54, windX: 48, size: 3 });
    glitch = 0.14;
    chromatic = 0.32;
    redTint = 0.16;
    vignette = 0.34;
  } else {
    // 02:58.40 - 03:01.67: 3D WILLPOWER TORUS RINGS + SPELL SHOCKWAVES EXPLODING INTO WHITE FLASH!
    const sp = range01(t, 178.4, 180.5);
    drawSpr(ctx, sprites.get('noelle_spell_sp', Math.floor(t * 10)), PW / 2, 186, lerp(3.5, 2.5, sp));

    for (let i = 0; i < 5; i++) {
      const rp = (sp * 2.1 - i * 0.24);
      if (rp <= 0 || rp > 1.35) continue;
      const rad = rp * 330;
      ctx.save();
      ctx.strokeStyle = i % 2 === 0 ? 'rgba(216, 248, 255, 0.90)' : 'rgba(255, 118, 152, 0.84)';
      ctx.lineWidth = Math.max(2, (1.35 - rp) * 6.5);
      ctx.beginPath();
      ctx.arc(PW / 2, 186, rad, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
    drawSpr(ctx, sprites.get('ring_p2', Math.floor(t * 16)), PW / 2, 186, 2.0 + sp * 4.5, { alpha: 0.85 });
    drawSpr(ctx, sprites.get('weirdlight', Math.floor(t * 14)), PW / 2, 186, 2.4 + sp * 5.0, { alpha: 0.88 });
    glitch = 0.16 * (1 - sp);
    chromatic = 0.42 * (1 - sp * 0.5);
    vignette = 0.28 * (1 - sp);
  }

  return {
    threeBlend,
    crt: 0,
    glitch,
    chromatic,
    redTint,
    vignette,
  };
}
