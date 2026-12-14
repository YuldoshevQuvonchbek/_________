import * as THREE from 'three';

const PHOTOS = [
  { file: 'photos/photo_main.jpg', caption: 'Asosiy xotiramiz — Mening Sabinam, hayotimning eng go‘zal va eng aziz insoni. 💖', featured: true },
  { file: 'photos/photo_01.jpg', caption: 'Har bir tabassuming — mening eng katta baxtim, Sabinam.' },
  { file: 'photos/photo_02.jpg', caption: 'Sen bilan o‘tgan har bir lahza xotiramda abadiy qoladi.' },
  { file: 'photos/photo_03.jpg', caption: 'Ko‘zlaringdagi nur butun dunyoyimni yoritib turadi.' },
  { file: 'photos/photo_04.jpg', caption: 'Yonimda bo‘lganingda barcha tashvishlar unutiladi.' },
  { file: 'photos/photo_05.jpg', caption: 'Sening samimiyliging va mehring — bebaho xazina.' },
  { file: 'photos/photo_06.jpg', caption: 'Hayotimning eng go‘zal fasli — sen bilan boshlangan kun.' },
  { file: 'photos/photo_07.jpg', caption: 'Doim shunday quvnoq va baxtli bo‘lib yur, Sabinam.' },
  { file: 'photos/photo_08.jpg', caption: 'Sen bilan birinchi tushgan rasmimiz... Bu oqshom va bu qadamlar yuragimda abadiy muhrlanib qolgan. 💖' },
  { file: 'photos/photo_09.jpg', caption: 'Qalbimning eng sokin va eng aziz maskani — sensan.' },
  { file: 'photos/photo_10.jpg', caption: 'Sen mening shunchaki orzuyim emas, eng chiroyli haqiqatimsan.' },
  { file: 'photos/photo_11.jpg', caption: 'Birga kulgan damlarimizni hech narsaga alishmayman.' },
  { file: 'photos/photo_12.jpg', caption: 'Sen bor joyda doim bahor, doim bayram.' },
  { file: 'photos/photo_13.jpg', caption: 'Yuragingdagi poklik va mehr hech qachon so‘nmasin.' },
  { file: 'photos/photo_14.jpg', caption: 'Men uchun dunyodagi eng chiroyli manzara — sening kulgung.' },
  { file: 'photos/photo_15.jpg', caption: 'Qayerda bo‘lmayin, xayolim va yuragim doim sen bilan.' },
  { file: 'photos/photo_16.jpg', caption: 'Mening Sabinam — hayotimning eng shirin ma’nosi.' }
];

// DOM Elements
const container = document.getElementById('canvas-container');
const welcomeScreen = document.getElementById('welcome-screen');
const startBtn = document.getElementById('start-btn');
const hud = document.getElementById('hud');
const progressText = document.getElementById('progress-text');
const hintToast = document.getElementById('hint-toast');
const hintText = document.getElementById('hint-text');
const nearbyBtn = document.getElementById('nearby-btn');
const joystickZone = document.getElementById('joystick-zone');
const joystickKnob = document.getElementById('joystick-knob');
const controlsHelp = document.getElementById('controls-help');
const musicBtn = document.getElementById('music-btn');
const letterShortcutBtn = document.getElementById('letter-shortcut-btn');

const photoModal = document.getElementById('photo-modal');
const modalPhotoImg = document.getElementById('modal-photo-img');
const modalPhotoBadge = document.getElementById('modal-photo-badge');
const modalPhotoCaption = document.getElementById('modal-photo-caption');
const closePhotoBtn = document.getElementById('close-photo-btn');
const prevPhotoBtn = document.getElementById('prev-photo-btn');
const nextPhotoBtn = document.getElementById('next-photo-btn');

const letterModal = document.getElementById('letter-modal');
const closeLetterBtn = document.getElementById('close-letter-btn');
const continueExploreBtn = document.getElementById('continue-explore-btn');
const heartsBurst = document.getElementById('hearts-burst');

const giftModal = document.getElementById('gift-modal');
const giftIframe = document.getElementById('gift-iframe');
const closeGiftBtn = document.getElementById('close-gift-btn');

// State
let gameStarted = false;
let currentPhotoIdx = -1;
let nearbyTarget = null;
const visitedPhotos = new Set();
let wasMusicPlayingBeforeGift = false;

// Scene Setup (optimized for smooth 60fps)
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x1f1035);
scene.fog = new THREE.FogExp2(0x1f1035, 0.011);

// Warm Romantic Twilight Sky Horizon Glow (static, zero-lag)
function createSkyDome() {
  const c = document.createElement('canvas');
  c.width = 16;
  c.height = 256;
  const ctx = c.getContext('2d');
  const grad = ctx.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0, '#120824');
  grad.addColorStop(0.55, '#2b1347');
  grad.addColorStop(0.82, '#5e2356');
  grad.addColorStop(1, '#8c3562');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 16, 256);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const sky = new THREE.Mesh(
    new THREE.SphereGeometry(95, 24, 16),
    new THREE.MeshBasicMaterial({ map: tex, side: THREE.BackSide, fog: false })
  );
  scene.add(sky);
}
createSkyDome();

const camera = new THREE.PerspectiveCamera(58, window.innerWidth / window.innerHeight, 0.1, 160);
const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
renderer.shadowMap.enabled = false;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.18;
container.appendChild(renderer.domElement);

// Lighting
scene.add(new THREE.AmbientLight(0xdecaff, 0.95));
scene.add(new THREE.HemisphereLight(0xffd6ec, 0x261542, 0.8));

const dirLight = new THREE.DirectionalLight(0xffe8d6, 1.05);
dirLight.position.set(14, 24, 16);
scene.add(dirLight);

const centerHeartLight = new THREE.PointLight(0xff4d8d, 2.2, 16);
centerHeartLight.position.set(0, 2.5, 0);
scene.add(centerHeartLight);

// Ground
const ground = new THREE.Mesh(
  new THREE.CircleGeometry(46, 56),
  new THREE.MeshStandardMaterial({ color: 0x2a1b45, roughness: 0.9 })
);
ground.rotation.x = -Math.PI / 2;
scene.add(ground);

// Corridor extended floor
const corridorGround = new THREE.Mesh(
  new THREE.PlaneGeometry(18, 30),
  new THREE.MeshStandardMaterial({ color: 0x24153d, roughness: 0.9 })
);
corridorGround.rotation.x = -Math.PI / 2;
corridorGround.position.set(0, 0.005, -28);
scene.add(corridorGround);

// Glowing Ring Path
const pathRing = new THREE.Mesh(
  new THREE.RingGeometry(15.2, 18.2, 64),
  new THREE.MeshStandardMaterial({
    color: 0x452d70,
    emissive: 0x2f1854,
    roughness: 0.78,
    side: THREE.DoubleSide
  })
);
pathRing.rotation.x = -Math.PI / 2;
pathRing.position.y = 0.015;
scene.add(pathRing);

// Center Plaza
const plaza = new THREE.Mesh(
  new THREE.CircleGeometry(4.2, 40),
  new THREE.MeshStandardMaterial({ color: 0x45286e, emissive: 0x2a1247, roughness: 0.7 })
);
plaza.rotation.x = -Math.PI / 2;
plaza.position.y = 0.02;
scene.add(plaza);

