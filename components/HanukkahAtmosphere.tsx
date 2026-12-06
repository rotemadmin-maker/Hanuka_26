import React, { useEffect, useRef } from 'react';

interface Spark {
  x: number;
  y: number;
  radius: number;
  vx: number;
  vy: number;
  alpha: number;
  alphaSpeed: number;
  hue: 'gold' | 'blue';
}

const HanukkahAtmosphere: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    let animationFrameId = 0;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', handleResize);

    const sparkCount = Math.min(42, Math.max(22, Math.floor(width / 38)));
    const sparks: Spark[] = Array.from({ length: sparkCount }, (_, i) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      radius: 1.5 + Math.random() * 3.8,
      vx: (Math.random() - 0.5) * 0.25,
      vy: -(0.18 + Math.random() * 0.42),
      alpha: 0.15 + Math.random() * 0.45,
      alphaSpeed: (Math.random() > 0.5 ? 1 : -1) * (0.002 + Math.random() * 0.004),
      hue: i % 3 === 0 ? 'blue' : 'gold',
    }));

    const render = () => {
      ctx.clearRect(0, 0, width, height);

      for (const s of sparks) {
        s.x += s.vx;
        s.y += s.vy;
        s.alpha += s.alphaSpeed;

        if (s.alpha <= 0.12 || s.alpha >= 0.65) {
          s.alphaSpeed *= -1;
        }

        if (s.y < -12) {
          s.y = height + 12;
          s.x = Math.random() * width;
        }
        if (s.x < -12) s.x = width + 12;
        if (s.x > width + 12) s.x = -12;

        const gradient = ctx.createRadialGradient(s.x, s.y, 0, s.x, s.y, s.radius * 3.2);
        if (s.hue === 'gold') {
          gradient.addColorStop(0, `rgba(251, 191, 36, ${s.alpha})`);
          gradient.addColorStop(0.5, `rgba(245, 158, 11, ${s.alpha * 0.45})`);
          gradient.addColorStop(1, 'rgba(245, 158, 11, 0)');
        } else {
          gradient.addColorStop(0, `rgba(59, 130, 246, ${s.alpha * 0.7})`);
          gradient.addColorStop(0.5, `rgba(15, 45, 107, ${s.alpha * 0.25})`);
          gradient.addColorStop(1, 'rgba(15, 45, 107, 0)');
        }

        ctx.beginPath();
        ctx.arc(s.x, s.y, s.radius * 3.2, 0, Math.PI * 2);
        ctx.fillStyle = gradient;
        ctx.fill();
      }

      animationFrameId = requestAnimationFrame(render);
    };

    animationFrameId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 pointer-events-none z-0 w-full h-full"
    />
  );
};

export default HanukkahAtmosphere;
