import { useEffect, useMemo, useState } from 'react';
import { PROFILE } from '../data/portfolioData';
import PillNav from './PillNav';

function NavPhoneBubbleIcon() {
  return (
    <svg
      width="1em"
      height="1em"
      viewBox="0 0 64 64"
      fill="none"
      stroke="currentColor"
      strokeWidth="4.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      style={{ display: 'block', flexShrink: 0 }}
    >
      <path d="M32 8C16.5 8 10 15.5 10 30C10 40 13.2 46.8 20 49.8V57L28.5 51.6C29.6 51.8 30.8 51.9 32 51.9C47.5 51.9 54 44.5 54 30C54 15.5 47.5 8 32 8Z" />
      <path
        fill="currentColor"
        stroke="none"
        d="M23.5 18.5C21.8 18.5 20.2 20.1 20.2 22.2C20.2 31.8 28.2 40.6 38.4 41.2C40.6 41.3 42.4 39.7 42.4 37.9V35.2C42.4 33.9 41.4 32.9 40.1 32.7L36.5 32.1C35.3 31.9 34.1 32.5 33.5 33.5L32.6 34.9C29.4 33.4 27 30.8 25.7 27.6L27.1 26.7C28.1 26.1 28.7 24.9 28.5 23.7L27.9 20.4C27.7 19.3 26.7 18.5 25.5 18.5H23.5Z"
      />
      <path d="M34 23.5C36.6 23.8 38.7 25.9 39 28.5" strokeWidth="3.8" />
      <path d="M34.5 19C39.6 19.5 43.5 23.4 44 28.5" strokeWidth="3.8" />
      <path d="M35 14.5C42.4 15.2 48 21 48.6 28.5" strokeWidth="3.8" />
    </svg>
  );
}

export default function Navbar({ view, onNavigate }) {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const navItems = useMemo(
    () => [
      { label: '作品', href: 'works' },
      { label: '关于', href: 'about' },
      { label: '联系', href: 'contact', icon: <NavPhoneBubbleIcon /> },
    ],
    []
  );

  const activeHref =
    view === 'works' || view === 'detail'
      ? 'works'
      : view === 'about'
        ? 'about'
        : view === 'contact'
          ? 'contact'
          : '';

  return (
    <header className={`pill-nav-shell ${scrolled ? 'is-scrolled' : ''}`}>
      <button
        type="button"
        className="brand-wordmark brand-btn"
        onClick={() => onNavigate('home')}
        aria-label="返回立体画廊首页"
      >
        {PROFILE.wordmark}
        <span className="brand-wordmark-dot">.</span>
      </button>

      <span className="pill-nav-divider" aria-hidden="true" />

      <PillNav
        items={navItems}
        activeHref={activeHref}
        theme="dark"
        size="sm"
        surface="none"
        itemStyle="pill"
        hoverEffect="fill"
        indicator="pill"
        stretch={0.51}
        ariaLabel="主导航"
        onItemClick={(item) => {
          if (item?.href) onNavigate(item.href);
        }}
      />
    </header>
  );
}
