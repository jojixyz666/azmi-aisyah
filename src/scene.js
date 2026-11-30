import * as THREE from 'three';

/**
 * Tekstur glow lembut bernuansa hangat untuk partikel sinar matahari & api lilin
 */
function createSoftDiscTexture(inner = 'rgba(255, 248, 236, 0.95)', mid = 'rgba(218, 178, 145, 0.35)') {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const half = size / 2;
  const grad = ctx.createRadialGradient(half, half, 0, half, half, half);
  grad.addColorStop(0.0, inner);
  grad.addColorStop(0.35, mid);
  grad.addColorStop(0.75, 'rgba(210, 165, 145, 0.06)');
  grad.addColorStop(1.0, 'rgba(210, 165, 145, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

/**
 * Bentuk hati 2D organik untuk di-extrude menjadi objek keramik/kuningan 3D
 */
function createHeartShape(scale = 1) {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0.34 * scale);
  shape.bezierCurveTo(0, 0.62 * scale, -0.48 * scale, 0.62 * scale, -0.48 * scale, 0.24 * scale);
  shape.bezierCurveTo(-0.48 * scale, -0.1 * scale, 0, -0.34 * scale, 0, -0.58 * scale);
  shape.bezierCurveTo(0, -0.34 * scale, 0.48 * scale, -0.1 * scale, 0.48 * scale, 0.24 * scale);
  shape.bezierCurveTo(0.48 * scale, 0.62 * scale, 0, 0.62 * scale, 0, 0.34 * scale);
  return shape;
}

/**
 * Geometri kelopak mawar melengkung halus
 */
function createRosePetalGeometry() {
  const geo = new THREE.PlaneGeometry(0.24, 0.32, 6, 8);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const px = pos.getX(i);
    const py = pos.getY(i);
    const t = (py + 0.16) / 0.32;
    const widthScale = Math.sin(t * Math.PI) * (0.72 + 0.36 * t);
    const nx = px * widthScale;
    const nz = Math.sin(t * Math.PI) * 0.045 - nx * nx * 1.3;
    pos.setXYZ(i, nx, py, nz);
  }
  geo.computeVertexNormals();
  return geo;
}

export class EditorialBirthdayScene {
  constructor(canvas, { cakeAnchorEl, onCakeClick } = {}) {
    this.canvas = canvas;
    this.cakeAnchorEl = cakeAnchorEl;
    this.onCakeClick = onCakeClick;

    this.clock = new THREE.Clock();
    this.scrollProgress = 0;
    this.smoothScroll = 0;
    this.scrollVelocity = 0;
    this.pointer = new THREE.Vector2(0, 0);
    this.smoothPointer = new THREE.Vector2(0, 0);
    this.raycaster = new THREE.Raycaster();

    this.candlesLit = true;
    this.flameIntensity = 1.0;

    this.sculptedItems = [];
    this.petals = [];
    this.candles = [];
    this.burstParticles = [];
    this.wishSmoke = [];

    this._initRenderer();
    this._initScene();
    this._initLights();
    this._buildSunMotes();
    this._buildSculptedParallaxObjects();
    this._buildSoftPetals();
    this._buildArtisanCake();
    this._bindEvents();
    this._animate();
  }

  _initRenderer() {
    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.setClearColor(0x000000, 0);
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.04;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
  }

  _initScene() {
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(
      42,
      window.innerWidth / window.innerHeight,
      0.1,
      100
    );
    this.camera.position.set(0, 0, 10.5);

    this.moteTex = createSoftDiscTexture(
      'rgba(218, 174, 134, 0.85)',
      'rgba(205, 148, 140, 0.28)'
    );
    this.flameGlowTex = createSoftDiscTexture(
      'rgba(255, 245, 214, 0.95)',
      'rgba(240, 178, 102, 0.45)'
    );
    this.smokeTex = createSoftDiscTexture(
      'rgba(232, 222, 214, 0.75)',
      'rgba(215, 200, 192, 0.25)'
    );
  }

