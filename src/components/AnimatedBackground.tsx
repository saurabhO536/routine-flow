import { memo, useEffect, useRef } from "react";

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  alpha: number;
}

function AnimatedBackgroundBase() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let frameId = 0;
    let width = window.innerWidth;
    let height = window.innerHeight;

    const particles: Particle[] = Array.from({ length: 36 }).map(() => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.2,
      vy: (Math.random() - 0.5) * 0.2,
      radius: 1 + Math.random() * 3,
      alpha: 0.1 + Math.random() * 0.45,
    }));

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width;
      canvas.height = height;
    };

    resize();
    window.addEventListener("resize", resize);

    const drawBlob = (cx: number, cy: number, r: number, c1: string, c2: string) => {
      const gradient = ctx.createRadialGradient(cx, cy, r * 0.2, cx, cy, r);
      gradient.addColorStop(0, c1);
      gradient.addColorStop(1, c2);
      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();
    };

    const loop = (t: number) => {
      ctx.clearRect(0, 0, width, height);

      const time = t * 0.0001;
      drawBlob(
        width * (0.18 + Math.sin(time * 1.2) * 0.03),
        height * (0.2 + Math.cos(time) * 0.02),
        Math.max(width, height) * 0.28,
        "rgba(14, 165, 233, 0.24)",
        "rgba(14, 165, 233, 0)"
      );
      drawBlob(
        width * (0.82 + Math.sin(time * 1.4 + 1.6) * 0.03),
        height * (0.72 + Math.cos(time * 1.3) * 0.02),
        Math.max(width, height) * 0.26,
        "rgba(236, 72, 153, 0.2)",
        "rgba(236, 72, 153, 0)"
      );

      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;

        if (p.x < -20) p.x = width + 20;
        if (p.x > width + 20) p.x = -20;
        if (p.y < -20) p.y = height + 20;
        if (p.y > height + 20) p.y = -20;

        ctx.beginPath();
        ctx.fillStyle = `rgba(255,255,255,${p.alpha})`;
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fill();
      }

      frameId = requestAnimationFrame(loop);
    };

    frameId = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(255,255,255,0.22),transparent_50%),radial-gradient(circle_at_bottom_right,rgba(59,130,246,0.16),transparent_60%)] dark:bg-[radial-gradient(circle_at_top_left,rgba(6,182,212,0.2),transparent_45%),radial-gradient(circle_at_bottom_right,rgba(244,114,182,0.2),transparent_55%)]" />
      <canvas ref={canvasRef} className="h-full w-full" />
    </div>
  );
}

const AnimatedBackground = memo(AnimatedBackgroundBase);

export default AnimatedBackground;