// Stars (lightweight)
function createStars() {
  const starGeo = new THREE.BufferGeometry();
  const count = 340;
  const pos = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const r = 45 + Math.random() * 45;
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.random() * Math.PI * 0.45;
    pos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    pos[i * 3 + 1] = 8 + r * Math.cos(phi);
    pos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
  }
  starGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  scene.add(new THREE.Points(starGeo, new THREE.PointsMaterial({ color: 0xfff0f8, size: 0.38 })));
}
createStars();

// Moon
const moon = new THREE.Mesh(
  new THREE.SphereGeometry(2.8, 20, 20),
  new THREE.MeshBasicMaterial({ color: 0xffe6f2 })
);
moon.position.set(-28, 26, -38);
scene.add(moon);

// Trees around perimeter (leaving corridor at -Z open)
const trees = [];
function createTree(x, z, scale = 1) {
  const tree = new THREE.Group();
  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18, 0.26, 1.1, 7),
    new THREE.MeshStandardMaterial({ color: 0x5c3a28, roughness: 0.9 })
  );
  trunk.position.y = 0.55;
  tree.add(trunk);

  const leafMat = new THREE.MeshStandardMaterial({ color: 0x2f486d, roughness: 0.8 });
  const c1 = new THREE.Mesh(new THREE.ConeGeometry(1.15, 1.9, 7), leafMat);
  c1.position.y = 1.75;
  tree.add(c1);

  const c2 = new THREE.Mesh(new THREE.ConeGeometry(0.85, 1.5, 7), leafMat);
  c2.position.y = 2.7;
  tree.add(c2);

  tree.position.set(x, 0, z);
  tree.scale.setScalar(scale);
  scene.add(tree);
  trees.push({ tree, phase: Math.random() * Math.PI * 2 });
}

for (let i = 0; i < 24; i++) {
  const ang = (i / 24) * Math.PI * 2;
  const x = Math.cos(ang) * (25 + Math.random() * 6);
  const z = Math.sin(ang) * (25 + Math.random() * 6);
  if (z < -12 && Math.abs(x) < 8) continue; // Keep Beauty & Beast corridor clear
  createTree(x, z, 0.95 + Math.random() * 0.6);
}

// Static Warm Garden Lanterns around the inner meadow (cozy, zero-lag)
const lanternPostMat = new THREE.MeshStandardMaterial({ color: 0x4a2c5a, roughness: 0.7 });
const lanternCapMat = new THREE.MeshStandardMaterial({ color: 0xffd166, metalness: 0.4, roughness: 0.3 });
const lanternBulbMat = new THREE.MeshBasicMaterial({ color: 0xffe4a0 });
for (let i = 0; i < 8; i++) {
  const ang = (i / 8) * Math.PI * 2 + 0.2;
  const lx = Math.cos(ang) * 11.2;
  const lz = Math.sin(ang) * 11.2;
  if (lz < -4 && Math.abs(lx) < 4.5) continue;
  const post = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.08, 1.8, 6), lanternPostMat);
  post.position.set(lx, 0.9, lz);
  scene.add(post);
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 10), lanternBulbMat);
  bulb.position.set(lx, 1.92, lz);
  scene.add(bulb);
  const cap = new THREE.Mesh(new THREE.ConeGeometry(0.3, 0.22, 6), lanternCapMat);
  cap.position.set(lx, 2.15, lz);
  scene.add(cap);
}

// Cozy Glowing Flowers (static, warm)
const flowerColors = [0xff6b9d, 0xffd166, 0xd8a7ff, 0xff94b8];
for (let i = 0; i < 36; i++) {
  const ang = Math.random() * Math.PI * 2;
  const rad = 5.2 + Math.random() * 17;
  if (rad > 14.8 && rad < 18.8) continue;
  const fx = Math.cos(ang) * rad;
  const fz = Math.sin(ang) * rad;
  if (fz < -4 && Math.abs(fx) < 4.5) continue;
  const flower = new THREE.Group();
  const stem = new THREE.Mesh(
    new THREE.CylinderGeometry(0.03, 0.04, 0.35, 5),
    new THREE.MeshStandardMaterial({ color: 0x3b8c6e })
  );
  stem.position.y = 0.17;
  flower.add(stem);

  const col = flowerColors[i % flowerColors.length];
  const bloom = new THREE.Mesh(
    new THREE.DodecahedronGeometry(0.15, 0),
    new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: 0.5 })
  );
  bloom.position.y = 0.38;
  flower.add(bloom);
  flower.position.set(fx, 0, fz);
  scene.add(flower);
}

// Static Warm Fireflies (glowing without per-frame CPU loop)
const fireflyGeo = new THREE.SphereGeometry(0.07, 6, 6);
for (let i = 0; i < 14; i++) {
  const mat = new THREE.MeshBasicMaterial({
    color: i % 2 === 0 ? 0xffe082 : 0xff9ec4,
    transparent: true,
    opacity: 0.78
  });
  const mesh = new THREE.Mesh(fireflyGeo, mat);
  const baseAngle = Math.random() * Math.PI * 2;
  const baseRad = 4 + Math.random() * 16;
  mesh.position.set(Math.cos(baseAngle) * baseRad, 1.1 + Math.random() * 2.5, Math.sin(baseAngle) * baseRad);
  scene.add(mesh);
}