  _initLights() {
    // Pencahayaan studio hangat & lembut seperti cahaya pagi dari jendela
    const hemi = new THREE.HemisphereLight('#fffdf8', '#e5d3c5', 1.15);
    this.scene.add(hemi);

    const sunKey = new THREE.DirectionalLight('#fff2df', 1.35);
    sunKey.position.set(6, 9, 8);
    this.scene.add(sunKey);

    const softRoseFill = new THREE.DirectionalLight('#f2cbc7', 0.72);
    softRoseFill.position.set(-7, 2, 5);
    this.scene.add(softRoseFill);

    const rimWarm = new THREE.DirectionalLight('#f9e4c8', 0.55);
    rimWarm.position.set(0, 5, -7);
    this.scene.add(rimWarm);
  }

  _buildSunMotes() {
    // Partikel debu cahaya hangat yang halus & menenangkan
    const count = 190;
    const positions = new Float32Array(count * 3);
    const baseY = new Float32Array(count);
    const speeds = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 20;
      const y = (Math.random() - 0.5) * 16;
      positions[i * 3 + 1] = y;
      positions[i * 3 + 2] = -7 + Math.random() * 10;
      baseY[i] = y;
      speeds[i] = 0.2 + Math.random() * 0.45;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));

    const mat = new THREE.PointsMaterial({
      size: 0.2,
      map: this.moteTex,
      transparent: true,
      opacity: 0.55,
      depthWrite: false,
    });

    this.sunMotes = new THREE.Points(geo, mat);
    this.sunMotes.userData = { baseY, speeds, count };
    this.scene.add(this.sunMotes);
  }

  _buildSculptedParallaxObjects() {
    // Objek 3D keramik matte & kuningan hangat yang bergerak dengan kedalaman paralaks saat di-scroll
    const heartGeo = new THREE.ExtrudeGeometry(createHeartShape(0.65), {
      depth: 0.16,
      bevelEnabled: true,
      bevelSegments: 6,
      steps: 1,
      bevelSize: 0.065,
      bevelThickness: 0.065,
    });
    heartGeo.center();

    const sphereGeo = new THREE.SphereGeometry(0.32, 32, 32);
    const ringGeo = new THREE.TorusGeometry(0.45, 0.032, 16, 48);

    const matDustyRose = new THREE.MeshStandardMaterial({
      color: '#dca8a4',
      roughness: 0.58,
      metalness: 0.06,
    });
    const matLinenCream = new THREE.MeshStandardMaterial({
      color: '#f2e6da',
      roughness: 0.65,
      metalness: 0.04,
    });
    const matChampagneBrass = new THREE.MeshStandardMaterial({
      color: '#d4b486',
      roughness: 0.3,
      metalness: 0.68,
    });
    const matMutedSage = new THREE.MeshStandardMaterial({
      color: '#b8c2ae',
      roughness: 0.62,
      metalness: 0.05,
    });

    const configs = [
      // Sisi kiri & kanan dengan variasi kedalaman Z untuk paralaks nyata
      { type: 'heart', mat: matDustyRose, x: -4.8, y: 2.3, z: -2.2, scale: 0.85, parallax: 5.5 },
      { type: 'heart', mat: matChampagneBrass, x: 5.1, y: 1.4, z: -3.0, scale: 0.72, parallax: 4.8 },
      { type: 'ring', mat: matChampagneBrass, x: 4.5, y: -1.8, z: -1.6, scale: 1.1, parallax: 6.8 },
      { type: 'sphere', mat: matLinenCream, x: -5.4, y: -2.2, z: -3.5, scale: 1.15, parallax: 4.2 },
      { type: 'heart', mat: matLinenCream, x: -4.4, y: -5.4, z: -2.4, scale: 0.78, parallax: 6.2 },
      { type: 'sphere', mat: matMutedSage, x: 5.2, y: -5.8, z: -2.8, scale: 0.9, parallax: 5.6 },
      { type: 'heart', mat: matDustyRose, x: 4.7, y: -9.4, z: -2.0, scale: 0.92, parallax: 6.4 },
      { type: 'ring', mat: matDustyRose, x: -5.0, y: -9.8, z: -3.2, scale: 1.05, parallax: 5.2 },
      { type: 'heart', mat: matChampagneBrass, x: -4.6, y: -13.6, z: -2.3, scale: 0.75, parallax: 6.0 },
      { type: 'sphere', mat: matLinenCream, x: 5.0, y: -14.2, z: -2.9, scale: 1.0, parallax: 5.4 },
    ];

    configs.forEach((cfg, idx) => {
      const geo =
        cfg.type === 'heart' ? heartGeo : cfg.type === 'ring' ? ringGeo : sphereGeo;
      const mesh = new THREE.Mesh(geo, cfg.mat);
      mesh.position.set(cfg.x, cfg.y, cfg.z);
      mesh.scale.setScalar(cfg.scale);
      mesh.rotation.set(
        (idx % 3 - 1) * 0.25,
        idx * 0.7,
        (idx % 2 === 0 ? 1 : -1) * 0.18
      );
      this.scene.add(mesh);

      this.sculptedItems.push({
        mesh,
        baseX: cfg.x,
        baseY: cfg.y,
        baseZ: cfg.z,
        parallax: cfg.parallax,
        phase: idx * 1.15,
        rotSpeed: (idx % 2 === 0 ? 1 : -1) * (0.14 + (idx % 4) * 0.04),
      });
    });
  }

  _buildSoftPetals() {
    const petalGeo = createRosePetalGeometry();
    const colors = ['#dfaaa6', '#e9c3be', '#f0d7cb', '#cfa29f', '#c7cfc0'];

    for (let i = 0; i < 28; i++) {
      const mat = new THREE.MeshStandardMaterial({
        color: colors[i % colors.length],
        roughness: 0.65,
        metalness: 0.02,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.78,
      });

      const mesh = new THREE.Mesh(petalGeo, mat);
      mesh.position.set(
        (Math.random() - 0.5) * 16,
        (Math.random() - 0.5) * 12,
        -5.5 + Math.random() * 6.5
      );
      mesh.scale.setScalar(0.68 + Math.random() * 0.62);
      this.scene.add(mesh);

      this.petals.push({
        mesh,
        fallSpeed: 0.22 + Math.random() * 0.26,
        swayAmp: 0.25 + Math.random() * 0.4,
        swayFreq: 0.45 + Math.random() * 0.55,
        rotX: 0.28 + Math.random() * 0.45,
        rotY: 0.35 + Math.random() * 0.5,
        phase: Math.random() * Math.PI * 2,
      });
    }
  }

  _buildArtisanCake() {
    // Kue ulang tahun 3D bergaya artisan bakery: buttercream ivory, dusty rose velvet & kuningan hangat
    this.cakeGroup = new THREE.Group();
    this.cakeGroup.position.set(0, -14, 0.6);
    this.cakeGroup.visible = false;
    this.scene.add(this.cakeGroup);

    const brassMat = new THREE.MeshStandardMaterial({
      color: '#cfb082',
      roughness: 0.28,
      metalness: 0.74,
    });

    const dustyRoseMat = new THREE.MeshStandardMaterial({
      color: '#e1b1ac',
      roughness: 0.55,
      metalness: 0.04,
    });

    const buttercreamMat = new THREE.MeshStandardMaterial({
      color: '#fcf6ee',
      roughness: 0.52,
      metalness: 0.02,
    });

    const terracottaHeartMat = new THREE.MeshStandardMaterial({
      color: '#c9827e',
      roughness: 0.42,
      metalness: 0.12,
    });

    // Pedestal kuningan matte elegan
    const plate = new THREE.Mesh(new THREE.CylinderGeometry(2.1, 1.92, 0.12, 48), brassMat);
    plate.position.y = 0;
    this.cakeGroup.add(plate);

    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.82, 0.44, 36), brassMat);
    stem.position.y = -0.27;
    this.cakeGroup.add(stem);

    // Tingkat 1 — Dusty Rose Velvet
    const tier1 = new THREE.Mesh(new THREE.CylinderGeometry(1.58, 1.62, 0.94, 48), dustyRoseMat);
    tier1.position.y = 0.53;
    this.cakeGroup.add(tier1);

    // Krim vanilla lembut di atas tingkat 1
    const icing1 = new THREE.Mesh(new THREE.CylinderGeometry(1.61, 1.61, 0.14, 48), buttercreamMat);
    icing1.position.y = 0.98;
    this.cakeGroup.add(icing1);

    // Mutiara champagne mengelilingi dasar tingkat 1
    const pearlGeo = new THREE.SphereGeometry(0.068, 14, 14);
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * Math.PI * 2;
      const pearl = new THREE.Mesh(pearlGeo, brassMat);
      pearl.position.set(Math.cos(a) * 1.63, 0.12, Math.sin(a) * 1.63);
      this.cakeGroup.add(pearl);
    }

    // Frosting drips halus
    const dripGeo = new THREE.SphereGeometry(0.095, 12, 12);
    for (let i = 0; i < 18; i++) {
      const a = (i / 18) * Math.PI * 2;
      const len = 0.15 + (i % 3) * 0.08;
      const drip = new THREE.Mesh(dripGeo, buttercreamMat);
      drip.scale.set(0.82, len * 5.0, 0.82);
      drip.position.set(Math.cos(a) * 1.58, 0.91 - len * 0.42, Math.sin(a) * 1.58);
      this.cakeGroup.add(drip);
    }

    // Tingkat 2 — Buttercream Ivory
    const tier2 = new THREE.Mesh(new THREE.CylinderGeometry(1.06, 1.1, 0.8, 48), buttercreamMat);
    tier2.position.y = 1.44;
    this.cakeGroup.add(tier2);

    const glaze2 = new THREE.Mesh(new THREE.CylinderGeometry(1.09, 1.09, 0.12, 48), dustyRoseMat);
    glaze2.position.y = 1.82;
    this.cakeGroup.add(glaze2);

    // Mutiara kecil di dasar tingkat 2
    const smallPearlGeo = new THREE.SphereGeometry(0.052, 12, 12);
    for (let i = 0; i < 20; i++) {
      const a = (i / 20) * Math.PI * 2;
      const pearl = new THREE.Mesh(smallPearlGeo, brassMat);
      pearl.position.set(Math.cos(a) * 1.11, 1.08, Math.sin(a) * 1.11);
      this.cakeGroup.add(pearl);
    }

    // Hati mini terracotta di sisi tingkat 2
    const miniHeartGeo = new THREE.ExtrudeGeometry(createHeartShape(0.18), {
      depth: 0.04,
      bevelEnabled: true,
      bevelSegments: 3,
      bevelSize: 0.015,
      bevelThickness: 0.015,
    });
    miniHeartGeo.center();

    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const h = new THREE.Mesh(miniHeartGeo, terracottaHeartMat);
      h.position.set(Math.cos(a) * 1.11, 1.44, Math.sin(a) * 1.11);
      h.lookAt(Math.cos(a) * 3, 1.44, Math.sin(a) * 3);
      this.cakeGroup.add(h);
    }

    // Topper hati kuningan tipis di puncak kue
    const topperGeo = new THREE.ExtrudeGeometry(createHeartShape(0.36), {
      depth: 0.045,
      bevelEnabled: true,
      bevelSegments: 4,
      bevelSize: 0.02,
      bevelThickness: 0.02,
    });
    topperGeo.center();
    const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.5, 12), brassMat);
    stick.position.y = 2.1;
    this.cakeGroup.add(stick);

    this.cakeTopper = new THREE.Mesh(topperGeo, brassMat);
    this.cakeTopper.position.y = 2.46;
    this.cakeGroup.add(this.cakeTopper);

    // 5 Lilin beeswax ramping warna krem & dusty blush
    const candleColors = ['#f7efe4', '#edd2cd', '#f5ebd9', '#e6c5c0', '#f7efe4'];
    const candleGeo = new THREE.CylinderGeometry(0.044, 0.048, 0.56, 16);
    const wickGeo = new THREE.CylinderGeometry(0.008, 0.008, 0.07, 8);
    const wickMat = new THREE.MeshBasicMaterial({ color: '#45342e' });

    const flameOuterGeo = new THREE.SphereGeometry(0.072, 14, 14);
    flameOuterGeo.scale(0.68, 1.65, 0.68);
    const flameInnerGeo = new THREE.SphereGeometry(0.04, 12, 12);
    flameInnerGeo.scale(0.62, 1.45, 0.62);

    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2 + 0.35;
      const cGroup = new THREE.Group();
      cGroup.position.set(Math.cos(a) * 0.66, 2.15, Math.sin(a) * 0.66);

      const body = new THREE.Mesh(
        candleGeo,
        new THREE.MeshStandardMaterial({
          color: candleColors[i],
          roughness: 0.45,
        })
      );
      cGroup.add(body);

      const wick = new THREE.Mesh(wickGeo, wickMat);
      wick.position.y = 0.31;
      cGroup.add(wick);

      const flameGroup = new THREE.Group();
      flameGroup.position.y = 0.41;

      const outer = new THREE.Mesh(
        flameOuterGeo,
        new THREE.MeshBasicMaterial({
          color: '#f29e4c',
          transparent: true,
          opacity: 0.9,
        })
      );
      flameGroup.add(outer);

      const inner = new THREE.Mesh(
        flameInnerGeo,
        new THREE.MeshBasicMaterial({ color: '#fff8de' })
      );
      inner.position.y = -0.02;
      flameGroup.add(inner);

      const glow = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: this.flameGlowTex,
          color: '#f7c57c',
          transparent: true,
          opacity: 0.72,
          depthWrite: false,
        })
      );
      glow.scale.set(0.58, 0.58, 1);
      flameGroup.add(glow);

      cGroup.add(flameGroup);
      this.cakeGroup.add(cGroup);
      this.candles.push({ group: cGroup, flameGroup, glow, phase: i * 1.4 });
    }

    this.candleLight = new THREE.PointLight('#ffca80', 1.8, 7);
    this.candleLight.position.set(0, 2.8, 0);
    this.cakeGroup.add(this.candleLight);
  }

  /**
   * Dipanggil dari loop smooth scrolling (Lenis) agar 3D tersinkron penuh dengan scroll
   */
  setScroll(progress, velocity = 0) {
    this.scrollProgress = THREE.MathUtils.clamp(progress, 0, 1);
    this.scrollVelocity = velocity;
  }

  blowOutCandles() {
    if (!this.candlesLit) return false;
    this.candlesLit = false;

    const worldPos = new THREE.Vector3();
    this.candles.forEach((c) => {
      c.flameGroup.getWorldPosition(worldPos);
      this._spawnSmoke(worldPos);
    });

    this.launchSoftCelebration();
    return true;
  }

  relightCandles() {
    this.candlesLit = true;
  }

  _spawnSmoke(origin) {
    const count = 14;
    const positions = new Float32Array(count * 3);
    const velocities = [];
    for (let i = 0; i < count; i++) {
      positions[i * 3] = origin.x + (Math.random() - 0.5) * 0.06;
      positions[i * 3 + 1] = origin.y + Math.random() * 0.05;
      positions[i * 3 + 2] = origin.z + (Math.random() - 0.5) * 0.06;
      velocities.push(
        new THREE.Vector3(
          (Math.random() - 0.5) * 0.25,
          0.55 + Math.random() * 0.65,
          (Math.random() - 0.5) * 0.25
        )
      );
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const mat = new THREE.PointsMaterial({
      size: 0.24,
      map: this.smokeTex,
      transparent: true,
      opacity: 0.72,
      depthWrite: false,
    });
    const points = new THREE.Points(geo, mat);
    this.scene.add(points);
    this.wishSmoke.push({ points, velocities, age: 0, maxAge: 2.0 });
  }

  /**
   * Perayaan halus bernuansa pastel: semburan bentuk hati rose-gold & confetti champagne
   */
  launchSoftBurst(centerPos, heartShaped = true) {
    const count = heartShaped ? 96 : 75;
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const velocities = [];

    const palette = ['#c9827e', '#dfa9a5', '#cfb082', '#9ea993', '#e8c4b8'];

    for (let i = 0; i < count; i++) {
      positions[i * 3] = centerPos.x;
      positions[i * 3 + 1] = centerPos.y;
      positions[i * 3 + 2] = centerPos.z;

      let vx, vy, vz;
      if (heartShaped) {
        const t = (i / count) * Math.PI * 2;
        const speed = 0.14 + Math.random() * 0.03;
        vx = 16 * Math.pow(Math.sin(t), 3) * speed;
        vy =
          (13 * Math.cos(t) -
            5 * Math.cos(2 * t) -
            2 * Math.cos(3 * t) -
            Math.cos(4 * t)) *
          speed;
        vz = (Math.random() - 0.5) * 0.6;
      } else {
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.acos(2 * Math.random() - 1);
        const speed = 1.4 + Math.random() * 2.0;
        vx = Math.sin(phi) * Math.cos(theta) * speed;
        vy = Math.sin(phi) * Math.sin(theta) * speed;
        vz = Math.cos(phi) * speed;
      }

      velocities.push(new THREE.Vector3(vx, vy, vz));
      const c = new THREE.Color(palette[i % palette.length]);
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const mat = new THREE.PointsMaterial({
      size: 0.28,
      map: this.moteTex,
      vertexColors: true,
      transparent: true,
      opacity: 0.92,
      depthWrite: false,
    });

    const points = new THREE.Points(geo, mat);
    this.scene.add(points);
    this.burstParticles.push({ points, velocities, age: 0, maxAge: 2.3 });
  }

  launchSoftCelebration() {
    const spots = [
      { pos: new THREE.Vector3(-2.1, 1.4, 0.5), heart: true, delay: 0 },
      { pos: new THREE.Vector3(2.2, 1.6, 0.2), heart: true, delay: 240 },
      { pos: new THREE.Vector3(0, 2.2, 0.0), heart: false, delay: 520 },
    ];
    spots.forEach((s) => {
      window.setTimeout(() => this.launchSoftBurst(s.pos, s.heart), s.delay);
    });
  }

  /**
   * Menghitung posisi Y dunia 3D tepat di tengah elemen #cake-viewport di halaman
   */
  _updateCakeAnchorPosition() {
    if (!this.cakeAnchorEl || !this.cakeGroup) return;

    const rect = this.cakeAnchorEl.getBoundingClientRect();
    const vh = window.innerHeight;
    const isNearScreen = rect.bottom > -260 && rect.top < vh + 260;

    this.cakeGroup.visible = isNearScreen;
    if (!isNearScreen) return;

    // Pusat vertikal elemen jangkar kue dalam NDC (-1..1)
    const centerY = rect.top + rect.height * 0.5;
    const ndcY = -(centerY / vh) * 2 + 1;

    // Konversi NDC Y menjadi posisi dunia 3D pada kedalaman kue (z = 0.6)
    const distance = this.camera.position.z - 0.6;
    const vFov = THREE.MathUtils.degToRad(this.camera.fov);
    const visibleHeight = 2 * Math.tan(vFov / 2) * distance;

    // Sedikit turun (-1.05) agar pusat massa kue + lilin pas di tengah kotak jangkar
    const worldY = this.camera.position.y + ndcY * (visibleHeight / 2) - 1.08;
    this.cakeGroup.position.y = worldY;

    // Skala responsif untuk layar kecil
    const scale = window.innerWidth < 640 ? 0.78 : 0.94;
    this.cakeGroup.scale.setScalar(scale);
  }

  _bindEvents() {
    this._onResize = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      this.camera.aspect = w / h;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(w, h);
      this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    };

    this._onPointerMove = (e) => {
      const cx = e.touches ? e.touches[0].clientX : e.clientX;
      const cy = e.touches ? e.touches[0].clientY : e.clientY;
      this.pointer.x = (cx / window.innerWidth) * 2 - 1;
      this.pointer.y = -(cy / window.innerHeight) * 2 + 1;
    };

    this._onPointerDown = (e) => {
      if (e.target.closest('button, a, input, label, .photo-card, .lightbox')) return;
      if (!this.cakeGroup.visible || !this.candlesLit) return;

      const nx = (e.clientX / window.innerWidth) * 2 - 1;
      const ny = -(e.clientY / window.innerHeight) * 2 + 1;
      this.raycaster.setFromCamera(new THREE.Vector2(nx, ny), this.camera);
      const hits = this.raycaster.intersectObject(this.cakeGroup, true);
      if (hits.length > 0 && this.onCakeClick) {
        this.onCakeClick();
      }
    };

    window.addEventListener('resize', this._onResize);
    window.addEventListener('pointermove', this._onPointerMove, { passive: true });
    window.addEventListener('pointerdown', this._onPointerDown);
  }

  _animate() {
    this._rafId = requestAnimationFrame(() => this._animate());

    const dt = Math.min(this.clock.getDelta(), 0.05);
    const elapsed = this.clock.elapsedTime;

    this.smoothPointer.lerp(this.pointer, 0.045);
    this.smoothScroll = THREE.MathUtils.lerp(this.smoothScroll, this.scrollProgress, 0.08);

    // Kamera paralaks sangat halus mengikuti kursor & pergerakan scroll
    this.camera.position.x = this.smoothPointer.x * 0.48;
    this.camera.position.y = this.smoothPointer.y * 0.28;
    this.camera.lookAt(0, 0, 0);

    // 1. Update partikel sinar matahari
    if (this.sunMotes) {
      const { baseY, speeds, count } = this.sunMotes.userData;
      const posAttr = this.sunMotes.geometry.attributes.position;
      for (let i = 0; i < count; i++) {
        let y = baseY[i] + this.smoothScroll * 7.5 + Math.sin(elapsed * speeds[i] + i) * 0.35;
        // Wrap mulus dalam rentang -8..8
        y = ((((y + 8) % 16) + 16) % 16) - 8;
        posAttr.array[i * 3 + 1] = y;
      }
      posAttr.needsUpdate = true;
    }

    // 2. Objek 3D paralaks (hati keramik, cincin kuningan, bola linen)
    for (const item of this.sculptedItems) {
      const floatY = Math.sin(elapsed * 0.65 + item.phase) * 0.24;
      const scrollLift = this.smoothScroll * item.parallax * 2.35;
      item.mesh.position.y = item.baseY + scrollLift + floatY;
      item.mesh.position.x = item.baseX + Math.cos(elapsed * 0.45 + item.phase) * 0.14;
      item.mesh.rotation.y += item.rotSpeed * dt + this.scrollVelocity * 0.0005;
      item.mesh.rotation.x = Math.sin(elapsed * 0.4 + item.phase) * 0.14;
    }

    // 3. Kelopak mawar lembut
    for (const p of this.petals) {
      p.mesh.position.y -= (p.fallSpeed + Math.abs(this.scrollVelocity) * 0.003) * dt;
      p.mesh.position.x += Math.sin(elapsed * p.swayFreq + p.phase) * p.swayAmp * dt;
      p.mesh.rotation.x += p.rotX * dt;
      p.mesh.rotation.y += p.rotY * dt;
      if (p.mesh.position.y < -6.5) {
        p.mesh.position.y = 6.5;
        p.mesh.position.x = (Math.random() - 0.5) * 16;
      }
    }

    // 4. Kue 3D tersinkron dengan posisi jangkar scroll di halaman
    this._updateCakeAnchorPosition();
    if (this.cakeGroup && this.cakeGroup.visible) {
      this.cakeGroup.rotation.y += dt * 0.24;
      this.cakeGroup.rotation.x = 0.18 + this.smoothPointer.y * 0.06;

      if (this.cakeTopper) {
        this.cakeTopper.rotation.y = Math.sin(elapsed * 1.2) * 0.35;
      }

      const targetFlame = this.candlesLit ? 1.0 : 0.0;
      const flameSpeed = this.candlesLit ? 0.14 : 0.25;
      this.flameIntensity = THREE.MathUtils.lerp(this.flameIntensity, targetFlame, flameSpeed);
      if (!this.candlesLit && this.flameIntensity < 0.04) {
        this.flameIntensity = 0;
      }

      const flicker = 0.9 + Math.sin(elapsed * 15) * 0.06 + Math.cos(elapsed * 22) * 0.04;
      this.candleLight.intensity = 1.8 * this.flameIntensity * flicker;

      this.candles.forEach((c) => {
        const f = this.flameIntensity;
        c.flameGroup.visible = f > 0.02;
        if (c.flameGroup.visible) {
          c.flameGroup.rotation.z = Math.sin(elapsed * 8.5 + c.phase) * 0.1;
          c.flameGroup.scale.set(f, f * (0.94 + Math.sin(elapsed * 13 + c.phase) * 0.1), f);
          c.glow.material.opacity = 0.72 * f * flicker;
        }
      });
    }

    // 5. Update asap harapan lilin
    for (let i = this.wishSmoke.length - 1; i >= 0; i--) {
      const s = this.wishSmoke[i];
      s.age += dt;
      const posAttr = s.points.geometry.attributes.position;
      for (let j = 0; j < s.velocities.length; j++) {
        const v = s.velocities[j];
        posAttr.array[j * 3] += v.x * dt + Math.sin(elapsed * 2.5 + j) * 0.003;
        posAttr.array[j * 3 + 1] += v.y * dt;
        posAttr.array[j * 3 + 2] += v.z * dt;
      }
      posAttr.needsUpdate = true;
      s.points.material.opacity = Math.max(0, 1 - s.age / s.maxAge) * 0.7;
      if (s.age >= s.maxAge) {
        this.scene.remove(s.points);
        s.points.geometry.dispose();
        s.points.material.dispose();
        this.wishSmoke.splice(i, 1);
      }
    }

    // 6. Update partikel perayaan lembut
    for (let i = this.burstParticles.length - 1; i >= 0; i--) {
      const b = this.burstParticles[i];
      b.age += dt;
      const posAttr = b.points.geometry.attributes.position;
      for (let j = 0; j < b.velocities.length; j++) {
        const v = b.velocities[j];
        v.multiplyScalar(0.972);
        v.y -= 0.65 * dt;
        posAttr.array[j * 3] += v.x * dt;
        posAttr.array[j * 3 + 1] += v.y * dt;
        posAttr.array[j * 3 + 2] += v.z * dt;
      }
      posAttr.needsUpdate = true;
      b.points.material.opacity = Math.max(0, 1 - Math.pow(b.age / b.maxAge, 1.5)) * 0.9;
      if (b.age >= b.maxAge) {
        this.scene.remove(b.points);
        b.points.geometry.dispose();
        b.points.material.dispose();
        this.burstParticles.splice(i, 1);
      }
    }

    this.renderer.render(this.scene, this.camera);
  }

  dispose() {
    cancelAnimationFrame(this._rafId);
    window.removeEventListener('resize', this._onResize);
    window.removeEventListener('pointermove', this._onPointerMove);
    window.removeEventListener('pointerdown', this._onPointerDown);
    this.renderer.dispose();
  }
}
