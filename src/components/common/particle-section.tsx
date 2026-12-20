
"use client";

import { useEffect, useRef } from "react";

type ParticleSectionProps = {
  children: React.ReactNode;
};

type Particle = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  life: number;
  maxLife: number;
  color: string;
};

export default function ParticleSection({
  children,
}: ParticleSectionProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const particlesRef = useRef<Particle[]>([]);
  const animationRef = useRef<number | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const section = canvas?.parentElement;

    if (!canvas || !section) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);

      const width = section.clientWidth;
      const height = section.clientHeight;

      canvas.width = width * dpr;
      canvas.height = height * dpr;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();

    const observer = new ResizeObserver(resize);
    observer.observe(section);

    return () => {
      observer.disconnect();

      if (animationRef.current !== null) {
        cancelAnimationFrame(animationRef.current);
      }

      particlesRef.current = [];
    };
  }, []);

  const handleClick = (
    event: React.MouseEvent<HTMLDivElement>
  ) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    if (
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);

    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;

    // Previous animation stop
    if (animationRef.current !== null) {
      cancelAnimationFrame(animationRef.current);
    }

    // Previous particles clear
    particlesRef.current = [];

    const count = window.innerWidth < 768 ? 50 : 100;

    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 2 + Math.random() * 5;
      const life = 70 + Math.random() * 50;

      particlesRef.current.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        size: 1 + Math.random() * 2,
        life,
        maxLife: life,
        color:
          Math.random() > 0.5
            ? "#a855f7"
            : "#3b82f6",
      });
    }

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const animate = () => {
      const width = canvas.clientWidth;
      const height = canvas.clientHeight;

      ctx.clearRect(0, 0, width, height);

      particlesRef.current = particlesRef.current.filter(
        (particle) => particle.life > 0
      );

      particlesRef.current.forEach((particle) => {
        particle.x += particle.vx;
        particle.y += particle.vy;

        particle.vx *= 0.985;
        particle.vy *= 0.985;

        particle.life -= 1;

        ctx.beginPath();
        ctx.globalAlpha = Math.max(
          0,
          particle.life / particle.maxLife
        );

        ctx.fillStyle = particle.color;
        ctx.shadowBlur = 8;
        ctx.shadowColor = particle.color;

        ctx.arc(
          particle.x,
          particle.y,
          particle.size,
          0,
          Math.PI * 2
        );

        ctx.fill();
      });

      ctx.globalAlpha = 1;
      ctx.shadowBlur = 0;

      if (particlesRef.current.length > 0) {
        animationRef.current = requestAnimationFrame(animate);
      } else {
        ctx.clearRect(0, 0, width, height);
        animationRef.current = null;
      }
    };

    animate();
  };

  return (
    <div
      onClick={handleClick}
      className="relative isolate"
    >
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-20 h-full w-full"
      />

      <div className="relative z-10">
        {children}
      </div>
    </div>
  );
}