// 4 Realistic Glowing Butterflies with Trailing Glow ("yog'du")
function createButterflyWingTexture(primaryHex, secondaryHex) {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d');

  // Upper wing
  const grad = ctx.createRadialGradient(20, 64, 8, 64, 54, 70);
  grad.addColorStop(0, '#fff7cc');
  grad.addColorStop(0.35, primaryHex);
  grad.addColorStop(0.85, secondaryHex);
  grad.addColorStop(1, '#2b0938');

  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(8, 60);
  ctx.bezierCurveTo(25, 8, 118, 6, 118, 45);
  ctx.bezierCurveTo(116, 68, 70, 74, 8, 66);
  ctx.closePath();
  ctx.fill();

  // Lower wing
  ctx.beginPath();
  ctx.moveTo(8, 66);
  ctx.bezierCurveTo(60, 68, 102, 82, 90, 112);
  ctx.bezierCurveTo(75, 126, 28, 114, 8, 74);
  ctx.closePath();
  ctx.fill();

  // Delicate veins & sparkle dots
  ctx.strokeStyle = 'rgba(40, 10, 50, 0.55)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(10, 62);
  ctx.quadraticCurveTo(60, 35, 105, 38);
  ctx.moveTo(10, 64);
  ctx.quadraticCurveTo(55, 52, 95, 60);
  ctx.moveTo(10, 68);
  ctx.quadraticCurveTo(50, 88, 78, 105);
  ctx.stroke();

  ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
  [[95, 32, 3], [104, 44, 2.5], [82, 95, 2.5], [64, 42, 2]].forEach(([x, y, r]) => {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  });

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

const butterflies = [];
const butterflyPalettes = [
  ['#ff7eb3', '#ff2e7a', 0xff8fab],
  ['#ffd166', '#ff9f1c', 0xffe082],
  ['#c77dff', '#7b2cbf', 0xe0aaff],
  ['#72efdd', '#48bfe3', 0x90f1ef]
];

for (let i = 0; i < 4; i++) {
  const [c1, c2, glowHex] = butterflyPalettes[i];
  const wingTex = createButterflyWingTexture(c1, c2);
  const wingMat = new THREE.MeshBasicMaterial({
    map: wingTex,
    transparent: true,
    alphaTest: 0.05,
    side: THREE.DoubleSide
  });

  const bGroup = new THREE.Group();

  // Body
  const body = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.035, 0.24, 4, 8),
    new THREE.MeshBasicMaterial({ color: 0x261233 })
  );
  body.rotation.x = Math.PI / 2;
  bGroup.add(body);

  // Left & Right Wings pivoted at center
  const leftPivot = new THREE.Group();
  const leftWing = new THREE.Mesh(new THREE.PlaneGeometry(0.46, 0.46), wingMat);
  leftWing.rotation.x = -Math.PI / 2;
  leftWing.rotation.z = Math.PI;
  leftWing.position.x = -0.23;
  leftPivot.add(leftWing);
  bGroup.add(leftPivot);

  const rightPivot = new THREE.Group();
  const rightWing = new THREE.Mesh(new THREE.PlaneGeometry(0.46, 0.46), wingMat);
  rightWing.rotation.x = -Math.PI / 2;
  rightWing.position.x = 0.23;
  rightPivot.add(rightWing);
  bGroup.add(rightPivot);

  // Subtle glow aura on butterfly
  const aura = new THREE.Mesh(
    new THREE.SphereGeometry(0.22, 8, 8),
    new THREE.MeshBasicMaterial({ color: glowHex, transparent: true, opacity: 0.28 })
  );
  bGroup.add(aura);

  // Trailing glow orbs ("yog'du")
  const trail = [];
  for (let t = 0; t < 8; t++) {
    const tMesh = new THREE.Mesh(
      new THREE.SphereGeometry(0.09 * (1 - t / 9), 6, 6),
      new THREE.MeshBasicMaterial({
        color: glowHex,
        transparent: true,
        opacity: 0.65 * (1 - t / 8)
      })
    );
    scene.add(tMesh);
    trail.push({ mesh: tMesh, pos: new THREE.Vector3() });
  }

  const orbitRad = 4.2 + i * 2.5;
  const orbitAngle = (i / 4) * Math.PI * 2;
  bGroup.position.set(Math.cos(orbitAngle) * orbitRad, 2.2 + (i % 2) * 0.6, Math.sin(orbitAngle) * orbitRad);
  trail.forEach((t) => t.pos.copy(bGroup.position));
  scene.add(bGroup);

  butterflies.push({
    group: bGroup,
    leftPivot,
    rightPivot,
    trail,
    orbitRad,
    orbitAngle,
    speed: 0.34 + i * 0.06,
    baseY: 2.2 + (i % 2) * 0.6,
    phase: i * 1.7
  });
}

// Cute, More Realistic 3D Teddy Bear (Yoqimtoy Ayiqcha)
function createCuteBear() {
  const bear = new THREE.Group();

  const furMat = new THREE.MeshStandardMaterial({ color: 0xc9824f, roughness: 0.85 });
  const creamMat = new THREE.MeshStandardMaterial({ color: 0xfce7d2, roughness: 0.8 });
  const pinkMat = new THREE.MeshStandardMaterial({ color: 0xff8fab, roughness: 0.65 });
  const darkMat = new THREE.MeshStandardMaterial({ color: 0x160e14, roughness: 0.15, metalness: 0.15 });
  const scarfMat = new THREE.MeshStandardMaterial({ color: 0xff477e, roughness: 0.65 });

  // Soft contact shadow on ground
  const shadowDisc = new THREE.Mesh(
    new THREE.CircleGeometry(0.75, 24),
    new THREE.MeshBasicMaterial({ color: 0x0b0514, transparent: true, opacity: 0.42 })
  );
  shadowDisc.rotation.x = -Math.PI / 2;
  shadowDisc.position.y = 0.025;
  bear.add(shadowDisc);

  // Body
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.64, 24, 20), furMat);
  body.scale.set(1.02, 1.1, 0.94);
  body.position.y = 0.9;
  bear.add(body);

  // Cream belly patch + tiny heart badge
  const belly = new THREE.Mesh(new THREE.SphereGeometry(0.47, 20, 16), creamMat);
  belly.scale.set(0.95, 1.04, 0.55);
  belly.position.set(0, 0.88, 0.35);
  bear.add(belly);

  // Cozy Scarf
  const scarf = new THREE.Mesh(new THREE.TorusGeometry(0.44, 0.115, 12, 24), scarfMat);
  scarf.rotation.x = Math.PI / 2;
  scarf.position.y = 1.46;
  bear.add(scarf);

  const scarfTail = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.44, 0.08), scarfMat);
  scarfTail.position.set(0.24, 1.24, 0.43);
  scarfTail.rotation.set(-0.2, 0, -0.25);
  bear.add(scarfTail);

  // Head group
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 1.92, 0);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.6, 26, 22), furMat);
  head.scale.set(1.08, 0.96, 0.98);
  headGroup.add(head);

  // Fluffy Snout
  const snout = new THREE.Mesh(new THREE.SphereGeometry(0.25, 18, 16), creamMat);
  snout.scale.set(1.2, 0.88, 0.88);
  snout.position.set(0, -0.1, 0.49);
  headGroup.add(snout);

  // Nose
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.085, 14, 12), darkMat);
  nose.scale.set(1.3, 0.85, 0.85);
  nose.position.set(0, -0.01, 0.69);
  headGroup.add(nose);

  // Cute smile curves
  [-1, 1].forEach((side) => {
    const smile = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.015, 8, 12, Math.PI), darkMat);
    smile.rotation.z = Math.PI;
    smile.position.set(side * 0.055, -0.09, 0.67);
    headGroup.add(smile);
  });

  // Ears
  [-1, 1].forEach((side) => {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.23, 16, 14), furMat);
    ear.position.set(side * 0.48, 0.45, -0.04);
    headGroup.add(ear);

    const innerEar = new THREE.Mesh(new THREE.SphereGeometry(0.135, 14, 12), pinkMat);
    innerEar.scale.set(1, 1, 0.5);
    innerEar.position.set(side * 0.48, 0.45, 0.11);
    headGroup.add(innerEar);
  });

  // Expressive Eyes with dual highlights + rosy cheeks + cute brows
  const eyeHighlightMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  [-1, 1].forEach((side) => {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.085, 16, 14), darkMat);
    eye.position.set(side * 0.22, 0.11, 0.5);
    headGroup.add(eye);

    const shine1 = new THREE.Mesh(new THREE.SphereGeometry(0.028, 8, 8), eyeHighlightMat);
    shine1.position.set(side * 0.22 + 0.026, 0.14, 0.565);
    headGroup.add(shine1);

    const shine2 = new THREE.Mesh(new THREE.SphereGeometry(0.014, 6, 6), eyeHighlightMat);
    shine2.position.set(side * 0.22 - 0.02, 0.085, 0.565);
    headGroup.add(shine2);

    const cheek = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 10), pinkMat);
    cheek.scale.set(1.25, 0.72, 0.4);
    cheek.position.set(side * 0.36, -0.07, 0.44);
    headGroup.add(cheek);
  });

  bear.add(headGroup);

  // Arms with cute pink paw pads
  const leftArm = new THREE.Mesh(new THREE.CapsuleGeometry(0.17, 0.36, 8, 12), furMat);
  leftArm.position.set(-0.64, 1.05, 0.05);
  leftArm.rotation.z = 0.42;
  bear.add(leftArm);

  const rightArm = new THREE.Mesh(new THREE.CapsuleGeometry(0.17, 0.36, 8, 12), furMat);
  rightArm.position.set(0.64, 1.05, 0.05);
  rightArm.rotation.z = -0.42;
  bear.add(rightArm);

  // Legs with cute paw pads
  const leftLeg = new THREE.Mesh(new THREE.CapsuleGeometry(0.2, 0.3, 8, 12), furMat);
  leftLeg.position.set(-0.27, 0.32, 0);
  const leftPad = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 10), creamMat);
  leftPad.scale.set(1, 0.6, 0.6);
  leftPad.position.set(0, -0.18, 0.14);
  leftLeg.add(leftPad);
  bear.add(leftLeg);

  const rightLeg = new THREE.Mesh(new THREE.CapsuleGeometry(0.2, 0.3, 8, 12), furMat);
  rightLeg.position.set(0.27, 0.32, 0);
  const rightPad = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 10), creamMat);
  rightPad.scale.set(1, 0.6, 0.6);
  rightPad.position.set(0, -0.18, 0.14);
  rightLeg.add(rightPad);
  bear.add(rightLeg);

  // Fluffy round tail
  const tail = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 10), creamMat);
  tail.position.set(0, 0.56, -0.6);
  bear.add(tail);

  bear.userData = { headGroup, leftArm, rightArm, leftLeg, rightLeg };
  return bear;
}

