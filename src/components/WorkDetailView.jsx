import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowUpRight,
  Box,
  ChevronLeft,
  ChevronRight,
  Expand,
  Play,
  X,
} from 'lucide-react';
import { PROJECTS } from '../data/portfolioData';
import { ambientAudio } from '../utils/ambientAudio';

function TopologyCompareSlider({ leftImage, leftLabel, rightImage, rightLabel }) {
  const [pos, setPos] = useState(50);

  return (
    <div
      className="pipeline-compare"
      style={{ '--compare-pos': `${pos}%` }}
      data-cursor="drag"
    >
      <img src={rightImage} alt={rightLabel} className="pipeline-compare-img" loading="lazy" />
      <div className="pipeline-compare-top">
        <img src={leftImage} alt={leftLabel} className="pipeline-compare-img" loading="lazy" />
      </div>
      <span className="pipeline-compare-tag is-left">{leftLabel}</span>
      <span className="pipeline-compare-tag is-right">{rightLabel}</span>
      <div className="pipeline-compare-divider" aria-hidden="true">
        <span className="pipeline-compare-knob">⟷</span>
      </div>
      <input
        type="range"
        min="0"
        max="100"
        value={pos}
        onChange={(e) => setPos(Number(e.target.value))}
        className="pipeline-compare-range"
        aria-label="高低模拓扑对比滑块"
      />
    </div>
  );
}

