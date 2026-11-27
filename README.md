# Skies Forever Blue — DELTARUNE Weird & Sword Route PV

Full-length (`4:53`, `1920×1080`, `30fps`, `8,790 frames`) programmatic fan-MV recreating Toby Fox & Itoki Hana's ***Skies Forever Blue*** through the lens of *DELTARUNE*'s Weird Route (Chapter 2 Snowgrave), **Chapter 3 Sword Route**, Chapter 4 Holiday House Side B, and Chapter 5 Weird Route — powered by **Three.js WebGL2**, custom **GLSL shaders**, crisp pixel-perfect **Canvas2D**, and precision-synced vocal lyrics.

> **Rendered 1080p Master MP4**: Download directly from the [GitHub Releases](https://github.com/turboegg1145/skies-forever-blue-deltarune/releases) page (`Skies_Forever_Blue_DELTARUNE_SideB_1080p.mp4`).

---

## Highlights & Visual Architecture

- **Hybrid WebGL2 + Crisp Pixel Canvas2D + Full-Res Typography Compositor** ([`app/src/threeStage.js`](app/src/threeStage.js), [`app/src/main.js`](app/src/main.js)):
  - `640×360` native retro pixel buffer upscaled cleanly `3×` with `NearestFilter` to `1920×1080`.
  - Custom GLSL master compositor shader combining real 3D WebGL2 worlds (`worldRT`), sharp pixel sprites, high-res typography overlay (`PressStart2P`, `PixelifySans`, `CormorantGaramond`, `GreatVibes`), dynamic 1:1 → 16:9 aperture expansion, CRT curvature/scanlines, chromatic aberration, horizontal slice glitching, and timed whiteout flashes.
- **Act I (`0:00 – 2:07`, Strict 1:1 Retro Aperture)** ([`app/src/scenes/act1.js`](app/src/scenes/act1.js)):
  - Opening boss slash, hilltop intro & *"The End"*, Hometown neighbors + choice box, dual-layer Ch3 Sword Route Ice Palace / Ch2 Snowgrave memory, pixel-exact 1:1 Holiday House Side B bedroom couch animation (`1:09`), moonlit pier, Dark Sanctuary piano hall, and hilltop reprise.
- **Intermission & Climax (`2:07 – 3:01`, 1:1 → 16:9 Three.js 3D Showcase)** ([`app/src/scenes/act2.js`](app/src/scenes/act2.js), [`app/src/threeStage.js`](app/src/threeStage.js)):
  - 3D wireframe backstage console pull-out, `HERO_SWORD` breaking out of the CRT bezel, monochrome Weird/Sword Route relic pile, glitching `FILE SELECT`, and a continuous 7-shot **Three.js 3D shattering monolith world**:
    - Custom GLSL cel-shaded snow-white & cobalt-ink monoliths + full-bleed GLSL climax sky dome.
    - 48 exploding 3D floor-fracture debris tetrahedra, 3D speed-line ribbons, and 3D translucent crystalline memory monoliths (Ch2 Frozen Berdly, Ch3 Sword Route 8-bit mirror, Ch4 Crimson Rose) embedded directly inside the 3D canyon.
    - Slow-motion orbital side-profile reach & `heartbreak` explosion (28 3D crimson crystal shards + expanding 3D shockwave torus ring + synchronized world desaturation).
    - Vertigo high-angle cliff dive into 110 rising obsidian 3D glitch spikes, pulsing 3D Dark Fountain beam, ERAM Shadow Mantle, and 6 concentric rotating 3D willpower torus rings.
- **Act III, Single-Shot Water Plunge & Finale (`3:01 – 4:53`, Full 16:9 → 1:1 Epilogue)** ([`app/src/scenes/act3.js`](app/src/scenes/act3.js)):
  - Rewritten sunlit memories & feathered pixel angel wings.
  - **Zero-cut continuous optical-illusion water entry (`3:36 – 3:49`)**: moonlit wooden X-truss bridge → parabolic jump arc → feet-first splash with per-pixel `source-atop` cobalt water-depth absorption gradient & 3px horizontal wave refraction → front/back 3D foaming splash collar & rising bubbles → continuous downward camera plunge into the star-and-cloud-reflecting cobalt lake → seamless cobalt-to-Forever-Blue sky bloom with in-shot DELTARUNE Dark-World transformation → pixel-identical match-cut touchdown onto the Finale hilltop meadow.
  - Sunlit mirror-lake confession close-up, empty `FILE SELECT` credits, and *Insert Chapter 7 Side B* epilogue.
- **Precision Synchronized Lyrics** ([`app/src/lyrics.js`](app/src/lyrics.js)):
  - Scene-aware placement (automatically switches between upper safe zone and lower third to guarantee zero dialogue-box collisions).

---

## Repository Structure

```text
.
├── app/
│   ├── package.json              # playwright-core + three (0.187.0)
│   ├── public/                   # index.html + open web fonts (.woff2)
│   ├── src/
│   │   ├── main.js               # Master frame timeline router (0..8790)
│   │   ├── core.js               # Timing, audio features, PRNG, pixel primitives
│   │   ├── sprites.js            # SpriteBank loader & tint/sketch cache
│   │   ├── threeStage.js         # Three.js WebGL2 engine + GLSL cel & compositor shaders
│   │   ├── lyrics.js             # Synchronized vocal lyric engine
│   │   ├── assetManifest.json    # Indexed sprite key manifest (190 keys)
│   │   └── scenes/
│   │       ├── act1.js           # Act I scenes (0:00 - 2:07)
│   │       ├── act2.js           # Intermission + 3D Climax (2:07 - 3:01)
│   │       └── act3.js           # Act II/III, Continuous Water Plunge, Credits (3:01 - 4:53)
│   ├── render.mjs                # Local Playwright + FFmpeg renderer (--proof / --clip / --full)
│   └── colab_render.mjs          # Multi-worker parallel GPU/NVENC renderer (--full / --patch)
├── analysis/
│   ├── audio_features.json       # Precomputed per-frame RMS / band / onset beat curves
│   ├── mv_cuts.json              # Reference MV scene cut timestamps
│   └── *.py                      # Asset extraction & timeline analysis scripts
├── run_on_colab.py               # Full-length Colab runner
├── run_patch_on_colab.py         # Surgical GOP-aligned partial re-render Colab runner
└── splice_v3.sh                  # Lossless I-frame FFmpeg concat splicer + decode verifier
```

---

## Running Locally

> **Note**: Copyrighted *DELTARUNE* game textures (`assets/`) and the original *Skies Forever Blue* audio track (`analysis/sfb_audio.m4a`) are intentionally excluded from this repository. Supply your own extracted textures matching [`app/src/assetManifest.json`](app/src/assetManifest.json) and audio track at `analysis/sfb_audio.m4a`.

```bash
cd app
npm install

# Render a synced 720p preview clip (e.g., 2:34 - 3:02 climax)
node render.mjs --clip 154 182 ../climax_preview.mp4 1280 720

# Render full 1080p master locally
node render.mjs --full 1920 1080 4 ../Skies_Forever_Blue_DELTARUNE_SideB_1080p.mp4
```

### Surgical Partial Re-Rendering (Lossless GOP Splice)
To re-render only edited time spans (e.g., frames `4646:5495` and `6495:7045`) without re-encoding untouched frames:

```bash
node app/colab_render.mjs --patch 1920 1080 8 4646:5495,6495:7045 ./tmp_splice_v3
bash splice_v3.sh
```

---

## Credits
- Original Song & MV: **Toby Fox** & **Itoki Hana** — *Skies Forever Blue*
- Game & Characters: **Toby Fox** — *DELTARUNE*
