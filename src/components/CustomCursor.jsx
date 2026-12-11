import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, ArrowUpRight, Move, Play } from 'lucide-react';

/**
 * Exact vector replica of 提取文字 (2).png:
 * Bold line-art sparkling eye (almond eye, concentric iris with highlight bubble, 2 four-point stars)
 */
function SparklingEyeIcon() {
  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 64 64"
      fill="none"
      stroke="currentColor"
      strokeWidth="3.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      style={{ display: 'block' }}
    >
      {/* Almond eye outline with subtle upper-left stylistic break */}
      <path d="M5 36C11 26 20 20 32 20C44 20 53 26 59 36C53 46 44 52 32 52C20 52 11 46 5 36Z" />
      {/* Outer iris ring */}
      <circle cx="31.5" cy="36" r="11.5" />
      {/* Center pupil */}
      <circle cx="31" cy="36.5" r="3.4" />
      {/* Specular highlight bubble on upper-right of iris */}
      <circle cx="37.5" cy="30.5" r="4.4" fill="#f2f0eb" />
      {/* Two 4-point sparkle stars at top-right */}
      <path d="M46 8L47.8 12.2L52 14L47.8 15.8L46 20L44.2 15.8L40 14L44.2 12.2Z" />
      <path d="M56 15L57.5 18.5L61 20L57.5 21.5L56 25L54.5 21.5L51 20L54.5 18.5Z" />
    </svg>
  );
}

/**
 * Exact vector replica of 提取文字 (3).png:
 * Rounded chat bubble with bottom-left tail + classic phone handset + 3 signal arcs
 */
function ContactBubbleIcon() {
  return (
    <svg
      width="50"
      height="50"
      viewBox="0 0 64 64"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      style={{ display: 'block' }}
    >
      {/* Rounded squircle speech bubble with bottom-left tail */}
      <path d="M32 8C16.5 8 10 15.5 10 30C10 40 13.2 46.8 20 49.8V57L28.5 51.6C29.6 51.8 30.8 51.9 32 51.9C47.5 51.9 54 44.5 54 30C54 15.5 47.5 8 32 8Z" />
      {/* Curved telephone handset */}
      <path
        fill="currentColor"
        stroke="none"
        d="M23.5 18.5C21.8 18.5 20.2 20.1 20.2 22.2C20.2 31.8 28.2 40.6 38.4 41.2C40.6 41.3 42.4 39.7 42.4 37.9V35.2C42.4 33.9 41.4 32.9 40.1 32.7L36.5 32.1C35.3 31.9 34.1 32.5 33.5 33.5L32.6 34.9C29.4 33.4 27 30.8 25.7 27.6L27.1 26.7C28.1 26.1 28.7 24.9 28.5 23.7L27.9 20.4C27.7 19.3 26.7 18.5 25.5 18.5H23.5Z"
      />
      {/* 3 curved signal arcs */}
      <path d="M34 23.5C36.6 23.8 38.7 25.9 39 28.5" strokeWidth="2.6" />
      <path d="M34.5 19C39.6 19.5 43.5 23.4 44 28.5" strokeWidth="2.6" />
      <path d="M35 14.5C42.4 15.2 48 21 48.6 28.5" strokeWidth="2.6" />
    </svg>
  );
}

/**
 * Exact vector replica of the user's location-pin-on-ring icon
 * (solid black teardrop pin with circular hole + perspective base ring)
 */
function SpherePinIcon() {
  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 64 64"
      fill="currentColor"
      aria-hidden="true"
      style={{ display: 'block' }}
    >
      {/* Perspective elliptical base ring: thin rear top arc, bold thick front bottom arc */}
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M61 50.5A29 9.2 0 1 1 3 50.5A29 9.2 0 1 1 61 50.5ZM55.2 48.9A23.2 7.3 0 1 0 8.8 48.9A23.2 7.3 0 1 0 55.2 48.9Z"
      />
      {/* Solid teardrop pin with circular center cutout */}
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M32 4C23.2 4 16 11.2 16 20C16 29.8 26.8 40.6 32 48.4C37.2 40.6 48 29.8 48 20C48 11.2 40.8 4 32 4ZM32 13.5A6.3 6.3 0 1 0 32 26.1A6.3 6.3 0 1 0 32 13.5Z"
      />
    </svg>
  );
}

