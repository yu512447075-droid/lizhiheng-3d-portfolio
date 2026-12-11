import { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { ArrowUpRight, ChevronDown } from 'lucide-react';
import { PROJECTS } from '../data/portfolioData';
import { ambientAudio } from '../utils/ambientAudio';
import Galaxy from './Galaxy';
import MagicBento from './MagicBento';

const CARD_VERT = /* glsl */ `
  uniform float uBend;
  uniform float uCurvature;
  uniform vec2 uCardSize;
  varying vec2 vUv;

  void main() {
    vUv = uv;
    vec3 pos = position;

    vec2 n = (uv - 0.5) * 2.0;
    // True spherical hug scaled by each card's real physical width & height + dynamic velocity bend
    float sx = n.x * uCardSize.x;
    float sy = n.y * uCardSize.y;
    float sphereCurve = -(sx * sx * 0.085 + sy * sy * 0.115) * uCurvature;
    float waveBend = sin(n.x * 1.5707963) * uBend * 0.14 * uCardSize.x;
    pos.z += sphereCurve + waveBend;

    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

const CARD_FRAG = /* glsl */ `
  uniform sampler2D uMap;
  uniform float uOpacity;
  uniform float uBright;
  uniform float uChroma;
  uniform float uHover;
  uniform float uCardAspect;
  varying vec2 vUv;

  float roundedBoxSDF(vec2 p, vec2 b, float r) {
    vec2 q = abs(p) - b + vec2(r);
    return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
  }

  void main() {
    vec2 centered = vUv - 0.5;
    float asp = max(0.35, uCardAspect);
    vec2 aspectP = vec2(centered.x * asp, centered.y);
    vec2 halfSize = vec2(asp * 0.5, 0.5);
    float cornerR = min(0.056, min(halfSize.x, halfSize.y) * 0.14);
    float dist = roundedBoxSDF(aspectP, halfSize, cornerR);
    float alphaMask = 1.0 - smoothstep(-0.005, 0.005, dist);
    if (alphaMask < 0.01) discard;

    vec2 dir = centered * uChroma * 0.012;
    float r = texture2D(uMap, clamp(vUv + dir, 0.002, 0.998)).r;
    float g = texture2D(uMap, clamp(vUv, 0.002, 0.998)).g;
    float b = texture2D(uMap, clamp(vUv - dir, 0.002, 0.998)).b;
    vec3 col = vec3(r, g, b);

    col *= mix(0.18, 1.03, uBright);
    float rim = smoothstep(-0.022, 0.0, dist) * (0.1 + uHover * 0.22);
    col += vec3(0.95, 0.94, 0.91) * rim;

    gl_FragColor = vec4(col, alphaMask * uOpacity);
  }
`;

const BASE_CARD_AREA = 1.24 * 0.6975;

function computeAdaptiveCardDims(imgAspect) {
  const safeRatio = THREE.MathUtils.clamp(imgAspect || 1.7778, 0.45, 2.35);
  // Equal-area visual weight with gentle height/width bounds so portrait & landscape tiles sit harmoniously on the sphere
  let h = Math.sqrt(BASE_CARD_AREA / safeRatio);
  let w = h * safeRatio;
  const maxH = 1.04;
  const maxW = 1.38;
  if (h > maxH) {
    h = maxH;
    w = h * safeRatio;
  }
  if (w > maxW) {
    w = maxW;
    h = w / safeRatio;
  }
  return { w, h, aspect: safeRatio };
}

/**
 * Dynamically builds a dense, balanced 3D spherical globe (minimum 38 tiles,
 * automatically expanding whenever more works are added to PROJECTS).
 */
function buildDynamicSphereTiles(projects) {
  const minTiles = Math.max(38, projects.length);
  const scaleFactor = minTiles / 38;
  const bands = [
    { latDeg: 58, count: Math.round(5 * scaleFactor), offset: 0.32 },
    { latDeg: 30, count: Math.round(8 * scaleFactor), offset: 0.4 },
    { latDeg: 0, count: Math.max(projects.length, Math.round(10 * scaleFactor)), offset: 0.0 },
    { latDeg: -30, count: Math.round(8 * scaleFactor), offset: 0.4 },
    { latDeg: -58, count: Math.round(5 * scaleFactor), offset: 0.72 },
  ];

  const tiles = [];
  let seq = 0;
  bands.forEach((band, bandIdx) => {
    const lat = (band.latDeg * Math.PI) / 180;
    for (let i = 0; i < band.count; i++) {
      const lon = (i / band.count) * Math.PI * 2 + band.offset;
      const projectIndex =
        bandIdx === 2 ? i % projects.length : (seq + bandIdx * 2) % projects.length;
      tiles.push({
        id: `tile-${seq}`,
        seq,
        bandIdx,
        lat,
        lon,
        isEquator: bandIdx === 2,
        projectIndex,
        project: projects[projectIndex],
      });
      seq += 1;
    }
  });
  return tiles;
}

const SPHERE_TILES = buildDynamicSphereTiles(PROJECTS);

// Balanced 4-column Bento layout for all 13 unique works (0 duplicates, 0 grid gaps)
const BENTO_SPANS = [
  { colSpan: 2, rowSpan: 2 }, // 01 Nintendo 3D animation
  { colSpan: 2, rowSpan: 1 }, // 02 Canyon bike animation
  { colSpan: 1, rowSpan: 1 }, // 03 Mechanical watch
  { colSpan: 1, rowSpan: 1 }, // 04 Fish Meow Meow IP
  { colSpan: 2, rowSpan: 1 }, // 05 AI -> 3D asset repair
  { colSpan: 1, rowSpan: 2 }, // 06 Apple Vision Pro (portrait)
  { colSpan: 1, rowSpan: 2 }, // 07 ONO gamepad (portrait)
  { colSpan: 1, rowSpan: 1 }, // 08 POWER CUBE GaN
  { colSpan: 1, rowSpan: 1 }, // 09 SWAT pistol
  { colSpan: 2, rowSpan: 1 }, // 10 Expression drivers & character rigging
  { colSpan: 2, rowSpan: 1 }, // 11 Nike geonodes
  { colSpan: 2, rowSpan: 2 }, // 12 Pixel shop (portrait)
  { colSpan: 2, rowSpan: 2 }, // 13 Bottle world (portrait)
];

export default function HeroSection({ onOpenWork }) {
  const mountRef = useRef(null);
  const [mode, setMode] = useState('sphere'); // 'sphere' | 'canvas'
  const [activeIndex, setActiveIndex] = useState(0);
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const firstEqSeq = SPHERE_TILES.find((t) => t.isEquator && t.projectIndex === 0)?.seq ?? 0;

  const stateRef = useRef({
    mode: 'sphere',
    activeTileSeq: firstEqSeq,
    activeProjectIdx: 0,
    targetYaw: 0,
    currentYaw: 0,
    targetPitch: 0,
    currentPitch: 0,
    velYaw: 0,
    velPitch: 0,
    targetPanX: 0,
    targetPanY: 0,
    currentPanX: 0,
    currentPanY: 0,
    pointerX: 0,
    pointerY: 0,
    pointerInside: false,
    isDragging: false,
    isHoveringCard: false,
    hoveredSeq: -1,
    lastX: 0,
    lastY: 0,
    lastInteractTime: 0,
    bend: 0,
    morph: 0,
  });

  const handleModeSwitch = (nextMode) => {
    if (nextMode === mode) return;
    ambientAudio.playCue('gallery-glide');
    setMode(nextMode);
  };

  useEffect(() => {
    stateRef.current.mode = mode;
    if (mode === 'sphere') {
      stateRef.current.targetPitch = 0;
    } else {
      stateRef.current.targetPanX = 0;
      stateRef.current.targetPanY = 0;
    }
  }, [mode]);

  const jumpToProject = (projectIdx) => {
    const wrapped = ((projectIdx % PROJECTS.length) + PROJECTS.length) % PROJECTS.length;
    const eqTile = SPHERE_TILES.find((t) => t.isEquator && t.projectIndex === wrapped);
    if (eqTile) {
      // Shortest angular path from currentYaw (never snaps wildly backwards)
      const desired = -eqTile.lon;
      const cur = stateRef.current.currentYaw;
      const diff = Math.atan2(Math.sin(desired - cur), Math.cos(desired - cur));
      stateRef.current.targetYaw = cur + diff;
      stateRef.current.targetPitch = 0;
      stateRef.current.velYaw = 0;
      stateRef.current.velPitch = 0;
      stateRef.current.activeTileSeq = eqTile.seq;
    }
    if (wrapped !== stateRef.current.activeProjectIdx) {
      ambientAudio.playCue('index-step');
    }
    stateRef.current.activeProjectIdx = wrapped;
    setActiveIndex(wrapped);
    setDropdownOpen(false);
    stateRef.current.lastInteractTime = performance.now();
  };

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    scene.background = null; // Transparent so <Galaxy /> renders cleanly behind the 3D sphere

    // Refined camera distance so the ENTIRE 3D globe + centered card sit comfortably with generous breathing room
    const aspect = container.clientWidth / container.clientHeight;
    const getBaseZ = (a) => (a < 1.25 ? 10.9 : 9.8);
    const camera = new THREE.PerspectiveCamera(40, aspect, 0.1, 100);
    camera.position.set(0, 0, getBaseZ(aspect));

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    renderer.setPixelRatio(dpr);
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setClearColor(0x000000, 0);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.06;
    container.appendChild(renderer.domElement);

    const loader = new THREE.TextureLoader();
    const texMap = {};
    const dimsMap = {};
    let tileNodesRef = [];
    PROJECTS.forEach((p) => {
      dimsMap[p.id] = computeAdaptiveCardDims(p.isPortraitCover ? 0.72 : 1.7778);
      const tex = loader.load(p.image, (loadedTex) => {
        if (loadedTex.image && loadedTex.image.width && loadedTex.image.height) {
          const ratio = loadedTex.image.width / loadedTex.image.height;
          const dims = computeAdaptiveCardDims(ratio);
          dimsMap[p.id] = dims;
          tileNodesRef.forEach((node) => {
            if (node.tile.project.id === p.id) {
              node.cardW = dims.w;
              node.cardH = dims.h;
              node.isPortrait = dims.aspect < 1.0;
              node.mat.uniforms.uCardAspect.value = dims.aspect;
              node.mat.uniforms.uCardSize.value.set(dims.w, dims.h);
            }
          });
        }
      });
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
      texMap[p.id] = tex;
    });

    // Unit 1x1 subdivided plane scaled per-card to each image's exact natural aspect ratio
    const cardGeo = new THREE.PlaneGeometry(1, 1, 16, 8);

    const SPHERE_RADIUS = 3.45;
    const dummy = new THREE.Object3D();
    const canvasCols = 7;

    const tileNodes = SPHERE_TILES.map((tile, idx) => {
      const initDims = dimsMap[tile.project.id] || computeAdaptiveCardDims(1.7778);
      const mat = new THREE.ShaderMaterial({
        vertexShader: CARD_VERT,
        fragmentShader: CARD_FRAG,
        uniforms: {
          uMap: { value: texMap[tile.project.id] },
          uOpacity: { value: 1.0 },
          uBright: { value: 0.8 },
          uBend: { value: 0.0 },
          uCurvature: { value: 1.0 },
          uChroma: { value: 0.0 },
          uHover: { value: 0.0 },
          uCardAspect: { value: initDims.aspect },
          uCardSize: { value: new THREE.Vector2(initDims.w, initDims.h) },
        },
        transparent: true,
        side: THREE.DoubleSide,
        depthWrite: true,
      });

      const mesh = new THREE.Mesh(cardGeo, mat);
      mesh.userData = { tile };
      scene.add(mesh);

      const cosLat = Math.cos(tile.lat);
      const sinLat = Math.sin(tile.lat);
      const baseNormal = new THREE.Vector3(
        cosLat * Math.sin(tile.lon),
        sinLat,
        cosLat * Math.cos(tile.lon)
      ).normalize();

      const row = Math.floor(idx / canvasCols);
      const col = idx % canvasCols;
      const totalRows = Math.ceil(SPHERE_TILES.length / canvasCols);
      const canvasPos = new THREE.Vector3(
        (col - (canvasCols - 1) / 2) * 1.68 + (row % 2 === 1 ? 0.42 : -0.2),
        ((totalRows - 1) / 2 - row) * 1.24,
        0
      );

      return {
        mesh,
        mat,
        tile,
        baseNormal,
        canvasPos,
        cardW: initDims.w,
        cardH: initDims.h,
        isPortrait: initDims.aspect < 1.0,
        currentScale: 0.85,
        currentLift: 0,
      };
    });
    tileNodesRef = tileNodes;

    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2();
    let downX = 0;
    let downY = 0;

    const notifyCursor = (title, overCanvas) => {
      container.setAttribute('data-hover-title', title || '');
      window.dispatchEvent(
        new CustomEvent('gallery-cursor-hover', {
          detail: { title: title || '', overCanvas },
        })
      );
    };

    const onPointerDown = (e) => {
      stateRef.current.isDragging = true;
      stateRef.current.lastX = e.clientX;
      stateRef.current.lastY = e.clientY;
      stateRef.current.velYaw = 0;
      stateRef.current.velPitch = 0;
      stateRef.current.lastInteractTime = performance.now();
      downX = e.clientX;
      downY = e.clientY;
      ambientAudio.playCue('drag-start', { pan: stateRef.current.pointerX * 0.25 });
    };

    const onPointerMove = (e) => {
      const rect = container.getBoundingClientRect();
      const inside =
        e.clientX >= rect.left &&
        e.clientX <= rect.right &&
        e.clientY >= rect.top &&
        e.clientY <= rect.bottom;

      if (inside) {
        stateRef.current.pointerInside = true;
        stateRef.current.pointerX = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
        stateRef.current.pointerY = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
      } else if (!stateRef.current.isDragging) {
        stateRef.current.pointerInside = false;
      }

      if (stateRef.current.isDragging) {
        const dx = e.clientX - stateRef.current.lastX;
        const dy = e.clientY - stateRef.current.lastY;
        stateRef.current.lastX = e.clientX;
        stateRef.current.lastY = e.clientY;
        stateRef.current.lastInteractTime = performance.now();

        const speed = Math.min(1, Math.hypot(dx, dy) / 36);
        ambientAudio.updateDragVelocity(speed, stateRef.current.pointerX);

        if (stateRef.current.mode === 'sphere') {
          const dYaw = dx * 0.0052;
          const dPitch = dy * 0.0044;
          stateRef.current.targetYaw += dYaw;
          stateRef.current.targetPitch = THREE.MathUtils.clamp(
            stateRef.current.targetPitch + dPitch,
            -0.92,
            0.92
          );
          stateRef.current.velYaw = dYaw;
          stateRef.current.velPitch = dPitch;
        } else {
          stateRef.current.targetPanX = THREE.MathUtils.clamp(
            stateRef.current.targetPanX + dx * 0.0082,
            -4.6,
            4.6
          );
          stateRef.current.targetPanY = THREE.MathUtils.clamp(
            stateRef.current.targetPanY - dy * 0.0072,
            -2.6,
            2.6
          );
        }
        return;
      }

      if (!inside) return;

      pointerNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointerNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointerNdc, camera);
      const hits = raycaster.intersectObjects(tileNodes.map((n) => n.mesh));
      const validHit = hits.find((h) => h.object.material.uniforms.uOpacity.value > 0.34);

      if (validHit) {
        const tile = validHit.object.userData.tile;
        stateRef.current.isHoveringCard = true;
        if (stateRef.current.hoveredSeq !== tile.seq) {
          stateRef.current.hoveredSeq = tile.seq;
          ambientAudio.playCue('card-focus', { pan: stateRef.current.pointerX * 0.26 });
          notifyCursor(tile.project.title, true);
        }
      } else {
        stateRef.current.isHoveringCard = false;
        if (stateRef.current.hoveredSeq !== -1) {
          stateRef.current.hoveredSeq = -1;
          notifyCursor('', true);
        }
      }
    };

    const onPointerUp = (e) => {
      if (!stateRef.current.isDragging) return;
      const moved = Math.hypot(e.clientX - downX, e.clientY - downY);
      stateRef.current.isDragging = false;
      ambientAudio.updateDragVelocity(0, 0);

      if (moved < 6) {
        const rect = container.getBoundingClientRect();
        pointerNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        pointerNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
        raycaster.setFromCamera(pointerNdc, camera);
        const hits = raycaster.intersectObjects(tileNodes.map((n) => n.mesh));
        const validHit = hits.find((h) => h.object.material.uniforms.uOpacity.value > 0.34);
        if (validHit) {
          const tile = validHit.object.userData.tile;
          if (tile.seq === stateRef.current.activeTileSeq || stateRef.current.mode === 'canvas') {
            ambientAudio.playCue('work-open');
            onOpenWork(tile.project);
          } else {
            const desired = -tile.lon;
            const cur = stateRef.current.currentYaw;
            const diff = Math.atan2(Math.sin(desired - cur), Math.cos(desired - cur));
            stateRef.current.targetYaw = cur + diff;
            stateRef.current.targetPitch = tile.lat;
            stateRef.current.velYaw = 0;
            stateRef.current.velPitch = 0;
            ambientAudio.playCue('index-step', { pan: stateRef.current.pointerX * 0.25 });
          }
        }
      } else {
        ambientAudio.playCue('drag-release', { pan: stateRef.current.pointerX * 0.22 });
        stateRef.current.targetYaw += stateRef.current.velYaw * 11;
        stateRef.current.targetPitch = THREE.MathUtils.clamp(
          stateRef.current.targetPitch + stateRef.current.velPitch * 8,
          -0.85,
          0.85
        );
      }
    };

    const onWheel = (e) => {
      e.preventDefault();
      stateRef.current.lastInteractTime = performance.now();
      const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
      const speed = Math.min(1, Math.abs(delta) / 140);
      ambientAudio.updateDragVelocity(speed * 0.65, 0);
      setTimeout(() => ambientAudio.updateDragVelocity(0, 0), 110);

      if (stateRef.current.mode === 'sphere') {
        stateRef.current.targetYaw -= delta * 0.002;
      } else {
        stateRef.current.targetPanX = THREE.MathUtils.clamp(
          stateRef.current.targetPanX - delta * 0.0038,
          -4.6,
          4.6
        );
      }
    };

    const onPointerLeave = () => {
      stateRef.current.pointerInside = false;
    };

    container.addEventListener('pointerdown', onPointerDown);
    container.addEventListener('pointerleave', onPointerLeave);
    container.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    document.addEventListener('mouseleave', onPointerLeave);

    let responsiveZ = getBaseZ(aspect);
    const onResize = () => {
      if (!container) return;
      const a = container.clientWidth / container.clientHeight;
      responsiveZ = getBaseZ(a);
      camera.aspect = a;
      camera.updateProjectionMatrix();
      renderer.setSize(container.clientWidth, container.clientHeight);
    };
    window.addEventListener('resize', onResize);

    let rafId;
    let lastNow = performance.now();
    const rotEuler = new THREE.Euler(0, 0, 0, 'YXZ');
    const rotQuat = new THREE.Quaternion();
    const tmpNormal = new THREE.Vector3();
    const spherePos = new THREE.Vector3();
    const lookTarget = new THREE.Vector3();
    const canvasQuat = new THREE.Quaternion();

    const animate = (now) => {
      const dt = Math.min(0.05, (now - lastNow) / 1000);
      lastNow = now;
      const elapsed = now * 0.001;
      const s = stateRef.current;

      // Mouse-position directional rotation at the exact original calm speed (0.145 rad/s)
      if (
        s.mode === 'sphere' &&
        !s.isDragging &&
        !s.isHoveringCard &&
        now - s.lastInteractTime > 450
      ) {
        if (s.pointerInside) {
          const mag = Math.hypot(s.pointerX, s.pointerY);
          const strength = THREE.MathUtils.smoothstep(mag, 0.08, 0.92);
          const dirX = mag > 0.001 ? s.pointerX / mag : 0;
          const dirY = mag > 0.001 ? s.pointerY / mag : 0;
          s.targetYaw += dirX * strength * 0.145 * dt;
          s.targetPitch = THREE.MathUtils.clamp(
            s.targetPitch + dirY * strength * 0.095 * dt,
            -0.88,
            0.88
          );
        } else {
          s.targetYaw -= 0.145 * dt;
          const gentlePitch = Math.sin(elapsed * 0.28) * 0.09;
          s.targetPitch += (gentlePitch - s.targetPitch) * (1 - Math.exp(-dt * 1.2));
        }
      }

      const k = s.isDragging ? 34 : 9.4;
      const damp = 1 - Math.exp(-dt * k);

      const prevYaw = s.currentYaw;
      s.currentYaw += (s.targetYaw - s.currentYaw) * damp;
      s.currentPitch += (s.targetPitch - s.currentPitch) * damp;

      const angularSpeed = (s.currentYaw - prevYaw) / Math.max(dt, 0.001);
      const targetBend = THREE.MathUtils.clamp(angularSpeed * 0.28, -1.0, 1.0);
      s.bend += (targetBend - s.bend) * (1 - Math.exp(-dt * 12));

      s.currentPanX += (s.targetPanX - s.currentPanX) * damp;
      s.currentPanY += (s.targetPanY - s.currentPanY) * damp;

      const targetMorph = s.mode === 'canvas' ? 1 : 0;
      s.morph += (targetMorph - s.morph) * (1 - Math.exp(-dt * 7.5));

      const camX = s.pointerX * 0.18 - s.currentPanX * s.morph;
      const camY = -s.pointerY * 0.14 - s.currentPanY * s.morph;
      const camZ = THREE.MathUtils.lerp(responsiveZ, responsiveZ - 1.4, s.morph);
      camera.position.x += (camX - camera.position.x) * (1 - Math.exp(-dt * 8));
      camera.position.y += (camY - camera.position.y) * (1 - Math.exp(-dt * 8));
      camera.position.z += (camZ - camera.position.z) * (1 - Math.exp(-dt * 8));
      camera.lookAt(-s.currentPanX * s.morph * 0.72, -s.currentPanY * s.morph * 0.72, 0);

      rotEuler.set(s.currentPitch, s.currentYaw, 0, 'YXZ');
      rotQuat.setFromEuler(rotEuler);

      let bestNode = tileNodes[0];
      let bestDot = -2;
      for (let i = 0; i < tileNodes.length; i++) {
        tmpNormal.copy(tileNodes[i].baseNormal).applyQuaternion(rotQuat);
        if (tmpNormal.z > bestDot) {
          bestDot = tmpNormal.z;
          bestNode = tileNodes[i];
        }
      }

      if (s.mode === 'sphere' && bestNode.tile.seq !== s.activeTileSeq && bestDot > 0.78) {
        s.activeTileSeq = bestNode.tile.seq;
        if (bestNode.tile.projectIndex !== s.activeProjectIdx) {
          s.activeProjectIdx = bestNode.tile.projectIndex;
          setActiveIndex(bestNode.tile.projectIndex);
          ambientAudio.playCue('index-step', { pan: s.pointerX * 0.2 });
        }
      }

      const scaleDamp = 1 - Math.exp(-dt * 9.4);
      for (let i = 0; i < tileNodes.length; i++) {
        const node = tileNodes[i];
        const isFrontHero = s.mode === 'sphere' && node === bestNode && bestDot > 0.72;
        const isHovered = node.tile.seq === s.hoveredSeq;

        tmpNormal.copy(node.baseNormal).applyQuaternion(rotQuat);
        const frontness = THREE.MathUtils.clamp((tmpNormal.z + 0.12) / 1.12, 0, 1);

        // Refined adaptive hero lift (portrait cards scale gracefully so they never crowd navbar/dock)
        const heroScale = node.isPortrait ? 1.54 : 1.72;
        const targetLift = isFrontHero ? 0.62 : 0;
        const targetScale =
          s.morph > 0.5
            ? isHovered
              ? 1.08
              : 0.96
            : isFrontHero
            ? heroScale
            : 0.76 + frontness * 0.2;

        node.currentLift += (targetLift - node.currentLift) * scaleDamp;
        node.currentScale += (targetScale - node.currentScale) * scaleDamp;

        const r = SPHERE_RADIUS + node.currentLift;
        spherePos.copy(tmpNormal).multiplyScalar(r);

        dummy.position.copy(spherePos);
        lookTarget.copy(spherePos).multiplyScalar(2);
        dummy.lookAt(lookTarget);

        node.mesh.position.lerpVectors(spherePos, node.canvasPos, s.morph);
        node.mesh.quaternion.slerpQuaternions(dummy.quaternion, canvasQuat, s.morph);
        node.mesh.scale.set(
          node.cardW * node.currentScale,
          node.cardH * node.currentScale,
          1
        );

        const u = node.mat.uniforms;
        u.uCurvature.value = 1 - s.morph;
        u.uBend.value = s.bend * (1 - s.morph * 0.7);
        u.uChroma.value = Math.min(1, Math.abs(s.bend) * 0.8);
        u.uHover.value += ((isHovered ? 1 : 0) - u.uHover.value) * scaleDamp;

        const targetBright =
          s.morph > 0.5 ? (isHovered ? 1.05 : 0.86) : isFrontHero ? 1.0 : frontness * 0.82;
        const targetOpacity =
          s.morph > 0.5
            ? 0.96
            : isFrontHero
            ? 1.0
            : THREE.MathUtils.smoothstep(tmpNormal.z, -0.25, 0.55) * 0.86;

        u.uBright.value += (targetBright - u.uBright.value) * scaleDamp;
        u.uOpacity.value += (targetOpacity - u.uOpacity.value) * scaleDamp;
      }

      renderer.render(scene, camera);
      rafId = requestAnimationFrame(animate);
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      ambientAudio.updateDragVelocity(0, 0);
      notifyCursor('', false);
      container.removeEventListener('pointerdown', onPointerDown);
      container.removeEventListener('pointerleave', onPointerLeave);
      container.removeEventListener('wheel', onWheel);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      document.removeEventListener('mouseleave', onPointerLeave);
      window.removeEventListener('resize', onResize);
      renderer.dispose();
      renderer.forceContextLoss();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [onOpenWork]);

  const current = PROJECTS[activeIndex];

  const bentoItems = useMemo(
    () =>
      PROJECTS.map((p, idx) => {
        const spanCfg = BENTO_SPANS[idx] || { colSpan: 1, rowSpan: 1 };
        return {
          id: p.id,
          title: p.title,
          description: p.tools,
          image: p.image,
          colSpan: spanCfg.colSpan,
          rowSpan: spanCfg.rowSpan,
          project: p,
        };
      }),
    []
  );

  return (
    <section
      className={`hero-cinema hero-3d-stage ${mode === 'canvas' ? 'is-canvas-mode' : ''}`}
      aria-label="三维球形作品画廊"
    >
      {/* 4 Cinema Viewfinder Corner Brackets */}
      <div className="vf-frame" aria-hidden="true">
        <span className="vf-corner vf-tl" />
        <span className="vf-corner vf-tr" />
        <span className="vf-corner vf-bl" />
        <span className="vf-corner vf-br" />
      </div>

      {/* React Bits Galaxy WebGL2 Background exclusively behind the 3D Sphere / Canvas Gallery */}
      <div
        className="hero-galaxy-bg"
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          zIndex: 0,
          pointerEvents: 'none',
        }}
      >
        <Galaxy
          style={{ width: '100%', height: '100%' }}
          density={1}
          glowIntensity={0.35}
          flareIntensity={1}
          starSpeed={0.5}
          rotationSpeed={0.08}
          twinkleIntensity={0.35}
          mouseRepulsion
          clickWarp
          transparent={false}
          backgroundColor="#050506"
        />
      </div>

      {/* Pure Full-Viewport True GLSL 3D Sphere Stage */}
      <div
        ref={mountRef}
        className={`hero-three-mount ${mode === 'canvas' ? 'is-hidden' : ''}`}
        data-webgl-gallery="ready"
        data-hover-title=""
      />

      {/* Canvas Mode: Unique 12-Work React Bits MagicBento Mosaic (zero duplicates) */}
      {mode === 'canvas' && (
        <div className="hero-bento-stage">
          <div className="hero-bento-inner">
            <MagicBento
              items={bentoItems}
              columns={4}
              rowHeight={225}
              gap={12}
              radius={10}
              theme="dark"
              glowColor="#f2f0eb"
              enableBorderGlow={true}
              enableSpotlight={true}
              spotlightRadius={300}
              clickEffect={true}
              enableStars={true}
              particleCount={34}
              enableTilt={true}
              enableMagnetism={true}
              onItemHover={(_, idx) => {
                if (idx !== activeIndex) {
                  setActiveIndex(idx);
                  ambientAudio.playCue('card-focus');
                }
              }}
              onItemClick={(item) => {
                if (item?.project) {
                  ambientAudio.playCue('work-open');
                  onOpenWork(item.project);
                }
              }}
            />
          </div>
        </div>
      )}

      {/* Subtle Warm Crimson Glow Reflection Behind Bottom Dock */}
      <div className="dock-horizon-glow" aria-hidden="true" />

      {/* Centered Compact Bottom Floating HUD Dock */}
      <div className="hero-dock-wrap">
        {dropdownOpen && (
          <div className="dock-dropdown" role="menu">
            {PROJECTS.map((p, idx) => (
              <button
                key={p.id}
                type="button"
                className={`dock-dropdown-item ${idx === activeIndex ? 'is-active' : ''}`}
                onClick={() => jumpToProject(idx)}
              >
                <span className="tabular-nums dock-dd-num">{p.index}</span>
                <span className="dock-dd-title">{p.title}</span>
                <span className="dock-dd-filter">{p.filter}</span>
              </button>
            ))}
          </div>
        )}

        <div className="hero-dock">
          <button
            type="button"
            className="dock-active-work dock-work-btn"
            data-cursor="view"
            onClick={() => {
              ambientAudio.playCue('work-open');
              onOpenWork(current);
            }}
            title="点击查看作品详情"
          >
            <img src={current.image} alt={current.title} className="dock-thumb" />
            <div className="dock-meta">
              <div className="dock-title">{current.title}</div>
              <div className="dock-sub">
                <span className="dock-dot" />
                <span className="dock-role">{current.filter}</span>
                <span>·</span>
                <span>{current.tools}</span>
              </div>
            </div>
            <ArrowUpRight size={14} color="var(--gallery-muted)" style={{ flexShrink: 0 }} />
          </button>

          <span className="pill-nav-divider" aria-hidden="true" />

          <div className="dock-controls">
            <button
              type="button"
              className="dock-index-btn tabular-nums"
              onClick={() => {
                ambientAudio.playCue('index-step');
                setDropdownOpen((o) => !o);
              }}
              aria-expanded={dropdownOpen}
            >
              {String(activeIndex + 1).padStart(2, '0')} / {String(PROJECTS.length).padStart(2, '0')}
              <ChevronDown size={12} />
            </button>

            <div className="dock-switcher" role="tablist" aria-label="切换画廊视图">
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'sphere'}
                className={`dock-pill-btn ${mode === 'sphere' ? 'is-active' : ''}`}
                onClick={() => handleModeSwitch('sphere')}
              >
                球形
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'canvas'}
                className={`dock-pill-btn ${mode === 'canvas' ? 'is-active' : ''}`}
                onClick={() => handleModeSwitch('canvas')}
              >
                画布
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