const bear = createCuteBear();
bear.position.set(0, 0, 7.5);
bear.rotation.y = Math.PI;
scene.add(bear);
camera.position.set(0, 2.45, 13.8);

// Central Glowing Heart Shrine
function createHeartMesh() {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0.35);
  shape.bezierCurveTo(0, 0.35, -0.05, 0, -0.5, 0);
  shape.bezierCurveTo(-1.1, 0, -1.1, 0.7, -1.1, 0.7);
  shape.bezierCurveTo(-1.1, 1.15, -0.65, 1.55, 0, 1.95);
  shape.bezierCurveTo(0.65, 1.55, 1.1, 1.15, 1.1, 0.7);
  shape.bezierCurveTo(1.1, 0.7, 1.1, 0, 0.5, 0);
  shape.bezierCurveTo(0.15, 0, 0, 0.35, 0, 0.35);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.35,
    bevelEnabled: true,
    bevelSegments: 3,
    steps: 1,
    bevelSize: 0.12,
    bevelThickness: 0.12
  });
  geo.center();
  const mat = new THREE.MeshStandardMaterial({
    color: 0xff3b7f,
    emissive: 0xc9184a,
    emissiveIntensity: 0.65,
    roughness: 0.2,
    metalness: 0.2
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.rotation.z = Math.PI;
  mesh.scale.setScalar(0.95);
  return mesh;
}

const heartShrine = new THREE.Group();
const pedestal = new THREE.Mesh(
  new THREE.CylinderGeometry(1.1, 1.35, 0.9, 24),
  new THREE.MeshStandardMaterial({ color: 0x5c3b85, roughness: 0.5 })
);
pedestal.position.y = 0.45;
heartShrine.add(pedestal);

const centerHeart = createHeartMesh();
centerHeart.position.y = 2.25;
centerHeart.userData = { type: 'heart' };
heartShrine.add(centerHeart);
scene.add(heartShrine);

// Bigger Photo Frames with closer spacing (leaving north gap at -Z for Beauty & the Beast Corridor!)
const textureLoader = new THREE.TextureLoader();
const photoFrames = [];
const clickableMeshes = [centerHeart];

function createPhotoFrames() {
  const total = PHOTOS.length;
  const radius = 16.8;
  // Span 324 degrees around, leaving 36-degree open archway at north (-Z, angle = -PI/2)
  const startAngle = -Math.PI / 2 + 0.34;
  const span = Math.PI * 2 - 0.68;

  PHOTOS.forEach((item, idx) => {
    const isFeatured = Boolean(item.featured);
    // Place all 17 photos cleanly on the ring (featured photo sits at the grand south-center spot, index 8)
    // Re-map so featured (idx 0) is at the middle of the ring (south-center, directly opposite the corridor!)
    const ringOrder = idx === 0 ? Math.floor(total / 2) : (idx <= Math.floor(total / 2) ? idx - 1 : idx);
    const angle = startAngle + (ringOrder / (total - 1)) * span;
    const x = Math.cos(angle) * (isFeatured ? radius + 0.6 : radius);
    const z = Math.sin(angle) * (isFeatured ? radius + 0.6 : radius);

    const frameGroup = new THREE.Group();
    frameGroup.position.set(x, 0, z);
    frameGroup.lookAt(0, 0, 0);

    const scaleBoost = isFeatured ? 1.22 : 1.0;

    // Stand post (featured gets a royal marble & gold pedestal)
    if (isFeatured) {
      const ped = new THREE.Mesh(
        new THREE.CylinderGeometry(1.1, 1.35, 0.7, 20),
        new THREE.MeshStandardMaterial({ color: 0x4a2c70, roughness: 0.45 })
      );
      ped.position.y = 0.35;
      frameGroup.add(ped);
    }
    const post = new THREE.Mesh(
      new THREE.CylinderGeometry(0.12, 0.16, 1.4, 8),
      new THREE.MeshStandardMaterial({ color: isFeatured ? 0xffd166 : 0x5c3c28, roughness: 0.6 })
    );
    post.position.y = 0.7;
    frameGroup.add(post);

    // Ornate Museum Frame: Outer rich mahogany/crimson border + Ivory Mat + Inner Gold Trim + Corner Gems
    const outerColor = isFeatured ? 0x7a0b2e : 0x4b244a;
    const outerBoardMat = new THREE.MeshStandardMaterial({
      color: outerColor,
      roughness: 0.4,
      metalness: 0.25
    });
    const outerBoard = new THREE.Mesh(
      new THREE.BoxGeometry(5.15 * scaleBoost, 5.75 * scaleBoost, 0.16),
      outerBoardMat
    );
    outerBoard.position.y = 3.55 * scaleBoost;
    frameGroup.add(outerBoard);

    const goldTrimMat = new THREE.MeshStandardMaterial({
      color: 0xffd166,
      emissive: isFeatured ? 0x553800 : 0x221500,
      emissiveIntensity: 0.35,
      roughness: 0.25,
      metalness: 0.65
    });
    const goldTrim = new THREE.Mesh(
      new THREE.BoxGeometry(4.85 * scaleBoost, 5.45 * scaleBoost, 0.17),
      goldTrimMat
    );
    goldTrim.position.y = 3.55 * scaleBoost;
    frameGroup.add(goldTrim);

    const matBoard = new THREE.MeshStandardMaterial({ color: 0xfcf4e8, roughness: 0.9 });
    const matPlane = new THREE.Mesh(
      new THREE.BoxGeometry(4.68 * scaleBoost, 5.28 * scaleBoost, 0.18),
      matBoard
    );
    matPlane.position.y = 3.55 * scaleBoost;
    frameGroup.add(matPlane);

    // Photo plane
    const photoMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const photoPlane = new THREE.Mesh(new THREE.PlaneGeometry(4.4 * scaleBoost, 5.0 * scaleBoost), photoMat);
    photoPlane.position.set(0, 3.55 * scaleBoost, 0.105);
    photoPlane.userData = { type: 'photo', index: idx };
    frameGroup.add(photoPlane);
    clickableMeshes.push(photoPlane);

    // 4 Golden Corner Rosettes + bottom nameplate
    const cornerGemGeo = new THREE.OctahedronGeometry(0.16 * scaleBoost, 0);
    const cornerGems = [];
    [[-1, 1], [1, 1], [-1, -1], [1, -1]].forEach(([sx, sy]) => {
      const gem = new THREE.Mesh(cornerGemGeo, goldTrimMat);
      gem.position.set(sx * 2.4 * scaleBoost, 3.55 * scaleBoost + sy * 2.7 * scaleBoost, 0.11);
      frameGroup.add(gem);
      cornerGems.push({ gem, sx, sy });
    });

    textureLoader.load(item.file, (tex) => {
      tex.colorSpace = THREE.SRGBColorSpace;
      photoMat.map = tex;
      photoMat.needsUpdate = true;

      const img = tex.image;
      if (img && img.width && img.height) {
        const aspect = img.width / img.height;
        const maxW = 4.4 * scaleBoost;
        const maxH = 5.0 * scaleBoost;
        let w = maxW;
        let h = w / aspect;
        if (h > maxH) {
          h = maxH;
          w = h * aspect;
        }
        photoPlane.scale.set(w / (4.4 * scaleBoost), h / (5.0 * scaleBoost), 1);
        matPlane.scale.set((w + 0.28) / (4.68 * scaleBoost), (h + 0.28) / (5.28 * scaleBoost), 1);
        goldTrim.scale.set((w + 0.44) / (4.85 * scaleBoost), (h + 0.44) / (5.45 * scaleBoost), 1);
        outerBoard.scale.set((w + 0.72) / (5.15 * scaleBoost), (h + 0.72) / (5.75 * scaleBoost), 1);
        cornerGems.forEach(({ gem, sx, sy }) => {
          gem.position.set(sx * (w * 0.5 + 0.24), 3.55 * scaleBoost + sy * (h * 0.5 + 0.24), 0.11);
        });
      }
    });

    const badgeOrb = new THREE.Mesh(
      new THREE.SphereGeometry(isFeatured ? 0.26 : 0.2, 10, 10),
      new THREE.MeshBasicMaterial({ color: isFeatured ? 0xffd166 : 0xff6b9d })
    );
    badgeOrb.position.set(0, 6.6 * scaleBoost, 0);
    frameGroup.add(badgeOrb);

    scene.add(frameGroup);
    photoFrames.push({ group: frameGroup, badgeOrb, x, z, index: idx, baseOrbY: 6.6 * scaleBoost });
  });
}
createPhotoFrames();

// "Maxluq va Malika" (Beauty & the Beast) Enchanted Gift Corridor at -Z
const enchantedFlames = [];
let giftPortalMesh = null;
let enchantedRoseGroup = null;
const portalPetals = [];

function createPortalBackdropTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  const grad = ctx.createRadialGradient(128, 128, 12, 128, 128, 128);
  grad.addColorStop(0, '#ff4d79');
  grad.addColorStop(0.35, '#8b0a35');
  grad.addColorStop(0.72, '#320828');
  grad.addColorStop(1, '#12051a');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);

  // Swirling magic sparkles
  for (let i = 0; i < 45; i++) {
    const ang = i * 0.45;
    const rad = 18 + (i / 45) * 102;
    const x = 128 + Math.cos(ang) * rad;
    const y = 128 + Math.sin(ang) * rad;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255, 224, 130, 0.8)' : 'rgba(255, 160, 200, 0.75)';
    ctx.beginPath();
    ctx.arc(x, y, 1.5 + (i % 3), 0, Math.PI * 2);
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createBloomingRose() {
  const rose = new THREE.Group();
  const petalMat = new THREE.MeshStandardMaterial({
    color: 0xe6194b,
    emissive: 0x7a0724,
    emissiveIntensity: 0.55,
    roughness: 0.35,
    side: THREE.DoubleSide
  });
  const innerPetalMat = new THREE.MeshStandardMaterial({
    color: 0xff2a62,
    emissive: 0x990b30,
    emissiveIntensity: 0.65,
    roughness: 0.3,
    side: THREE.DoubleSide
  });
  const leafMat = new THREE.MeshStandardMaterial({ color: 0x2e7d32, roughness: 0.7 });

  // Stem
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.045, 1.0, 8), leafMat);
  stem.position.y = -0.35;
  rose.add(stem);

  // Leaves
  [-1, 1].forEach((side) => {
    const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 6), leafMat);
    leaf.scale.set(1.4, 0.25, 0.7);
    leaf.position.set(side * 0.2, -0.3 + side * 0.08, 0);
    leaf.rotation.z = side * 0.45;
    rose.add(leaf);
  });

  // Layered petals (outer + middle + inner bud)
  for (let i = 0; i < 7; i++) {
    const ang = (i / 7) * Math.PI * 2;
    const p = new THREE.Mesh(new THREE.SphereGeometry(0.28, 10, 8, 0, Math.PI, 0, Math.PI * 0.75), petalMat);
    p.position.set(Math.cos(ang) * 0.22, 0.25, Math.sin(ang) * 0.22);
    p.rotation.y = -ang + Math.PI / 2;
    p.rotation.x = 0.42;
    rose.add(p);
  }
  for (let i = 0; i < 5; i++) {
    const ang = (i / 5) * Math.PI * 2 + 0.3;
    const p = new THREE.Mesh(new THREE.SphereGeometry(0.21, 10, 8, 0, Math.PI, 0, Math.PI * 0.7), innerPetalMat);
    p.position.set(Math.cos(ang) * 0.12, 0.34, Math.sin(ang) * 0.12);
    p.rotation.y = -ang + Math.PI / 2;
    p.rotation.x = 0.22;
    rose.add(p);
  }
  const core = new THREE.Mesh(new THREE.SphereGeometry(0.13, 10, 10), innerPetalMat);
  core.position.y = 0.38;
  rose.add(core);

  rose.scale.setScalar(1.35);
  return rose;
}