/**
 * Global Dual-Layer Custom Cursor (1:1 zeezhi.pages.dev specification)
 * - Layer 1: 6px instant center dot (#f2f0eb)
 * - Layer 2: 52px spring-damped outer reticle with context states:
 *   default | pointer | drag | view | play | prev | next | pressed
 * - 140ms dwell floating title pill for 3D gallery card hover
 */
export default function CustomCursor() {
  const dotRef = useRef(null);
  const ringRef = useRef(null);
  const pillRef = useRef(null);

  const [visible, setVisible] = useState(false);
  const [hiddenByZone, setHiddenByZone] = useState(false);
  const [mode, setMode] = useState('default'); // default | pointer | drag | view | play | prev | next
  const [pressed, setPressed] = useState(false);
  const [hoverTitle, setHoverTitle] = useState('');

  const dwellTimerRef = useRef(null);
  const lastTitleRef = useRef('');
  const posRef = useRef({
    tx: -100,
    ty: -100,
    rx: -100,
    ry: -100,
    vx: 0,
    vy: 0,
  });

  useEffect(() => {
    const coarse = window.matchMedia?.('(pointer: coarse)').matches;
    if (coarse) return;

    document.documentElement.classList.add('has-custom-cursor');

    const updateContextFromTarget = (target) => {
      if (!target || !(target instanceof Element)) {
        setHiddenByZone(false);
        setMode('default');
        return;
      }

      // Suppress custom cursor inside 3D desk intro or native inputs/videos
      if (target.closest('[data-desk-canvas], video, iframe, input, textarea, select')) {
        setHiddenByZone(true);
        clearTimeout(dwellTimerRef.current);
        lastTitleRef.current = '';
        setHoverTitle('');
        return;
      }
      setHiddenByZone(false);

      // Check 3D WebGL Gallery canvas hover title first
      const webglHost = target.closest('[data-webgl-gallery]');
      if (webglHost) {
        const title = webglHost.getAttribute('data-hover-title') || '';
        if (title) {
          setMode('sphere-view');
          if (title !== lastTitleRef.current) {
            lastTitleRef.current = title;
            clearTimeout(dwellTimerRef.current);
            setHoverTitle('');
            dwellTimerRef.current = setTimeout(() => {
              setHoverTitle(title);
            }, 140);
          }
          return;
        }
        // Empty 3D canvas space -> DRAG loupe mode
        clearTimeout(dwellTimerRef.current);
        lastTitleRef.current = '';
        setHoverTitle('');
        setMode('drag');
        return;
      }

      // Not over 3D gallery canvas -> clear floating pill
      if (lastTitleRef.current) {
        clearTimeout(dwellTimerRef.current);
        lastTitleRef.current = '';
        setHoverTitle('');
      }

      // Explicit data-cursor attributes
      const cursorEl = target.closest('[data-cursor]');
      if (cursorEl) {
        const type = cursorEl.getAttribute('data-cursor');
        if (['view', 'contact', 'play', 'prev', 'next', 'drag'].includes(type)) {
          setMode(type);
          return;
        }
      }

      // Standard interactive elements (nav links, buttons, filters, footer links)
      if (target.closest('a, button, [role="button"], [role="tab"]')) {
        setMode('pointer');
        return;
      }

      setMode('default');
    };

    const onPointerMove = (e) => {
      posRef.current.tx = e.clientX;
      posRef.current.ty = e.clientY;
      if (!visible) setVisible(true);
      updateContextFromTarget(e.target);
    };

    const onPointerDown = () => {
      setPressed(true);
      clearTimeout(dwellTimerRef.current);
      setHoverTitle('');
    };

    const onPointerUp = () => setPressed(false);

    const onPointerLeave = () => {
      setVisible(false);
      clearTimeout(dwellTimerRef.current);
      setHoverTitle('');
    };

    const onKeyDown = (e) => {
      if (e.key === 'Tab') {
        document.documentElement.classList.remove('has-custom-cursor');
        setVisible(false);
      }
    };

    // Listen for synthetic title updates dispatched by 3D canvas raycaster
    const onGalleryHoverEvent = (e) => {
      const title = e.detail?.title || '';
      if (title) {
        setMode('sphere-view');
        if (title !== lastTitleRef.current) {
          lastTitleRef.current = title;
          clearTimeout(dwellTimerRef.current);
          setHoverTitle('');
          dwellTimerRef.current = setTimeout(() => {
            setHoverTitle(title);
          }, 140);
        }
      } else {
        clearTimeout(dwellTimerRef.current);
        lastTitleRef.current = '';
        setHoverTitle('');
        if (e.detail?.overCanvas) {
          setMode('drag');
        }
      }
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    window.addEventListener('pointerup', onPointerUp, { passive: true });
    document.addEventListener('pointerleave', onPointerLeave);
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('gallery-cursor-hover', onGalleryHoverEvent);

    // High-frequency spring physics loop (approximating stiffness 1850, damping 62, mass 0.25)
    let rafId;
    let lastTime = performance.now();
    const tick = (now) => {
      const dt = Math.min(0.032, (now - lastTime) / 1000);
      lastTime = now;
      const p = posRef.current;

      const stiffness = 620;
      const damping = 38;
      const ax = (p.tx - p.rx) * stiffness - p.vx * damping;
      const ay = (p.ty - p.ry) * stiffness - p.vy * damping;
      p.vx += ax * dt;
      p.vy += ay * dt;
      p.rx += p.vx * dt;
      p.ry += p.vy * dt;

      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${p.tx}px, ${p.ty}px, 0)`;
      }
      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${p.rx}px, ${p.ry}px, 0)`;
      }
      if (pillRef.current) {
        pillRef.current.style.transform = `translate3d(${p.rx + 20}px, ${p.ry + 24}px, 0)`;
      }

      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      clearTimeout(dwellTimerRef.current);
      document.documentElement.classList.remove('has-custom-cursor');
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointerup', onPointerUp);
      document.removeEventListener('pointerleave', onPointerLeave);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('gallery-cursor-hover', onGalleryHoverEvent);
    };
  }, []);

  const isIconActive = ['view', 'sphere-view', 'contact', 'play', 'prev', 'next'].includes(mode);
  const showAll = visible && !hiddenByZone;

  return (
    <>
      {/* Layer 1: 6px Instant Center Dot */}
      <div
        ref={dotRef}
        className={`cc-dot ${showAll && !isIconActive ? 'is-visible' : ''} ${
          pressed ? 'is-pressed' : ''
        }`}
        aria-hidden="true"
      />

      {/* Layer 2: 52px Spring-Damped Outer Reticle */}
      <div
        ref={ringRef}
        className={`cc-reticle cc-mode-${mode} ${showAll ? 'is-visible' : ''} ${
          pressed ? 'is-pressed' : ''
        }`}
        aria-hidden="true"
      >
        <span className="cc-reticle-inner">
          {mode === 'drag' && <Move size={15} strokeWidth={1.7} />}
          {mode === 'sphere-view' && <SpherePinIcon />}
          {mode === 'view' && <SparklingEyeIcon />}
          {mode === 'contact' && <ContactBubbleIcon />}
          {mode === 'play' && <Play size={16} fill="currentColor" style={{ marginLeft: 2 }} />}
          {mode === 'prev' && <ArrowLeft size={18} strokeWidth={2} />}
          {mode === 'next' && <ArrowRight size={18} strokeWidth={2} />}
        </span>
      </div>

      {/* 140ms Dwell Floating Title Pill */}
      <div
        ref={pillRef}
        className={`cc-title-pill ${showAll && hoverTitle && !pressed ? 'is-visible' : ''}`}
        aria-hidden="true"
      >
        {hoverTitle}
      </div>
    </>
  );
}
