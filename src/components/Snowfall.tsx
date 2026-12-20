import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { useChristmasSeason } from "../lib/christmas";
import { useSnow } from "../store/snow";

interface Flake {
  x: number;
  y: number;
  radius: number;
  speed: number;
  drift: number;
  sway: number;
  windFactor: number;
  phase: number;
  alpha: number;
  star: boolean;
}

function createFlake(width: number, height: number, randomY = true): Flake {
  const radius = 0.55 + Math.random() * 1.4;
  const star = radius > 1.6 && Math.random() < 0.32;
  return {
    x: Math.random() * width,
    y: randomY ? Math.random() * height : -10,
    radius,
    speed: 10 + Math.random() * 22,
    drift: -8 + Math.random() * 16,
    sway: 10 + Math.random() * 18,
    windFactor: 0.5 + Math.random() * 1.1,
    phase: Math.random() * Math.PI * 2,
    alpha: 0.1 + Math.random() * 0.2,
    star,
  };
}

export default function Snowfall() {
  const { enabled } = useSnow();
  const seasonal = useChristmasSeason();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!enabled || !seasonal) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let flakes: Flake[] = [];
    let rafId = 0;
    let lastTime = performance.now();
    let elapsed = 0;

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.max(44, Math.min(110, Math.round(width / 18)));
      flakes = Array.from({ length: count }, () => createFlake(width, height));
    };

    const draw = (dt: number) => {
      const dark = document.documentElement.classList.contains("dark");
      elapsed += dt;
      // Two slow waves make gusts that change both strength and direction.
      const gust =
        Math.sin(elapsed * 0.55) * 0.65 + Math.sin(elapsed * 0.21 + 1.7) * 0.35;
      ctx.clearRect(0, 0, width, height);
      ctx.fillStyle = dark ? "#ffffff" : "#64748b";

      for (const flake of flakes) {
        if (!reduceMotion) {
          flake.phase += dt * (0.8 + flake.radius * 0.2);
          // Horizontal velocity only: y always increases, so snow still
          // falls from the top and never travels upward.
          const turbulence =
            Math.sin(elapsed * 1.3 + flake.y * 0.015 + flake.phase) * 9;
          const flutter = Math.sin(elapsed * 2.1 + flake.phase * 2.7) * 6;
          const vx =
            flake.drift +
            Math.sin(flake.phase) * flake.sway +
            gust * 42 * flake.windFactor +
            turbulence +
            flutter;
          flake.x += vx * dt;
          flake.y += flake.speed * (1 + Math.max(0, gust) * 0.2) * dt;
          if (flake.y > height + 8) {
            flake.y = -8;
            flake.x = Math.random() * width;
          }
          if (flake.x < -10) flake.x = width + 10;
          if (flake.x > width + 10) flake.x = -10;
        }

        ctx.globalAlpha = flake.alpha * (dark ? 1 : 0.72);
        if (flake.star) {
          const arm = flake.radius * 2.1;
          ctx.strokeStyle = dark ? "#ffffff" : "#64748b";
          ctx.lineWidth = 0.8;
          ctx.beginPath();
          ctx.moveTo(flake.x - arm, flake.y);
          ctx.lineTo(flake.x + arm, flake.y);
          ctx.moveTo(flake.x, flake.y - arm);
          ctx.lineTo(flake.x, flake.y + arm);
          ctx.stroke();
        } else {
          ctx.beginPath();
          ctx.arc(flake.x, flake.y, flake.radius, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.globalAlpha = 1;
    };

    const tick = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      draw(dt);
      rafId = requestAnimationFrame(tick);
    };

    resize();
    if (reduceMotion) {
      draw(0);
    } else {
      rafId = requestAnimationFrame(tick);
    }

    window.addEventListener("resize", resize);
    return () => {
      window.removeEventListener("resize", resize);
      cancelAnimationFrame(rafId);
    };
  }, [enabled, seasonal]);

  if (!enabled || !seasonal) return null;

  return createPortal(
    <canvas ref={canvasRef} className="snowfall-canvas" />,
    document.body,
  );
}