function createBeautyAndBeastCorridor() {
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xffd166, roughness: 0.25, metalness: 0.65 });
  const crimsonMat = new THREE.MeshStandardMaterial({ color: 0x8b0a28, roughness: 0.8 });
  const marbleMat = new THREE.MeshStandardMaterial({ color: 0x3b2259, roughness: 0.5 });

  // Royal Crimson Carpet with golden trim (-14 to -39)
  const carpet = new THREE.Mesh(new THREE.PlaneGeometry(4.0, 26), crimsonMat);
  carpet.rotation.x = -Math.PI / 2;
  carpet.position.set(0, 0.025, -26.5);
  scene.add(carpet);

  [-2.08, 2.08].forEach((tx) => {
    const trim = new THREE.Mesh(new THREE.PlaneGeometry(0.16, 26), goldMat);
    trim.rotation.x = -Math.PI / 2;
    trim.position.set(tx, 0.03, -26.5);
    scene.add(trim);
  });

  // Grand Golden Entrance Archway at z = -15.5
  const archGroup = new THREE.Group();
  archGroup.position.set(0, 0, -15.5);
  [-3.0, 3.0].forEach((px) => {
    const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.4, 5.2, 12), goldMat);
    pillar.position.set(px, 2.6, 0);
    archGroup.add(pillar);
  });
  const archTop = new THREE.Mesh(new THREE.TorusGeometry(3.0, 0.26, 10, 28, Math.PI), goldMat);
  archTop.position.set(0, 5.1, 0);
  archGroup.add(archTop);
  scene.add(archGroup);

  // Warm corridor light
  const corridorLight = new THREE.PointLight(0xffb74d, 2.2, 26);
  corridorLight.position.set(0, 4.5, -26);
  scene.add(corridorLight);

  // Candelabras (Lumiere-style) & Enchanted Roses under Glass Cloches
  for (let i = 0; i < 4; i++) {
    const zPos = -18.5 - i * 5.2;
    [-3.1, 3.1].forEach((xPos) => {
      // Pedestal + Candelabra
      const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.42, 1.0, 10), marbleMat);
      ped.position.set(xPos, 0.5, zPos);
      scene.add(ped);

      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.12, 1.3, 8), goldMat);
      stem.position.set(xPos, 1.65, zPos);
      scene.add(stem);

      // 3-branch candle top
      const bar = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.07, 0.07), goldMat);
      bar.position.set(xPos, 2.25, zPos);
      scene.add(bar);

      [-0.3, 0, 0.3].forEach((cx, ci) => {
        const candle = new THREE.Mesh(
          new THREE.CylinderGeometry(0.04, 0.04, ci === 1 ? 0.35 : 0.24, 6),
          new THREE.MeshBasicMaterial({ color: 0xfff8e7 })
        );
        candle.position.set(xPos + cx, 2.42, zPos);
        scene.add(candle);

        const flame = new THREE.Mesh(
          new THREE.SphereGeometry(0.065, 6, 6),
          new THREE.MeshBasicMaterial({ color: 0xffaa33 })
        );
        flame.position.set(xPos + cx, ci === 1 ? 2.66 : 2.6, zPos);
        scene.add(flame);
        enchantedFlames.push({ mesh: flame, baseY: flame.position.y, phase: i + ci });
      });

      // Enchanted Rose under Glass Dome on alternating sides
      if (i % 2 === 1) {
        const roseZ = zPos - 2.4;
        const rPed = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.34, 0.9, 10), goldMat);
        rPed.position.set(xPos * 0.85, 0.45, roseZ);
        scene.add(rPed);

        const roseStem = new THREE.Mesh(
          new THREE.CylinderGeometry(0.025, 0.025, 0.45, 5),
          new THREE.MeshStandardMaterial({ color: 0x2e7d32 })
        );
        roseStem.position.set(xPos * 0.85, 1.15, roseZ);
        scene.add(roseStem);

        const roseBloom = new THREE.Mesh(
          new THREE.DodecahedronGeometry(0.14, 0),
          new THREE.MeshStandardMaterial({ color: 0xff1744, emissive: 0xb71c1c, emissiveIntensity: 0.7 })
        );
        roseBloom.position.set(xPos * 0.85, 1.4, roseZ);
        scene.add(roseBloom);

        const glassDome = new THREE.Mesh(
          new THREE.CylinderGeometry(0.24, 0.24, 0.7, 12),
          new THREE.MeshBasicMaterial({ color: 0xffe6f0, transparent: true, opacity: 0.22 })
        );
        glassDome.position.set(xPos * 0.85, 1.25, roseZ);
        scene.add(glassDome);
      }
    });
  }

  // Gift Portal Shrine at the end (z = -38.5)
  const shrine = new THREE.Group();
  shrine.position.set(0, 0, -38.5);

  const base = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.8, 0.6, 20), goldMat);
  base.position.y = 0.3;
  shrine.add(base);

  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(1.6, 0.14, 10, 28),
    goldMat
  );
  ring.position.y = 2.4;
  shrine.add(ring);

  giftPortalMesh = new THREE.Mesh(
    new THREE.CircleGeometry(1.48, 32),
    new THREE.MeshBasicMaterial({
      map: createPortalBackdropTexture(),
      transparent: true,
      opacity: 0.92,
      side: THREE.DoubleSide
    })
  );
  giftPortalMesh.position.y = 2.4;
  giftPortalMesh.userData = { type: 'gift' };
  shrine.add(giftPortalMesh);
  clickableMeshes.push(giftPortalMesh);

  // 3D Animated Enchanted Rose inside the portal
  enchantedRoseGroup = createBloomingRose();
  enchantedRoseGroup.position.set(0, 2.25, 0.25);
  enchantedRoseGroup.traverse((child) => {
    if (child.isMesh) {
      child.userData = { type: 'gift' };
      clickableMeshes.push(child);
    }
  });
  shrine.add(enchantedRoseGroup);

  // Orbiting glowing petals/sparkles around the portal rose
  for (let p = 0; p < 6; p++) {
    const petal = new THREE.Mesh(
      new THREE.SphereGeometry(0.07, 6, 6),
      new THREE.MeshBasicMaterial({ color: p % 2 === 0 ? 0xff4d79 : 0xffd166 })
    );
    shrine.add(petal);
    portalPetals.push({ mesh: petal, angle: (p / 6) * Math.PI * 2, radius: 1.05 + (p % 2) * 0.2 });
  }

  const portalLight = new THREE.PointLight(0xff6b9d, 2.5, 14);
  portalLight.position.set(0, 2.5, -37);
  scene.add(portalLight);

  scene.add(shrine);
}
createBeautyAndBeastCorridor();

