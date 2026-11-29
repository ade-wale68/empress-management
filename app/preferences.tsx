'use client';
import { useEffect, useState } from 'react';

export function ThemeSwitch() {
  const [dark, setDark] = useState(false);
  useEffect(() => {
    setDark(document.documentElement.dataset.theme === 'dark');
  }, []);
  function toggle() {
    const next = document.documentElement.dataset.theme !== 'dark';
    const theme = next ? 'dark' : 'light';
    document.documentElement.dataset.theme = theme;
    setDark(next);
    try { localStorage.setItem('empress-theme', theme); } catch {}
  }
  return <button type="button" className="themeSwitch" role="switch" aria-label="Dark mode" aria-checked={dark}
    title={dark ? 'Switch to light mode' : 'Switch to dark mode'} onClick={toggle}>
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
      <path className="moon" d="M20.5 14.2A8.8 8.8 0 0 1 9.8 3.5a9 9 0 1 0 10.7 10.7Z"/>
      <g className="sun"><circle cx="12" cy="12" r="4"/><path d="M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2"/></g>
    </svg>
  </button>;
}
