'use client';

import React, { useEffect, useRef, useState } from 'react';

export default function ClientWrapper({ children }: { children: React.ReactNode }) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');

  // Load theme preference on mount
  useEffect(() => {
    const savedTheme = localStorage.getItem('ecopulse_theme') as 'dark' | 'light';
    if (savedTheme) {
      setTheme(savedTheme);
      document.body.className = savedTheme === 'light' ? 'light-theme' : '';
    }
  }, []);

  const toggleTheme = () => {
    const nextTheme = theme === 'dark' ? 'light' : 'dark';
    setTheme(nextTheme);
    localStorage.setItem('ecopulse_theme', nextTheme);
    document.body.className = nextTheme === 'light' ? 'light-theme' : '';
  };

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    // Track cursor coordinates for the glow effect
    const handleMouseMove = (e: MouseEvent) => {
      container.style.setProperty('--x', `${e.clientX}px`);
      container.style.setProperty('--y', `${e.clientY}px`);
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
    };
  }, []);

  return (
    <div ref={containerRef} className="relative min-h-screen flex flex-col">
      {/* Radial cursor glow */}
      <div className="cursor-glow pointer-events-none fixed inset-0 z-10" />

      {children}
    </div>
  );
}