// Input & Camera Controls
const keys = {};
let camYaw = 0;
let camPitch = 0.14;
let isDragging = false;
let lastPointerX = 0;
let lastPointerY = 0;
let lastOrbitTime = -10;
let lastNearbyKey = '';

let joyX = 0;
let joyY = 0;
let joyActive = false;

window.addEventListener('keydown', (e) => {
  keys[e.code] = true;
  if ((e.code === 'KeyE' || e.code === 'Enter' || e.code === 'Space') && gameStarted && isModalClosed()) {
    triggerNearbyAction();
  }
});
window.addEventListener('keyup', (e) => {
  keys[e.code] = false;
});

renderer.domElement.addEventListener('pointerdown', (e) => {
  if (!gameStarted || !isModalClosed()) return;
  isDragging = true;
  lastPointerX = e.clientX;
  lastPointerY = e.clientY;
});

window.addEventListener('pointermove', (e) => {
  if (!isDragging) return;
  const dx = e.clientX - lastPointerX;
  const dy = e.clientY - lastPointerY;
  lastPointerX = e.clientX;
  lastPointerY = e.clientY;
  camYaw -= dx * 0.0055;
  camPitch = THREE.MathUtils.clamp(camPitch + dy * 0.004, 0.04, 0.72);
  lastOrbitTime = clock.getElapsedTime();
});

window.addEventListener('pointerup', () => {
  isDragging = false;
});

// Raycast click on frames / heart / gift portal
const raycaster = new THREE.Raycaster();
const pointerNDC = new THREE.Vector2();
let downPos = { x: 0, y: 0 };

renderer.domElement.addEventListener('pointerdown', (e) => {
  downPos = { x: e.clientX, y: e.clientY };
});

renderer.domElement.addEventListener('pointerup', (e) => {
  if (!gameStarted || !isModalClosed()) return;
  const distMoved = Math.hypot(e.clientX - downPos.x, e.clientY - downPos.y);
  if (distMoved > 8) return;

  pointerNDC.x = (e.clientX / window.innerWidth) * 2 - 1;
  pointerNDC.y = -(e.clientY / window.innerHeight) * 2 + 1;
  raycaster.setFromCamera(pointerNDC, camera);
  const hits = raycaster.intersectObjects(clickableMeshes, false);
  if (hits.length > 0) {
    const data = hits[0].object.userData;
    if (data.type === 'photo') openPhotoModal(data.index);
    else if (data.type === 'heart') openLetterModal();
    else if (data.type === 'gift') openGiftModal();
  }
});

