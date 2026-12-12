import { useEffect, useRef, useState } from 'react';
import { Compass, Volume2, VolumeX } from 'lucide-react';
import { PROFILE, PROJECTS } from '../data/portfolioData';
import StarfieldBackdrop from './StarfieldBackdrop';
import './VideoCoverIntro.css';

const COMP_VERT = /* glsl */ `
  attribute vec2 aPos;
  varying vec2 vScreenUv;
  void main() {
    vScreenUv = aPos * 0.5 + 0.5;
    gl_Position = vec4(aPos, 0.0, 1.0);
  }
`;

const COMP_FRAG = /* glsl */ `
  precision highp float;

  uniform sampler2D uVideo;
  uniform sampler2D uMask;
  uniform vec2 uScale; // object-fit: cover UV scaling

  varying vec2 vScreenUv;

  float inBox(vec2 uv, vec2 bMin, vec2 bMax) {
    vec2 s1 = smoothstep(bMin - 0.008, bMin + 0.008, uv);
    vec2 s2 = 1.0 - smoothstep(bMax - 0.008, bMax + 0.008, uv);
    return s1.x * s1.y * s2.x * s2.y;
  }

  void main() {
    vec2 screenTopUv = vec2(vScreenUv.x, 1.0 - vScreenUv.y);
    vec2 uv = (screenTopUv - 0.5) * uScale + 0.5;

    if (uv.x < 0.0 || uv.x > 1.0 || uv.y < 0.0 || uv.y > 1.0) {
      gl_FragColor = vec4(0.0);
      return;
    }

    vec3 col = texture2D(uVideo, uv).rgb;
    float baseMask = texture2D(uMask, uv).r;

    // Preserve dynamic warm foreground inside tight motion zones:
    float stickZone = inBox(uv, vec2(0.572, 0.568), vec2(0.672, 0.708));
    float fireZone = inBox(uv, vec2(0.515, 0.585), vec2(0.610, 0.745));
    float astroZone = inBox(uv, vec2(0.650, 0.445), vec2(0.815, 0.745));

    float warmth = smoothstep(-0.025, 0.008, col.r - col.b);
    float stickMask = stickZone * smoothstep(0.032, 0.075, col.r) * warmth;
    float fireMask = fireZone * smoothstep(0.055, 0.13, col.r) * smoothstep(0.01, 0.05, col.r - col.b);
    float astroMask = astroZone * smoothstep(0.065, 0.14, col.r) * warmth;

    float alpha = max(baseMask, max(stickMask, max(fireMask, astroMask)));

    // Gentle teal-fringe despill on silhouette edge pixels
    float tealAmt = max(0.0, min(col.g, col.b) - col.r);
    float edgeFactor = (1.0 - smoothstep(0.65, 0.98, alpha));
    col.gb -= tealAmt * edgeFactor * 0.85;
    col = max(col, vec3(0.0));

    // Delicate atmospheric whisper of campfire smoke rising over the stars
    float smokeCenter = mix(0.555, 0.455, clamp((0.64 - uv.y) / 0.64, 0.0, 1.0));
    float smokeDist = abs(uv.x - smokeCenter);
    float smokeRibbon = (1.0 - smoothstep(0.018, 0.068, smokeDist))
                      * smoothstep(0.66, 0.56, uv.y)
                      * smoothstep(0.0, 0.35, uv.y);
    float smokeAlpha = smokeRibbon * 0.075 * (1.0 - alpha);
    vec3 smokeCol = vec3(0.20, 0.24, 0.30);

    vec3 outRgb = mix(smokeCol, col, step(0.001, alpha) * (alpha / max(alpha + smokeAlpha, 0.0001)));
    float outAlpha = clamp(alpha + smokeAlpha, 0.0, 1.0);

    gl_FragColor = vec4(outRgb, outAlpha);
  }
`;

const TARGET_GAIN = 0.88;

