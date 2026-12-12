import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { ADVANTAGES, PROFILE } from '../data/portfolioData';

export default function AboutSection() {
  const sectionRef = useRef(null);
  const [progress, setProgress] = useState(0.22);

  useEffect(() => {
    const updateProgress = () => {
      const el = sectionRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const total = Math.max(rect.height - window.innerHeight * 0.5, 1);
      const passed = window.innerHeight * 0.35 - rect.top;
      setProgress(Math.min(1, Math.max(0.16, passed / total)));
    };
    updateProgress();
    window.addEventListener('scroll', updateProgress, { passive: true });
    return () => window.removeEventListener('scroll', updateProgress);
  }, []);

  return (
    <section id="about" ref={sectionRef} className="about-imprint about-page-view">
      <div className="container-about">
        {/* Top split: Sticky 2:3 Portrait + Right Editorial Bio & Red Scroll Progress Rule */}
        <div className="about-split">
          <div className="about-portrait-col">
            <div className="about-negative is-transparent-avatar">
              <img
                src="/images/about-astronaut.webp"
                alt={`${PROFILE.name} — 3D 设计师`}
                decoding="async"
              />
            </div>
          </div>

          <div className="about-editorial-col">
            <div className="about-progress-track" aria-hidden="true">
              <div
                className="about-progress-fill"
                style={{ transform: `scaleY(${progress})` }}
              />
            </div>

            <h1 className="about-name-display">{PROFILE.name}</h1>
            <p className="about-role-sub">{PROFILE.role}</p>

            <div className="about-bio-stack">
              {PROFILE.bioParagraphs.map((paragraph, i) => (
                <p key={i} className="about-bio-p">
                  {paragraph}
                </p>
              ))}
            </div>

            <div className="about-rule" />

            <dl className="about-dl">
              {PROFILE.metadata.map((item) => (
                <div key={item.label}>
                  <dt>{item.label}</dt>
                  <dd>{item.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>

        {/* Merged Core Advantages & Pipeline Rows */}
        <div className="capabilities-block">
          <div className="section-sub-bar">
            <h2 className="section-heading-sm">核心优势与管线</h2>
          </div>

          <div className="capability-list">
            {ADVANTAGES.map((item) => (
              <div key={item.index} className="capability-row">
                <span className="capability-idx tabular-nums">{item.index}</span>
                <span className="capability-name">{item.title}</span>
                <span className="capability-role">{item.role}</span>
                <span className="capability-summary">{item.summary}</span>
                <ArrowUpRight size={15} className="capability-arrow" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