export default function WorkDetailView({ project, onBackWorks, onSelectWork }) {
  const [videoStarted, setVideoStarted] = useState(false);
  const [videoBuffering, setVideoBuffering] = useState(false);
  const [viewer360Active, setViewer360Active] = useState(false);
  const [lightboxIdx, setLightboxIdx] = useState(-1);
  const videoRef = useRef(null);
  const viewerSectionRef = useRef(null);

  const currentIdx = PROJECTS.findIndex((p) => p.id === project.id);
  const prevWork = PROJECTS[(currentIdx - 1 + PROJECTS.length) % PROJECTS.length];
  const nextWork = PROJECTS[(currentIdx + 1) % PROJECTS.length];
  const gallery = project.gallery || [];
  const videoGallery = project.videoGallery || [];
  const pipelineSteps = project.pipelineSteps || [];

  // Reset player, 360 viewer & lightbox whenever switching between projects, and restore BGM on exit
  useEffect(() => {
    setVideoStarted(false);
    setVideoBuffering(false);
    setViewer360Active(false);
    setLightboxIdx(-1);
    ambientAudio.resumeBgmAfterVideo();
    return () => {
      ambientAudio.resumeBgmAfterVideo();
    };
  }, [project.id]);

  // Keyboard navigation for Lightbox
  useEffect(() => {
    if (lightboxIdx < 0) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        setLightboxIdx(-1);
      } else if (e.key === 'ArrowRight' && gallery.length > 1) {
        setLightboxIdx((i) => (i + 1) % gallery.length);
      } else if (e.key === 'ArrowLeft' && gallery.length > 1) {
        setLightboxIdx((i) => (i - 1 + gallery.length) % gallery.length);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxIdx, gallery.length]);

  const handleStartVideo = () => {
    ambientAudio.playCue('confirm');
    setVideoBuffering(true);
    setVideoStarted(true);
    setTimeout(() => {
      if (videoRef.current) {
        videoRef.current.play().catch(() => {});
      }
    }, 40);
  };

  const openLightboxBySrc = (src) => {
    const idx = gallery.findIndex((item) => item.src === src);
    if (idx >= 0) {
      ambientAudio.playCue('confirm');
      setLightboxIdx(idx);
    }
  };

  const launchViewer360AndScroll = () => {
    ambientAudio.playCue('confirm');
    setViewer360Active(true);
    setTimeout(() => {
      viewerSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 60);
  };

  const isPortraitStage = Boolean(
    (project.video && project.isPortraitVideo) || (!project.video && project.isPortraitCover)
  );

  return (
    <article className="work-detail-page">
      <div className="container-detail">
        {/* Top utility row */}
        <div className="detail-top-bar">
          <button type="button" className="detail-back-link" onClick={onBackWorks}>
            <ArrowLeft size={15} />
            返回作品索引
          </button>
          <span className="detail-counter tabular-nums">
            {String(currentIdx + 1).padStart(2, '0')} / {String(PROJECTS.length).padStart(2, '0')}
          </span>
        </div>

        {/* 16:9 Cinema Stage — Real Video Player OR Crisp Showcase Frame */}
        <div
          className={`detail-stage ${isPortraitStage ? 'is-portrait-media' : ''} ${
            videoStarted ? 'is-playing' : ''
          }`}
          data-cursor={project.video && !videoStarted ? 'play' : undefined}
        >
          {isPortraitStage && (
            <img
              src={project.image}
              alt=""
              aria-hidden="true"
              className="detail-stage-backdrop"
            />
          )}

          {project.video ? (
            videoStarted ? (
              <>
                <video
                  ref={videoRef}
                  key={project.video}
                  className="detail-stage-video"
                  src={project.video}
                  poster={project.image}
                  controls
                  autoPlay
                  playsInline
                  preload="auto"
                  onWaiting={() => setVideoBuffering(true)}
                  onCanPlay={() => setVideoBuffering(false)}
                  onPlaying={() => {
                    setVideoBuffering(false);
                    ambientAudio.pauseBgmForVideo();
                  }}
                  onPlay={() => ambientAudio.pauseBgmForVideo()}
                  onPause={() => ambientAudio.resumeBgmAfterVideo()}
                  onEnded={() => ambientAudio.resumeBgmAfterVideo()}
                />
                {videoBuffering && (
                  <div className="detail-video-buffering" role="status" aria-live="polite">
                    <span className="detail-video-spinner" />
                    <span>正在缓冲高清视频…</span>
                  </div>
                )}
              </>
            ) : (
              <>
                <img
                  src={project.image}
                  alt={project.title}
                  className="detail-stage-media"
                />
                <div className="detail-stage-vignette" />
                <button
                  type="button"
                  data-cursor="play"
                  className="work-card-play"
                  onMouseEnter={() => ambientAudio.playCue('card-focus')}
                  onClick={handleStartVideo}
                >
                  <Play size={15} fill="currentColor" />
                  <span>播放完整成片</span>
                </button>
              </>
            )
          ) : (
            <>
              <img
                src={project.image}
                alt={project.title}
                className="detail-stage-media"
                onClick={() => gallery.length > 0 && setLightboxIdx(0)}
                style={{ cursor: gallery.length > 0 ? 'zoom-in' : 'default' }}
              />
              {project.viewer360Url && (
                <button
                  type="button"
                  className="detail-stage-360-cta"
                  onMouseEnter={() => ambientAudio.playCue('card-focus')}
                  onClick={launchViewer360AndScroll}
                >
                  <Box size={15} />
                  <span>体验 360° 通道对比查看器</span>
                </button>
              )}
              {gallery.length > 0 && (
                <button
                  type="button"
                  className="detail-zoom-pill"
                  onClick={() => {
                    ambientAudio.playCue('confirm');
                    setLightboxIdx(0);
                  }}
                >
                  <Expand size={14} />
                  <span>全屏浏览 ({gallery.length} 张)</span>
                </button>
              )}
            </>
          )}
        </div>

        {/* Editorial Header: Tools row directly ABOVE Title (no role eyebrow, no right-hand metadata table) */}
        <div className="detail-head-single">
          <div className="detail-tools-bar">
            <span className="detail-tools-label">工具</span>
            <span className="detail-tools-value">{project.tools}</span>
          </div>
          <h1 className="detail-title">{project.title}</h1>
          <p className="detail-desc">{project.highlight}</p>
        </div>

        {/* Interactive AI -> 3D 4-Step Pipeline Showcase */}
        {pipelineSteps.length > 0 && (
          <section className="detail-pipeline-section" aria-label="AI 到 3D 模型修复案例">
            <div className="detail-gallery-head">
              <h2 className="detail-gallery-heading">AI → 3D 资产 · AI模型修复案例</h2>
              <span className="detail-gallery-count tabular-nums">
                04 Steps · AI 模型修复案例
              </span>
            </div>

            <div className="pipeline-steps-list">
              {pipelineSteps.map((step) => (
                <article
                  key={step.no}
                  ref={step.type === 'viewer360' ? viewerSectionRef : undefined}
                  className="pipeline-step-row"
                >
                  <div className="pipeline-step-info">
                    <span className="pipeline-step-no tabular-nums">{step.no}</span>
                    <h3 className="pipeline-step-title">{step.title}</h3>
                    <p className="pipeline-step-desc">{step.desc}</p>
                    <span className="pipeline-step-tags">{step.tags}</span>
                    {step.type === 'viewer360' && (
                      <a
                        className="pipeline-ext-link"
                        href={step.viewerUrl}
                        target="_blank"
                        rel="noreferrer"
                      >
                        在新窗口打开 360° 查看器
                        <ArrowUpRight size={14} />
                      </a>
                    )}
                  </div>

                  <div className="pipeline-step-media">
                    {step.type === 'single' && (
                      <figure
                        className="pipeline-media-box"
                        data-cursor="view"
                        onMouseEnter={() => ambientAudio.playCue('card-focus')}
                        onClick={() => openLightboxBySrc(step.image)}
                      >
                        <img src={step.image} alt={step.caption} loading="lazy" />
                      </figure>
                    )}

                    {step.type === 'compare' && (
                      <TopologyCompareSlider
                        leftImage={step.leftImage}
                        leftLabel={step.leftLabel}
                        rightImage={step.rightImage}
                        rightLabel={step.rightLabel}
                      />
                    )}

                    {step.type === 'pbr-fix' && (
                      <div className="pipeline-pbr-stack">
                        {step.views && step.views.length > 0 && (
                          <div className="pipeline-pbr-views">
                            {step.views.map((v) => (
                              <figure
                                key={v.src}
                                className="pipeline-media-box is-portrait"
                                data-cursor="view"
                                onMouseEnter={() => ambientAudio.playCue('card-focus')}
                                onClick={() => openLightboxBySrc(v.src)}
                              >
                                <img src={v.src} alt={v.caption} loading="lazy" />
                                <figcaption>{v.caption}</figcaption>
                              </figure>
                            ))}
                          </div>
                        )}
                        <figure
                          className="pipeline-media-box"
                          data-cursor="view"
                          onMouseEnter={() => ambientAudio.playCue('card-focus')}
                          onClick={() => openLightboxBySrc(step.fixImage)}
                        >
                          <img src={step.fixImage} alt={step.fixCaption} loading="lazy" />
                          <figcaption>{step.fixCaption}</figcaption>
                        </figure>
                      </div>
                    )}

                    {step.type === 'viewer360' && (
                      <div className={`pipeline-viewer-box ${viewer360Active ? 'is-live' : ''}`}>
                        {viewer360Active ? (
                          <iframe
                            src={step.viewerUrl}
                            title="鱼喵喵 360° 贴图通道对比查看器"
                            className="pipeline-viewer-iframe"
                            allowFullScreen
                          />
                        ) : (
                          <>
                            <img
                              src={step.poster}
                              alt="360° 通道对比预览"
                              className="pipeline-viewer-poster"
                              loading="lazy"
                            />
                            <div className="pipeline-viewer-overlay">
                              <button
                                type="button"
                                className="pipeline-viewer-launch"
                                onMouseEnter={() => ambientAudio.playCue('card-focus')}
                                onClick={() => {
                                  ambientAudio.playCue('confirm');
                                  setViewer360Active(true);
                                }}
                              >
                                <span className="pipeline-viewer-play">
                                  <Play size={14} fill="currentColor" />
                                </span>
                                <span className="pipeline-viewer-label">
                                  <strong>启动 360° 交互查看器</strong>
                                  <small>约 7 MB · 可拖动旋转并切换 PBR / Color / Normal 通道</small>
                                </span>
                              </button>
                            </div>
                          </>
                        )}
                      </div>
                    )}
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}

        {/* Multi-Video Clip Showcase (for multi-clip animation studies) */}
        {videoGallery.length > 0 && (
          <section className="detail-gallery-section" aria-label="多段动态演示">
            <div className="detail-gallery-head">
              <h2 className="detail-gallery-heading">
                {project.videoGalleryTitle || '更多动态演示'}
              </h2>
              <span className="detail-gallery-count tabular-nums">
                共 {videoGallery.length} 段 · 页内直接播放
              </span>
            </div>

            <div className="detail-video-grid">
              {videoGallery.map((clip) => (
                <figure key={clip.src} className="detail-video-card">
                  <div className="detail-video-frame">
                    <video
                      src={clip.src}
                      poster={clip.poster}
                      controls
                      playsInline
                      preload="metadata"
                      onPlay={() => ambientAudio.pauseBgmForVideo()}
                      onPause={() => ambientAudio.resumeBgmAfterVideo()}
                      onEnded={() => ambientAudio.resumeBgmAfterVideo()}
                    />
                  </div>
                  <figcaption className="detail-gallery-caption">
                    <span>{clip.caption}</span>
                  </figcaption>
                </figure>
              ))}
            </div>
          </section>
        )}

        {/* Multi-Image Project Showcase Gallery (for non-pipeline projects) */}
        {pipelineSteps.length === 0 && gallery.length > 0 && (
          <section className="detail-gallery-section" aria-label="作品图集展示">
            <div className="detail-gallery-head">
              <h2 className="detail-gallery-heading">
                {project.galleryTitle ||
                  (project.galleryLayout === 'book' ? '完整提案画册' : '作品多角度展示')}
              </h2>
              <span className="detail-gallery-count tabular-nums">
                共 {gallery.length} {project.galleryLayout === 'book' ? '页' : '张'} · 点击查看大图
              </span>
            </div>

            <div
              className={`detail-gallery-grid ${
                project.galleryLayout === 'book'
                  ? 'is-book-grid'
                  : gallery.length === 1
                    ? 'is-single-grid'
                    : 'is-studio-grid'
              }`}
            >
              {gallery.map((item, idx) => (
                <figure
                  key={item.src}
                  className="detail-gallery-card"
                  data-cursor="view"
                  onMouseEnter={() => ambientAudio.playCue('card-focus')}
                  onClick={() => {
                    ambientAudio.playCue('confirm');
                    setLightboxIdx(idx);
                  }}
                >
                  <div className="detail-gallery-frame">
                    <img src={item.src} alt={item.caption} loading="lazy" />
                  </div>
                  <figcaption className="detail-gallery-caption">
                    <span className="detail-gallery-idx tabular-nums">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <span>{item.caption}</span>
                  </figcaption>
                </figure>
              ))}
            </div>
          </section>
        )}

      </div>

      {/* Floating Left / Right Prev-Next Switch Buttons (follow page scroll cleanly) */}
      {lightboxIdx < 0 && (
        <>
          <button
            type="button"
            data-cursor="prev"
            className="detail-float-nav is-prev"
            aria-label={`上一个作品：${prevWork.title}`}
            onMouseEnter={() => ambientAudio.playCue('card-focus', { pan: -0.25 })}
            onClick={() => onSelectWork(prevWork)}
          >
            <ChevronLeft size={22} />
            <span className="detail-float-tooltip">
              <small>上一个作品</small>
              <strong>{prevWork.title}</strong>
            </span>
          </button>

          <button
            type="button"
            data-cursor="next"
            className="detail-float-nav is-next"
            aria-label={`下一个作品：${nextWork.title}`}
            onMouseEnter={() => ambientAudio.playCue('card-focus', { pan: 0.25 })}
            onClick={() => onSelectWork(nextWork)}
          >
            <ChevronRight size={22} />
            <span className="detail-float-tooltip">
              <small>下一个作品</small>
              <strong>{nextWork.title}</strong>
            </span>
          </button>
        </>
      )}

      {/* High-Res Fullscreen Lightbox */}
      {lightboxIdx >= 0 && gallery[lightboxIdx] && (
        <div
          className="detail-lightbox"
          role="dialog"
          aria-modal="true"
          aria-label="作品高清大图预览"
          onClick={() => setLightboxIdx(-1)}
        >
          <button
            type="button"
            className="detail-lightbox-close"
            aria-label="关闭大图"
            onClick={() => setLightboxIdx(-1)}
          >
            <X size={20} />
          </button>

          {gallery.length > 1 && (
            <>
              <button
                type="button"
                className="detail-lightbox-nav is-prev"
                aria-label="上一张"
                onClick={(e) => {
                  e.stopPropagation();
                  ambientAudio.playCue('index-step', { pan: -0.2 });
                  setLightboxIdx((i) => (i - 1 + gallery.length) % gallery.length);
                }}
              >
                <ChevronLeft size={24} />
              </button>
              <button
                type="button"
                className="detail-lightbox-nav is-next"
                aria-label="下一张"
                onClick={(e) => {
                  e.stopPropagation();
                  ambientAudio.playCue('index-step', { pan: 0.2 });
                  setLightboxIdx((i) => (i + 1) % gallery.length);
                }}
              >
                <ChevronRight size={24} />
              </button>
            </>
          )}

          <div
            className="detail-lightbox-body"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={gallery[lightboxIdx].src}
              alt={gallery[lightboxIdx].caption}
            />
            <div className="detail-lightbox-bar">
              <span>{gallery[lightboxIdx].caption}</span>
              <span className="tabular-nums">
                {String(lightboxIdx + 1).padStart(2, '0')} / {String(gallery.length).padStart(2, '0')}
              </span>
            </div>
          </div>
        </div>
      )}
    </article>
  );
}
