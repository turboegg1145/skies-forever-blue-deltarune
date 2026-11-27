// Master Lyric Choreography Engine for Skies Forever Blue (DELTARUNE Weird & Sword Route PV)
// Precision-synced to Itoki Hana's exact vocal entrances from sfb_audio.wav
// Scene-aware placement: shifts cleanly to top safe zone whenever a bottom RPG dialogue box is visible,
// and centers cinematically along the lower third on full-art & 3D sequences — ZERO box collisions!
import { clamp, lerp, smoothstep, easeOutCubic } from './core.js';

// Each cue:
//   s: vocal start (sec)
//   e: vocal end (sec)
//   lines: 1 or 2 crisp lines
//   pos: 'top' (safe sky zone above dialogue boxes) | 'bottom' (cinematic lower third) | 'confession' (ethereal finale serif)
//   mode: 'square' (Act I 1:1) | 'wide' (Act II 16:9) | 'climax' (bold high-impact 16:9)
//   outline: scene-harmonized outline color
const LYRIC_CUES = [
  // === ACT I: VERSE 1 (Neighbors 00:32.3 - 00:56.2, top safe zone clear of bottom RPG dialogue box) ===
  { s: 33.1, e: 38.3, lines: ['Since I laid my eyes on you'], pos: 'top', mode: 'square', outline: '#143266' },
  { s: 38.5, e: 43.9, lines: ['Skies have been forever blue'], pos: 'top', mode: 'square', outline: '#143266' },
  { s: 44.4, e: 49.3, lines: ['Two friends started', 'just as neighbors'], pos: 'top', mode: 'square', outline: '#2c2614' },
  { s: 49.4, e: 55.4, lines: ['That is why to say this', 'will take time'], pos: 'top', mode: 'square', outline: '#2c2614' },

  // === ACT I: MEMORY A — Dual-Layer Ch3 Sword Route Ice Palace + Ch2 Cyber City Snowgrave ===
  { s: 56.6, e: 59.3, lines: ['Ever since the day we met'], pos: 'bottom', mode: 'square', outline: '#0b1638' },
  { s: 59.3, e: 66.8, lines: ["A parcel of my mind's", 'lost to you'], pos: 'bottom', mode: 'square', outline: '#0b1638' },

  // === ACT I: MEMORY B — Ch4 Holiday House Side B Bedroom + Crimson Rose ===
  { s: 68.2, e: 71.1, lines: ['When you made my name the same'], pos: 'bottom', mode: 'square', outline: '#221434' },
  { s: 71.1, e: 79.6, lines: ['Just as the one you love,', 'then I knew'], pos: 'bottom', mode: 'square', outline: '#221434' },

  // === ACT I: MOONLIT LAKE PIER (top clear of bottom dialogue box) ===
  { s: 80.9, e: 84.3, lines: ["Maybe to your view I'm just a"], pos: 'top', mode: 'square', outline: '#0c1444' },
  { s: 84.3, e: 91.9, lines: ['Faintly colored hue,', "that's alright"], pos: 'top', mode: 'square', outline: '#0c1444' },

  // === ACT I: DARK SANCTUARY PIANO HALL (top clear of bottom dialogue box) ===
  { s: 93.0, e: 96.4, lines: ['Even if the only things you say'], pos: 'top', mode: 'square', outline: '#2c0c2e' },
  { s: 96.4, e: 103.3, lines: ["Are yes or no, I'll see blue sky"], pos: 'top', mode: 'square', outline: '#2c0c2e' },

  // === ACT I: HILLTOP REPRISE (sung inner thoughts at top contrasting the scripted NPC box below!) ===
  { s: 104.2, e: 108.4, lines: ['So with our final time'], pos: 'top', mode: 'square', outline: '#103472' },
  { s: 108.6, e: 112.9, lines: ['Shall I say my line'], pos: 'top', mode: 'square', outline: '#103472' },
  { s: 113.1, e: 119.0, lines: ['Pray this time my heart', 'will shine on through'], pos: 'top', mode: 'square', outline: '#103472' },
  { s: 119.7, e: 121.6, lines: ['Which finally'], pos: 'top', mode: 'square', outline: '#0d224a' },
  { s: 121.9, e: 124.2, lines: ['In finality'], pos: 'top', mode: 'square', outline: '#0a1838' },
  { s: 124.5, e: 127.4, lines: ["Isn't true."], pos: 'top', mode: 'square', outline: '#060c1e', tint: '#d4e6ff' },

  // === ACT II CLIMAX: 16:9 THREE.JS 3D SHATTERING WORLD & ERAM ABYSS ===
  { s: 157.8, e: 163.4, lines: ['Since I laid my eyes on you'], pos: 'bottom', mode: 'climax', outline: '#103278' },
  { s: 163.6, e: 169.4, lines: ['Skies have been the bluest blue'], pos: 'bottom', mode: 'climax', outline: '#103278' },
  { s: 169.6, e: 175.0, lines: ['Now that everything is breaking'], pos: 'bottom', mode: 'climax', outline: '#0a0e22', tint: '#eef6ff' },
  { s: 175.2, e: 180.9, lines: ['Let me say the same thing', 'one more time'], pos: 'bottom', mode: 'climax', outline: '#280a1c', tint: '#fff2f6' },

  // === ACT II REWRITTEN NEIGHBORS (16:9 top clear of dialogue box) ===
  { s: 181.8, e: 185.4, lines: ['How you do and where you been'], pos: 'top', mode: 'wide', outline: '#2c2614' },
  { s: 185.4, e: 192.0, lines: ['And why you never call, say it all'], pos: 'top', mode: 'wide', outline: '#2c2614' },

  // === ACT II REWRITTEN MEMORY A — Sunset Beach Panorama ===
  { s: 193.1, e: 196.1, lines: ['Long as all the words you say are'], pos: 'bottom', mode: 'wide', outline: '#481a34' },
  { s: 196.1, e: 204.5, lines: ["Going straight to me, I'm enthralled"], pos: 'bottom', mode: 'wide', outline: '#481a34' },

  // === ACT II REWRITTEN MEMORY B — Cliff & Angel Wings ===
  { s: 205.6, e: 208.5, lines: ['Feelings flowing out across the'], pos: 'bottom', mode: 'wide', outline: '#2a2248' },
  { s: 208.5, e: 215.9, lines: ['Screen until the battery runs dry'], pos: 'bottom', mode: 'wide', outline: '#2a2248' },

  // === CH5 LAKE SUBMERSION (top clear of Proceed. box) -> 3D SKY INVERSION SPIRAL (bottom) ===
  { s: 217.0, e: 220.05, lines: ['Even if the only things you say'], pos: 'top', mode: 'wide', outline: '#121244' },
  { s: 220.6, e: 228.8, lines: ["Are yes or no, I'll see blue sky"], pos: 'bottom', mode: 'climax', outline: '#143888' },

  // === 16:9 FINALE HILLTOP (top clear of "There is something I should say..." box) ===
  { s: 229.5, e: 232.8, lines: ['So with our final time'], pos: 'top', mode: 'wide', outline: '#14448e' },
  { s: 233.0, e: 235.9, lines: ['Shall I change my line'], pos: 'top', mode: 'wide', outline: '#14448e' },
  { s: 236.0, e: 241.5, lines: ['Bare it all and cry and show the truth'], pos: 'top', mode: 'wide', outline: '#14448e' },

  // === SCENE 14: "THE OTHER SIDE OF THE LAKE" — FINAL CONFESSION ===
  { s: 242.0, e: 244.6, lines: ['To finally'], pos: 'confession', mode: 'wide', outline: '#1a68c4' },
  { s: 244.8, e: 247.0, lines: ['Say finally'], pos: 'confession', mode: 'wide', outline: '#1a68c4' },
  { s: 247.2, e: 251.8, lines: ['I love you.'], pos: 'confession', mode: 'wide', outline: '#1a68c4' },
];

