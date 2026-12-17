import { useEffect, useState } from 'react';

const root = document.documentElement;
const system = window.matchMedia('(prefers-color-scheme: dark)');

function saved() {
  try {
    return localStorage.getItem('theme');
  } catch {
    return null;
  }
}

export default function Navigation() {
  const [theme, setTheme] = useState(() => root.dataset.theme || 'light');

  useEffect(() => {
    root.dataset.theme = theme;
  }, [theme]);

  // Until someone presses the button, follow the phone or computer's own setting.
  useEffect(() => {
    const follow = (e) => saved() || setTheme(e.matches ? 'dark' : 'light');
    system.addEventListener('change', follow);
    return () => system.removeEventListener('change', follow);
  }, []);

  const toggle = () => {
    const next = theme === 'dark' ? 'light' : 'dark';
    setTheme(next);
    try {
      localStorage.setItem('theme', next);
    } catch {
      // Private browsing can refuse to save; the switch still works for this visit.
    }
  };

  const dark = theme === 'dark';

  return (
    <nav className="nav">
      <a href="#about">about</a>
      <a href="#projects">projects</a>
      <button type="button" className="theme" onClick={toggle} aria-label={dark ? 'Use light mode' : 'Use dark mode'}>
        {dark ? (
          <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
            <circle cx="12" cy="12" r="4.5" fill="currentColor" />
            <path
              d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M4.9 19.1l1.8-1.8M17.3 6.7l1.8-1.8"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
          </svg>
        ) : (
          <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
            <path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z" fill="currentColor" />
          </svg>
        )}
      </button>
    </nav>
  );
}
