'use client';

import { useEffect, useRef } from 'react';

const PARTICLE_COLOR = '#06b6d4';
const RESOLUTION = 4;
const HOVER_AREA_RADIUS = 200;
const FRICTION = 0.9;
const SPRING = 0.08;
const DRIFT_SPEED = 0.005;

class Particle {
  targetX: number;
  targetY: number;
  shape: string;
  x: number;
  y: number;
  initialX: number;
  initialY: number;
  vx: number;
  vy: number;
  size: number;

  constructor(
    targetX: number,
    targetY: number,
    shape: string,
    box: { x: number; y: number; w: number; h: number }
  ) {
    this.targetX = targetX;
    this.targetY = targetY;
    this.shape = shape;
    this.x = box.x + Math.random() * box.w;
    this.y = box.y + Math.random() * box.h;
    this.initialX = this.x;
    this.initialY = this.y;
    this.vx = 0;
    this.vy = 0;
    this.size = Math.random() * 2 + 1;
  }

  update(isFormed: boolean, box: { x: number; y: number; w: number; h: number }) {
    let targetX: number;
    let targetY: number;

    if (isFormed) {
      targetX = this.targetX;
      targetY = this.targetY;
    } else {
      if (Math.random() < DRIFT_SPEED) {
        this.initialX = box.x + Math.random() * box.w;
        this.initialY = box.y + Math.random() * box.h;
      }
      targetX = this.initialX;
      targetY = this.initialY;
    }

    const dx = targetX - this.x;
    const dy = targetY - this.y;

    this.vx += dx * SPRING;
    this.vy += dy * SPRING;
    this.vx *= FRICTION;
    this.vy *= FRICTION;
    this.x += this.vx;
    this.y += this.vy;
  }

  draw(ctx: CanvasRenderingContext2D) {
    ctx.fillStyle = PARTICLE_COLOR;
    const s = this.size;

    ctx.beginPath();
    if (this.shape === 'square') {
      ctx.fillRect(this.x - s / 2, this.y - s / 2, s, s);
    } else if (this.shape === 'circle') {
      ctx.arc(this.x, this.y, s / 2, 0, Math.PI * 2);
      ctx.fill();
    } else if (this.shape === 'triangle') {
      ctx.moveTo(this.x, this.y - s);
      ctx.lineTo(this.x - s, this.y + s);
      ctx.lineTo(this.x + s, this.y + s);
      ctx.closePath();
      ctx.fill();
    }
  }
}

interface ParticleCanvasProps {
  text?: string;
  yFactorDesktop?: number;
  yFactorMobile?: number;
  textSizeDesktop?: number;
  textSizeMobile?: number;
  className?: string;
}

