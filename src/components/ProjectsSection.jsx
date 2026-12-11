import { useMemo, useState } from 'react';
import { PROJECT_FILTERS, PROJECTS } from '../data/portfolioData';
import { ambientAudio } from '../utils/ambientAudio';
import GooeyNav from './GooeyNav';

export default function ProjectsSection({ onOpenWork, onBackHome }) {
  const [filterIdx, setFilterIdx] = useState(0);
  const filter = PROJECT_FILTERS[filterIdx] || '全部';

  const filterItems = useMemo(
    () => PROJECT_FILTERS.map((label) => ({ label })),
    []
  );

  const visibleProjects =
    filter === '全部'
      ? PROJECTS
      : PROJECTS.filter((p) => p.filter === filter);

  const handleCardMove = (e) => {
    const media = e.currentTarget.querySelector('.work-card-media');
    if (!media) return;
    const rect = media.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    const rotY = (px - 0.5) * 5.5;
    const rotX = (0.5 - py) * 5.5;
    media.style.transform = `perspective(900px) rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg)`;
    media.style.setProperty('--mx', `${(px * 100).toFixed(1)}%`);
    media.style.setProperty('--my', `${(py * 100).toFixed(1)}%`);
  };

  const handleCardLeave = (e) => {
    const media = e.currentTarget.querySelector('.work-card-media');
    if (!media) return;
    media.style.transform = 'perspective(900px) rotateX(0deg) rotateY(0deg)';
  };

  return (
    <section className="works-section works-page-view">
      <div className="container-1700">
        <div className="works-header">
          <h1 className="works-title">全部作品</h1>
          <button
            type="button"
            className="works-archive-link works-back-btn"
            onClick={onBackHome}
          >
            返回立体画廊
          </button>
        </div>

        <div className="works-filter-bar is-gooey-bar">
          <GooeyNav
            items={filterItems}
            activeIndex={filterIdx}
            theme="dark"
            size="md"
            frame={true}
            particleCount={15}
            spread={56}
            animationTime={600}
            timeVariance={300}
            gooeyness={0.5}
            wobble={0.5}
            hoverEffect={true}
            colors={['#ff5a1f', '#ff8a3a', '#ffb020']}
            onChange={(idx) => {
              ambientAudio.playCue('index-step');
              setFilterIdx(idx);
            }}
          />
        </div>

        <div className="works-gallery-grid works-asym-grid">
          {visibleProjects.map((project, idx) => (
            <article
              key={project.id}
              data-cursor="view"
              className={`work-gallery-card ${
                filter === '全部' && idx < 2 ? 'is-two-up' : 'is-three-up'
              }`}
              onClick={() => onOpenWork(project)}
              onMouseEnter={() => ambientAudio.playCue('card-focus')}
              onMouseMove={handleCardMove}
              onMouseLeave={handleCardLeave}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onOpenWork(project);
                }
              }}
            >
              <div className="work-card-media">
                <img src={project.image} alt={project.title} loading="lazy" />
                <div className="work-card-sheen" />
              </div>

              <div className="work-card-caption">
                <div>
                  <h2 className="work-card-title">{project.title}</h2>
                  <p className="work-card-meta">
                    {project.filter} · {project.role} · {project.tools}
                  </p>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