// Virtual Joystick
joystickZone.addEventListener('pointerdown', (e) => {
  e.stopPropagation();
  joyActive = true;
  updateJoystick(e);
});

window.addEventListener('pointermove', (e) => {
  if (!joyActive) return;
  updateJoystick(e);
});

window.addEventListener('pointerup', () => {
  if (!joyActive) return;
  joyActive = false;
  joyX = 0;
  joyY = 0;
  joystickKnob.style.transform = 'translate(0px, 0px)';
});

function updateJoystick(e) {
  const rect = joystickZone.getBoundingClientRect();
  const cx = rect.left + rect.width / 2;
  const cy = rect.top + rect.height / 2;
  const maxR = rect.width / 2 - 22;
  let dx = e.clientX - cx;
  let dy = e.clientY - cy;
  const dist = Math.hypot(dx, dy);
  if (dist > maxR) {
    dx = (dx / dist) * maxR;
    dy = (dy / dist) * maxR;
  }
  joystickKnob.style.transform = `translate(${dx}px, ${dy}px)`;
  joyX = dx / maxR;
  joyY = dy / maxR;
}

// Modals & UI
function isModalClosed() {
  return (
    photoModal.classList.contains('hidden') &&
    letterModal.classList.contains('hidden') &&
    giftModal.classList.contains('hidden')
  );
}

function openPhotoModal(index) {
  currentPhotoIdx = index;
  const item = PHOTOS[index];
  modalPhotoImg.src = item.file;
  modalPhotoBadge.textContent = `${index + 1} / ${PHOTOS.length}`;
  modalPhotoCaption.textContent = item.caption;
  photoModal.classList.remove('hidden');

  if (!visitedPhotos.has(index)) {
    visitedPhotos.add(index);
    if (progressText) progressText.textContent = `${visitedPhotos.size} / ${PHOTOS.length}`;
    photoFrames[index].badgeOrb.material.color.setHex(0xffd166);
    if (visitedPhotos.size === PHOTOS.length) {
      hintText.textContent = 'Barcha rasmlar ko‘rildi! Endi yurakchani yoki Sovg‘alar yo‘lagini oching 💖';
    }
  }
}

function closePhotoModal() {
  photoModal.classList.add('hidden');
}

function openLetterModal() {
  letterModal.classList.remove('hidden');
  spawnHeartsBurst();
}

function closeLetterModal() {
  letterModal.classList.add('hidden');
}

function openGiftModal() {
  if (musicPlaying) {
    wasMusicPlayingBeforeGift = true;
    toggleMusic();
  } else {
    wasMusicPlayingBeforeGift = false;
  }
  giftIframe.setAttribute('src', 'gifts/gift-1/index.html');
  giftModal.classList.remove('hidden');
}

function closeGiftModal() {
  giftModal.classList.add('hidden');
  giftIframe.setAttribute('src', '');
  if (wasMusicPlayingBeforeGift && !musicPlaying) {
    toggleMusic();
  }
  wasMusicPlayingBeforeGift = false;
}

function spawnHeartsBurst() {
  heartsBurst.innerHTML = '';
  const emojis = ['💖', '💕', '🧸', '✨', '❤️'];
  for (let i = 0; i < 22; i++) {
    const el = document.createElement('span');
    el.className = 'floating-heart';
    el.textContent = emojis[i % emojis.length];
    el.style.left = `${Math.random() * 96}%`;
    el.style.animationDuration = `${3 + Math.random() * 3}s`;
    el.style.animationDelay = `${Math.random() * 1.2}s`;
    el.style.fontSize = `${18 + Math.random() * 18}px`;
    heartsBurst.appendChild(el);
  }
}

function triggerNearbyAction() {
  if (!nearbyTarget) return;
  if (nearbyTarget.type === 'photo') openPhotoModal(nearbyTarget.index);
  else if (nearbyTarget.type === 'heart') openLetterModal();
  else if (nearbyTarget.type === 'gift') openGiftModal();
}

nearbyBtn.addEventListener('click', triggerNearbyAction);
closePhotoBtn.addEventListener('click', closePhotoModal);
prevPhotoBtn.addEventListener('click', () => {
  openPhotoModal((currentPhotoIdx - 1 + PHOTOS.length) % PHOTOS.length);
});
nextPhotoBtn.addEventListener('click', () => {
  openPhotoModal((currentPhotoIdx + 1) % PHOTOS.length);
});

closeLetterBtn.addEventListener('click', closeLetterModal);
continueExploreBtn.addEventListener('click', closeLetterModal);
letterShortcutBtn.addEventListener('click', openLetterModal);
closeGiftBtn.addEventListener('click', closeGiftModal);

// Romantic Violin & Strings Music ("assets/violin.mp3")
const bgMusic = new Audio('assets/violin.mp3');
bgMusic.loop = true;
bgMusic.volume = 0.45;
let musicPlaying = false;

function startMusic() {
  if (musicPlaying) return;
  bgMusic.play().then(() => {
    musicPlaying = true;
    musicBtn.textContent = '🎵';
  }).catch(() => {
    musicPlaying = false;
    musicBtn.textContent = '🔇';
  });
}

function pauseMusic() {
  bgMusic.pause();
  musicPlaying = false;
  musicBtn.textContent = '🔇';
}

function toggleMusic() {
  if (musicPlaying) {
    pauseMusic();
  } else {
    startMusic();
  }
}
musicBtn.addEventListener('click', toggleMusic);

// Start Journey
startBtn.addEventListener('click', () => {
  welcomeScreen.classList.add('hidden');
  hud.classList.remove('hidden');
  controlsHelp.classList.remove('hidden');
  if ('ontouchstart' in window || navigator.maxTouchPoints > 0 || window.innerWidth <= 900) {
    joystickZone.classList.remove('hidden');
  }
  gameStarted = true;
  startMusic();
});

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

// Animation Loop
const clock = new THREE.Clock();
let walkCycle = 0;