export default function ParticleCanvas({
  text = 'FONS',
  yFactorDesktop = 0.28,
  yFactorMobile = 0.45,
  textSizeDesktop = 140,
  textSizeMobile = 88,
  className = 'absolute top-0 left-0 w-full h-[300px] md:h-screen z-0 pointer-events-none',
}: ParticleCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const particlesRef = useRef<Particle[]>([]);
  const isFormedRef = useRef(false);
  const animationRef = useRef<number>(0);

  const textMetricsRef = useRef({ width: 0, height: 140, textX: 0, textY: 0 });
  const boxRef = useRef({ x: 0, y: 0, w: 0, h: 0 });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let cancelled = false;
    let textSize = textSizeDesktop;

    const getResponsiveConfig = () => {
      if (window.innerWidth <= 768) {
        return { size: textSizeMobile, yFactor: yFactorMobile };
      }
      return { size: textSizeDesktop, yFactor: yFactorDesktop };
    };

    const scatterParticles = () => {
      particlesRef.current.forEach((p) => {
        p.initialX = boxRef.current.x + Math.random() * boxRef.current.w;
        p.initialY = boxRef.current.y + Math.random() * boxRef.current.h;
      });
    };

    const mapTextToParticles = () => {
      particlesRef.current = [];
      const tempCanvas = document.createElement('canvas');
      const tempCtx = tempCanvas.getContext('2d');
      if (!tempCtx) return;

      tempCanvas.width = canvas.width;
      tempCanvas.height = canvas.height;

      tempCtx.font = `700 ${textSize}px 'Inter', sans-serif`;
      tempCtx.textAlign = 'center';
      tempCtx.textBaseline = 'middle';

      textMetricsRef.current.textX = tempCanvas.width / 2;
      textMetricsRef.current.width = tempCtx.measureText(text).width;

      tempCtx.fillStyle = 'white';
      tempCtx.fillText(text, textMetricsRef.current.textX, textMetricsRef.current.textY);

      const boxMargin = 100;
      boxRef.current.x = textMetricsRef.current.textX - textMetricsRef.current.width / 2 - boxMargin;
      boxRef.current.y = textMetricsRef.current.textY - textSize / 2 - boxMargin;
      boxRef.current.w = textMetricsRef.current.width + 2 * boxMargin;
      boxRef.current.h = textSize + 2 * boxMargin;

      const data = tempCtx.getImageData(0, 0, tempCanvas.width, tempCanvas.height).data;
      const shapes = ['square', 'circle', 'triangle'];

      for (let y = 0; y < tempCanvas.height; y += RESOLUTION) {
        for (let x = 0; x < tempCanvas.width; x += RESOLUTION) {
          const index = (y * tempCanvas.width + x) * 4;
          if (data[index + 3] > 0) {
            const randomShape = shapes[Math.floor(Math.random() * shapes.length)];
            particlesRef.current.push(new Particle(x, y, randomShape, boxRef.current));
          }
        }
      }
    };

    const resizeCanvas = () => {
      if (window.innerWidth <= 768) {
        canvas.width = window.innerWidth;
        canvas.height = 300;
      } else {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
      }

      const config = getResponsiveConfig();
      textSize = config.size;
      textMetricsRef.current.textY = canvas.height * config.yFactor;
      textMetricsRef.current.height = textSize;

      mapTextToParticles();
    };

    const animate = () => {
      if (cancelled) return;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      particlesRef.current.forEach((p) => {
        p.update(isFormedRef.current, boxRef.current);
        p.draw(ctx);
      });

      animationRef.current = requestAnimationFrame(animate);
    };

    const checkProximity = (clientX: number, clientY: number) => {
      const rect = canvas.getBoundingClientRect();
      const px = clientX - rect.left;
      const py = clientY - rect.top;

      const dx = px - textMetricsRef.current.textX;
      const dy = py - textMetricsRef.current.textY;
      const dist = Math.sqrt(dx * dx + dy * dy);

      if (dist < HOVER_AREA_RADIUS) {
        isFormedRef.current = true;
      } else if (isFormedRef.current) {
        isFormedRef.current = false;
        scatterParticles();
      }
    };

    const handleMouseMove = (e: MouseEvent) => {
      checkProximity(e.clientX, e.clientY);
    };

    const handleTouchStart = (e: TouchEvent) => {
      const touch = e.touches[0];
      if (!touch) return;
      const rect = canvas.getBoundingClientRect();
      const px = touch.clientX - rect.left;
      const py = touch.clientY - rect.top;
      const dx = px - textMetricsRef.current.textX;
      const dy = py - textMetricsRef.current.textY;
      const dist = Math.sqrt(dx * dx + dy * dy);

      if (dist < HOVER_AREA_RADIUS) {
        isFormedRef.current = !isFormedRef.current;
        if (!isFormedRef.current) {
          scatterParticles();
        }
      }
    };

    const handleTouchMove = (e: TouchEvent) => {
      const touch = e.touches[0];
      if (!touch) return;
      checkProximity(touch.clientX, touch.clientY);
    };

    window.addEventListener('resize', resizeCanvas);
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('touchstart', handleTouchStart, { passive: true });
    window.addEventListener('touchmove', handleTouchMove, { passive: true });

    document.fonts.ready.then(() => {
      if (cancelled) return;
      resizeCanvas();
      animate();
    });

    return () => {
      cancelled = true;
      window.removeEventListener('resize', resizeCanvas);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('touchstart', handleTouchStart);
      window.removeEventListener('touchmove', handleTouchMove);
      cancelAnimationFrame(animationRef.current);
    };
  }, [text, textSizeDesktop, textSizeMobile, yFactorDesktop, yFactorMobile]);

  return (
    <canvas
      ref={canvasRef}
      className={className}
      suppressHydrationWarning
    />
  );
}
