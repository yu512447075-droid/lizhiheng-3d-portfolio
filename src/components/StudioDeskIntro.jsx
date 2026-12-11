import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { PROFILE, PROJECTS } from '../data/portfolioData';
import { ambientAudio } from '../utils/ambientAudio';

function createRoundedBoxGeometry(width, height, depth, radius = 0.06, smoothness = 6) {
  const shape = new THREE.Shape();
  const x = -width / 2;
  const y = -height / 2;
  shape.moveTo(x + radius, y);
  shape.lineTo(x + width - radius, y);
  shape.quadraticCurveTo(x + width, y, x + width, y + radius);
  shape.lineTo(x + width, y + height - radius);
  shape.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
  shape.lineTo(x + radius, y + height);
  shape.quadraticCurveTo(x, y + height, x, y + height - radius);
  shape.lineTo(x, y + radius);
  shape.quadraticCurveTo(x, y, x + radius, y);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelSegments: 3,
    steps: 1,
    bevelSize: 0.015,
    bevelThickness: 0.015,
    curveSegments: smoothness,
  });
  geo.center();
  return geo;
}

function createWalnutTexture(baseHex = '#523c2e') {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 512;
  const ctx = c.getContext('2d');
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 1024, 512);
  for (let i = 0; i < 280; i++) {
    const y = Math.random() * 512;
    const h = 1 + Math.random() * 3.5;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(26, 16, 10, 0.22)' : 'rgba(130, 96, 70, 0.14)';
    ctx.fillRect(0, y, 1024, h);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 1.2);
  return tex;
}

