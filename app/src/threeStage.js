// Real Three.js WebGL2 3D Engine + Custom GLSL Master Compositor Shader
import * as THREE from '../node_modules/three/build/three.module.js';
import { clamp, lerp, smoothstep, easeOutCubic, easeInOutCubic, range01, mulberry32, mixColor } from './core.js';

export class ThreeStage {
  constructor(canvas, width, height) {
    this.width = width;
    this.height = height;
    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: false,
      preserveDrawingBuffer: true,
      powerPreference: 'high-performance',
    });
    this.renderer.setSize(width, height, false);
    this.renderer.setPixelRatio(1);
    this.renderer.autoClear = false;

    // Render target for 3D worlds
    this.worldRT = new THREE.WebGLRenderTarget(width, height, {
      minFilter: THREE.LinearFilter,
      magFilter: THREE.LinearFilter,
      format: THREE.RGBAFormat,
    });

    // Dynamic canvas textures (pixel art MUST use NearestFilter so pixels stay razor sharp!)
    this.pixelTex = null;
    this.overlayTex = null;

    this._initShatterScene();
    this._initSkyInversionScene();
    this._initConsoleScene();
    this._initCompositor();
  }

  bindCanvases(pixelCanvas, overlayCanvas) {
    this.pixelTex = new THREE.CanvasTexture(pixelCanvas);
    this.pixelTex.minFilter = THREE.NearestFilter;
    this.pixelTex.magFilter = THREE.NearestFilter;
    this.pixelTex.generateMipmaps = false;
    this.pixelTex.colorSpace = THREE.SRGBColorSpace;

    this.overlayTex = new THREE.CanvasTexture(overlayCanvas);
    this.overlayTex.minFilter = THREE.LinearFilter;
    this.overlayTex.magFilter = THREE.LinearFilter;
    this.overlayTex.generateMipmaps = false;
    this.overlayTex.colorSpace = THREE.SRGBColorSpace;

    this.compMat.uniforms.uPixelTex.value = this.pixelTex;
    this.compMat.uniforms.uOverlayTex.value = this.overlayTex;
  }

  _makePixelCloudTexture(colorTop = '#ffffff', colorBot = '#b8e7ff') {
    const cv = document.createElement('canvas');
    cv.width = 64;
    cv.height = 32;
    const ctx = cv.getContext('2d');
    const p = 4;
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 16; c++) {
        const nx = (c / 15) * 2 - 1;
        const ny = (r / 7) * 2 - 1;
        const bump = Math.sin(c * 0.72) * 0.24;
        const d = nx * nx * 0.92 + (ny - 0.12 - bump) * (ny - 0.12 - bump) * 1.45;
        if (d < 0.76 && ny < 0.85) {
          ctx.fillStyle = ny > 0.35 ? colorBot : colorTop;
          ctx.fillRect(c * p, r * p, p, p);
        }
      }
    }
    const tex = new THREE.CanvasTexture(cv);
    tex.minFilter = THREE.NearestFilter;
    tex.magFilter = THREE.NearestFilter;
    tex.generateMipmaps = false;
    return tex;
  }

  _getSpriteTex(img) {
    if (!img) return null;
    if (!this._sprTexCache) this._sprTexCache = new WeakMap();
    let tex = this._sprTexCache.get(img);
    if (!tex) {
      tex = new THREE.Texture(img);
      tex.minFilter = THREE.NearestFilter;
      tex.magFilter = THREE.NearestFilter;
      tex.generateMipmaps = false;
      // Keep default NoColorSpace so sprites rendered into worldRT stay 100% vibrant sRGB (not gamma-crushed)!
      tex.needsUpdate = true;
      this._sprTexCache.set(img, tex);
    }
    return tex;
  }

  _makeBillboardMesh(renderOrder = 2) {
    const geo = new THREE.PlaneGeometry(1, 1);
    const mat = new THREE.MeshBasicMaterial({
      transparent: true,
      alphaTest: 0.08,
      side: THREE.DoubleSide,
      depthWrite: true,
      depthTest: true,
    });
    const m = new THREE.Mesh(geo, mat);
    m.visible = false;
    m.renderOrder = renderOrder;
    return m;
  }

  _placeBillboard(mesh, img, x, y, z, heightWorld, opts = {}) {
    if (!img) {
      mesh.visible = false;
      return;
    }
    const tex = this._getSpriteTex(img);
    if (mesh.material.map !== tex) {
      mesh.material.map = tex;
      mesh.material.needsUpdate = true;
    }
    mesh.material.opacity = opts.opacity !== undefined ? opts.opacity : 1.0;
    mesh.material.depthWrite = opts.depthWrite !== undefined ? opts.depthWrite : (mesh.material.opacity > 0.95);
    const tint = opts.tint !== undefined ? opts.tint : 0xffffff;
    if (mesh.material.color.getHex() !== tint) {
      mesh.material.color.setHex(tint);
    }
    const aspect = (img.width || 1) / Math.max(1, img.height || 1);
    const w = heightWorld * aspect * (opts.flipX ? -1 : 1);
    mesh.scale.set(w, heightWorld, 1);
    mesh.position.set(x, y, z);
    if (opts.faceCam) {
      mesh.quaternion.copy(this.shatterCam.quaternion);
      if (opts.rotZ) mesh.rotateZ(opts.rotZ);
    } else {
      mesh.rotation.set(opts.rotX || 0, opts.rotY || 0, opts.rotZ || 0);
    }
    mesh.visible = true;
  }

  _makeCelMonolithMat(litHex, shadowHex, rimHex) {
    return new THREE.ShaderMaterial({
      uniforms: {
        uLightDir: { value: new THREE.Vector3(0.45, 0.78, 0.52).normalize() },
        uLit: { value: new THREE.Color(litHex) },
        uShadow: { value: new THREE.Color(shadowHex) },
        uRim: { value: new THREE.Color(rimHex) },
        uDesat: { value: 0.0 },
        uPulse: { value: 0.0 },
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
        uniform float uDesat;
        uniform float uPulse;
        void main() {
          vec3 n = normalize(vNormalW);
          float ndl = dot(n, normalize(uLightDir));
          // Crisp 2-tone cel shading: sunlit snow-white faces vs cool cerulean-cobalt shadow faces!
          float cel = smoothstep(-0.12, 0.14, ndl);
          vec3 col = mix(uShadow, uLit, cel);
          // Subtle top-face brilliance so horizontal ledge tops read like crisp anime ink snow!
          float topBoost = smoothstep(0.65, 0.92, n.y);
          col = mix(col, vec3(1.0, 1.0, 1.0), topBoost * 0.65);
          // Icy Fresnel edge sheen
          float fres = pow(1.0 - max(0.0, dot(n, normalize(vViewDir))), 2.6);
          col = mix(col, uRim, fres * (0.28 + uPulse * 0.14));
          // Gentle depth cool-off deep below the chasm
          float depthTint = clamp((-vWorldY - 4.0) * 0.045, 0.0, 0.25);
          col = mix(col, uShadow * 0.92, depthTint);
          // Heartbreak cool desaturation synced with Skies Forever Blue 2:46!
          float lum = dot(col, vec3(0.299, 0.587, 0.114));
          vec3 coolDesat = mix(vec3(lum), vec3(lum * 0.88, lum * 0.94, lum * 1.04), 0.7);
          col = mix(col, coolDesat, uDesat);
          gl_FragColor = vec4(col, 1.0);
        }
      `,
    });
  }

  _initShatterScene() {
    this.shatterScene = new THREE.Scene();
    this.shatterCam = new THREE.PerspectiveCamera(48, this.width / this.height, 0.1, 260);

    const rng = mulberry32(7401);

    // 0. FULL-BLEED CUSTOM GLSL CLIMAX SKY DOME (smooth zenith -> horizon -> sun-bloom -> abyss mood!)
    this.shatterBgMat = new THREE.ShaderMaterial({
      depthWrite: false,
      depthTest: false,
      uniforms: {
        uTop: { value: new THREE.Color(0x030409) },
        uMid: { value: new THREE.Color(0x030409) },
        uBot: { value: new THREE.Color(0x030409) },
        uGlow: { value: 0.0 },
        uSunPos: { value: new THREE.Vector2(0.5, 0.62) },
      },
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = vec4(position.xy, 0.9999, 1.0);
        }
      `,
      fragmentShader: `
        precision highp float;
        varying vec2 vUv;
        uniform vec3 uTop;
        uniform vec3 uMid;
        uniform vec3 uBot;
        uniform float uGlow;
        uniform vec2 uSunPos;
        void main() {
          float y = vUv.y;
          vec3 col = y > 0.5
            ? mix(uMid, uTop, (y - 0.5) * 2.0)
            : mix(uBot, uMid, y * 2.0);
          vec2 d = (vUv - uSunPos) * vec2(1.5, 1.0);
          float halo = exp(-length(d) * 2.6) * uGlow;
          col += vec3(0.85, 0.95, 1.0) * halo;
          gl_FragColor = vec4(col, 1.0);
        }
      `,
    });
    const shatterBgQuad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.shatterBgMat);
    shatterBgQuad.frustumCulled = false;
    shatterBgQuad.renderOrder = -100;
    this.shatterScene.add(shatterBgQuad);

    // Pure crisp snow-white floor plane visible during the 2:35-2:37.4 drum standoff before shattering!
    this.standoffFloor = new THREE.Mesh(
      new THREE.PlaneGeometry(110, 110),
      new THREE.MeshBasicMaterial({ color: 0xffffff })
    );
    this.standoffFloor.rotation.x = -Math.PI / 2;
    this.standoffFloor.position.set(0, -1.15, -12);
    this.shatterScene.add(this.standoffFloor);

    // Branching jagged cobalt fracture web across the white standoff floor right before shattering (2:36.2-2:37.45)!
    const crackMat = new THREE.LineBasicMaterial({ color: 0x163294 });
    this.floorCrackGroup = new THREE.Group();
    const crackBranches = [
      [[-0.6, -1.13, 3.8], [0.4, -1.13, 0.6], [-0.9, -1.13, -2.4], [0.8, -1.13, -5.8], [-0.6, -1.13, -9.8], [1.1, -1.13, -15.0]],
      [[0.4, -1.13, 0.6], [2.4, -1.13, -1.2], [4.6, -1.13, -2.5]],
      [[-0.9, -1.13, -2.4], [-3.2, -1.13, -3.8], [-5.8, -1.13, -5.0]],
      [[0.8, -1.13, -5.8], [3.6, -1.13, -7.2], [6.2, -1.13, -8.5]],
    ];
    for (const pts of crackBranches) {
      const vecs = pts.map((p) => new THREE.Vector3(p[0], p[1], p[2]));
      this.floorCrackGroup.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(vecs), crackMat));
    }
    this.floorCrackGroup.visible = false;
    this.shatterScene.add(this.floorCrackGroup);

    // Custom GLSL Cel-Shaded Snow-White & Ice-Crystal Monolith Materials!
    this.whiteCelMat = this._makeCelMonolithMat(0xffffff, 0xc8e4ff, 0x9ce2ff);
    this.iceCelMat = this._makeCelMonolithMat(0xe8f9ff, 0x9cd2ff, 0xffffff);
    this.edgeMat = new THREE.LineBasicMaterial({ color: 0x2644a2 });

    const makeMonolith = (w, h, d, isIce = false) => {
      const geo = new THREE.BoxGeometry(w, h, d);
      const mesh = new THREE.Mesh(geo, isIce ? this.iceCelMat : this.whiteCelMat);
      mesh.add(new THREE.LineSegments(new THREE.EdgesGeometry(geo), this.edgeMat));
      return mesh;
    };

    // HERO 3D ARCHITECTURE: Physical cliffs & stepping-stone monoliths Kris & Noelle stand on and leap across!
    this.heroKrisCliff = makeMonolith(9.2, 14.0, 5.5, false);
    this.heroKrisCliff.visible = false;
    this.shatterScene.add(this.heroKrisCliff);

    this.heroStepPillars = [
      makeMonolith(3.2, 10.0, 3.0, false),
      makeMonolith(3.0, 10.5, 3.0, true),
      makeMonolith(3.2, 11.0, 3.0, false),
    ];
    for (const hp of this.heroStepPillars) {
      hp.visible = false;
      this.shatterScene.add(hp);
    }

    // Giant foreground wiping slab for Shot 2 3D parallax occlusion & Shot 5 sheer drop cliff wall!
    this.heroWallSlab = makeMonolith(7.5, 22.0, 4.5, false);
    this.heroWallSlab.visible = false;
    this.shatterScene.add(this.heroWallSlab);

    // 3D TRANSLUCENT CRYSTALLINE MEMORY MONOLITHS (Ch2 Snowgrave / Ch3 Sword Route / Ch4 Rose integrated IN-WORLD!)
    this.memorySlabs = [];
    const slabConfigs = [
      { tint: 0x2882e8, border: 0xaef0ff, w: 3.1, h: 4.5 }, // Ch2 Cyber City Frozen Berdly
      { tint: 0x163888, border: 0x70d8ff, w: 3.6, h: 4.2 }, // Ch3 Sword Route 8-bit Mirror
      { tint: 0x621848, border: 0xff8ab4, w: 3.2, h: 4.2 }, // Ch4 Crimson Rose Side B
    ];
    for (const cfg of slabConfigs) {
      const grp = new THREE.Group();
      const glassGeo = new THREE.BoxGeometry(cfg.w, cfg.h, 0.24);
      const glassMat = new THREE.MeshBasicMaterial({
        color: cfg.tint,
        transparent: true,
        opacity: 0.42,
        depthWrite: false,
      });
      const glass = new THREE.Mesh(glassGeo, glassMat);
      glass.add(new THREE.LineSegments(
        new THREE.EdgesGeometry(glassGeo),
        new THREE.LineBasicMaterial({ color: cfg.border, transparent: true, opacity: 0.92 })
      ));
      grp.add(glass);

      const sprA = this._makeBillboardMesh(2);
      sprA.position.set(0, 0, 0.16);
      const sprB = this._makeBillboardMesh(2);
      sprB.position.set(0, 0, 0.18);
      grp.add(sprA, sprB);
      grp.visible = false;
      this.shatterScene.add(grp);
      this.memorySlabs.push({ grp, glassMat, sprA, sprB });
    }

    // IN-SCENE 3D PIXEL-ART CHARACTER & STORY BILLBOARDS (real 3D depth & monolith occlusion!)
    this.kris3D = this._makeBillboardMesh(3);
    this.noelle3D = this._makeBillboardMesh(3);
    this.soul3D = this._makeBillboardMesh(4);
    this.swordEchoKris3D = this._makeBillboardMesh(2);
    this.swordEchoDeer3D = this._makeBillboardMesh(2);
    this.eram3D = this._makeBillboardMesh(2);
    this.shelter3D = this._makeBillboardMesh(1);
    this.saveStar3D = this._makeBillboardMesh(4);
    this.shatterScene.add(
      this.kris3D, this.noelle3D, this.soul3D,
      this.swordEchoKris3D, this.swordEchoDeer3D,
      this.eram3D, this.shelter3D, this.saveStar3D
    );

    // 1. Ambient fracturing luminous snow-white & ice-crystal monolith slabs around the canyon (54 slabs!)
    this.monoliths = [];
    for (let i = 0; i < 54; i++) {
      const w = 1.0 + rng() * 2.5;
      const h = 2.4 + rng() * 6.8;
      const d = 1.0 + rng() * 2.4;
      const mesh = makeMonolith(w, h, d, i % 3 === 0);

      // Keep central hero sightline clear so ambient architecture frames the canyon dramatically!
      let gx = (rng() - 0.5) * 34;
      let gz = -1.8 - rng() * 28;
      if (Math.abs(gx) < 5.0 && gz > -10 && gz < -1.5) {
        gx += gx < 0 ? -5.8 : 5.8;
      }
      const baseY = -h * 0.5 - 1.15;
      mesh.position.set(gx, baseY, gz);
      this.shatterScene.add(mesh);
      this.monoliths.push({
        mesh,
        baseX: gx,
        baseY,
        baseZ: gz,
        delay: rng() * 0.34,
        fallSpeed: 1.5 + rng() * 3.4,
        driftX: (rng() - 0.5) * 3.2,
        rotSpeed: new THREE.Vector3((rng() - 0.5) * 1.4, (rng() - 0.5) * 1.1, (rng() - 0.5) * 1.4),
      });
    }

    // 2. EXPLODING 3D FLOOR FRACTURE DEBRIS (48 angular snow-white shards bursting upward at 157.45s!)
    this.shatterDebris = [];
    const debGeo = new THREE.TetrahedronGeometry(0.45, 0);
    for (let i = 0; i < 48; i++) {
      const m = new THREE.Mesh(debGeo, i % 3 === 0 ? this.iceCelMat : this.whiteCelMat);
      m.add(new THREE.LineSegments(new THREE.EdgesGeometry(debGeo), this.edgeMat));
      const sc = 0.45 + rng() * 1.35;
      m.scale.set(sc * 1.4, sc * 0.55, sc);
      m.visible = false;
      this.shatterScene.add(m);
      this.shatterDebris.push({
        m,
        x0: (rng() - 0.5) * 10,
        z0: -2.0 - rng() * 11,
        vx: (rng() - 0.5) * 7.5,
        vy: 3.5 + rng() * 7.5,
        vz: (rng() - 0.5) * 5.0,
        rx: (rng() - 0.5) * 6,
        ry: (rng() - 0.5) * 6,
      });
    }

    // 3. SLOW-MOTION 3D HEARTBREAK CRIMSON SHARDS + 3D SOUL HALO & SHOCKWAVE RING (163.65-167.80s!)
    this.soulHaloRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.75, 0.035, 10, 36),
      new THREE.MeshBasicMaterial({ color: 0xfff0f5, transparent: true, opacity: 0.78, depthWrite: false })
    );
    this.soulHaloRing.visible = false;
    this.shatterScene.add(this.soulHaloRing);

    this.heartShockRing = new THREE.Mesh(
      new THREE.TorusGeometry(1.0, 0.045, 10, 48),
      new THREE.MeshBasicMaterial({ color: 0xff4668, transparent: true, opacity: 0.9, depthWrite: false })
    );
    this.heartShockRing.visible = false;
    this.shatterScene.add(this.heartShockRing);

    this.heartShards = [];
    const hShardGeo = new THREE.OctahedronGeometry(0.14, 0);
    for (let i = 0; i < 28; i++) {
      const mat = new THREE.MeshBasicMaterial({
        color: i % 4 === 0 ? 0xffc8d8 : 0xff2248,
        transparent: true,
        opacity: 0.96,
      });
      const m = new THREE.Mesh(hShardGeo, mat);
      const theta = rng() * Math.PI * 2;
      const phi = (rng() - 0.5) * Math.PI * 0.85;
      const spd = 1.1 + rng() * 2.8;
      m.scale.set(0.7 + rng() * 0.8, 1.3 + rng() * 1.2, 0.6 + rng() * 0.6);
      m.visible = false;
      this.shatterScene.add(m);
      this.heartShards.push({
        m,
        mat,
        vx: Math.cos(theta) * Math.cos(phi) * spd,
        vy: Math.sin(phi) * spd + 0.35,
        vz: Math.sin(theta) * Math.cos(phi) * spd * 0.65,
        rx: (rng() - 0.5) * 9,
        ry: (rng() - 0.5) * 9,
      });
    }

    // 4. DYNAMIC 3D ANIME SPEED-LINE / WIND RIBBONS (sells exhilarating 3D camera velocity!)
    this.windStreaks = [];
    const streakGeo = new THREE.PlaneGeometry(0.055, 2.8);
    for (let i = 0; i < 36; i++) {
      const mat = new THREE.MeshBasicMaterial({
        color: i % 3 === 0 ? 0xa6e8ff : 0xffffff,
        transparent: true,
        opacity: 0.55,
        side: THREE.DoubleSide,
        depthWrite: false,
      });
      const m = new THREE.Mesh(streakGeo, mat);
      m.visible = false;
      this.shatterScene.add(m);
      this.windStreaks.push({
        m,
        mat,
        rx: (rng() - 0.5) * 14,
        ry: (rng() - 0.5) * 10,
        rz: -1.0 - rng() * 12,
        spd: 10 + rng() * 14,
        phase: rng() * 20,
      });
    }

    // 5. JAGGED TOWERING OBSIDIAN-BLACK 3D GLITCH SPIKES (110 spikes erupting violently in 2:50.5-3:01!)
    this.abyssSpikes = [];
    const spikeMat = new THREE.MeshBasicMaterial({ color: 0x05060b });
    const spikeEdgeMat = new THREE.LineBasicMaterial({ color: 0xd9ecff, transparent: true, opacity: 0.56 });
    const spikeCrimsonEdgeMat = new THREE.LineBasicMaterial({ color: 0xff365e, transparent: true, opacity: 0.52 });

    for (let i = 0; i < 110; i++) {
      const w = 0.20 + rng() * 0.72;
      const h = 4.6 + rng() * 17.5;
      const d = 0.20 + rng() * 0.68;
      const geo = new THREE.BoxGeometry(w, h, d);
      const mesh = new THREE.Mesh(geo, spikeMat);
      if (i % 3 === 0) {
        mesh.add(new THREE.LineSegments(new THREE.EdgesGeometry(geo), i % 9 === 0 ? spikeCrimsonEdgeMat : spikeEdgeMat));
      }
      let x = (rng() - 0.5) * 34;
      const z = -0.8 - rng() * 26;
      // Leave a natural narrow cathedral valley in the foreground center so Noelle & ERAM read cleanly between spikes!
      if (Math.abs(x) < 1.6 && z > -7.5) {
        x += x < 0 ? -1.8 : 1.8;
      }
      mesh.position.set(x, -24, z);
      this.shatterScene.add(mesh);
      this.abyssSpikes.push({
        mesh,
        x,
        z,
        h,
        targetY: -7.2 + rng() * 8.8,
        phase: rng() * Math.PI * 2,
        jitter: 0.4 + rng() * 1.6,
      });
    }

    // 6. 3D PULSING DARK FOUNTAIN PILLAR BEAM deep behind the glitch spikes!
    this.fountainGroup = new THREE.Group();
    const fCore = new THREE.Mesh(
      new THREE.CylinderGeometry(0.55, 0.85, 36, 16, 1, true),
      new THREE.MeshBasicMaterial({ color: 0xdcf6ff, transparent: true, opacity: 0.45, side: THREE.DoubleSide, depthWrite: false })
    );
    const fAura = new THREE.Mesh(
      new THREE.CylinderGeometry(1.5, 2.2, 36, 16, 1, true),
      new THREE.MeshBasicMaterial({ color: 0x3b6eff, transparent: true, opacity: 0.26, side: THREE.DoubleSide, depthWrite: false })
    );
    this.fountainGroup.add(fAura, fCore);
    this.fountainGroup.position.set(0, 2, -13.5);
    this.fountainGroup.visible = false;
    this.shatterScene.add(this.fountainGroup);

    // 7. 3D CONCENTRIC ORBITING WILLPOWER TORUS RINGS (175.6-181.55 climactic 3D flex!)
    this.willpowerRings = [];
    for (let i = 0; i < 6; i++) {
      const isCrimson = i % 2 === 1;
      const geo = new THREE.TorusGeometry(2.2 + i * 0.72, 0.045 + (i % 2) * 0.02, 10, 48);
      const mat = new THREE.MeshBasicMaterial({
        color: isCrimson ? 0xff4c78 : 0xbcf2ff,
        transparent: true,
        opacity: 0.84,
        depthWrite: false,
      });
      const m = new THREE.Mesh(geo, mat);
      m.visible = false;
      this.shatterScene.add(m);
      this.willpowerRings.push({ m, mat, idx: i });
    }

    // 8. 3D pixel clouds floating across the Forever Blue sky!
    this.shatterClouds = [];
    const cloudTex = this._makePixelCloudTexture('#ffffff', '#bee9ff');
    const cloudMat = new THREE.SpriteMaterial({ map: cloudTex, transparent: true, depthWrite: false });
    for (let i = 0; i < 28; i++) {
      const sp = new THREE.Sprite(cloudMat);
      const sc = 3.2 + rng() * 5.2;
      sp.scale.set(sc * 2.1, sc, 1);
      const cx = (rng() - 0.5) * 54;
      const cy = 0.8 + rng() * 16;
      const cz = -18 - rng() * 28;
      sp.position.set(cx, cy, cz);
      this.shatterScene.add(sp);
      this.shatterClouds.push({ sp, baseX: cx, baseY: cy, z: cz, speed: 0.45 + rng() * 0.95 });
    }

    // 9. Swirling 3D ice & crimson crystal octahedron shards
    const shardGeo = new THREE.OctahedronGeometry(0.19, 0);
    const iceShardMat = new THREE.MeshBasicMaterial({ color: 0xe8f9ff });
    const redShardMat = new THREE.MeshBasicMaterial({ color: 0xff2b58 });
    this.shards = [];
    for (let i = 0; i < 84; i++) {
      const m = new THREE.Mesh(shardGeo, i % 4 === 0 ? redShardMat : iceShardMat);
      const r = 2.4 + rng() * 13;
      const ang = rng() * Math.PI * 2;
      const y = (rng() - 0.5) * 11;
      m.position.set(Math.cos(ang) * r, y, -3.5 - rng() * 16);
      this.shatterScene.add(m);
      this.shards.push({ m, r, ang, y, spd: 0.45 + rng() * 1.35, z: m.position.z });
    }
  }

  renderShatterWorld(t, audio, sprites = null) {
    // Active during 155.0 .. 181.55 — ONE CONTINUOUS UNBROKEN 3D THREE.JS CINEMATIC SHOWCASE!
    const localT = t - 155.0;
    const pulse = audio.beatPulse;
    const skyReveal = smoothstep(157.32, 157.82, t);
    const heartbreakCool = smoothstep(165.45, 167.80, t) * (1 - smoothstep(167.95, 169.3, t));
    const paleDrop = smoothstep(168.6, 170.75, t) * (1 - smoothstep(170.95, 171.8, t));
    const abyssRise = smoothstep(170.55, 173.80, t);
    const willpowerRise = smoothstep(175.6, 180.5, t);
    const shatterProg = clamp((t - 157.35) / 14.2, 0, 1);

    // Update custom GLSL cel monolith uniforms (heartbreak cool desat + audio rim glint!)
    this.whiteCelMat.uniforms.uDesat.value = heartbreakCool * 0.72;
    this.iceCelMat.uniforms.uDesat.value = heartbreakCool * 0.72;
    this.whiteCelMat.uniforms.uPulse.value = pulse;
    this.iceCelMat.uniforms.uPulse.value = pulse;

    // Reset per-shot visibility cleanly
    this.standoffFloor.visible = t < 157.45;
    this.floorCrackGroup.visible = t >= 156.25 && t < 157.45;
    this.heroKrisCliff.visible = false;
    for (const hp of this.heroStepPillars) hp.visible = false;
    this.heroWallSlab.visible = false;
    for (const ms of this.memorySlabs) ms.grp.visible = false;
    this.kris3D.visible = false;
    this.noelle3D.visible = false;
    this.soul3D.visible = false;
    this.swordEchoKris3D.visible = false;
    this.swordEchoDeer3D.visible = false;
    this.eram3D.visible = false;
    this.shelter3D.visible = false;
    this.saveStar3D.visible = false;
    this.soulHaloRing.visible = false;
    this.heartShockRing.visible = false;
    for (const hs of this.heartShards) hs.m.visible = false;
    for (const d of this.shatterDebris) d.m.visible = false;
    for (const ws of this.windStreaks) ws.m.visible = false;
    this.fountainGroup.visible = false;
    for (const wr of this.willpowerRings) wr.m.visible = false;

    // Custom GLSL Climax Sky Dome gradient evolution!
    const topBlack = [3, 4, 9], midBlack = [3, 4, 9], botBlack = [5, 7, 14];
    const topBlue = [10, 118, 244], midBlue = [26, 154, 255], botBlue = [142, 220, 255];
    const topCool = [76, 116, 168], midCool = [108, 148, 194], botCool = [164, 192, 220];
    const topPale = [146, 204, 252], midPale = [196, 232, 255], botPale = [234, 248, 255];
    const topAbyss = [14, 34, 88], midAbyss = [48, 112, 198], botAbyss = [110, 176, 238];

    let cTop = mixColor(topBlack, topBlue, skyReveal);
    let cMid = mixColor(midBlack, midBlue, skyReveal);
    let cBot = mixColor(botBlack, botBlue, skyReveal);

    cTop = mixColor(cTop, topCool, heartbreakCool * 0.72);
    cMid = mixColor(cMid, midCool, heartbreakCool * 0.72);
    cBot = mixColor(cBot, botCool, heartbreakCool * 0.72);

    cTop = mixColor(cTop, topPale, paleDrop * 0.78);
    cMid = mixColor(cMid, midPale, paleDrop * 0.78);
    cBot = mixColor(cBot, botPale, paleDrop * 0.78);

    cTop = mixColor(cTop, topAbyss, abyssRise * 0.65);
    cMid = mixColor(cMid, midAbyss, abyssRise * 0.55);
    cBot = mixColor(cBot, botAbyss, abyssRise * 0.45);

    this.shatterBgMat.uniforms.uTop.value.setRGB(cTop[0] / 255, cTop[1] / 255, cTop[2] / 255);
    this.shatterBgMat.uniforms.uMid.value.setRGB(cMid[0] / 255, cMid[1] / 255, cMid[2] / 255);
    this.shatterBgMat.uniforms.uBot.value.setRGB(cBot[0] / 255, cBot[1] / 255, cBot[2] / 255);
    this.shatterBgMat.uniforms.uGlow.value = skyReveal * (0.26 + paleDrop * 0.25 + willpowerRise * 0.45 + pulse * 0.12);

    // Helper for animating 3D anime wind speed-lines in current camera space!
    const activateWindStreaks = (mode, intensity, dirX = 0, dirY = 1) => {
      for (const ws of this.windStreaks) {
        ws.m.visible = true;
        ws.mat.opacity = clamp(intensity * 0.62, 0, 0.75);
        const cyc = ((t * ws.spd + ws.phase) % 24) - 12;
        if (mode === 'vertical') {
          ws.m.position.set(
            this.shatterCam.position.x + ws.rx * 0.85,
            this.shatterCam.position.y + cyc * dirY,
            this.shatterCam.position.z - 2.5 + ws.rz * 0.55
          );
          ws.m.quaternion.copy(this.shatterCam.quaternion);
        } else {
          ws.m.position.set(
            this.shatterCam.position.x + cyc * dirX,
            this.shatterCam.position.y + ws.ry * 0.75,
            this.shatterCam.position.z - 2.5 + ws.rz * 0.55
          );
          ws.m.quaternion.copy(this.shatterCam.quaternion);
          ws.m.rotateZ(Math.PI / 2 - 0.12);
        }
      }
    };

    // =========================================================================
    // CONTINUOUS 7-SHOT 3D CINEMATOGRAPHY INSIDE THE SHATTERING MONOLITH WORLD
    // =========================================================================
    if (t < 157.45) {
      // SHOT 0 (2:35.00 - 2:37.45): Drum-fill over-the-shoulder standoff on unbroken snow-white floor!
      const cutIdx = Math.floor((t - 155.0) / 0.48);
      const side = cutIdx % 2 === 0 ? -1 : 1;
      this.shatterCam.fov = 48;
      this.shatterCam.updateProjectionMatrix();
      this.shatterCam.position.set(side * 2.2, 1.25 + pulse * 0.14, 6.8 - (t - 155.0) * 0.35);
      this.shatterCam.lookAt(side * -1.4, 0.5, -4);
      this.shatterCam.rotation.z = side * 0.035;
      if (this.floorCrackGroup.visible) {
        this.floorCrackGroup.position.x = Math.sin(t * 64) * 0.07;
      }
    } else if (t < 159.40) {
      // SHOT 1 (2:37.45 - 2:39.40): THE FLOOR EXPLODES & SKY BURSTS FOREVER BLUE!
      // Exact homage to orig 2:37.26-2:38.8: Over Kris's right cliff watching Noelle's slab fracture & tilt!
      const p = range01(t, 157.45, 159.40);
      const shake = Math.pow(1 - p, 2) * 0.32 + pulse * 0.06;
      this.shatterCam.fov = lerp(54, 46, easeOutCubic(p));
      this.shatterCam.updateProjectionMatrix();
      this.shatterCam.position.set(
        3.5 - p * 0.55 + Math.sin(t * 42) * shake,
        1.52 + Math.cos(t * 37) * shake,
        4.3 - p * 0.85
      );
      this.shatterCam.lookAt(-1.6, 0.25 - p * 0.25, -5.0);
      this.shatterCam.rotation.z = lerp(-0.045, 0.015, p);

      // Right cliff (Kris) stays anchored; Left stepping pillar (Noelle) cracks & begins dropping!
      this.heroKrisCliff.visible = true;
      this.heroKrisCliff.position.set(4.8, -8.0, -2.0);
      this.heroKrisCliff.rotation.set(0, 0, 0);

      this.heroStepPillars[0].visible = true;
      const leftTopY = -1.15 - p * 0.95;
      this.heroStepPillars[0].position.set(-2.7, leftTopY - 5.0, -5.2);
      this.heroStepPillars[0].rotation.set(0.05 * p, 0.12, -0.10 * p);

      // 48 Exploding 3D Floor Fracture Tetrahedra blasting upward from the split chasm!
      const dt = t - 157.45;
      for (const d of this.shatterDebris) {
        d.m.visible = true;
        d.m.position.set(
          d.x0 + d.vx * dt,
          -1.1 + d.vy * dt - 4.2 * dt * dt,
          d.z0 + d.vz * dt
        );
        d.m.rotation.set(d.rx * dt, d.ry * dt, (d.rx + d.ry) * 0.5 * dt);
      }
      activateWindStreaks('vertical', (1 - p) * 0.85, 0, 1);

      if (sprites) {
        // Foreground Kris right standing cleanly on his white cliff (top y = -1.0 -> center y = -0.05)
        this._placeBillboard(this.kris3D, sprites.get('kris_dw_l', 0), 2.05, -0.05, -0.35, 1.95, { faceCam: true });
        // Midground Noelle on her cracking left slab turning to leap!
        this._placeBillboard(this.noelle3D, sprites.get('noelle_shocked_dw', 0), -2.55, leftTopY + 1.05, -5.0, 2.25, { faceCam: true });
      }
    } else if (t < 162.35) {
      // SHOT 2 (2:39.40 - 2:42.35): NOELLE LEAPING ACROSS FALLING 3D WHITE MONOLITHS + CRYSTAL MEMORY SLABS!
      // Exact homage to orig 2:39.7-2:42.2 + 3D DELTARUNE multi-chapter crystalline slabs floating in deep canyon!
      const p = range01(t, 159.40, 162.35);

      // 3 crisp physical 3D stepping-stone slabs dropping sequentially behind Noelle's footsteps!
      const p0Top = -1.0 - Math.max(0, p - 0.14) * 4.2;
      const p1Top = -0.2 - Math.max(0, p - 0.46) * 4.0;
      const p2Top =  0.7 - Math.max(0, p - 0.78) * 3.6;
      const pillars = [
        { x: -5.4, topY: p0Top, h: 10.0, z: -5.0 },
        { x: -0.4, topY: p1Top, h: 10.5, z: -4.8 },
        { x:  4.6, topY: p2Top, h: 11.0, z: -4.6 },
      ];
      for (let i = 0; i < 3; i++) {
        this.heroStepPillars[i].visible = true;
        this.heroStepPillars[i].position.set(pillars[i].x, pillars[i].topY - pillars[i].h * 0.5, pillars[i].z);
        const dropTilt = Math.max(0, p - (0.18 + i * 0.32));
        this.heroStepPillars[i].rotation.set(dropTilt * 0.12, i * 0.08, -dropTilt * 0.24);
      }

      // Compute Noelle's exact 3D parabolic leaps touching each 3D monolith top (leaving crisp open chasm before Kris!)
      let nx, ny, nz = -4.6, nSpr;
      if (p < 0.36) {
        const lp = p / 0.36;
        nx = lerp(-5.4, -0.4, lp);
        ny = lerp(p0Top + 1.05, p1Top + 1.05, lp) + Math.sin(lp * Math.PI) * 2.1;
        nSpr = sprites ? sprites.get(lp > 0.14 && lp < 0.86 ? 'noelle_float_sb' : 'noelle_walk_r_blush_dw', Math.floor(t * 10)) : null;
      } else if (p < 0.72) {
        const lp = (p - 0.36) / 0.36;
        nx = lerp(-0.4, 4.4, lp);
        ny = lerp(p1Top + 1.05, p2Top + 1.05, lp) + Math.sin(lp * Math.PI) * 2.25;
        nSpr = sprites ? sprites.get(lp > 0.14 && lp < 0.86 ? 'noelle_float_sb' : 'noelle_walk_r_blush_dw', Math.floor(t * 10)) : null;
      } else {
        const lp = (p - 0.72) / 0.28;
        nx = lerp(4.4, 6.5, easeOutCubic(lp));
        ny = lerp(p2Top + 1.05, 3.0, lp) + Math.sin(lp * Math.PI * 0.75) * 1.15;
        nSpr = sprites ? sprites.get('noelle_spell_sp', Math.floor(t * 9)) : null;
      }

      // Camera flies thrillingly beside her through the 3D canyon!
      this.shatterCam.fov = 47;
      this.shatterCam.updateProjectionMatrix();
      this.shatterCam.position.set(nx - 1.15, ny + 0.55, 2.9 - p * 0.55);
      this.shatterCam.lookAt(nx + 1.8, ny + 0.05, -4.8);
      this.shatterCam.rotation.z = lerp(-0.045, 0.055, p);

      // Slender foreground snow-white monolith pillar whipping swiftly past lens at p ≈ 0.28..0.60 (TRUE 3D occlusion!)
      this.heroWallSlab.visible = p > 0.28 && p < 0.60;
      this.heroWallSlab.scale.set(0.30, 1.0, 0.45);
      this.heroWallSlab.position.set(lerp(nx + 7.8, nx - 7.8, range01(p, 0.28, 0.60)), ny - 1.5, -0.6);
      this.heroWallSlab.rotation.set(0.04, 0.16, -0.07);

      // 3D CRYSTALLINE MEMORY MONOLITHS gleaming in true perspective in the deep canyon behind Noelle!
      if (sprites) {
        const m0 = this.memorySlabs[0];
        m0.grp.visible = true;
        m0.glassMat.opacity = 0.52;
        m0.grp.position.set(-4.0, 1.9 - p * 0.7, -10.2);
        m0.grp.rotation.set(0.05, 0.26, -0.05);
        this._placeBillboard(m0.sprA, sprites.get('berdly_ice'), 0, -0.05, 0.18, 3.35, { opacity: 0.98, depthWrite: false });
        m0.sprB.visible = false;

        const m1 = this.memorySlabs[1];
        m1.grp.visible = true;
        m1.glassMat.opacity = 0.55;
        m1.grp.position.set(2.0, 2.5 - p * 0.5, -10.8);
        m1.grp.rotation.set(-0.04, -0.16, 0.04);
        this._placeBillboard(m1.sprA, sprites.get('board_kris_strike_r', Math.floor(t * 10)), -0.72, -0.15, 0.18, 1.65, { opacity: 0.98, depthWrite: false });
        this._placeBillboard(m1.sprB, sprites.get('board_deer_r', Math.floor(t * 8)), 0.85, -0.15, 0.20, 1.65, { opacity: 0.98, depthWrite: false });

        const m2 = this.memorySlabs[2];
        m2.grp.visible = true;
        m2.glassMat.opacity = 0.52;
        m2.grp.position.set(8.0, 3.1 - p * 0.4, -10.2);
        m2.grp.rotation.set(0.04, -0.28, -0.04);
        this._placeBillboard(m2.sprA, sprites.get('ch4_rose', 4), 0, 0.0, 0.18, 3.15, { opacity: 0.98, depthWrite: false });
        m2.sprB.visible = false;

        // Noelle leaping dynamically + distant Kris reaching out from the far right cliff (clean chasm gap!)
        this._placeBillboard(this.noelle3D, nSpr, nx, ny, nz, 2.25, { faceCam: true, rotZ: Math.sin(p * Math.PI * 3) * 0.12 });
        this.heroKrisCliff.visible = true;
        this.heroKrisCliff.position.set(13.2, -5.0, -5.2);
        this.heroKrisCliff.rotation.set(0, 0, 0);
        this._placeBillboard(this.kris3D, sprites.get('kris_hug', 3), 9.4, 2.95, -4.8, 1.95, { faceCam: true, flipX: true });
        // Faint translucent Ch3 Sword Route deer echo trailing Noelle's leap!
        this._placeBillboard(this.swordEchoDeer3D, sprites.get('board_deer_r', Math.floor(t * 8)), nx - 1.35, ny - 0.15, nz - 0.25, 1.15, {
          faceCam: true, opacity: 0.44, depthWrite: false,
        });
      }
      activateWindStreaks('horizontal', 0.82, -1, 0);
    } else if (t < 163.65) {
      // SHOT 3 (2:42.35 - 2:43.65): OVER-THE-SHOULDER BEHIND KRIS (RIGHT) AS NOELLE SOARS IN OPEN LEFT-CENTER SKY!
      // Exact homage to orig 2:43.82 — ZERO overlap between foreground Kris and soaring Noelle!
      const p = range01(t, 162.35, 163.65);
      this.heroKrisCliff.visible = true;
      this.heroKrisCliff.position.set(6.4, -7.2, -3.2);
      this.heroKrisCliff.rotation.set(0, 0, 0);

      this.shatterCam.fov = 48;
      this.shatterCam.updateProjectionMatrix();
      this.shatterCam.position.set(2.4, 1.15, 2.8 - p * 0.35);
      this.shatterCam.lookAt(-0.6, 0.60, -5.5);
      this.shatterCam.rotation.z = -0.032;

      if (sprites) {
        // Kris anchored cleanly in foreground RIGHT third, reaching toward open left sky
        this._placeBillboard(this.kris3D, sprites.get('kris_hug', 3), 2.55, 0.55, -0.35, 2.15, { faceCam: true, flipX: true });
        // Noelle flying straight across the open LEFT-CENTER Forever Blue sky toward his hands!
        this._placeBillboard(
          this.noelle3D,
          sprites.get('noelle_spell_sp', Math.floor(t * 10)),
          lerp(-4.2, -1.55, easeOutCubic(p)),
          lerp(1.25, 0.72, p),
          lerp(-8.2, -3.2, easeOutCubic(p)),
          2.25,
          { faceCam: true, rotZ: 0.14 }
        );
      }
      activateWindStreaks('horizontal', 0.75, 1, 0);
    } else if (t < 167.80) {
      // SHOT 4 (2:43.65 - 2:47.80): ICONIC SLOW-MOTION SIDE-PROFILE REACH & 3D HEARTBREAK SHARD EXPLOSION!!
      // Exact homage to orig 2:44.64 - 2:47.10 with true 3D orbital pull-back + slow-mo crimson crystal burst!
      const p = range01(t, 163.65, 167.80);
      const snap = smoothstep(0.46, 1.0, p); // Heartbreak right at ~165.55s ("bluest blue~~~")!
      const burstP = range01(p, 0.45, 1.0);

      // Massive snow-white 3D cliff anchored cleanly on the RIGHT side (top surface y = -0.45)!
      this.heroKrisCliff.visible = true;
      this.heroKrisCliff.position.set(6.45, -7.45, -4.0);
      this.heroKrisCliff.rotation.set(0, 0, 0);

      // Subtle cinematic 3D orbital pull-back (z: 4.5 -> 7.9) keeping side-profile razor clear!
      const orbitAng = lerp(-0.08, 0.14, easeInOutCubic(p));
      const camDist = lerp(8.5, 11.8, easeInOutCubic(p));
      this.shatterCam.fov = 44;
      this.shatterCam.updateProjectionMatrix();
      this.shatterCam.position.set(
        0.35 + Math.sin(orbitAng) * camDist,
        lerp(0.62, 0.28, p),
        -4.0 + Math.cos(orbitAng) * camDist
      );
      this.shatterCam.lookAt(0.25, 0.35, -4.0);
      this.shatterCam.rotation.z = lerp(0.015, -0.012, p);

      // Kris anchored physically on top-left corner of white cliff (x = 2.08, feet at y = -0.45 -> center y = 0.50)!
      const krisX = 2.15;
      const krisY = 0.50;
      // Clean open fingertip gap (min 1.92) so glowing SOUL & heartbreak read crystal-clear between outstretched hands!
      const gap = p < 0.46
        ? lerp(3.15, 1.92, easeOutCubic(p / 0.46))
        : lerp(1.92, 3.85, easeInOutCubic(snap));
      const noelleX = krisX - gap;
      const noelleY = 0.65 - snap * snap * 1.05;
      const midX = (krisX + noelleX) * 0.5;
      const midY = (krisY + noelleY) * 0.5 + 0.08;

      if (sprites) {
        this._placeBillboard(this.kris3D, sprites.get('kris_hug', 3), krisX, krisY, -4.0, 1.95, { faceCam: true, flipX: true });
        this._placeBillboard(
          this.noelle3D,
          sprites.get(p < 0.46 ? 'noelle_spell_sp' : 'noelle_float_sb', Math.floor(t * 8)),
          noelleX,
          noelleY,
          -4.0,
          2.25,
          { faceCam: true, rotZ: p < 0.46 ? 0.10 : -snap * 0.30 }
        );
        const soulImg = p < 0.46 ? sprites.get('heart', 0) : sprites.get('heartbreak');
        this._placeBillboard(
          this.soul3D,
          soulImg,
          midX,
          midY,
          -3.75,
          p < 0.46 ? 0.56 + pulse * 0.10 : 0.68,
          { faceCam: true, opacity: p < 0.85 ? 0.98 : (1 - range01(p, 0.85, 1.0)) * 0.98 }
        );
      }

      // Rotating 3D crystal halo ring pulsing softly around the SOUL before heartbreak
      if (p < 0.48) {
        this.soulHaloRing.visible = true;
        this.soulHaloRing.position.set(midX, midY, -3.85);
        this.soulHaloRing.rotation.set(0.45 + t * 1.1, t * 1.6, 0);
        const sc = 0.78 + pulse * 0.16;
        this.soulHaloRing.scale.set(sc, sc, sc);
      } else {
        // 3D SLOW-MOTION HEARTBREAK SHOCKWAVE RING + 28 CRIMSON CRYSTAL SHARDS EXPLODING RADIALLY!!
        const ringSc = 0.4 + easeOutCubic(burstP) * 5.2;
        this.heartShockRing.visible = true;
        this.heartShockRing.position.set(midX, midY, -3.8);
        this.heartShockRing.rotation.set(0.22, -0.15, 0);
        this.heartShockRing.scale.set(ringSc, ringSc, ringSc);
        this.heartShockRing.material.opacity = clamp((1 - burstP) * 0.92, 0, 1);

        const bt = burstP * 1.35; // dramatic slow-mo time factor
        for (const hs of this.heartShards) {
          hs.m.visible = true;
          hs.m.position.set(
            midX + hs.vx * bt,
            midY + hs.vy * bt - 0.55 * bt * bt,
            -3.75 + hs.vz * bt
          );
          hs.m.rotation.set(hs.rx * bt, hs.ry * bt, (hs.rx - hs.ry) * 0.4 * bt);
          hs.mat.opacity = clamp((1 - burstP * 0.85) * 0.96, 0, 1);
        }
      }
    } else if (t < 170.85) {
      // SHOT 5 (2:47.80 - 2:50.85): VERTIGO HIGH-ANGLE DROP -> SHEER DIAGONAL WHITE CLIFF FREEFALL DIVE!!
      // Exact homage to orig 2:47.92 - 2:50.38!
      const p = range01(t, 167.80, 170.85);
      if (p < 0.46) {
        // Sub-shot 5A (2:47.8 - 2:49.2): Looking sharply DOWN past Kris's cliff edge as Noelle plunges!
        const sp = p / 0.46;
        this.heroKrisCliff.visible = true;
        this.heroKrisCliff.position.set(4.5, -7.2, -4.2);
        this.heroKrisCliff.rotation.set(0, -0.18, 0);

        this.shatterCam.fov = 54;
        this.shatterCam.updateProjectionMatrix();
        this.shatterCam.position.set(-1.55, 3.85 - sp * 1.45, 2.35);
        this.shatterCam.lookAt(0.15, -1.75 - sp * 2.5, -4.4);
        this.shatterCam.rotation.z = 0.09;

        if (sprites) {
          this._placeBillboard(this.kris3D, sprites.get('kris_dw_l', 0), 0.72, 0.72, -3.45, 1.85, { faceCam: true });
          this._placeBillboard(
            this.noelle3D,
            sprites.get('noelle_float_sb', Math.floor(t * 9)),
            lerp(-0.95, -1.9, sp),
            lerp(0.15, -4.5, sp * sp),
            -3.8,
            2.3,
            { faceCam: true, rotZ: -0.3 - sp * 1.15 }
          );
        }
        activateWindStreaks('vertical', 0.65, 0, 1);
      } else {
        // Sub-shot 5B (2:49.2 - 2:50.85): Camera dives WITH Noelle beside colossal diagonal white monolith wall!
        const sp = (p - 0.46) / 0.54;
        this.heroWallSlab.visible = true;
        this.heroWallSlab.scale.set(1, 1, 1);
        this.heroWallSlab.position.set(lerp(-2.4, -6.2, sp), lerp(0.4, 9.8, sp), -7.0);
        this.heroWallSlab.rotation.set(0.12, 0.24, -0.38);

        this.shatterCam.fov = 52;
        this.shatterCam.updateProjectionMatrix();
        this.shatterCam.position.set(0, 0.8, 5.2);
        this.shatterCam.lookAt(0, -0.35, -5.0);
        this.shatterCam.rotation.z = lerp(-0.08, 0.09, sp);

        if (sprites) {
          this._placeBillboard(
            this.noelle3D,
            sprites.get('noelle_float_sb', Math.floor(t * 9)),
            Math.sin(sp * Math.PI) * 0.85,
            lerp(0.95, -1.35, sp),
            -2.4,
            2.55,
            { faceCam: true, rotZ: -1.4 - sp * 1.65 }
          );
        }
        activateWindStreaks('vertical', 0.92, 0, 1);
      }
    } else {
      // SHOT 6 & 7 (2:50.85 - 3:01.67): 110-SPIKE 3D GLITCH CATHEDRAL + DARK FOUNTAIN + ERAM + 3D WILLPOWER RINGS!!
      const p = clamp((t - 170.85) / 10.7, 0, 1);
      const plungeP = range01(t, 170.85, 173.80);

      this.shatterCam.fov = lerp(52, 56, willpowerRise);
      this.shatterCam.updateProjectionMatrix();
      this.shatterCam.position.set(
        Math.sin(t * 1.25) * (1.1 + willpowerRise * 0.7),
        lerp(1.4, -1.3, p),
        lerp(9.8, 7.2, p)
      );
      this.shatterCam.lookAt(0, lerp(-0.7, 0.35, p), -8);
      this.shatterCam.rotation.z = Math.sin(t * 0.9) * (0.045 + willpowerRise * 0.04);

      // Pulsing 3D Dark Fountain pillar erupting behind the obsidian glitch forest!
      this.fountainGroup.visible = abyssRise > 0.25;
      if (this.fountainGroup.visible) {
        const fSc = 0.85 + Math.sin(t * 10) * 0.12 + pulse * 0.35 + willpowerRise * 0.6;
        this.fountainGroup.scale.set(fSc, 1, fSc);
      }

      if (sprites && t < 173.80) {
        // Tiny Noelle tumbling from the blue sky straight into the 110 rising obsidian 3D glitch spikes!
        this._placeBillboard(
          this.noelle3D,
          sprites.get('noelle_float_sb', Math.floor(t * 9)),
          Math.sin(plungeP * 4.5) * 1.15,
          lerp(3.35, -2.15, easeInOutCubic(plungeP)),
          -3.6,
          lerp(1.75, 1.18, plungeP),
          { faceCam: true, rotZ: plungeP * 2.8 }
        );
        // Radiant 4-point SAVE-point star gleaming in the upper sky (homage to orig 2:51.20!)
        this._placeBillboard(
          this.saveStar3D,
          sprites.get('savepoint', Math.floor(t * 10)),
          -0.9,
          3.45 + Math.sin(t * 5) * 0.14,
          -5.5,
          1.12 + pulse * 0.24,
          { faceCam: true, opacity: 0.95 }
        );
        // Haunting ERAM Shadow Mantle & Open Shelter looming deep BETWEEN foreground & background 3D spikes!
        const eramA = smoothstep(0.24, 0.78, plungeP);
        if (eramA > 0.02) {
          this._placeBillboard(
            this.eram3D,
            sprites.get(Math.floor(t * 10) % 2 === 0 ? 'mantle_laugh' : 'mantle_fire', Math.floor(t * 12)),
            0,
            -0.35,
            -9.2,
            5.6,
            { faceCam: true, opacity: eramA * 0.86, depthWrite: false }
          );
          this._placeBillboard(
            this.shelter3D,
            sprites.get('shelter_open'),
            0,
            -3.0,
            -11.4,
            5.0,
            { faceCam: true, opacity: eramA * 0.68, depthWrite: false }
          );
        }
        activateWindStreaks('vertical', 0.55, 0, 1);
      }

      // 3D ORBITING WILLPOWER TORUS RINGS surging around Noelle during 175.60 - 181.55!
      if (t >= 175.60) {
        const wp = range01(t, 175.60, 180.60);
        for (const wr of this.willpowerRings) {
          wr.m.visible = true;
          wr.m.position.set(0, 0.0, -3.5);
          const dir = wr.idx % 2 === 0 ? 1 : -1;
          const spd = 1.2 + wr.idx * 0.35 + wp * 2.4;
          wr.m.rotation.set(
            t * spd * 0.7 * dir + wr.idx * 0.7,
            t * spd * 0.95 * -dir + wr.idx * 0.5,
            t * spd * 0.4
          );
          const sc = lerp(0.55, 1.55, easeOutCubic(wp)) + pulse * 0.14;
          wr.m.scale.set(sc, sc, sc);
          wr.mat.opacity = clamp(smoothstep(0, 0.18, wp) * (0.78 + pulse * 0.2), 0, 1);
        }
        activateWindStreaks('vertical', 0.5 + wp * 0.5, 0, 1);
      }
    }

    // Animate ambient tumbling cel-shaded white/ice monolith slabs around the canyon
    for (const m of this.monoliths) {
      const fallT = Math.max(0, shatterProg - m.delay);
      const drop = fallT * fallT * m.fallSpeed * 7.8;
      m.mesh.position.set(
        m.baseX + fallT * m.driftX * 3.2,
        m.baseY - drop + (t < 157.45 ? 0 : Math.sin(m.baseX + t * 2) * 0.08),
        m.baseZ
      );
      m.mesh.rotation.set(
        fallT * m.rotSpeed.x * 2.0,
        fallT * m.rotSpeed.y * 2.0,
        fallT * m.rotSpeed.z * 2.0
      );
      m.mesh.visible = t >= 157.42 && t < 174.5 && !(t >= 169.15 && t < 170.85);
    }

    // Animate 110 jagged obsidian-black abyss spikes tearing upward — lower 65% skyline during plunge (orig 2:52!),
    // then engulfing taller during 2:55-3:01 willpower storm!
    const fullSwallow = smoothstep(173.8, 176.2, t);
    for (const s of this.abyssSpikes) {
      s.mesh.visible = abyssRise > 0.01;
      if (s.mesh.visible) {
        const glitchJitter = Math.sin(Math.floor(t * 14) * 3.1 + s.phase) * s.jitter * abyssRise;
        const plungeTargetY = s.targetY - 2.9 + fullSwallow * 3.4;
        const y = lerp(-22, plungeTargetY, easeOutCubic(abyssRise)) + glitchJitter;
        s.mesh.position.set(s.x, y, s.z);
        s.mesh.scale.y = 0.52 + abyssRise * (0.58 + fullSwallow * 0.42) + pulse * 0.22;
      }
    }

    // Animate Forever Blue 3D pixel clouds
    for (const c of this.shatterClouds) {
      c.sp.visible = skyReveal > 0.02;
      c.sp.material.opacity = skyReveal * (1 - willpowerRise * 0.45) * 0.94;
      c.sp.position.x = ((c.baseX + localT * c.speed + 27) % 54) - 27;
      c.sp.position.y = c.baseY + (abyssRise > 0 ? abyssRise * 3.4 : 0);
    }

    // Animate swirling 3D ice & crimson crystal shards
    for (const sh of this.shards) {
      sh.m.visible = t > 157.48;
      const spdMul = 1 + willpowerRise * 2.2;
      const a = sh.ang + localT * sh.spd * spdMul;
      sh.m.position.set(
        Math.cos(a) * sh.r * (1 - willpowerRise * 0.25),
        sh.y + Math.sin(localT * 1.6 + sh.ang) * 1.9,
        sh.z
      );
      sh.m.rotation.set(localT * 2.6 * spdMul, localT * 1.9 * spdMul, a);
    }

    this.renderer.setRenderTarget(this.worldRT);
    this.renderer.clear();
    this.renderer.render(this.shatterScene, this.shatterCam);
    this.renderer.setRenderTarget(null);
  }

  _initSkyInversionScene() {
    this.skyScene = new THREE.Scene();
    this.skyCam = new THREE.PerspectiveCamera(58, this.width / this.height, 0.1, 200);

    // 1. Custom full-bleed GLSL sky-to-zenith gradient backdrop (far back at z = -120)
    this.skyBgMat = new THREE.ShaderMaterial({
      depthWrite: false,
      depthTest: false,
      uniforms: {
        uTop: { value: new THREE.Color(0x091a68) },
        uMid: { value: new THREE.Color(0x1b58d8) },
        uBot: { value: new THREE.Color(0x4cb8ff) },
        uGlow: { value: 0.35 },
      },
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = vec4(position.xy, 0.9999, 1.0);
        }
      `,
      fragmentShader: `
        precision highp float;
        varying vec2 vUv;
        uniform vec3 uTop;
        uniform vec3 uMid;
        uniform vec3 uBot;
        uniform float uGlow;
        void main() {
          float y = vUv.y;
          vec3 col = y > 0.5
            ? mix(uMid, uTop, (y - 0.5) * 2.0)
            : mix(uBot, uMid, y * 2.0);
          // Radiant zenith sun-bloom centered slightly above horizon
          vec2 d = (vUv - vec2(0.5, 0.56)) * vec2(1.45, 1.0);
          float r = length(d);
          float halo = exp(-r * 2.8) * uGlow;
          col += vec3(0.88, 0.96, 1.0) * halo;
          gl_FragColor = vec4(col, 1.0);
        }
      `,
    });
    const bgQuad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.skyBgMat);
    bgQuad.frustumCulled = false;
    bgQuad.renderOrder = -100;
    this.skyScene.add(bgQuad);

    const rng = mulberry32(5574);

    // 2. Volumetric 3D Crepuscular Sunbeams fanning radially from the sky zenith!
    const beamCanvas = document.createElement('canvas');
    beamCanvas.width = 64;
    beamCanvas.height = 256;
    const bctx = beamCanvas.getContext('2d');
    const bg = bctx.createLinearGradient(0, 0, 0, 256);
    bg.addColorStop(0, 'rgba(255, 255, 240, 0.0)');
    bg.addColorStop(0.25, 'rgba(235, 250, 255, 0.34)');
    bg.addColorStop(0.75, 'rgba(180, 232, 255, 0.14)');
    bg.addColorStop(1, 'rgba(140, 210, 255, 0.0)');
    bctx.fillStyle = bg;
    bctx.fillRect(0, 0, 64, 256);
    const maskG = bctx.createLinearGradient(0, 0, 64, 0);
    maskG.addColorStop(0, 'rgba(0,0,0,1)');
    maskG.addColorStop(0.5, 'rgba(0,0,0,0)');
    maskG.addColorStop(1, 'rgba(0,0,0,1)');
    bctx.globalCompositeOperation = 'destination-out';
    bctx.fillStyle = maskG;
    bctx.fillRect(0, 0, 64, 256);
    const beamTex = new THREE.CanvasTexture(beamCanvas);

    this.skyBeams = [];
    this.skyBeamGroup = new THREE.Group();
    this.skyBeamGroup.position.set(0, 2.5, -36);
    for (let i = 0; i < 14; i++) {
      const mat = new THREE.MeshBasicMaterial({
        map: beamTex,
        transparent: true,
        opacity: 0.28,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide,
      });
      const w = 2.6 + rng() * 3.4;
      const h = 38 + rng() * 20;
      const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
      const ang = (i / 14) * Math.PI * 2 + (rng() - 0.5) * 0.18;
      mesh.rotation.z = ang;
      mesh.position.set(Math.sin(ang) * 14, -Math.cos(ang) * 14, (rng() - 0.5) * 10);
      this.skyBeamGroup.add(mesh);
      this.skyBeams.push({ mesh, mat, baseOp: 0.18 + rng() * 0.22, phase: rng() * Math.PI * 2 });
    }
    this.skyScene.add(this.skyBeamGroup);

    // 3. Structured 3D Pixel Cloud Cathedral (open center corridor so characters pop clearly!)
    this.skyClouds = [];
    this.skyCloudTexLight = this._makePixelCloudTexture('#ffffff', '#b8e8ff');
    for (let i = 0; i < 76; i++) {
      const mat = new THREE.SpriteMaterial({
        map: this.skyCloudTexLight,
        transparent: true,
        depthWrite: false,
        color: 0xffffff,
      });
      const sp = new THREE.Sprite(mat);
      const ringIdx = i % 10;
      const ang = (i / 76) * Math.PI * 12 + rng() * 0.45;
      // Keep center clear (radius >= 6.4) so foreground heroes fly inside a majestic cloud canyon!
      const rad = 6.4 + (ringIdx / 10) * 9.5 + rng() * 2.2;
      const z = -4 - (i / 76) * 68;
      const sc = 2.8 + rng() * 4.4;
      sp.scale.set(sc * 2.25, sc * 0.96, 1);
      sp.position.set(Math.cos(ang) * rad * 1.25, Math.sin(ang) * rad * 0.88, z);
      this.skyScene.add(sp);
      this.skyClouds.push({ sp, mat, ang, rad, z, baseScale: sc, spd: 0.16 + rng() * 0.22 });
    }

    // 4. 3D Crystalline Water-to-Ice Shards tumbling around the outer ring in true depth!
    this.skyShards = [];
    const shardGeo = new THREE.OctahedronGeometry(0.32, 0);
    for (let i = 0; i < 42; i++) {
      const mat = new THREE.MeshBasicMaterial({
        color: i % 3 === 0 ? 0xffffff : i % 3 === 1 ? 0x9ce8ff : 0xffd6ec,
        transparent: true,
        opacity: 0.78,
        depthWrite: false,
      });
      const m = new THREE.Mesh(shardGeo, mat);
      const ang = rng() * Math.PI * 2;
      const rad = 5.2 + rng() * 8.5;
      const z = -3 - rng() * 58;
      const sc = 0.55 + rng() * 1.15;
      m.scale.set(sc * 0.65, sc * 1.65, sc * 0.65);
      this.skyScene.add(m);
      this.skyShards.push({ m, mat, ang, rad, z, rotSpd: 1.2 + rng() * 2.2, phase: rng() * 6.28 });
    }

    // 5. Sparkling ascending starlight / water-droplet particles
    const count = 320;
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (rng() - 0.5) * 34;
      pos[i * 3 + 1] = (rng() - 0.5) * 24;
      pos[i * 3 + 2] = -2 - rng() * 58;
    }
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    this.skySparkMat = new THREE.PointsMaterial({
      color: 0xf0fbff,
      size: 0.24,
      transparent: true,
      opacity: 0.92,
      depthWrite: false,
    });
    this.skySparks = new THREE.Points(pGeo, this.skySparkMat);
    this.skyScene.add(this.skySparks);
  }

  renderSkyInversion(t, audio) {
    // Active during Stage 3 (224.80 .. 227.30): Blazing radiant Forever Blue 3D Cloud Cathedral!
    const p = clamp((t - 224.80) / 2.50, 0, 1);
    const pulse = audio.beatPulse;
    const breakT = smoothstep(0.0, 0.45, p);

    const topCol = mixColor([18, 108, 236], [16, 134, 248], breakT);
    const midCol = mixColor([64, 178, 255], [77, 186, 255], breakT);
    const botCol = mixColor([168, 232, 255], [210, 245, 255], breakT);
    this.skyBgMat.uniforms.uTop.value.setRGB(topCol[0] / 255, topCol[1] / 255, topCol[2] / 255);
    this.skyBgMat.uniforms.uMid.value.setRGB(midCol[0] / 255, midCol[1] / 255, midCol[2] / 255);
    this.skyBgMat.uniforms.uBot.value.setRGB(botCol[0] / 255, botCol[1] / 255, botCol[2] / 255);
    this.skyBgMat.uniforms.uGlow.value = lerp(0.55, 0.85, breakT) + pulse * 0.14;

    // Gentle, majestic soaring camera motion (NO dizzy spin!)
    this.skyCam.position.set(
      Math.sin(p * Math.PI * 1.2) * 0.55,
      lerp(-0.4, 0.55, easeInOutCubic(p)),
      6.0
    );
    this.skyCam.lookAt(0, lerp(0.45, 0.85, p), -28);
    this.skyCam.rotation.z = Math.sin(p * Math.PI * 1.5) * 0.04;

    // Animate volumetric sunlit crepuscular beams fanning slowly behind the clouds
    this.skyBeamGroup.rotation.z = p * 0.35;
    for (const b of this.skyBeams) {
      const shimmer = 0.80 + 0.20 * Math.sin(t * 3.2 + b.phase);
      b.mat.opacity = b.baseOp * lerp(1.0, 1.4, breakT) * shimmer;
    }

    // Cloud cathedral rushing forward & upward cleanly around the open center sky!
    const cloudTint = mixColor([220, 242, 255], [255, 255, 255], breakT);
    const tintThree = new THREE.Color(cloudTint[0] / 255, cloudTint[1] / 255, cloudTint[2] / 255);
    const travel = p * 34;
    for (const c of this.skyClouds) {
      let z = ((c.z + travel + 72) % 72) - 72;
      const a = c.ang + p * 0.38 * c.spd;
      c.sp.position.set(
        Math.cos(a) * c.rad * 1.25,
        Math.sin(a) * c.rad * 0.88 - p * 1.1,
        z
      );
      c.mat.color.copy(tintThree);
      const nearFade = smoothstep(-2, -10, z);
      const farFade = smoothstep(-72, -52, z);
      c.mat.opacity = clamp(nearFade * farFade * 0.96, 0, 0.96);
    }

    // 3D tumbling crystal shards rushing past in depth
    for (const s of this.skyShards) {
      let z = ((s.z + p * 46 + 62) % 62) - 62;
      const a = s.ang + p * 0.6;
      s.m.position.set(Math.cos(a) * s.rad * 1.2, Math.sin(a) * s.rad * 0.85, z);
      s.m.rotation.set(t * s.rotSpd + s.phase, t * s.rotSpd * 0.7, a);
      s.mat.opacity = smoothstep(-2, -9, z) * smoothstep(-62, -46, z) * 0.88;
    }

    this.skySparks.rotation.z = -p * 0.25;
    this.skySparks.position.z = (p * 26) % 28;
    this.skySparks.position.y = (p * 4) % 6;
    this.skySparkMat.size = 0.24 + pulse * 0.14;

    this.renderer.setRenderTarget(this.worldRT);
    this.renderer.clear();
    this.renderer.render(this.skyScene, this.skyCam);
    this.renderer.setRenderTarget(null);
  }

  _initConsoleScene() {
    this.consoleScene = new THREE.Scene();
    this.consoleScene.background = new THREE.Color(0x000000);
    this.consoleCam = new THREE.PerspectiveCamera(38, this.width / this.height, 0.1, 100);

    // Minimalist white-chalk wireframe Game Boy / Retro CRT Console (honoring SFB 2:08-2:16!)
    this.consoleGroup = new THREE.Group();
    const bodyGeo = new THREE.BoxGeometry(2.6, 4.1, 0.65);
    const bodyMat = new THREE.MeshBasicMaterial({ color: 0x050507 });
    const body = new THREE.Mesh(bodyGeo, bodyMat);
    const wireMat = new THREE.LineBasicMaterial({ color: 0xf2f4fa });
    body.add(new THREE.LineSegments(new THREE.EdgesGeometry(bodyGeo), wireMat));
    this.consoleGroup.add(body);

    // Screen recess & glowing mini FILE SELECT screen texture (exact SFB 2:27 detail!)
    const scv = document.createElement('canvas');
    scv.width = 128; scv.height = 116;
    const sctx = scv.getContext('2d');
    sctx.fillStyle = '#1890f8';
    sctx.fillRect(0, 0, 128, 116);
    sctx.fillStyle = '#000000';
    sctx.fillRect(22, 10, 84, 16);
    sctx.fillRect(18, 32, 92, 74);
    sctx.strokeStyle = '#ffffff';
    sctx.lineWidth = 2;
    sctx.strokeRect(22, 10, 84, 16);
    sctx.strokeRect(18, 32, 92, 74);
    sctx.fillStyle = '#ffffff';
    for (let i = 0; i < 4; i++) {
      sctx.fillRect(32, 44 + i * 16, 48 - (i === 3 ? 16 : 0), 4);
    }
    sctx.fillStyle = '#ff3850';
    sctx.fillRect(24, 44, 5, 5);
    const scrTex = new THREE.CanvasTexture(scv);
    scrTex.minFilter = THREE.NearestFilter;
    scrTex.magFilter = THREE.NearestFilter;

    const scrGeo = new THREE.PlaneGeometry(1.92, 1.75);
    this.consoleScreenMat = new THREE.MeshBasicMaterial({ map: scrTex, color: 0xffffff });
    this.consoleScreen = new THREE.Mesh(scrGeo, this.consoleScreenMat);
    this.consoleScreen.position.set(0, 0.72, 0.34);
    this.consoleGroup.add(this.consoleScreen);

    const bezelGeo = new THREE.EdgesGeometry(new THREE.BoxGeometry(2.08, 1.9, 0.04));
    const bezel = new THREE.LineSegments(bezelGeo, wireMat);
    bezel.position.set(0, 0.72, 0.34);
    this.consoleGroup.add(bezel);

    // D-pad & A/B buttons (wireframe chalk style)
    const dpadH = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(0.62, 0.2, 0.06)), wireMat);
    dpadH.position.set(-0.62, -0.92, 0.35);
    const dpadV = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(0.2, 0.62, 0.06)), wireMat);
    dpadV.position.set(-0.62, -0.92, 0.35);
    const btnA = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.CylinderGeometry(0.16, 0.16, 0.06, 12)), wireMat);
    btnA.rotation.x = Math.PI / 2;
    btnA.position.set(0.75, -0.78, 0.35);
    const btnB = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.CylinderGeometry(0.16, 0.16, 0.06, 12)), wireMat);
    btnB.rotation.x = Math.PI / 2;
    btnB.position.set(0.38, -1.04, 0.35);
    this.consoleGroup.add(dpadH, dpadV, btnA, btnB);

    this.consoleScene.add(this.consoleGroup);
  }

  renderConsole3D(t, mode = 'pullout') {
    if (mode === 'pullout') {
      // 128.9 .. 134.1: Pull away from glowing screen -> tilt & turn off into dark
      const p = clamp((t - 128.9) / 5.2, 0, 1);
      const e = easeInOutCubic(p);
      this.consoleCam.position.set(0, lerp(0.55, 0.1, e), lerp(4.8, 8.8, e));
      this.consoleCam.lookAt(0, lerp(0.4, -0.1, e), 0);
      this.consoleGroup.rotation.set(lerp(0.12, 0.44, e), lerp(-0.18, -0.52, e), lerp(0.06, 0.16, e));
      const glow = 1 - smoothstep(129.8, 131.5, t);
      this.consoleScreenMat.color.setRGB(0.05 + glow * 0.25, 0.06 + glow * 0.35, 0.08 + glow * 0.45);
    } else {
      // 145.4 .. 149.4: Console picked back up & switched ON -> cleanly centered zoom into FILE SELECT!
      const p = clamp((t - 145.4) / 3.9, 0, 1);
      const e = easeInOutCubic(p);
      this.consoleCam.position.set(0, lerp(-0.15, 0.65, e), lerp(9.4, 4.1, e));
      this.consoleCam.lookAt(0, lerp(-0.1, 0.65, e), 0);
      this.consoleGroup.rotation.set(lerp(0.52, 0.02, e), lerp(-0.46, 0, e), lerp(0.2, 0, e));
      const powerOn = smoothstep(146.2, 147.0, t);
      this.consoleScreenMat.color.setRGB(
        0.04 + powerOn * 0.96,
        0.05 + powerOn * 0.95,
        0.07 + powerOn * 0.93
      );
    }

    this.renderer.setRenderTarget(this.worldRT);
    this.renderer.clear();
    this.renderer.render(this.consoleScene, this.consoleCam);
    this.renderer.setRenderTarget(null);
  }

  _initCompositor() {
    this.compScene = new THREE.Scene();
    this.compCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

    this.compMat = new THREE.ShaderMaterial({
      uniforms: {
        uThreeTex: { value: this.worldRT.texture },
        uPixelTex: { value: null },
        uOverlayTex: { value: null },
        uThreeBlend: { value: 0.0 },
        uWideFactor: { value: 0.0 },   // 0 = strict 1:1 (x in [140/640, 500/640]), 1 = full 16:9
        uTime: { value: 0.0 },
        uGlitch: { value: 0.0 },
        uChromatic: { value: 0.0 },
        uCrt: { value: 0.0 },
        uVignette: { value: 0.0 },
        uWhiteFlash: { value: 0.0 },
        uBlackFade: { value: 0.0 },
        uRedTint: { value: 0.0 },
        uResolution: { value: new THREE.Vector2(this.width, this.height) },
      },
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = vec4(position.xy, 0.0, 1.0);
        }
      `,
      fragmentShader: `
        precision highp float;
        varying vec2 vUv;
        uniform sampler2D uThreeTex;
        uniform sampler2D uPixelTex;
        uniform sampler2D uOverlayTex;
        uniform float uThreeBlend;
        uniform float uWideFactor;
        uniform float uTime;
        uniform float uGlitch;
        uniform float uChromatic;
        uniform float uCrt;
        uniform float uVignette;
        uniform float uWhiteFlash;
        uniform float uBlackFade;
        uniform float uRedTint;
        uniform vec2 uResolution;

        float hash11(float p) {
          p = fract(p * 0.1031);
          p *= p + 33.33;
          p *= p + p;
          return fract(p);
        }

        vec2 barrel(vec2 uv, float amt) {
          vec2 c = uv * 2.0 - 1.0;
          float r2 = dot(c, c);
          c *= 1.0 + amt * r2;
          return c * 0.5 + 0.5;
        }

        void main() {
          vec2 uv = vUv;

          // Subtle CRT barrel distortion when active
          if (uCrt > 0.01) {
            uv = barrel(uv, 0.06 * uCrt);
          }

          // Deterministic horizontal slice glitch synced to beat/corruption
          vec2 gUv = uv;
          if (uGlitch > 0.005) {
            float sliceY = floor(uv.y * 42.0);
            float tStep = floor(uTime * 22.0);
            float rnd = hash11(sliceY * 13.7 + tStep * 7.3);
            if (rnd > 1.0 - uGlitch * 0.45) {
              gUv.x += (hash11(sliceY + tStep * 19.1) - 0.5) * 0.09 * uGlitch;
            }
          }

          // Sample Three.js 3D background + Pixel Canvas2D layer (with subtle RGB split on hits/glitches)
          float ca = uChromatic * 0.0045;
          vec4 threeCol = vec4(0.0);
          if (uThreeBlend > 0.001) {
            vec3 tRGB;
            tRGB.r = texture2D(uThreeTex, clamp(gUv + vec2(ca, 0.0), 0.0, 1.0)).r;
            tRGB.g = texture2D(uThreeTex, clamp(gUv, 0.0, 1.0)).g;
            tRGB.b = texture2D(uThreeTex, clamp(gUv - vec2(ca, 0.0), 0.0, 1.0)).b;
            threeCol = vec4(tRGB, 1.0);
          }

          vec4 pixC = texture2D(uPixelTex, clamp(gUv, 0.0, 1.0));
          if (ca > 0.0005) {
            float pr = texture2D(uPixelTex, clamp(gUv + vec2(ca, 0.0), 0.0, 1.0)).r;
            float pb = texture2D(uPixelTex, clamp(gUv - vec2(ca, 0.0), 0.0, 1.0)).b;
            pixC.r = mix(pixC.r, pr, 0.75);
            pixC.b = mix(pixC.b, pb, 0.75);
          }

          // Alpha-composite Pixel world over Three.js 3D world
          vec3 col = mix(threeCol.rgb * uThreeBlend, pixC.rgb, pixC.a);

          // Optional crimson Weird-Route atmospheric pulse
          if (uRedTint > 0.001) {
            col = mix(col, col * vec3(1.18, 0.76, 0.82) + vec3(0.08, 0.0, 0.01), uRedTint);
          }

          // CRT phosphor scanlines & subtle glow
          if (uCrt > 0.01) {
            float scan = 0.90 + 0.10 * sin(uv.y * uResolution.y * 1.57);
            col *= mix(1.0, scan, uCrt * 0.75);
          }

          // Soft filmic vignette
          if (uVignette > 0.001) {
            vec2 vc = uv * 2.0 - 1.0;
            float vig = 1.0 - dot(vc * vec2(0.75, 0.9), vc * vec2(0.75, 0.9)) * 0.45 * uVignette;
            col *= clamp(vig, 0.25, 1.0);
          }

          // 1:1 Pillarbox Aperture Mask (exact match to 360x360 inside 640x360 -> 0.21875..0.78125)
          float halfW = mix(0.28125, 0.502, uWideFactor);
          float inFrame = step(abs(vUv.x - 0.5), halfW);
          if (uCrt > 0.01 && (uv.x < 0.0 || uv.x > 1.0 || uv.y < 0.0 || uv.y > 1.0)) {
            inFrame = 0.0;
          }
          col *= inFrame;

          // Luminous filmic whiteout flash (inside active frame aperture!)
          if (uWhiteFlash > 0.001) {
            vec3 flashCol = vec3(0.992, 0.995, 1.0);
            col = mix(col, flashCol * inFrame, uWhiteFlash);
          }

          // High-res overlay canvas (crisp external-font lyrics, "The End", and pillarbox end credits!)
          vec4 ov = texture2D(uOverlayTex, vUv);
          // Fade overlay during white flashes unless it's whiteout-exempt
          float ovAlpha = ov.a * (1.0 - uWhiteFlash * 0.85);
          col = mix(col, ov.rgb, ovAlpha);

          // Master blackout
          col *= (1.0 - uBlackFade);

          gl_FragColor = vec4(col, 1.0);
        }
      `,
    });

    const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.compMat);
    this.compScene.add(quad);
  }

  composite(params) {
    if (this.pixelTex) this.pixelTex.needsUpdate = true;
    if (this.overlayTex) this.overlayTex.needsUpdate = true;

    const u = this.compMat.uniforms;
    u.uThreeBlend.value = params.threeBlend ?? 0;
    u.uWideFactor.value = params.wideFactor ?? 0;
    u.uTime.value = params.time ?? 0;
    u.uGlitch.value = params.glitch ?? 0;
    u.uChromatic.value = params.chromatic ?? 0;
    u.uCrt.value = params.crt ?? 0;
    u.uVignette.value = params.vignette ?? 0;
    u.uWhiteFlash.value = params.whiteFlash ?? 0;
    u.uBlackFade.value = params.blackFade ?? 0;
    u.uRedTint.value = params.redTint ?? 0;

    this.renderer.setRenderTarget(null);
    this.renderer.clear();
    this.renderer.render(this.compScene, this.compCam);
  }
}