export function renderMasterLyrics(octx, W, H, t, audio) {
  for (const cue of LYRIC_CUES) {
    if (t < cue.s - 0.05 || t > cue.e + 0.15) continue;

    const fadeIn = smoothstep(cue.s - 0.05, cue.s + 0.24, t);
    const fadeOut = 1 - smoothstep(cue.e - 0.28, cue.e + 0.12, t);
    const alpha = clamp(fadeIn * fadeOut, 0, 1);
    if (alpha <= 0.005) continue;

    const risePx = Math.round((1 - easeOutCubic(fadeIn)) * H * 0.012);
    const sweepP = clamp((t - cue.s) / Math.max(0.4, (cue.e - cue.s) * 0.72), 0, 1);

    octx.save();
    octx.globalAlpha = alpha;
    octx.textAlign = 'center';
    octx.textBaseline = 'middle';
    octx.lineJoin = 'round';

    if (cue.pos === 'confession') {
      // Ethereal poetic serif floating gently beneath Noelle's mirror reflection
      const fontSize = Math.round(H * (cue.lines[0] === 'I love you.' ? 0.068 : 0.054));
      octx.font = `600 italic ${fontSize}px "CormorantGaramond", Georgia, serif`;
      const cx = Math.round(W * 0.5);
      const cy = Math.round(H * 0.855) + risePx;

      // Soft sunlit sky-cerulean halo glow (never harsh heavy stroke!)
      octx.shadowColor = 'rgba(18, 92, 196, 0.72)';
      octx.shadowBlur = Math.round(H * 0.022);
      octx.shadowOffsetY = Math.round(H * 0.003);
      octx.fillStyle = '#ffffff';
      octx.fillText(cue.lines[0], cx, cy);
      // Subtle second pass for crisp luminous legibility against bright mirror water
      octx.shadowBlur = Math.round(H * 0.008);
      octx.fillText(cue.lines[0], cx, cy);
      octx.restore();
      continue;
    }

    // Crisp retro-modern PV pixel typography (PixelifySans) — razor-sharp, tasteful, never cramped!
    const isSquare = cue.mode === 'square';
    const isClimax = cue.mode === 'climax';
    const fontSize = Math.round(
      H * (isClimax ? 0.044 : isSquare ? (cue.pos === 'top' ? 0.032 : 0.034) : 0.038)
    );
    const lineHeight = Math.round(fontSize * 1.28);
    const strokeW = Math.max(4, Math.round(fontSize * 0.20));

    octx.font = `700 ${fontSize}px "PixelifySans", "PressStart2P", sans-serif`;

    const cx = Math.round(W * 0.5);
    const nLines = cue.lines.length;
    const baseY = cue.pos === 'top'
      ? Math.round(H * (nLines === 1 ? 0.048 : 0.040)) + risePx
      : Math.round(H * (nLines === 1 ? 0.885 : 0.845)) + risePx;

    for (let i = 0; i < nLines; i++) {
      const txt = cue.lines[i];
      const ly = baseY + i * lineHeight;

      // Soft ambient backdrop shadow for effortless readability over bright clouds or dark glitch spikes
      octx.save();
      octx.shadowColor = 'rgba(4, 10, 28, 0.65)';
      octx.shadowBlur = Math.round(fontSize * 0.35);
      octx.shadowOffsetY = Math.round(fontSize * 0.08);
      octx.strokeStyle = cue.outline || '#102248';
      octx.lineWidth = strokeW;
      octx.strokeText(txt, cx, ly);
      octx.restore();

      // Base soft sky-white fill
      const baseColor = cue.tint || '#f4f9ff';
      octx.fillStyle = baseColor;
      octx.fillText(txt, cx, ly);

      // Gentle luminous highlight sweep matching vocal phrasing across the line
      const lineStart = i / nLines;
      const lineEnd = (i + 1) / nLines;
      const lp = clamp((sweepP - lineStart) / Math.max(0.01, lineEnd - lineStart), 0, 1);
      if (lp > 0.01 && lp < 0.99) {
        const mw = octx.measureText(txt).width;
        const gx = cx - mw * 0.5 + mw * lp;
        const grad = octx.createLinearGradient(gx - fontSize * 1.4, ly, gx + fontSize * 1.4, ly);
        grad.addColorStop(0, 'rgba(255, 255, 255, 0)');
        grad.addColorStop(0.5, 'rgba(255, 252, 224, 0.45)');
        grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
        octx.fillStyle = grad;
        octx.fillText(txt, cx, ly);
      }
    }

    octx.restore();
  }
}