function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05);
  const elapsed = clock.getElapsedTime();

  // Central heart
  centerHeart.rotation.y = elapsed * 0.9;
  centerHeart.position.y = 2.25 + Math.sin(elapsed * 2.2) * 0.14;

  // Frame orbs
  photoFrames.forEach((pf, i) => {
    pf.badgeOrb.position.y = (pf.baseOrbY || 6.6) + Math.sin(elapsed * 2.5 + i) * 0.12;
  });

  // Realistic Butterflies + Trailing Glow ("yog'du")
  butterflies.forEach((b) => {
    b.orbitAngle += dt * b.speed;
    const bx = Math.cos(b.orbitAngle) * b.orbitRad;
    const bz = Math.sin(b.orbitAngle) * b.orbitRad;
    const by = b.baseY + Math.sin(elapsed * 2.2 + b.phase) * 0.45;
    b.group.position.set(bx, by, bz);
    b.group.rotation.y = -b.orbitAngle;

    const flap = Math.sin(elapsed * 13 + b.phase) * 0.78;
    b.leftPivot.rotation.z = -flap;
    b.rightPivot.rotation.z = flap;

    // Update trailing glow orbs smoothly
    b.trail[0].pos.lerp(b.group.position, 0.35);
    b.trail[0].mesh.position.copy(b.trail[0].pos);
    for (let t = 1; t < b.trail.length; t++) {
      b.trail[t].pos.lerp(b.trail[t - 1].pos, 0.32);
      b.trail[t].mesh.position.copy(b.trail[t].pos);
    }
  });

  // Enchanted candelabra flames & portal pulse
  enchantedFlames.forEach((f) => {
    const s = 0.85 + Math.sin(elapsed * 10 + f.phase) * 0.2;
    f.mesh.scale.setScalar(s);
    f.mesh.position.y = f.baseY + Math.sin(elapsed * 8 + f.phase) * 0.02;
  });
  if (giftPortalMesh) {
    giftPortalMesh.rotation.z = elapsed * 0.25;
  }
  if (enchantedRoseGroup) {
    enchantedRoseGroup.rotation.y = elapsed * 0.65;
    enchantedRoseGroup.position.y = 2.25 + Math.sin(elapsed * 1.8) * 0.12;
  }
  portalPetals.forEach((p, idx) => {
    const a = p.angle + elapsed * 1.1;
    p.mesh.position.set(
      Math.cos(a) * p.radius,
      2.4 + Math.sin(a * 2 + idx) * 0.5,
      0.3 + Math.sin(a) * 0.25
    );
  });

  // Bear movement
  let moveX = 0;
  let moveZ = 0;

  if (gameStarted && isModalClosed()) {
    if (keys['KeyW'] || keys['ArrowUp']) moveZ -= 1;
    if (keys['KeyS'] || keys['ArrowDown']) moveZ += 1;
    if (keys['KeyA'] || keys['ArrowLeft']) moveX -= 1;
    if (keys['KeyD'] || keys['ArrowRight']) moveX += 1;

    if (Math.abs(joyX) > 0.08 || Math.abs(joyY) > 0.08) {
      moveX += joyX;
      moveZ += joyY;
    }
  }

  const moveLen = Math.hypot(moveX, moveZ);
  const { headGroup, leftArm, rightArm, leftLeg, rightLeg } = bear.userData;

  if (moveLen > 0.05) {
    const nx = moveX / moveLen;
    const nz = moveZ / moveLen;
    const sinY = Math.sin(camYaw);
    const cosY = Math.cos(camYaw);
    const worldDX = nx * cosY + nz * sinY;
    const worldDZ = -nx * sinY + nz * cosY;

    const speed = 5.8 * Math.min(moveLen, 1);
    let nextX = bear.position.x + worldDX * speed * dt;
    let nextZ = bear.position.z + worldDZ * speed * dt;

    // Boundary: main circle (r <= 21.5) OR Beauty & Beast corridor (|x| <= 2.7, -38.5 <= z <= -12)
    const inCorridor = nextZ < -12 && nextZ >= -38.5 && Math.abs(nextX) <= 3.2;
    if (inCorridor) {
      nextX = THREE.MathUtils.clamp(nextX, -2.6, 2.6);
      nextZ = THREE.MathUtils.clamp(nextZ, -37.2, 0);
    } else {
      const distFromCenter = Math.hypot(nextX, nextZ);
      if (distFromCenter > 21.5) {
        nextX = (nextX / distFromCenter) * 21.5;
        nextZ = (nextZ / distFromCenter) * 21.5;
      }
    }
    bear.position.x = nextX;
    bear.position.z = nextZ;

    // Smoothly turn bear toward movement direction
    const targetRot = Math.atan2(worldDX, worldDZ);
    let diff = targetRot - bear.rotation.y;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    bear.rotation.y += diff * Math.min(1, dt * 10);

    // Auto-align camera behind bear after walking for ~2.2s without dragging
    if (!isDragging && elapsed - lastOrbitTime > 2.2) {
      const behindYaw = bear.rotation.y + Math.PI;
      let yawDiff = behindYaw - camYaw;
      while (yawDiff > Math.PI) yawDiff -= Math.PI * 2;
      while (yawDiff < -Math.PI) yawDiff += Math.PI * 2;
      camYaw += yawDiff * Math.min(1, dt * 1.5);
      camPitch += (0.14 - camPitch) * Math.min(1, dt * 1.2);
    }

    // Waddle animation
    walkCycle += dt * 11;
    leftLeg.rotation.x = Math.sin(walkCycle) * 0.55;
    rightLeg.rotation.x = -Math.sin(walkCycle) * 0.55;
    leftArm.rotation.x = -Math.sin(walkCycle) * 0.45;
    rightArm.rotation.x = Math.sin(walkCycle) * 0.45;
    bear.position.y = Math.abs(Math.sin(walkCycle)) * 0.08;
    headGroup.rotation.z = Math.sin(walkCycle * 0.5) * 0.06;
  } else {
    leftLeg.rotation.x *= 0.85;
    rightLeg.rotation.x *= 0.85;
    leftArm.rotation.x *= 0.85;
    rightArm.rotation.x *= 0.85;
    bear.position.y = Math.sin(elapsed * 2.2) * 0.03;
    headGroup.rotation.z = Math.sin(elapsed * 1.4) * 0.04;
  }

  // Check proximity to heart, gift portal, or photo frames
  let foundTarget = null;
  const distToHeart = Math.hypot(bear.position.x, bear.position.z);
  const distToGift = Math.hypot(bear.position.x, bear.position.z + 38.5);

  if (distToGift < 4.2) {
    foundTarget = { type: 'gift' };
  } else if (distToHeart < 3.6) {
    foundTarget = { type: 'heart' };
  } else {
    let bestDist = 4.8;
    for (const pf of photoFrames) {
      const d = Math.hypot(bear.position.x - pf.x, bear.position.z - pf.z);
      if (d < bestDist) {
        bestDist = d;
        foundTarget = { type: 'photo', index: pf.index };
      }
    }
  }

  nearbyTarget = foundTarget;
  const newKey = nearbyTarget
    ? (nearbyTarget.type === 'photo' ? `photo-${nearbyTarget.index}` : nearbyTarget.type)
    : '';

  if (gameStarted && nearbyTarget && isModalClosed()) {
    nearbyBtn.classList.remove('hidden');
    if (newKey !== lastNearbyKey) {
      lastNearbyKey = newKey;
      if (nearbyTarget.type === 'gift') {
        nearbyBtn.innerHTML = '<span>🎁 1-Sovg‘amni ochish</span>';
      } else if (nearbyTarget.type === 'heart') {
        nearbyBtn.innerHTML = '<span>💌 Asosiy tilakni ochish</span>';
      } else {
        nearbyBtn.innerHTML = nearbyTarget.index === 0
          ? '<span>⭐ Asosiy rasmni ochish</span>'
          : `<span>🖼️ ${nearbyTarget.index}-rasmni ochish</span>`;
      }
    }
  } else {
    lastNearbyKey = '';
    nearbyBtn.classList.add('hidden');
  }

  // Smooth follow camera (eye-level behind bear looking toward the photo frames)
  const camDist = 6.5;
  const camTargetX = bear.position.x + Math.sin(camYaw) * camDist * Math.cos(camPitch);
  const camTargetY = bear.position.y + 1.55 + Math.sin(camPitch) * camDist;
  const camTargetZ = bear.position.z + Math.cos(camYaw) * camDist * Math.cos(camPitch);

  if (isDragging) {
    camera.position.set(camTargetX, camTargetY, camTargetZ);
  } else {
    camera.position.lerp(new THREE.Vector3(camTargetX, camTargetY, camTargetZ), Math.min(1, dt * 10));
  }
  camera.lookAt(bear.position.x, bear.position.y + 2.15, bear.position.z);

  renderer.render(scene, camera);
}

animate();
