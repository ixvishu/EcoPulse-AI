'use client';

import React, { useEffect, useRef } from 'react';

interface Particle {
  x: number;
  y: number;
  r: number; // size/radius
  d: number; // density/weight
  color: string;
  speed: number;
  angle: number;
  spin: number;
  type: 'leaf' | 'firefly';
  opacity: number;
  opacityDirection: number;
}

export default function NatureCanvas({ theme }: { theme?: 'dark' | 'light' }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationId: number;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', handleResize);

    // Initializing nature particle pool
    const particles: Particle[] = [];
    const maxParticles = 60; // 30 leaves, 30 fireflies

    const leafColors = ['#10b981', '#059669', '#34d399', '#86efac'];

    for (let i = 0; i < maxParticles; i++) {
      let type: 'leaf' | 'firefly' = 'leaf';
      if (i >= 30) type = 'firefly';

      particles.push({
        x: Math.random() * width,
        y: Math.random() * height - height, // Start above the screen
        r: type === 'firefly' ? Math.random() * 2 + 1 : Math.random() * 10 + 6,
        d: Math.random() * 1.5 + 0.5,
        color: type === 'leaf' 
          ? leafColors[Math.floor(Math.random() * leafColors.length)]
          : '#a7f3d0', // green glow fireflies
        speed: type === 'firefly' ? Math.random() * 0.5 + 0.2 : Math.random() * 1.5 + 0.8,
        angle: Math.random() * Math.PI * 2,
        spin: (Math.random() - 0.5) * 0.02,
        type,
        opacity: Math.random() * 0.7 + 0.3,
        opacityDirection: Math.random() > 0.5 ? 1 : -1,
      });
    }

    // Helper to draw organic shapes
    const drawOrganicParticle = (
      context: CanvasRenderingContext2D,
      p: Particle
    ) => {
      context.save();
      context.translate(p.x, p.y);
      context.rotate(p.angle);
      context.globalAlpha = p.type === 'firefly' ? p.opacity : 0.8;
      context.fillStyle = p.color;

      if (p.type === 'leaf') {
        // Leaf shape
        context.beginPath();
        context.moveTo(0, -p.r);
        context.quadraticCurveTo(p.r * 0.6, -p.r * 0.5, p.r * 0.2, 0);
        context.quadraticCurveTo(p.r * 0.8, p.r * 0.5, 0, p.r);
        context.quadraticCurveTo(-p.r * 0.8, p.r * 0.5, -p.r * 0.2, 0);
        context.quadraticCurveTo(-p.r * 0.6, -p.r * 0.5, 0, -p.r);
        context.closePath();
        context.fill();
      } else {
        // Firefly glow
        const gradient = context.createRadialGradient(0, 0, 0, 0, 0, p.r * 4);
        gradient.addColorStop(0, p.color);
        gradient.addColorStop(0.3, 'rgba(16, 185, 129, 0.4)');
        gradient.addColorStop(1, 'rgba(16, 185, 129, 0)');
        context.fillStyle = gradient;
        context.beginPath();
        context.arc(0, 0, p.r * 4, 0, Math.PI * 2);
        context.fill();
      }

      context.restore();
    };

    const updateAndDraw = () => {
      ctx.clearRect(0, 0, width, height);

      // Render dark mode overlay
      const isDark = theme !== 'light';

      particles.forEach((p) => {
        // Update positions
        if (p.type === 'leaf') {
          // Wind + Fall speed
          p.x += Math.sin(p.angle) * 0.5 + 0.3; // slight drift right
          p.y += p.speed;
          p.angle += p.spin;

          // Recycle if bottom or sides exceeded
          if (p.y > height + p.r || p.x > width + p.r || p.x < -p.r) {
            p.y = -20;
            p.x = Math.random() * width;
            p.speed = Math.random() * 1.5 + 0.8;
            p.angle = Math.random() * Math.PI * 2;
          }
        } else {
          // Firefly drifting path
          p.x += (Math.sin(p.angle) * 0.4);
          p.y += (Math.cos(p.angle) * 0.4) - 0.1; // slow rising path
          p.angle += p.spin * 2;

          // Twinkle opacity logic
          p.opacity += p.opacityDirection * 0.015;
          if (p.opacity >= 0.95) p.opacityDirection = -1;
          if (p.opacity <= 0.15) p.opacityDirection = 1;

          // Recycle firefly
          if (p.y < -20 || p.x < -20 || p.x > width + 20 || p.y > height + 20) {
            p.y = height + 10;
            p.x = Math.random() * width;
            p.angle = Math.random() * Math.PI * 2;
          }
        }

        // Only draw fireflies if theme is dark, or draw with lower opacity in light
        if (p.type === 'firefly' && !isDark) {
          // in light mode, fireflies are dim
          const originalColor = p.color;
          p.color = 'rgba(34, 197, 94, 0.4)';
          drawOrganicParticle(ctx, p);
          p.color = originalColor;
        } else {
          drawOrganicParticle(ctx, p);
        }
      });

      animationId = requestAnimationFrame(updateAndDraw);
    };

    animationId = requestAnimationFrame(updateAndDraw);

    return () => {
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(animationId);
    };
  }, [theme]);

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none fixed inset-0 z-0 h-full w-full opacity-60"
    />
  );
}
