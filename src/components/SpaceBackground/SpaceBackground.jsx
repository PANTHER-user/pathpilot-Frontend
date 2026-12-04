import { useEffect, useRef } from "react";
import "./space.css";

const COLORS = ["255,255,255", "232,211,162", "201,162,77"]; // white + champagne gold

const SpaceBackground = () => {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    const reduce = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    let width = 0;
    let height = 0;
    let stars = [];
    let shooting = null;
    let nextShot = performance.now() + 3000;
    let mouseX = 0;
    let mouseY = 0;
    let targetX = 0;
    let targetY = 0;
    let raf;

    const draw = (time) => {
      ctx.clearRect(0, 0, width, height);

      mouseX += (targetX - mouseX) * 0.05;
      mouseY += (targetY - mouseY) * 0.05;

      for (const s of stars) {
        if (!reduce) {
          s.y -= s.speed;
          if (s.y < -2) {
            s.y = height + 2;
            s.x = Math.random() * width;
          }
        }
        const alpha = reduce
          ? 0.8
          : 0.55 + 0.45 * Math.sin(time / 700 + s.phase);
        ctx.beginPath();
        ctx.fillStyle = `rgba(${s.color},${alpha})`;
        // bigger stars are "closer", so they move more with the mouse
        ctx.arc(
          s.x + mouseX * s.r * 6,
          s.y + mouseY * s.r * 6,
          s.r,
          0,
          Math.PI * 2,
        );
        ctx.fill();
      }

      if (reduce) return;

      if (!shooting && time > nextShot) {
        shooting = {
          x: width * 0.3 + Math.random() * width * 0.7,
          y: Math.random() * Math.min(height, 500) * 0.5,
          vx: -7,
          vy: 3.5,
          life: 0,
        };
      }

      if (shooting) {
        const speed = Math.hypot(shooting.vx, shooting.vy);
        const tailX = shooting.x - (shooting.vx / speed) * 90;
        const tailY = shooting.y - (shooting.vy / speed) * 90;
        const grad = ctx.createLinearGradient(
          shooting.x,
          shooting.y,
          tailX,
          tailY,
        );
        grad.addColorStop(0, "rgba(255,240,200,1)");
        grad.addColorStop(1, "rgba(201,162,77,0)");

        ctx.strokeStyle = grad;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(shooting.x, shooting.y);
        ctx.lineTo(tailX, tailY);
        ctx.stroke();

        shooting.x += shooting.vx;
        shooting.y += shooting.vy;
        shooting.life += 1;

        if (
          shooting.life > 70 ||
          shooting.x < -100 ||
          shooting.y > height + 100
        ) {
          shooting = null;
          nextShot = time + 5000 + Math.random() * 6000;
        }
      }
    };

    let lastW = 0;
    let lastH = 0;

    const resize = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      // phone address bar hides/shows while scrolling: ignore small height changes
      if (w === lastW && Math.abs(h - lastH) < 120) return;
      lastW = w;
      lastH = h;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = w;
      height = h;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const count = Math.min(220, Math.floor((width * height) / 9000));
      stars = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        r: Math.random() * 1.4 + 0.3,
        speed: Math.random() * 0.15 + 0.03,
        phase: Math.random() * Math.PI * 2,
        color: COLORS[Math.floor(Math.random() * COLORS.length)],
      }));

      if (reduce) draw(0);
    };

    const handleMove = (e) => {
      targetX = (e.clientX / window.innerWidth - 0.5) * 2;
      targetY = (e.clientY / window.innerHeight - 0.5) * 2;
    };

    const loop = (time) => {
      draw(time);
      raf = requestAnimationFrame(loop);
    };

    resize();
    window.addEventListener("resize", resize);
    if (!reduce) {
      window.addEventListener("pointermove", handleMove);
      raf = requestAnimationFrame(loop);
    }

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", handleMove);
    };
  }, []);

  return (
    <>
      <div className="nebula" />
      <canvas ref={canvasRef} className="space-canvas" />
      <div className="planet" />
    </>
  );
};

export default SpaceBackground;