export default function SpaceCampingIntro({ onEnter }) {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const closeTimerRef = useRef(null);
  const audioCtxRef = useRef(null);
  const gainNodeRef = useRef(null);
  const sourceNodeRef = useRef(null);
  const userMutedRef = useRef(false);
  const exitingRef = useRef(false);

  const [exiting, setExiting] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [videoMuted, setVideoMuted] = useState(true);
  const [needsGestureUnlock, setNeedsGestureUnlock] = useState(false);
  const [videoFrameReady, setVideoFrameReady] = useState(false);

  const onEnterRef = useRef(onEnter);
  onEnterRef.current = onEnter;

  const rampGain = (target, durationSec = 0.16) => {
    const ctx = audioCtxRef.current;
    const gain = gainNodeRef.current;
    if (!ctx || !gain) return;
    const now = ctx.currentTime;
    gain.gain.cancelScheduledValues(now);
    gain.gain.setValueAtTime(gain.gain.value, now);
    gain.gain.linearRampToValueAtTime(target, now + durationSec);
  };

  const triggerEnter = (withSound) => {
    if (exitingRef.current) return;
    exitingRef.current = true;
    setMenuOpen(false);
    setExiting(true);

    // Smoothly fade out gapless cover audio during the 520ms exit transition
    rampGain(0, 0.45);

    setTimeout(() => {
      onEnterRef.current(withSound);
    }, 520);
  };

  const toggleIntroSound = () => {
    const ctx = audioCtxRef.current;
    if (!ctx) return;

    if (videoMuted || ctx.state === 'suspended') {
      userMutedRef.current = false;
      ctx
        .resume()
        .then(() => {
          rampGain(TARGET_GAIN, 0.18);
          setVideoMuted(false);
          setNeedsGestureUnlock(false);
        })
        .catch(() => {});
    } else {
      userMutedRef.current = true;
      rampGain(0, 0.14);
      setVideoMuted(true);
      setNeedsGestureUnlock(false);
    }
  };

  // Sample-accurate gapless Web Audio API loop (equal-power crossfaded WAV, zero loop gap/click)
  useEffect(() => {
    let disposed = false;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return undefined;

    const ctx = new AudioCtx();
    const gain = ctx.createGain();
    gain.gain.value = 0;
    gain.connect(ctx.destination);
    audioCtxRef.current = ctx;
    gainNodeRef.current = gain;

    const syncRunningState = () => {
      if (disposed || exitingRef.current) return;
      if (ctx.state === 'running' && !userMutedRef.current) {
        const now = ctx.currentTime;
        gain.gain.cancelScheduledValues(now);
        gain.gain.setValueAtTime(gain.gain.value, now);
        gain.gain.linearRampToValueAtTime(TARGET_GAIN, now + 0.25);
        setVideoMuted(false);
        setNeedsGestureUnlock(false);
      } else if (ctx.state === 'suspended') {
        setVideoMuted(true);
        setNeedsGestureUnlock(true);
      }
    };

    ctx.onstatechange = syncRunningState;

    // In Chromium, ctx.resume() without user activation stays pending instead of rejecting.
    // Check after 160ms so the UI honestly reflects browser autoplay lock if still suspended.
    const autoplayCheckTimer = setTimeout(() => {
      if (!disposed && !exitingRef.current && ctx.state === 'suspended') {
        setVideoMuted(true);
        setNeedsGestureUnlock(true);
      }
    }, 160);

    fetch('/audio/intro-loop.wav')
      .then((res) => res.arrayBuffer())
      .then((buf) => ctx.decodeAudioData(buf))
      .then((decoded) => {
        if (disposed) return;
        const source = ctx.createBufferSource();
        source.buffer = decoded;
        source.loop = true;
        source.loopStart = 0;
        source.loopEnd = decoded.duration;
        source.connect(gain);
        source.start(0);
        sourceNodeRef.current = source;

        if (ctx.state === 'suspended') {
          ctx.resume().then(syncRunningState).catch(syncRunningState);
        } else {
          syncRunningState();
        }
      })
      .catch(() => {});

    const unlockOnGesture = (e) => {
      if (disposed || exitingRef.current || userMutedRef.current) return;
      if (e.target && typeof e.target.closest === 'function') {
        if (e.target.closest('.intro-explore-dock') || e.target.closest('.intro-sound-btn')) {
          return;
        }
      }
      ctx
        .resume()
        .then(syncRunningState)
        .catch(() => {});
      window.removeEventListener('pointerdown', unlockOnGesture, true);
      window.removeEventListener('click', unlockOnGesture, true);
      window.removeEventListener('touchend', unlockOnGesture, true);
      window.removeEventListener('keydown', unlockOnGesture, true);
    };

    window.addEventListener('pointerdown', unlockOnGesture, true);
    window.addEventListener('click', unlockOnGesture, true);
    window.addEventListener('touchend', unlockOnGesture, true);
    window.addEventListener('keydown', unlockOnGesture, true);

    return () => {
      disposed = true;
      clearTimeout(autoplayCheckTimer);
      ctx.onstatechange = null;
      window.removeEventListener('pointerdown', unlockOnGesture, true);
      window.removeEventListener('click', unlockOnGesture, true);
      window.removeEventListener('touchend', unlockOnGesture, true);
      window.removeEventListener('keydown', unlockOnGesture, true);
      try {
        if (sourceNodeRef.current) {
          sourceNodeRef.current.stop();
          sourceNodeRef.current.disconnect();
        }
      } catch {
        // Ignore already-stopped source
      }
      sourceNodeRef.current = null;
      gainNodeRef.current = null;
      audioCtxRef.current = null;
      ctx.close().catch(() => {});
    };
  }, []);

  // After the opening cover video is smoothly playing, gently warm the 13 sphere cover thumbnails
  useEffect(() => {
    if (!videoFrameReady) return undefined;
    let cancelled = false;
    const timer = setTimeout(() => {
      PROJECTS.forEach((p, idx) => {
        setTimeout(() => {
          if (cancelled || !p.image) return;
          const img = new Image();
          img.decoding = 'async';
          img.src = p.image;
        }, idx * 140);
      });
    }, 800);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [videoFrameReady]);

  // Video decoding + transparent WebGL foreground compositing
  useEffect(() => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas) return undefined;

    let disposed = false;
    video.muted = true;
    const ensurePlay = () => {
      if (disposed || exitingRef.current) return;
      if (video.paused) {
        video.play().catch(() => {});
      }
    };
    ensurePlay();
    video.addEventListener('loadeddata', ensurePlay);
    video.addEventListener('canplay', ensurePlay);
    video.addEventListener('stalled', ensurePlay);
    document.addEventListener('visibilitychange', ensurePlay);

    const gl = canvas.getContext('webgl', {
      alpha: true,
      antialias: true,
      premultipliedAlpha: false,
      powerPreference: 'high-performance',
    });
    if (!gl) return undefined;

    const compile = (type, src) => {
      const sh = gl.createShader(type);
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      return sh;
    };

    const vs = compile(gl.VERTEX_SHADER, COMP_VERT);
    const fs = compile(gl.FRAGMENT_SHADER, COMP_FRAG);
    const prog = gl.createProgram();
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    gl.useProgram(prog);

    const quad = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, quad);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW
    );
    const aPos = gl.getAttribLocation(prog, 'aPos');
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

    const createTex = () => {
      const t = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      return t;
    };

    const videoTex = createTex();
    gl.texImage2D(
      gl.TEXTURE_2D,
      0,
      gl.RGBA,
      1,
      1,
      0,
      gl.RGBA,
      gl.UNSIGNED_BYTE,
      new Uint8Array([0, 0, 0, 0])
    );

    const maskTex = createTex();
    gl.texImage2D(
      gl.TEXTURE_2D,
      0,
      gl.RGBA,
      1,
      1,
      0,
      gl.RGBA,
      gl.UNSIGNED_BYTE,
      new Uint8Array([0, 0, 0, 255])
    );

    let maskReady = false;
    const maskImg = new Image();
    maskImg.crossOrigin = 'anonymous';
    maskImg.onload = () => {
      if (disposed) return;
      gl.bindTexture(gl.TEXTURE_2D, maskTex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, maskImg);
      maskReady = true;
    };
    maskImg.src = '/images/intro-fg-mask.png';

    const uVideoLoc = gl.getUniformLocation(prog, 'uVideo');
    const uMaskLoc = gl.getUniformLocation(prog, 'uMask');
    const uScaleLoc = gl.getUniformLocation(prog, 'uScale');

    gl.uniform1i(uVideoLoc, 0);
    gl.uniform1i(uMaskLoc, 1);

    let rafId = 0;
    let lastVideoTime = -1;
    let firstFrameDrawn = false;

    const syncSize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(1, Math.floor(window.innerWidth * dpr));
      const h = Math.max(1, Math.floor(window.innerHeight * dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      gl.viewport(0, 0, canvas.width, canvas.height);

      const vw = video.videoWidth || 1920;
      const vh = video.videoHeight || 1080;
      const canvasAspect = canvas.width / Math.max(1, canvas.height);
      const videoAspect = vw / Math.max(1, vh);
      let sx = 1;
      let sy = 1;
      if (canvasAspect > videoAspect) {
        sy = videoAspect / canvasAspect;
      } else {
        sx = canvasAspect / videoAspect;
      }
      gl.uniform2f(uScaleLoc, sx, sy);
      lastVideoTime = -1;
    };

    syncSize();
    window.addEventListener('resize', syncSize);
    video.addEventListener('loadedmetadata', syncSize);

    const renderFrame = () => {
      if (disposed) return;

      if (video.readyState >= 2 && video.videoWidth > 0 && maskReady) {
        const vt = video.currentTime;
        if (!firstFrameDrawn || vt !== lastVideoTime) {
          lastVideoTime = vt;
          gl.activeTexture(gl.TEXTURE0);
          gl.bindTexture(gl.TEXTURE_2D, videoTex);
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, video);

          gl.activeTexture(gl.TEXTURE1);
          gl.bindTexture(gl.TEXTURE_2D, maskTex);

          gl.clearColor(0, 0, 0, 0);
          gl.clear(gl.COLOR_BUFFER_BIT);
          gl.drawArrays(gl.TRIANGLES, 0, 6);

          if (!firstFrameDrawn) {
            firstFrameDrawn = true;
            setVideoFrameReady(true);
          }
        }
      }

      rafId = requestAnimationFrame(renderFrame);
    };
    rafId = requestAnimationFrame(renderFrame);

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', syncSize);
      video.removeEventListener('loadedmetadata', syncSize);
      video.removeEventListener('loadeddata', ensurePlay);
      video.removeEventListener('canplay', ensurePlay);
      video.removeEventListener('stalled', ensurePlay);
      document.removeEventListener('visibilitychange', ensurePlay);
      if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
      video.pause();
      gl.deleteTexture(videoTex);
      gl.deleteTexture(maskTex);
      gl.deleteBuffer(quad);
      gl.deleteProgram(prog);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    };
  }, []);

  const handleDockEnter = () => {
    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
    setMenuOpen(true);
  };

  const handleDockLeave = () => {
    if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
    closeTimerRef.current = setTimeout(() => {
      setMenuOpen(false);
    }, 180);
  };

  return (
    <div
      className={`desk-intro-overlay video-cover-intro ${exiting ? 'is-exiting' : ''}`}
      data-desk-canvas="true"
    >
      {/* Live Outer Wilds-inspired twinkling slowly-rotating starfield sky */}
      <div className="intro-starfield-layer" aria-hidden="true">
        <StarfieldBackdrop />
      </div>

      {/* Visual-only muted looping video decoded into WebGL foreground canvas */}
      <video
        ref={videoRef}
        className="intro-cover-video-src"
        src="/videos/intro-cover.mp4"
        autoPlay
        loop
        muted
        playsInline
        preload="auto"
      />

      {/* Instant 26KB transparent foreground cutout poster so astronaut & campfire appear immediately */}
      <img
        src="/images/intro-cover-fg.webp"
        alt=""
        aria-hidden="true"
        className={`intro-cover-poster ${videoFrameReady ? 'is-hidden' : ''}`}
      />

      {/* Matte-composited foreground planetoid, campfire & astronaut over Outer Wilds stars */}
      <canvas ref={canvasRef} className="intro-cover-canvas" />

      <div className="intro-cover-vignette" aria-hidden="true" />

      {/* Top-left brand wordmark only */}
      <div className="space-intro-brand" aria-hidden="true">
        <span className="brand-wordmark">
          {PROFILE.wordmark}
          <span className="brand-wordmark-dot">.</span>
        </span>
      </div>

      {/* Bottom-left subtle sound toggle for gapless cover ambient audio */}
      <button
        type="button"
        className={`intro-sound-btn ${!videoMuted ? 'is-active' : ''} ${needsGestureUnlock ? 'is-prompt' : ''}`}
        onClick={toggleIntroSound}
        aria-label={videoMuted ? '开启封面原声' : '静音封面原声'}
        title={videoMuted ? '点击开启封面原声' : '关闭封面原声'}
      >
        {videoMuted ? <VolumeX size={15} /> : <Volume2 size={15} />}
        {needsGestureUnlock && <span>点击开启原声</span>}
      </button>

      {/* Bottom-right Explore button with hover pop-up sound/mute options */}
      <div
        className={`intro-explore-dock ${menuOpen ? 'is-open' : ''}`}
        onMouseEnter={handleDockEnter}
        onMouseLeave={handleDockLeave}
      >
        <div
          className="intro-explore-popover"
          role="menu"
          aria-label="进入方式选项"
          aria-hidden={!menuOpen}
        >
          <button
            type="button"
            role="menuitem"
            className="intro-popover-option is-primary"
            onClick={() => triggerEnter(true)}
            tabIndex={menuOpen ? 0 : -1}
          >
            <Volume2 size={14} />
            <span>有声进入</span>
          </button>
          <button
            type="button"
            role="menuitem"
            className="intro-popover-option"
            onClick={() => triggerEnter(false)}
            tabIndex={menuOpen ? 0 : -1}
          >
            <VolumeX size={14} />
            <span>静音进入</span>
          </button>
        </div>

        <button
          type="button"
          className="intro-explore-trigger"
          onClick={() => triggerEnter(true)}
          onFocus={handleDockEnter}
        >
          <Compass size={16} className="intro-explore-icon" />
          <span>前往探索YuGeneral星</span>
        </button>
      </div>
    </div>
  );
}