function createWallCalendarTexture() {
  const c = document.createElement('canvas');
  c.width = 360;
  c.height = 480;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#ece6db';
  ctx.fillRect(0, 0, 360, 480);

  // Subtle warm illustration header
  ctx.fillStyle = '#d95432';
  ctx.beginPath();
  ctx.moveTo(220, 130);
  ctx.lineTo(270, 88);
  ctx.lineTo(320, 130);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#f5f1ea';
  ctx.fillRect(236, 130, 68, 52);
  ctx.strokeStyle = '#332f2c';
  ctx.lineWidth = 4;
  ctx.strokeRect(236, 130, 68, 52);

  // Minimalist sketch lines on left
  ctx.fillStyle = '#3c3936';
  ctx.font = '600 28px sans-serif';
  ctx.fillText('12', 28, 54);
  ctx.fillStyle = '#8b8378';
  ctx.font = '500 13px sans-serif';
  ctx.fillText('DECEMBER', 68, 48);

  // Clean calendar date grid
  ctx.strokeStyle = '#d2c9bc';
  ctx.lineWidth = 1.5;
  for (let r = 0; r < 5; r++) {
    for (let col = 0; col < 7; col++) {
      ctx.strokeRect(24 + col * 44, 224 + r * 44, 44, 44);
    }
  }
  ctx.fillStyle = '#3a3632';
  ctx.font = '500 14px monospace';
  for (let d = 1; d <= 31; d++) {
    const r = Math.floor((d - 1) / 7);
    const col = (d - 1) % 7;
    if (d === 11) {
      ctx.fillStyle = '#d9462b';
      ctx.fillRect(28 + col * 44, 228 + r * 44, 36, 36);
      ctx.fillStyle = '#fff';
    } else {
      ctx.fillStyle = '#47423c';
    }
    ctx.fillText(String(d), 36 + col * 44, 250 + r * 44);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createCheckeredPotTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 128;
  const ctx = c.getContext('2d');
  const s = 32;
  for (let y = 0; y < 4; y++) {
    for (let x = 0; x < 8; x++) {
      ctx.fillStyle = (x + y) % 2 === 0 ? '#ebe4d6' : '#1f1d1b';
      ctx.fillRect(x * s, y * s, s, s);
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createDeskCardTexture() {
  const c = document.createElement('canvas');
  c.width = 200;
  c.height = 280;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#f2ebe0';
  ctx.fillRect(0, 0, 200, 280);
  ctx.fillStyle = '#c85b35';
  ctx.fillRect(24, 26, 62, 6);
  ctx.fillStyle = '#6d655b';
  for (let i = 0; i < 8; i++) {
    ctx.fillRect(24, 58 + i * 24, 110 + ((i * 37) % 45), 4);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// Button hitboxes in Monitor Canvas space (1600 x 900)
const BTN_SOUND = { x: 108, y: 556, w: 212, h: 68 };
const BTN_MUTE = { x: 344, y: 556, w: 212, h: 68 };

export default function StudioDeskIntro({ onEnter }) {
  const mountRef = useRef(null);
  const [exiting, setExiting] = useState(false);
  const [hoveredTarget, setHoveredTarget] = useState(null);
  const hoveredRef = useRef(null);

  const triggerEnter = (withSound) => {
    if (exiting) return;
    setExiting(true);
    setTimeout(() => {
      onEnter(withSound);
    }, 520);
  };

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#1d1714');
    scene.fog = new THREE.Fog('#1d1714', 12, 26);

    const aspect = container.clientWidth / container.clientHeight;
    const getCamZ = (a) => (a < 1.38 ? 7.35 * (1.4 / Math.max(a, 0.85)) : 7.35);
    const camera = new THREE.PerspectiveCamera(38, aspect, 0.1, 50);
    camera.position.set(0, 2.38, getCamZ(aspect));
    camera.lookAt(0, 1.55, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.18;
    container.appendChild(renderer.domElement);

    // ======================================================================
    // COZY SUNSET-AMBER STUDIO LIGHTING (inspired by 下载 (3).jpg)
    // ======================================================================
    const hemiLight = new THREE.HemisphereLight('#f2e6d8', '#33241c', 0.95);
    scene.add(hemiLight);

    const frontFill = new THREE.DirectionalLight('#fff2e4', 1.05);
    frontFill.position.set(-2.2, 5.2, 5.6);
    frontFill.castShadow = true;
    frontFill.shadow.mapSize.set(2048, 2048);
    frontFill.shadow.camera.left = -6.5;
    frontFill.shadow.camera.right = 6.5;
    frontFill.shadow.camera.top = 6.0;
    frontFill.shadow.camera.bottom = -2.5;
    frontFill.shadow.bias = -0.0005;
    scene.add(frontFill);

    // Signature warm sunset-coral bias glow behind the monitor illuminating the wall & shelves
    const sunsetBiasLight = new THREE.PointLight('#ff6630', 16.5, 9.0, 1.5);
    sunsetBiasLight.position.set(0, 1.95, -0.78);
    scene.add(sunsetBiasLight);

    // Warm golden glow from the milk-glass mushroom lamp on the upper shelf
    const mushroomLight = new THREE.PointLight('#ffca7a', 9.0, 6.0, 1.6);
    mushroomLight.position.set(0.32, 4.18, -0.82);
    scene.add(mushroomLight);

    // Focused warm pool from the right-rear architect desk lamp over right speaker & desk
    const deskLampLight = new THREE.PointLight('#ffad5c', 11.5, 7.5, 1.5);
    deskLampLight.position.set(2.05, 2.02, -0.25);
    deskLampLight.castShadow = true;
    deskLampLight.shadow.mapSize.set(1024, 1024);
    scene.add(deskLampLight);

    // ======================================================================
    // MATERIALS
    // ======================================================================
    const wallMat = new THREE.MeshStandardMaterial({
      color: '#d8cfc2',
      roughness: 0.9,
      metalness: 0.02,
    });
    const walnutTex = createWalnutTexture('#553d2e');
    const walnutDeskMat = new THREE.MeshStandardMaterial({
      map: walnutTex,
      roughness: 0.58,
      metalness: 0.06,
    });
    const walnutShelfMat = new THREE.MeshStandardMaterial({
      map: createWalnutTexture('#634634'),
      roughness: 0.62,
      metalness: 0.05,
    });
    const deskMatMaterial = new THREE.MeshStandardMaterial({
      color: '#231e1b',
      roughness: 0.9,
      metalness: 0.03,
    });
    const matteBlackMat = new THREE.MeshStandardMaterial({
      color: '#1c1b1a',
      roughness: 0.48,
      metalness: 0.28,
    });
    const aluminumMat = new THREE.MeshStandardMaterial({
      color: '#aba59c',
      roughness: 0.32,
      metalness: 0.78,
    });
    const brassMat = new THREE.MeshStandardMaterial({
      color: '#cfa062',
      roughness: 0.3,
      metalness: 0.85,
    });
    const terracottaMat = new THREE.MeshStandardMaterial({
      color: '#d45a38',
      roughness: 0.65,
      metalness: 0.05,
    });
    const leafDarkMat = new THREE.MeshStandardMaterial({
      color: '#2d4726',
      roughness: 0.72,
    });
    const leafBrightMat = new THREE.MeshStandardMaterial({
      color: '#486b35',
      roughness: 0.68,
    });
    const creamMat = new THREE.MeshStandardMaterial({
      color: '#ece6da',
      roughness: 0.42,
    });
    const keyDarkMat = new THREE.MeshStandardMaterial({
      color: '#282625',
      roughness: 0.5,
    });
    const keyAccentMat = new THREE.MeshStandardMaterial({
      color: '#d9462b',
      roughness: 0.38,
    });

    // ======================================================================
    // ROOM WALLS, WALNUT DESK & MONITOR RISER SHELF (ZERO CLIPPING)
    // ======================================================================
    const backWall = new THREE.Mesh(new THREE.PlaneGeometry(18, 11), wallMat);
    backWall.position.set(0, 4.4, -1.25);
    backWall.receiveShadow = true;
    scene.add(backWall);

    // Main Walnut Desk (y top = 0.0)
    const desk = new THREE.Mesh(new THREE.BoxGeometry(10.8, 0.22, 4.2), walnutDeskMat);
    desk.position.set(0, -0.11, 0.75);
    desk.receiveShadow = true;
    scene.add(desk);

    // Flat Dark-Espresso Desk Mat (x: -2.05..+2.05, z: 0.45..1.85 -> clean room on right!)
    const deskMat = new THREE.Mesh(
      createRoundedBoxGeometry(4.1, 1.38, 0.012, 0.07, 4),
      deskMatMaterial
    );
    deskMat.rotation.x = Math.PI / 2;
    deskMat.position.set(0, 0.012, 1.16);
    deskMat.receiveShadow = true;
    scene.add(deskMat);

    // Full-Width Walnut Monitor Riser Shelf (top y = 0.34, z: -0.92..-0.08)
    const riserTop = new THREE.Mesh(new THREE.BoxGeometry(5.9, 0.06, 0.86), walnutShelfMat);
    riserTop.position.set(0, 0.31, -0.48);
    riserTop.castShadow = true;
    riserTop.receiveShadow = true;
    scene.add(riserTop);

    [-2.72, 2.72].forEach((lx) => {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.28, 0.76), matteBlackMat);
      leg.position.set(lx, 0.14, -0.48);
      leg.castShadow = true;
      scene.add(leg);
    });
    // Subtle dark recessed sub-shelf tray under riser
    const riserSub = new THREE.Mesh(new THREE.BoxGeometry(5.36, 0.025, 0.62), matteBlackMat);
    riserSub.position.set(0, 0.09, -0.52);
    scene.add(riserSub);

    // ======================================================================
    // CENTER STUDIO MONITOR (sitting cleanly on Monitor Riser at y = 0.34)
    // ======================================================================
    const monitorGroup = new THREE.Group();
    const bezel = new THREE.Mesh(
      createRoundedBoxGeometry(2.96, 1.76, 0.09, 0.055, 6),
      matteBlackMat
    );
    bezel.position.set(0, 1.56, -0.46);
    bezel.castShadow = true;
    monitorGroup.add(bezel);

    // Top Screenbar Light + Webcam (exact detail from 下载 (3).jpg!)
    const screenbar = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 2.15, 16), matteBlackMat);
    screenbar.rotation.z = Math.PI / 2;
    screenbar.position.set(0, 2.47, -0.39);
    monitorGroup.add(screenbar);
    const webcam = new THREE.Mesh(createRoundedBoxGeometry(0.32, 0.1, 0.12, 0.025, 4), matteBlackMat);
    webcam.position.set(0, 2.52, -0.42);
    monitorGroup.add(webcam);

    // Monitor Stand resting cleanly on Riser top (y = 0.34)
    const standNeck = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.44, 0.08), matteBlackMat);
    standNeck.position.set(0, 0.56, -0.52);
    monitorGroup.add(standNeck);
    const standFoot = new THREE.Mesh(
      createRoundedBoxGeometry(0.92, 0.44, 0.035, 0.04, 4),
      matteBlackMat
    );
    standFoot.rotation.x = Math.PI / 2;
    standFoot.position.set(0, 0.365, -0.46);
    monitorGroup.add(standFoot);

    // Live Monitor Screen Canvas (YuGeneral. + clickable 有声进入 / 静音进入)
    const screenCanvas = document.createElement('canvas');
    screenCanvas.width = 1600;
    screenCanvas.height = 900;
    const sctx = screenCanvas.getContext('2d');

    const previewImgs = PROJECTS.slice(0, 4).map((p) => {
      const img = new Image();
      img.src = p.image;
      return img;
    });

    const drawRoundRect = (ctx, x, y, w, h, r) => {
      ctx.beginPath();
      ctx.moveTo(x + r, y);
      ctx.lineTo(x + w - r, y);
      ctx.quadraticCurveTo(x + w, y, x + w, y + r);
      ctx.lineTo(x + w, y + h - r);
      ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
      ctx.lineTo(x + r, y + h);
      ctx.quadraticCurveTo(x, y + h, x, y + h - r);
      ctx.lineTo(x, y + r);
      ctx.quadraticCurveTo(x, y, x + r, y);
      ctx.closePath();
    };

    const drawMonitorScreen = (elapsed) => {
      sctx.fillStyle = '#080706';
      sctx.fillRect(0, 0, 1600, 900);

      const reelIdx = Math.floor(elapsed / 3500) % previewImgs.length;
      sctx.fillStyle = '#9a968e';
      sctx.font = '500 22px "JetBrains Mono", monospace';
      sctx.textAlign = 'left';
      sctx.fillText(`REEL 0${reelIdx + 1} / 04  ·  3D VISUAL & AIGC`, 108, 114);

      sctx.textAlign = 'right';
      sctx.fillStyle = '#d4d0c7';
      sctx.font = '500 24px "Noto Sans SC", sans-serif';
      sctx.fillText('声音可切换', 1492, 114);

      sctx.fillStyle = 'rgba(242, 240, 235, 0.14)';
      sctx.fillRect(108, 140, 1384, 2);

      // Brand wordmark: YuGeneral.
      sctx.textAlign = 'left';
      sctx.fillStyle = '#f5f2ec';
      sctx.font = '800 106px "Darker Grotesque", sans-serif';
      sctx.fillText(PROFILE.wordmark, 108, 418);
      const tw = sctx.measureText(PROFILE.wordmark).width;
      sctx.fillStyle = '#e12b2b';
      sctx.beginPath();
      sctx.arc(108 + tw + 14, 408, 10, 0, Math.PI * 2);
      sctx.fill();

      sctx.fillStyle = '#a29c94';
      sctx.font = '400 30px "Noto Sans SC", sans-serif';
      sctx.fillText('李治衡 · 3D 设计师 / Blender / AIGC', 108, 482);

      // Button 1: 有声进入
      const soundHot = hoveredRef.current === 'sound';
      drawRoundRect(sctx, BTN_SOUND.x, BTN_SOUND.y, BTN_SOUND.w, BTN_SOUND.h, 12);
      sctx.fillStyle = soundHot ? '#e12b2b' : '#f2f0eb';
      sctx.fill();
      sctx.fillStyle = soundHot ? '#f2f0eb' : '#090807';
      sctx.font = '600 28px "Noto Sans SC", sans-serif';
      sctx.textAlign = 'center';
      sctx.fillText('有声进入', BTN_SOUND.x + BTN_SOUND.w / 2, BTN_SOUND.y + 44);

      // Button 2: 静音进入
      const muteHot = hoveredRef.current === 'mute';
      drawRoundRect(sctx, BTN_MUTE.x, BTN_MUTE.y, BTN_MUTE.w, BTN_MUTE.h, 12);
      sctx.fillStyle = muteHot ? 'rgba(242, 240, 235, 0.16)' : 'rgba(242, 240, 235, 0.04)';
      sctx.fill();
      sctx.strokeStyle = muteHot ? '#f2f0eb' : 'rgba(242, 240, 235, 0.36)';
      sctx.lineWidth = 2.5;
      sctx.stroke();
      sctx.fillStyle = '#f2f0eb';
      sctx.fillText('静音进入', BTN_MUTE.x + BTN_MUTE.w / 2, BTN_MUTE.y + 44);

      // Right 3D Render Reel Frame
      const rx = 740;
      const ry = 186;
      const rw = 752;
      const rh = 456;
      const activeImg = previewImgs[reelIdx];
      sctx.save();
      drawRoundRect(sctx, rx, ry, rw, rh, 8);
      sctx.clip();
      if (activeImg && activeImg.complete && activeImg.naturalWidth > 0) {
        const scale = Math.max(rw / activeImg.naturalWidth, rh / activeImg.naturalHeight);
        const dw = activeImg.naturalWidth * scale;
        const dh = activeImg.naturalHeight * scale;
        sctx.drawImage(activeImg, rx + (rw - dw) / 2, ry + (rh - dh) / 2, dw, dh);
      } else {
        sctx.fillStyle = '#181614';
        sctx.fillRect(rx, ry, rw, rh);
      }
      sctx.restore();
      sctx.strokeStyle = 'rgba(242, 240, 235, 0.16)';
      sctx.lineWidth = 2;
      sctx.strokeRect(rx, ry, rw, rh);

      // Timecode & bottom red timeline
      const secs = Math.floor(elapsed / 1000);
      const frames = Math.floor((elapsed % 1000) / 41);
      sctx.textAlign = 'right';
      sctx.fillStyle = '#8c8a85';
      sctx.font = '500 22px "JetBrains Mono", monospace';
      sctx.fillText(
        `00:00:${String(secs % 60).padStart(2, '0')}:${String(frames).padStart(2, '0')}`,
        1492,
        682
      );

      sctx.fillStyle = 'rgba(242, 240, 235, 0.16)';
      sctx.fillRect(108, 764, 1384, 3);
      const px = 108 + ((elapsed * 0.065) % 1384);
      sctx.fillStyle = '#e12b2b';
      sctx.fillRect(108, 764, px - 108, 3);
      sctx.fillRect(px - 3, 744, 6, 40);
    };

    const screenTexture = new THREE.CanvasTexture(screenCanvas);
    screenTexture.colorSpace = THREE.SRGBColorSpace;
    screenTexture.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    const screenPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(2.78, 1.56),
      new THREE.MeshBasicMaterial({ map: screenTexture })
    );
    screenPlane.position.set(0, 1.56, -0.398);
    monitorGroup.add(screenPlane);
    scene.add(monitorGroup);

    // ======================================================================
    // WOOD-SIDED BOOKSHELF SPEAKERS ON MONITOR RISER (exact Edifier look!)
    // ======================================================================
    const buildWoodSpeaker = (xPos, rotY) => {
      const grp = new THREE.Group();
      const woodShell = new THREE.Mesh(new THREE.BoxGeometry(0.76, 1.12, 0.66), walnutShelfMat);
      woodShell.position.y = 0.56;
      woodShell.castShadow = true;
      woodShell.receiveShadow = true;
      grp.add(woodShell);

      const baffle = new THREE.Mesh(
        new THREE.BoxGeometry(0.68, 1.04, 0.04),
        new THREE.MeshStandardMaterial({ color: '#262524', roughness: 0.6 })
      );
      baffle.position.set(0, 0.56, 0.32);
      grp.add(baffle);

      // Woofer + Aluminum trim ring
      const woofer = new THREE.Mesh(
        new THREE.CylinderGeometry(0.21, 0.13, 0.06, 32),
        matteBlackMat
      );
      woofer.rotation.x = Math.PI / 2;
      woofer.position.set(0, 0.37, 0.33);
      grp.add(woofer);
      const wooferRim = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.016, 12, 32), aluminumMat);
      wooferRim.position.set(0, 0.37, 0.35);
      grp.add(wooferRim);

      // Tweeter
      const tweeter = new THREE.Mesh(new THREE.SphereGeometry(0.075, 16, 14), matteBlackMat);
      tweeter.position.set(0, 0.84, 0.33);
      grp.add(tweeter);
      const tweeterRim = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.012, 12, 28), aluminumMat);
      tweeterRim.position.set(0, 0.84, 0.35);
      grp.add(tweeterRim);

      grp.position.set(xPos, 0.34, -0.44);
      grp.rotation.y = rotY;
      scene.add(grp);
      return grp;
    };
    buildWoodSpeaker(-2.28, 0.14);
    buildWoodSpeaker(2.04, -0.14);

    // Helper: Lush Potted Plant Builder
    const buildPottedPlant = (potMat, potR, potH, leafCount, scale = 1, trailing = false) => {
      const grp = new THREE.Group();
      const pot = new THREE.Mesh(
        new THREE.CylinderGeometry(potR, potR * 0.82, potH, 24),
        potMat
      );
      pot.position.y = potH / 2;
      pot.castShadow = true;
      grp.add(pot);

      const soil = new THREE.Mesh(
        new THREE.CylinderGeometry(potR * 0.88, potR * 0.88, 0.02, 20),
        new THREE.MeshStandardMaterial({ color: '#2b2019', roughness: 0.95 })
      );
      soil.position.y = potH - 0.01;
      grp.add(soil);

      const leafGeo = new THREE.SphereGeometry(0.11 * scale, 10, 8);
      for (let i = 0; i < leafCount; i++) {
        const a = (i / leafCount) * Math.PI * 2 + (i % 3) * 0.3;
        const r = (0.08 + Math.random() * 0.24) * scale;
        const h = trailing
          ? potH + (Math.random() - 0.38) * 0.42 * scale
          : potH + 0.04 + Math.random() * 0.26 * scale;
        const leaf = new THREE.Mesh(leafGeo, i % 2 === 0 ? leafDarkMat : leafBrightMat);
        leaf.scale.set(1.25, 0.42, 0.82);
        leaf.position.set(Math.cos(a) * r, h, Math.sin(a) * r);
        leaf.rotation.set((Math.random() - 0.5) * 0.9, a, (Math.random() - 0.5) * 0.8);
        leaf.castShadow = true;
        grp.add(leaf);
      }
      return grp;
    };

    // Trailing green plant cleanly on top of left speaker (y = 0.34 + 1.12 = 1.46)
    const leftSpeakerPlant = buildPottedPlant(matteBlackMat, 0.2, 0.24, 22, 1.15, true);
    leftSpeakerPlant.position.set(-2.28, 1.46, -0.44);
    scene.add(leftSpeakerPlant);

    // Warm terracotta pot cleanly on top of right speaker
    const rightSpeakerPot = buildPottedPlant(terracottaMat, 0.21, 0.26, 12, 0.72, false);
    rightSpeakerPot.position.set(2.04, 1.46, -0.44);
    scene.add(rightSpeakerPot);

    // Vintage Black Rangefinder Camera on riser shelf between left speaker & monitor
    const camGroup = new THREE.Group();
    const camBody = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.28, 0.16), matteBlackMat);
    camBody.position.y = 0.14;
    camBody.castShadow = true;
    camGroup.add(camBody);
    const camTop = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.06, 0.16), aluminumMat);
    camTop.position.y = 0.28;
    camGroup.add(camTop);
    const camLens = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.11, 0.14, 24), matteBlackMat);
    camLens.rotation.x = Math.PI / 2;
    camLens.position.set(0.03, 0.14, 0.12);
    camGroup.add(camLens);
    const camLensRing = new THREE.Mesh(new THREE.TorusGeometry(0.095, 0.01, 10, 24), aluminumMat);
    camLensRing.position.set(0.03, 0.14, 0.19);
    camGroup.add(camLensRing);
    camGroup.position.set(-1.58, 0.34, -0.28);
    camGroup.rotation.y = 0.18;
    scene.add(camGroup);

    // ======================================================================
    // PROPERLY BUILT ARCHITECT DESK LAMP (positioned cleanly at RIGHT-REAR!)
    // ======================================================================
    const lampGroup = new THREE.Group();
    const lampBase = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.26, 0.05, 32), matteBlackMat);
    lampBase.position.y = 0.025;
    lampBase.castShadow = true;
    lampGroup.add(lampBase);

    const lowerPost = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.024, 1.38, 16), matteBlackMat);
    lowerPost.position.set(0.02, 0.72, 0);
    lowerPost.rotation.z = 0.05;
    lampGroup.add(lowerPost);

    // Brass knuckle joint
    const joint = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.09, 20), brassMat);
    joint.rotation.x = Math.PI / 2;
    joint.position.set(-0.02, 1.42, 0);
    lampGroup.add(joint);

    const upperArm = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.72, 16), matteBlackMat);
    upperArm.position.set(-0.28, 1.66, 0.04);
    upperArm.rotation.z = 0.85;
    lampGroup.add(upperArm);

    const brassNeck = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.14, 20), brassMat);
    brassNeck.position.set(-0.58, 1.88, 0.06);
    lampGroup.add(brassNeck);

    // Classic dome shade (exact silhouette from 下载 (3).jpg!)
    const domeGeo = new THREE.SphereGeometry(0.34, 32, 20, 0, Math.PI * 2, 0, Math.PI * 0.56);
    const domeOuter = new THREE.Mesh(
      domeGeo,
      new THREE.MeshStandardMaterial({ color: '#1b1a19', roughness: 0.35, metalness: 0.42 })
    );
    domeOuter.position.set(-0.58, 1.56, 0.06);
    domeOuter.castShadow = true;
    lampGroup.add(domeOuter);

    const domeInner = new THREE.Mesh(
      new THREE.SphereGeometry(0.325, 32, 16, 0, Math.PI * 2, 0, Math.PI * 0.55),
      new THREE.MeshBasicMaterial({ color: '#ffdfaa', side: THREE.BackSide })
    );
    domeInner.position.copy(domeOuter.position);
    lampGroup.add(domeInner);

    const lampBulb = new THREE.Mesh(
      new THREE.SphereGeometry(0.09, 16, 16),
      new THREE.MeshBasicMaterial({ color: '#fff7df' })
    );
    lampBulb.position.set(-0.58, 1.72, 0.06);
    lampGroup.add(lampBulb);

    // Placed far right-back cleanly behind right speaker (y = 0.34 on riser right end)
    lampGroup.position.set(2.68, 0.34, -0.58);
    scene.add(lampGroup);

    // ======================================================================
    // CLEAN, REALISTIC DESK PROPS (ZERO CLIPPING!)
    // ======================================================================
    // 1. Silver-Aluminum Framed Mechanical Keyboard (centered on desk mat)
    const kbGroup = new THREE.Group();
    const kbFrame = new THREE.Mesh(new THREE.BoxGeometry(2.04, 0.085, 0.7), aluminumMat);
    kbFrame.castShadow = true;
    kbFrame.receiveShadow = true;
    kbGroup.add(kbFrame);

    const kbPlate = new THREE.Mesh(new THREE.BoxGeometry(1.96, 0.02, 0.62), matteBlackMat);
    kbPlate.position.y = 0.045;
    kbGroup.add(kbPlate);

    const keyGeo = new THREE.BoxGeometry(0.105, 0.048, 0.105);
    for (let r = 0; r < 5; r++) {
      for (let c = 0; c < 14; c++) {
        if (r === 4 && c >= 4 && c <= 8) continue;
        const isAccent = r === 0 && c === 0;
        const isLight = c >= 1 && c <= 11 && r >= 1 && r <= 3;
        const mat = isAccent ? keyAccentMat : isLight ? keyDarkMat : matteBlackMat;
        const key = new THREE.Mesh(keyGeo, mat);
        key.position.set(-0.88 + c * 0.135, 0.068, -0.24 + r * 0.125);
        key.castShadow = true;
        kbGroup.add(key);
      }
    }
    const spacebar = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.048, 0.105), keyDarkMat);
    spacebar.position.set(-0.06, 0.068, -0.24 + 4 * 0.125);
    kbGroup.add(spacebar);

    kbGroup.position.set(-0.12, 0.062, 1.38);
    kbGroup.rotation.x = 0.1;
    scene.add(kbGroup);

    // 2. REAL SCULPTED ERGONOMIC WIRELESS MOUSE (palm arch + button seam + metallic scroll wheel!)
    const mouseGroup = new THREE.Group();
    const mouseMat = new THREE.MeshStandardMaterial({
      color: '#222120',
      roughness: 0.42,
      metalness: 0.18,
    });
    // Base footprint pad
    const mouseBase = new THREE.Mesh(
      createRoundedBoxGeometry(0.26, 0.44, 0.02, 0.1, 8),
      matteBlackMat
    );
    mouseBase.rotation.x = Math.PI / 2;
    mouseBase.position.y = 0.015;
    mouseGroup.add(mouseBase);

    // Sculpted palm hump (rear half) + gentle tapered click front (front half)
    const mouseBodyGeo = new THREE.SphereGeometry(0.14, 28, 20, 0, Math.PI * 2, 0, Math.PI * 0.55);
    const mouseBody = new THREE.Mesh(mouseBodyGeo, mouseMat);
    mouseBody.scale.set(0.95, 0.85, 1.62);
    mouseBody.position.set(0, 0.02, 0.01);
    mouseBody.castShadow = true;
    mouseGroup.add(mouseBody);

    // Left / Right button split seam groove on front slope
    const seamLine = new THREE.Mesh(
      new THREE.BoxGeometry(0.008, 0.015, 0.18),
      new THREE.MeshStandardMaterial({ color: '#0b0a0a', roughness: 0.9 })
    );
    seamLine.position.set(0, 0.108, -0.11);
    seamLine.rotation.x = 0.38;
    mouseGroup.add(seamLine);

    // Metallic Scroll Wheel nestled cleanly in front center groove
    const scrollWheel = new THREE.Mesh(
      new THREE.CylinderGeometry(0.032, 0.032, 0.024, 20),
      aluminumMat
    );
    scrollWheel.rotation.z = Math.PI / 2;
    scrollWheel.position.set(0, 0.115, -0.1);
    mouseGroup.add(scrollWheel);

    mouseGroup.position.set(1.42, 0.018, 1.42);
    mouseGroup.rotation.y = -0.06;
    scene.add(mouseGroup);

    // 3. Small Wooden Desk Note Stand (left of keyboard on desk mat)
    const cardStand = new THREE.Group();
    const standWood = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.14, 0.24), walnutShelfMat);
    standWood.position.y = 0.07;
    standWood.castShadow = true;
    cardStand.add(standWood);
    const deskCard = new THREE.Mesh(
      new THREE.BoxGeometry(0.32, 0.44, 0.015),
      new THREE.MeshStandardMaterial({ map: createDeskCardTexture(), roughness: 0.7 })
    );
    deskCard.position.set(0, 0.28, -0.02);
    deskCard.rotation.x = -0.22;
    cardStand.add(deskCard);
    cardStand.position.set(-1.55, 0.018, 1.02);
    cardStand.rotation.y = 0.14;
    scene.add(cardStand);

    // 4. Flat Round Sage-Green Coaster (front-left on desk mat)
    const greenCoaster = new THREE.Mesh(
      new THREE.CylinderGeometry(0.18, 0.18, 0.018, 32),
      new THREE.MeshStandardMaterial({ color: '#2f6e3e', roughness: 0.75 })
    );
    greenCoaster.position.set(-1.58, 0.025, 1.54);
    scene.add(greenCoaster);

    // 5. Slim Catchall Tray + Glasses behind keyboard
    const tray = new THREE.Mesh(
      createRoundedBoxGeometry(0.95, 0.28, 0.025, 0.04, 4),
      creamMat
    );
    tray.rotation.x = Math.PI / 2;
    tray.position.set(-0.12, 0.028, 0.86);
    scene.add(tray);

    // Minimalist round eyeglasses resting on tray
    [-0.1, 0.1].forEach((gx) => {
      const lensRing = new THREE.Mesh(new THREE.TorusGeometry(0.068, 0.008, 10, 24), matteBlackMat);
      lensRing.position.set(-0.12 + gx, 0.095, 0.88);
      scene.add(lensRing);
    });

    // 6. Pen Cup with Stylized Pens/Stylus (rear-right of keyboard)
    const penCupGroup = new THREE.Group();
    const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.12, 0.32, 24), matteBlackMat);
    cup.position.y = 0.16;
    cup.castShadow = true;
    penCupGroup.add(cup);
    [
      { x: -0.04, z: 0.02, rz: 0.16, mat: aluminumMat },
      { x: 0.03, z: -0.03, rz: -0.14, mat: terracottaMat },
      { x: 0.05, z: 0.04, rz: -0.22, mat: creamMat },
      { x: -0.02, z: -0.04, rz: 0.08, mat: brassMat },
    ].forEach((p) => {
      const pen = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.48, 10), p.mat);
      pen.position.set(p.x, 0.28, p.z);
      pen.rotation.z = p.rz;
      penCupGroup.add(pen);
    });
    penCupGroup.position.set(0.95, 0.018, 0.88);
    scene.add(penCupGroup);

    // 7. Small Sticky-Note Pad (right-rear on desk mat)
    const noteBase = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.06, 0.32), walnutShelfMat);
    noteBase.position.set(1.56, 0.048, 0.92);
    scene.add(noteBase);
    const notePaper = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.03, 0.26), creamMat);
    notePaper.position.set(1.56, 0.082, 0.92);
    scene.add(notePaper);

    // 8. Upright MagSafe Phone Charging Stand (COMPLETELY OUTSIDE desk mat on right: x=2.62, ZERO clipping!)
    const standGroup = new THREE.Group();
    const msBase = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.1, 0.32), creamMat);
    msBase.position.y = 0.05;
    msBase.castShadow = true;
    standGroup.add(msBase);
    const msPhone = new THREE.Mesh(
      createRoundedBoxGeometry(0.34, 0.52, 0.03, 0.05, 4),
      terracottaMat
    );
    msPhone.position.set(0, 0.32, -0.02);
    msPhone.rotation.x = -0.3;
    msPhone.castShadow = true;
    standGroup.add(msPhone);
    const msRing = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.014, 10, 28), creamMat);
    msRing.position.set(0, 0.34, 0.01);
    msRing.rotation.x = -0.3;
    standGroup.add(msRing);
    standGroup.position.set(2.62, 0.0, 1.05);
    standGroup.rotation.y = -0.34;
    scene.add(standGroup);

    // ======================================================================
    // TWO FLOATING WALNUT WALL SHELVES + MUSHROOM LAMP + BOOKS + FRAMED ART
    // (Exact cozy warm studio wall from 下载 (3).jpg!)
    // ======================================================================
    const buildWallShelf = (x, y, width) => {
      const plank = new THREE.Mesh(new THREE.BoxGeometry(width, 0.08, 0.56), walnutShelfMat);
      plank.position.set(x, y, -0.95);
      plank.castShadow = true;
      plank.receiveShadow = true;
      scene.add(plank);

      [-width * 0.4, width * 0.4].forEach((bx) => {
        const bracket = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.28, 0.06), matteBlackMat);
        bracket.position.set(x + bx, y - 0.18, -1.16);
        scene.add(bracket);
      });
    };

    // Lower Shelf (y = 2.86, left-to-center)
    buildWallShelf(-0.72, 2.86, 4.1);
    // Upper Shelf (y = 3.92, full span)
    buildWallShelf(-0.15, 3.92, 5.2);

    // Colorful Art & Design Books stacked vertically on Lower Shelf left
    const bookColors = ['#d94e32', '#e8c468', '#ece4d6', '#3d5a45', '#c86a3d', '#2b2826', '#d68c45', '#ece4d6'];
    let bx = -2.42;
    bookColors.forEach((col, i) => {
      const bw = 0.075 + (i % 3) * 0.022;
      const bh = 0.54 + (i % 4) * 0.06;
      const book = new THREE.Mesh(
        new THREE.BoxGeometry(bw, bh, 0.42),
        new THREE.MeshStandardMaterial({ color: col, roughness: 0.7 })
      );
      book.position.set(bx + bw / 2, 2.9 + bh / 2, -0.94);
      book.castShadow = true;
      scene.add(book);
      bx += bw + 0.012;
    });

    // Sleek dark sculptural speaker / organizer on lower shelf center-left
    const shelfObj = new THREE.Mesh(
      createRoundedBoxGeometry(0.42, 0.58, 0.28, 0.16, 8),
      matteBlackMat
    );
    shelfObj.position.set(-1.12, 3.2, -0.94);
    shelfObj.castShadow = true;
    scene.add(shelfObj);

    // Mini showcase diorama box on lower shelf center
    const miniBox = new THREE.Mesh(
      new THREE.BoxGeometry(0.84, 0.48, 0.36),
      new THREE.MeshStandardMaterial({ color: '#3b3732', roughness: 0.55 })
    );
    miniBox.position.set(-0.24, 3.14, -0.94);
    scene.add(miniBox);

    // Small Potted Plant on lower shelf right
    const lowerPlant = buildPottedPlant(matteBlackMat, 0.18, 0.28, 14, 0.9, false);
    lowerPlant.position.set(0.76, 2.9, -0.94);
    scene.add(lowerPlant);

    // Wall Calendar hanging cleanly on right wall beside lower shelf
    const wallCal = new THREE.Mesh(
      new THREE.BoxGeometry(0.95, 1.24, 0.02),
      new THREE.MeshStandardMaterial({ map: createWallCalendarTexture(), roughness: 0.78 })
    );
    wallCal.position.set(2.05, 2.98, -1.22);
    scene.add(wallCal);

    // UPPER SHELF PROPS:
    // 1. Large Walnut-Framed Art Print (featuring real Fish Meow Meow IP cover!)
    const loader = new THREE.TextureLoader();
    const posterTex = loader.load('/works/ai/cover.jpg');
    posterTex.colorSpace = THREE.SRGBColorSpace;
    const posterFrame = new THREE.Mesh(new THREE.BoxGeometry(1.78, 1.32, 0.05), walnutShelfMat);
    posterFrame.position.set(-0.78, 4.64, -1.16);
    scene.add(posterFrame);
    const posterArt = new THREE.Mesh(
      new THREE.PlaneGeometry(1.64, 1.18),
      new THREE.MeshStandardMaterial({ map: posterTex, roughness: 0.65 })
    );
    posterArt.position.set(-0.78, 4.64, -1.13);
    scene.add(posterArt);

    // 2. Glowing Warm Milk-Glass Mushroom Lamp on Upper Shelf (clickable!)
    const mushroomGroup = new THREE.Group();
    const mushroomGlassMat = new THREE.MeshBasicMaterial({ color: '#ffebb8' });
    const mStem = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 0.22, 24), mushroomGlassMat);
    mStem.position.y = 0.11;
    mushroomGroup.add(mStem);
    const mCap = new THREE.Mesh(
      new THREE.SphereGeometry(0.24, 28, 18, 0, Math.PI * 2, 0, Math.PI * 0.58),
      mushroomGlassMat
    );
    mCap.position.y = 0.18;
    mushroomGroup.add(mCap);
    mushroomGroup.position.set(0.32, 3.96, -0.88);
    scene.add(mushroomGroup);

    // 3. Upper-Left Trailing Plant & Stacked Books
    const upperLeftPlant = buildPottedPlant(matteBlackMat, 0.2, 0.24, 18, 1.05, true);
    upperLeftPlant.position.set(-2.12, 3.96, -0.92);
    scene.add(upperLeftPlant);

    // 4. Upper-Right Checkered Planter + Books (signature detail from 下载 (3).jpg!)
    const checkPot = buildPottedPlant(
      new THREE.MeshStandardMaterial({ map: createCheckeredPotTexture(), roughness: 0.5 }),
      0.19,
      0.28,
      14,
      0.92,
      true
    );
    checkPot.position.set(1.88, 4.18, -0.92);
    scene.add(checkPot);
    const hBook1 = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.08, 0.44), matteBlackMat);
    hBook1.position.set(1.75, 4.0, -0.92);
    scene.add(hBook1);
    const hBook2 = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.08, 0.42), creamMat);
    hBook2.position.set(1.75, 4.08, -0.92);
    scene.add(hBook2);

    // ======================================================================
    // RAYCASTER: IN-MONITOR BUTTONS + INTERACTIVE LAMPS (DESK & MUSHROOM)
    // ======================================================================
    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2();
    const mouseTarget = { x: 0, y: 0 };
    let deskLampOn = true;
    let mushroomOn = true;

    const hitTestDesk = (clientX, clientY) => {
      const rect = container.getBoundingClientRect();
      pointerNdc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      pointerNdc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointerNdc, camera);

      const screenHits = raycaster.intersectObject(screenPlane);
      if (screenHits.length > 0 && screenHits[0].uv) {
        const cx = screenHits[0].uv.x * 1600;
        const cy = (1 - screenHits[0].uv.y) * 900;
        if (
          cx >= BTN_SOUND.x &&
          cx <= BTN_SOUND.x + BTN_SOUND.w &&
          cy >= BTN_SOUND.y &&
          cy <= BTN_SOUND.y + BTN_SOUND.h
        ) {
          return 'sound';
        }
        if (
          cx >= BTN_MUTE.x &&
          cx <= BTN_MUTE.x + BTN_MUTE.w &&
          cy >= BTN_MUTE.y &&
          cy <= BTN_MUTE.y + BTN_MUTE.h
        ) {
          return 'mute';
        }
      }

      if (raycaster.intersectObject(lampGroup, true).length > 0) return 'lamp';
      if (raycaster.intersectObject(mushroomGroup, true).length > 0) return 'mushroom';
      return null;
    };

    const onPointerMove = (e) => {
      mouseTarget.x = (e.clientX / window.innerWidth - 0.5) * 0.65;
      mouseTarget.y = (e.clientY / window.innerHeight - 0.5) * 0.3;
      const hit = hitTestDesk(e.clientX, e.clientY);
      if (hit !== hoveredRef.current) {
        hoveredRef.current = hit;
        setHoveredTarget(hit);
        if (hit) ambientAudio.playCue('card-focus');
      }
    };

    const onClick = (e) => {
      const hit = hitTestDesk(e.clientX, e.clientY);
      if (hit === 'sound') triggerEnter(true);
      else if (hit === 'mute') triggerEnter(false);
      else if (hit === 'lamp') {
        deskLampOn = !deskLampOn;
        deskLampLight.intensity = deskLampOn ? 11.5 : 0.2;
        lampBulb.visible = deskLampOn;
        domeInner.visible = deskLampOn;
        ambientAudio.playCue('confirm');
      } else if (hit === 'mushroom') {
        mushroomOn = !mushroomOn;
        mushroomLight.intensity = mushroomOn ? 9.0 : 0.2;
        mushroomGlassMat.color.set(mushroomOn ? '#ffebb8' : '#787166');
        ambientAudio.playCue('confirm');
      }
    };

    window.addEventListener('pointermove', onPointerMove);
    container.addEventListener('click', onClick);

    let targetCamZ = getCamZ(aspect);
    const onResize = () => {
      if (!container) return;
      const a = container.clientWidth / container.clientHeight;
      targetCamZ = getCamZ(a);
      camera.aspect = a;
      camera.updateProjectionMatrix();
      renderer.setSize(container.clientWidth, container.clientHeight);
    };
    window.addEventListener('resize', onResize);

    let rafId;
    const startTime = performance.now();
    const animate = (now) => {
      const elapsed = now - startTime;
      drawMonitorScreen(elapsed);
      screenTexture.needsUpdate = true;

      camera.position.x += (mouseTarget.x - camera.position.x) * 0.045;
      camera.position.y += (2.38 - mouseTarget.y - camera.position.y) * 0.045;
      camera.position.z += (targetCamZ - camera.position.z) * 0.06;
      camera.lookAt(0, 1.55, -0.15);

      renderer.render(scene, camera);
      rafId = requestAnimationFrame(animate);
    };
    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onPointerMove);
      container.removeEventListener('click', onClick);
      window.removeEventListener('resize', onResize);
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      className={`desk-intro-overlay ${exiting ? 'is-exiting' : ''}`}
      role="dialog"
      aria-label={`进入 ${PROFILE.wordmark} 3D 作品集`}
    >
      <div
        ref={mountRef}
        className="desk-intro-canvas"
        data-desk-canvas="true"
        style={{ cursor: hoveredTarget ? 'pointer' : 'default' }}
      />

      <div className="desk-skip-corner">
        <button type="button" className="desk-skip-btn" onClick={() => triggerEnter(true)}>
          有声进入
        </button>
        <button type="button" className="desk-skip-btn" onClick={() => triggerEnter(false)}>
          静音进入
        </button>
      </div>
    </div>
  );
}
