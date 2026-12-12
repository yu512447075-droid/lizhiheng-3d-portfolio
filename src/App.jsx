import { useCallback, useEffect, useRef, useState } from 'react';
import { Monitor, Volume2, VolumeX } from 'lucide-react';
import './styles/portfolio.css';
import { PROJECTS } from './data/portfolioData';
import { ambientAudio } from './utils/ambientAudio';
import CustomCursor from './components/CustomCursor';
import SpaceCampingIntro from './components/SpaceCampingIntro';
import StarfieldBackdrop from './components/StarfieldBackdrop';
import Navbar from './components/Navbar';
import HeroSection from './components/HeroSection';
import ProjectsSection from './components/ProjectsSection';
import WorkDetailView from './components/WorkDetailView';
import AboutSection from './components/AboutSection';
import ContactFooterSection from './components/ContactFooterSection';

const ROUTE_ORDER = { home: 0, works: 1, about: 2, contact: 3, detail: 4 };
const CURTAIN_LABELS = {
  home: '01 · GALLERY',
  works: '02 · WORKS',
  about: '03 · ABOUT',
  contact: '04 · CONTACT',
  detail: '05 · PROJECT',
};

export default function App() {
  const [showDeskIntro, setShowDeskIntro] = useState(true);
  const [view, setView] = useState('home'); // 'home' | 'works' | 'about' | 'contact' | 'detail'
  const [selectedWork, setSelectedWork] = useState(PROJECTS[0]);
  const [audioOn, setAudioOn] = useState(false);

  const [wipePhase, setWipePhase] = useState('idle');
  const [wipeDir, setWipeDir] = useState(1);
  const [curtainLabel, setCurtainLabel] = useState('');
  const viewRef = useRef('home');

  useEffect(() => {
    viewRef.current = view;
    ambientAudio.setMuffled(view !== 'home');
  }, [view]);

  const navigate = useCallback((nextView, work = null) => {
    if (nextView === viewRef.current && !work) return;

    const dir = (ROUTE_ORDER[nextView] ?? 1) >= (ROUTE_ORDER[viewRef.current] ?? 0) ? 1 : -1;
    setWipeDir(dir);
    setCurtainLabel(CURTAIN_LABELS[nextView] || 'YuGeneral.');
    setWipePhase('covering');

    if (nextView === 'detail') {
      ambientAudio.playCue('work-open', { pan: dir * 0.22 });
    } else if (viewRef.current === 'detail' && nextView === 'works') {
      ambientAudio.playCue('work-close', { pan: dir * 0.22 });
    } else {
      ambientAudio.playCue('page-shift', { pan: dir * 0.22 });
    }

    setTimeout(() => {
      if (work) setSelectedWork(work);
      setView(nextView);
      window.scrollTo({ top: 0, behavior: 'instant' });
      setWipePhase('uncovering');
    }, 260);

    setTimeout(() => {
      setWipePhase('idle');
    }, 620);
  }, []);

  const handleOpenWork = useCallback(
    (work) => {
      navigate('detail', work);
    },
    [navigate]
  );

  const handleEnterFromDesk = (withSound) => {
    setShowDeskIntro(false);
    if (withSound) {
      ambientAudio.start();
      ambientAudio.playCue('enter-studio');
      setAudioOn(true);
    }
  };

  const toggleAudio = () => {
    const next = ambientAudio.toggle();
    setAudioOn(next);
  };

  useEffect(() => {
    return () => ambientAudio.stop();
  }, []);

  return (
    <>
      <CustomCursor />

      {showDeskIntro && <SpaceCampingIntro onEnter={handleEnterFromDesk} />}

      {/* Outer Wilds-inspired 2,400-star GLSL twinkling slowly-rotating starfield ONLY behind Works / About / Contact / Detail */}
      {!showDeskIntro && view !== 'home' && <StarfieldBackdrop />}

      {/* 2-Layer Directional Wipe Route Curtain */}
      <div
        className={`wipe-curtain wipe-phase-${wipePhase} ${
          wipeDir < 0 ? 'wipe-dir-rev' : 'wipe-dir-fwd'
        }`}
        aria-hidden="true"
      >
        <div className="wipe-sheet wipe-sheet-1" />
        <div className="wipe-sheet wipe-sheet-2">
          <div className="wipe-leading-streak" />
        </div>
        <span className="wipe-label">{curtainLabel}</span>
      </div>

      <Navbar view={view} onNavigate={(next) => navigate(next)} />

      <main
        id="main-content"
        className={`main-stage stage-phase-${wipePhase}`}
        style={{ '--wipe-dir': wipeDir }}
      >
        {!showDeskIntro && view === 'home' && <HeroSection onOpenWork={handleOpenWork} />}

        {view === 'works' && (
          <ProjectsSection
            onOpenWork={handleOpenWork}
            onBackHome={() => navigate('home')}
          />
        )}

        {view === 'about' && <AboutSection onOpenWork={handleOpenWork} />}

        {view === 'detail' && (
          <WorkDetailView
            project={selectedWork}
            onBackWorks={() => navigate('works')}
            onSelectWork={handleOpenWork}
          />
        )}

        {view === 'contact' && <ContactFooterSection />}
      </main>

      {/* Bottom-Right Persistent Cinema Utility Controls */}
      <div className="floating-corner-tools">
        {view === 'home' && !showDeskIntro && (
          <button
            type="button"
            className="corner-circle-btn"
            onClick={() => {
              ambientAudio.playCue('confirm');
              setShowDeskIntro(true);
            }}
            title="返回 3D 星空营地开场"
            aria-label="返回 3D 星空营地开场"
          >
            <Monitor size={16} />
          </button>
        )}
        <button
          type="button"
          className={`corner-circle-btn ${audioOn ? 'is-playing' : ''}`}
          onClick={toggleAudio}
          title={audioOn ? '静音背景音乐与音效' : '开启背景音乐与音效'}
          aria-label={audioOn ? '静音' : '开启声音'}
        >
          {audioOn ? <Volume2 size={17} /> : <VolumeX size={17} />}
        </button>
      </div>
    </>
  );
}
