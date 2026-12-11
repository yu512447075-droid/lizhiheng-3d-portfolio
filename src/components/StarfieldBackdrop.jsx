import { useEffect, useRef } from 'react';
import * as THREE from 'three';

const STAR_VERT = /* glsl */ `
  attribute float aSize;
  attribute float aPhase;
  attribute float aSpeed;
  attribute vec3 aColor;
  attribute float aKind; // 0 = normal star, 1 = bright hero star with soft cross sparkle

  uniform float uTime;
  uniform float uPixelRatio;

  varying vec3 vColor;
  varying float vTwinkle;
  varying float vKind;

  void main() {
    vColor = aColor;
    vKind = aKind;

    // Organic dual-wave twinkling (subtle, poetic Outer Wilds star shimmer)
    float w1 = sin(uTime * aSpeed + aPhase);
    float w2 = sin(uTime * (aSpeed * 0.57) + aPhase * 2.13);
    float twinkle = 0.52 + 0.48 * (w1 * 0.65 + w2 * 0.35);
    vTwinkle = twinkle;

    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * mvPosition;

    float sizePulse = mix(0.84, 1.24, twinkle);
    gl_PointSize = aSize * sizePulse * uPixelRatio * (26.0 / max(-mvPosition.z, 1.0));
  }
`;

const STAR_FRAG = /* glsl */ `
  varying vec3 vColor;
  varying float vTwinkle;
  varying float vKind;

  void main() {
    vec2 p = gl_PointCoord - 0.5;
    float d = length(p);
    if (d > 0.5) discard;

    // Crisp bright star core + soft atmospheric halo
    float core = exp(-d * d * 36.0);
    float halo = exp(-d * d * 9.5) * 0.45;

    // Subtle 4-point diffraction sparkle on hero stars
    float crossSpark = 0.0;
    if (vKind > 0.5) {
      float ax = exp(-abs(p.y) * 28.0) * exp(-abs(p.x) * 6.5);
      float ay = exp(-abs(p.x) * 28.0) * exp(-abs(p.y) * 6.5);
      crossSpark = (ax + ay) * 0.55 * vTwinkle;
    }

    float intensity = (core + halo + crossSpark) * (0.38 + 0.62 * vTwinkle);
    vec3 col = mix(vColor, vec3(1.0), core * 0.55);

    gl_FragColor = vec4(col, clamp(intensity, 0.0, 1.0));
  }
`;

/**
 * Outer Wilds-inspired Deep Celestial Twinkling Starfield Dome (2,400 realistic stars)
 * Used as the calm slowly-rotating night sky backdrop behind Works, About, Contact & Detail.
 */
export default function StarfieldBackdrop() {
  const mountRef = useRef(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return undefined;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#040405');

    const camera = new THREE.PerspectiveCamera(
      42,
      container.clientWidth / Math.max(1, container.clientHeight),
      0.1,
      100
    );
    camera.position.set(0, 0, 10);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: 'high-performance',
    });
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    renderer.setPixelRatio(dpr);
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.06;
    container.appendChild(renderer.domElement);

    const starCount = 2400;
    const starGeo = new THREE.BufferGeometry();
    const starPos = new Float32Array(starCount * 3);
    const starSizes = new Float32Array(starCount);
    const starPhases = new Float32Array(starCount);
    const starSpeeds = new Float32Array(starCount);
    const starColors = new Float32Array(starCount * 3);
    const starKinds = new Float32Array(starCount);

    const palette = [
      new THREE.Color('#fffaf0'), // Warm white
      new THREE.Color('#f4f2ec'), // Pure starlight
      new THREE.Color('#cfe0ff'), // Pale ice-blue
      new THREE.Color('#ffdca8'), // Warm golden
      new THREE.Color('#ffbe85'), // Faint amber giant
      new THREE.Color('#b6ceff'), // Distant blue-white
    ];

    for (let i = 0; i < starCount; i++) {
      const u = Math.random();
      const v = Math.random();
      const theta = u * Math.PI * 2;
      const phi = Math.acos(2 * v - 1);
      const radius = 18 + Math.random() * 24;

      starPos[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
      starPos[i * 3 + 1] = radius * Math.cos(phi);
      starPos[i * 3 + 2] = radius * Math.sin(phi) * Math.sin(theta);

      const isHeroStar = Math.random() < 0.085;
      starKinds[i] = isHeroStar ? 1.0 : 0.0;
      starSizes[i] = isHeroStar
        ? 4.2 + Math.random() * 3.8
        : 1.3 + Math.pow(Math.random(), 2.2) * 3.0;
      starPhases[i] = Math.random() * Math.PI * 2;
      starSpeeds[i] = isHeroStar
        ? 1.1 + Math.random() * 1.4
        : 0.65 + Math.random() * 2.1;

      const rPick = Math.random();
      const c =
        rPick < 0.45
          ? palette[0]
          : rPick < 0.68
            ? palette[1]
            : rPick < 0.81
              ? palette[2]
              : rPick < 0.91
                ? palette[3]
                : rPick < 0.96
                  ? palette[4]
                  : palette[5];

      const brightness = isHeroStar ? 1.0 : 0.55 + Math.random() * 0.45;
      starColors[i * 3] = c.r * brightness;
      starColors[i * 3 + 1] = c.g * brightness;
      starColors[i * 3 + 2] = c.b * brightness;
    }

    starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
    starGeo.setAttribute('aSize', new THREE.BufferAttribute(starSizes, 1));
    starGeo.setAttribute('aPhase', new THREE.BufferAttribute(starPhases, 1));
    starGeo.setAttribute('aSpeed', new THREE.BufferAttribute(starSpeeds, 1));
    starGeo.setAttribute('aColor', new THREE.BufferAttribute(starColors, 3));
    starGeo.setAttribute('aKind', new THREE.BufferAttribute(starKinds, 1));

    const starMat = new THREE.ShaderMaterial({
      vertexShader: STAR_VERT,
      fragmentShader: STAR_FRAG,
      uniforms: {
        uTime: { value: 0 },
        uPixelRatio: { value: dpr },
      },
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    const starDome = new THREE.Points(starGeo, starMat);
    starDome.rotation.z = 0.22;
    scene.add(starDome);

    const pointer = { tx: 0, ty: 0, cx: 0, cy: 0 };
    const onPointerMove = (e) => {
      pointer.tx = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
      pointer.ty = (e.clientY / Math.max(1, window.innerHeight) - 0.5) * 2;
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth;
      const h = Math.max(1, container.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    let rafId = 0;
    const t0 = performance.now();
    const animate = (now) => {
      const elapsed = (now - t0) * 0.001;
      pointer.cx += (pointer.tx - pointer.cx) * 0.04;
      pointer.cy += (pointer.ty - pointer.cy) * 0.04;

      starMat.uniforms.uTime.value = elapsed;
      starDome.rotation.y = elapsed * 0.016 + pointer.cx * 0.06;
      starDome.rotation.x = Math.sin(elapsed * 0.012) * 0.08 + pointer.cy * 0.045;
      starDome.rotation.z = 0.22 + elapsed * 0.0055;

      renderer.render(scene, camera);
      rafId = requestAnimationFrame(animate);
    };
    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('resize', onResize);
      starGeo.dispose();
      starMat.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={mountRef}
      className="subpage-starfield-bg"
      aria-hidden="true"
      style={{
        position: 'fixed',
        inset: 0,
        width: '100%',
        height: '100%',
        zIndex: 0,
        pointerEvents: 'none',
      }}
    />
  );
}
