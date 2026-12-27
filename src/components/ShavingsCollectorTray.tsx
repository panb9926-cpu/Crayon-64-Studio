import React, {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  Brush,
  Download,
  PencilRuler,
  RotateCcw,
  Sparkles,
  Trash2,
  Wind,
  X,
} from 'lucide-react';
import {crayonAudio} from '../utils/crayonAudio';
import {
  drawTrayShavingParticle,
  hydrateTrayParticles,
  KEEPSAKE_JAR_CAPACITY,
  KeepsakeJarEntry,
  KeepsakeJarState,
  MAX_TRAY_PARTICLES,
  summarizeJarColors,
  toKeepsakeJarEntry,
  TrayShavingInput,
  TrayShavingParticle,
} from '../utils/shavingsTray';

export type CollectorToolMode = 'brush' | 'scoop';

export interface ShavingsCollectorTrayHandle {
  dropShavings: (items: TrayShavingInput[], playAudio?: boolean) => void;
  sweepAllToJar: () => void;
  clearTray: () => void;
}

interface ShavingsCollectorTrayProps {
  hasCanvasCrumbs: boolean;
  onBrushCanvasCrumbs: () => void;
  onSharpenActiveCrayon: () => void;
  jarState: KeepsakeJarState;
  onAddToJar: (entries: KeepsakeJarEntry[]) => void;
  onEmptyJar: () => void;
  onReorderJar?: (entries: KeepsakeJarEntry[]) => void;
  activeCrayonName: string;
  activeCrayonHex: string;
  activeMallBg?: boolean;
}

interface TrayCountStats {
  total: number;
  crumbs: number;
  curls: number;
}

export const ShavingsCollectorTray = forwardRef<
  ShavingsCollectorTrayHandle,
  ShavingsCollectorTrayProps
>(
  (
    {
      hasCanvasCrumbs,
      onBrushCanvasCrumbs,
      onSharpenActiveCrayon,
      jarState,
      onAddToJar,
      onEmptyJar,
      onReorderJar,
      activeCrayonName,
      activeCrayonHex,
      activeMallBg = false,
    },
    ref
  ) => {
    const [toolMode, setToolMode] = useState<CollectorToolMode>('brush');
    const [counts, setCounts] = useState<TrayCountStats>({
      total: 0,
      crumbs: 0,
      curls: 0,
    });
    const [jarOpen, setJarOpen] = useState(false);
    const [jarReceiving, setJarReceiving] = useState(false);
    const [jarShaking, setJarShaking] = useState(false);
    const [isDraggingTray, setIsDraggingTray] = useState(false);
    const [carriedCount, setCarriedCount] = useState(0);

    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    const particlesRef = useRef<TrayShavingParticle[]>([]);
    const carriedRef = useRef<TrayShavingParticle[]>([]);
    const rafRef = useRef<number | null>(null);
    const sweepAnimRef = useRef<{
      active: boolean;
      progressX: number;
    }>({active: false, progressX: -0.05});
    const pointerRef = useRef<{
      active: boolean;
      inside: boolean;
      nx: number;
      ny: number;
      prevNx: number;
      prevNy: number;
      vx: number;
      vy: number;
    }>({
      active: false,
      inside: false,
      nx: 0.5,
      ny: 0.5,
      prevNx: 0.5,
      prevNy: 0.5,
      vx: 0,
      vy: 0,
    });
    const lastBrushAudioRef = useRef<number>(0);
    const jarPulseTimerRef = useRef<number | null>(null);
    const jarPopoverRef = useRef<HTMLDivElement | null>(null);
    const toolModeRef = useRef<CollectorToolMode>(toolMode);
    const jarFillRatioRef = useRef<number>(0);
    const onAddToJarRef = useRef(onAddToJar);

    useEffect(() => {
      toolModeRef.current = toolMode;
    }, [toolMode]);

    useEffect(() => {
      onAddToJarRef.current = onAddToJar;
    }, [onAddToJar]);

    const fillPct = Math.min(
      100,
      Math.round((jarState.entries.length / KEEPSAKE_JAR_CAPACITY) * 100)
    );
    jarFillRatioRef.current = Math.min(
      1,
      jarState.entries.length / KEEPSAKE_JAR_CAPACITY
    );

    const syncCounts = useCallback(() => {
      const list = particlesRef.current;
      let crumbs = 0;
      let curls = 0;
      for (const p of list) {
        if (p.jarFlight !== undefined) continue;
        if (p.kind === 'sharpener-curl') curls += 1;
        else crumbs += 1;
      }
      const nextTotal = crumbs + curls;
      setCounts((prev) =>
        prev.total === nextTotal &&
        prev.crumbs === crumbs &&
        prev.curls === curls
          ? prev
          : {total: nextTotal, crumbs, curls}
      );
      setCarriedCount((prev) =>
        prev === carriedRef.current.length ? prev : carriedRef.current.length
      );
    }, []);

    const triggerJarPulse = useCallback(() => {
      setJarReceiving(true);
      if (jarPulseTimerRef.current !== null) {
        window.clearTimeout(jarPulseTimerRef.current);
      }
      jarPulseTimerRef.current = window.setTimeout(() => {
        setJarReceiving(false);
        jarPulseTimerRef.current = null;
      }, 420);
    }, []);

    const drawTrayScene = useCallback(() => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const cssW = canvas.clientWidth;
      const cssH = canvas.clientHeight;
      if (cssW <= 0 || cssH <= 0) return;

      const targetW = Math.round(cssW * dpr);
      const targetH = Math.round(cssH * dpr);
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }

      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, cssW, cssH);

      const chuteStartX = cssW * 0.85;
      const isDark =
        typeof document !== 'undefined' &&
        document.documentElement.classList.contains('studio-dark');

      // Trough felt/wood tray surface gradient
      const bgGrad = ctx.createLinearGradient(0, 0, 0, cssH);
      if (isDark) {
        bgGrad.addColorStop(0, '#231F19');
        bgGrad.addColorStop(0.18, '#2B261E');
        bgGrad.addColorStop(0.85, '#28231C');
        bgGrad.addColorStop(1, '#1F1B16');
      } else {
        bgGrad.addColorStop(0, '#E9E0CE');
        bgGrad.addColorStop(0.18, '#F5EFE2');
        bgGrad.addColorStop(0.86, '#F2EBD9');
        bgGrad.addColorStop(1, '#E2D7C0');
      }
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, cssW, cssH);

      // Subtle drafting trough longitudinal wood/felt ribs
      ctx.strokeStyle = isDark
        ? 'rgba(255, 240, 210, 0.04)'
        : 'rgba(120, 96, 62, 0.06)';
      ctx.lineWidth = 1;
      for (let y = 14; y < cssH - 8; y += 16) {
        ctx.beginPath();
        ctx.moveTo(10, y);
        ctx.lineTo(chuteStartX - 8, y);
        ctx.stroke();
      }

      // Brass/aluminum angled chute ramp on the right leading into the keepsake jar
      const chuteGrad = ctx.createLinearGradient(chuteStartX, 0, cssW, 0);
      if (isDark) {
        chuteGrad.addColorStop(0, 'rgba(182, 146, 86, 0.14)');
        chuteGrad.addColorStop(1, 'rgba(205, 168, 102, 0.32)');
      } else {
        chuteGrad.addColorStop(0, 'rgba(201, 168, 106, 0.14)');
        chuteGrad.addColorStop(1, 'rgba(188, 146, 78, 0.34)');
      }
      ctx.fillStyle = chuteGrad;
      ctx.beginPath();
      ctx.moveTo(chuteStartX, 6);
      ctx.lineTo(cssW, cssH * 0.2);
      ctx.lineTo(cssW, cssH * 0.8);
      ctx.lineTo(chuteStartX, cssH - 6);
      ctx.closePath();
      ctx.fill();

      // Subtle dashed chute threshold line & directional chevron
      ctx.save();
      ctx.strokeStyle = isDark
        ? 'rgba(235, 200, 130, 0.38)'
        : 'rgba(138, 104, 52, 0.32)';
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(chuteStartX, 8);
      ctx.lineTo(chuteStartX, cssH - 8);
      ctx.stroke();
      ctx.restore();

      // Subtle helpful watermark when tray is empty
      if (
        particlesRef.current.length === 0 &&
        carriedRef.current.length === 0
      ) {
        ctx.save();
        ctx.fillStyle = isDark
          ? 'rgba(230, 218, 198, 0.36)'
          : 'rgba(92, 81, 65, 0.45)';
        ctx.font = '500 12px "Plus Jakarta Sans", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(
          'Press hard while drawing or sharpen a crayon — shavings gather here to brush or scoop into your jar',
          chuteStartX * 0.5,
          cssH * 0.5
        );
        ctx.restore();
      } else {
        // Subtle "Chute ->" guide label on chute side
        ctx.save();
        ctx.fillStyle = isDark
          ? 'rgba(240, 214, 158, 0.52)'
          : 'rgba(114, 84, 38, 0.55)';
        ctx.font = '600 10px "Plus Jakarta Sans", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('TO JAR →', (chuteStartX + cssW) * 0.5, cssH * 0.5);
        ctx.restore();
      }

      // Draw resting & flying tray particles
      const list = particlesRef.current;
      for (let i = 0; i < list.length; i++) {
        const p = list[i];
        if (p.jarFlight !== undefined) {
          const t = p.jarFlight;
          const sx = (p.jarStartX ?? p.x) * cssW;
          const sy = (p.jarStartY ?? p.y) * cssH;
          const tx = cssW + 18;
          const ty = cssH * 0.44;
          const arc = Math.sin(t * Math.PI) * -28;
          const px = sx + (tx - sx) * t;
          const py = sy + (ty - sy) * t + arc;
          drawTrayShavingParticle(ctx, px, py, p, 1 - t * 0.32);
        } else {
          const px = Math.max(10, Math.min(cssW - 10, p.x * cssW));
          const py =
            Math.max(10, Math.min(cssH - 10, p.y * cssH)) + p.fallOffsetY;
          drawTrayShavingParticle(ctx, px, py, p, 1);
        }
      }

      // Auto sweep bar visual if active
      if (sweepAnimRef.current.active) {
        const bx = sweepAnimRef.current.progressX * cssW;
        ctx.save();
        const barGrad = ctx.createLinearGradient(bx - 18, 0, bx + 6, 0);
        barGrad.addColorStop(0, 'rgba(180, 140, 72, 0)');
        barGrad.addColorStop(0.7, 'rgba(180, 140, 72, 0.36)');
        barGrad.addColorStop(1, 'rgba(140, 102, 42, 0.62)');
        ctx.fillStyle = barGrad;
        ctx.fillRect(bx - 18, 4, 24, cssH - 8);
        // Bristle head edge
        ctx.strokeStyle = '#735329';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(bx + 4, 6);
        ctx.lineTo(bx + 4, cssH - 6);
        ctx.stroke();
        ctx.restore();
      }

      // Interactive Brush or Brass Scoop cursor rendered smoothly inside tray
      const ptr = pointerRef.current;
      if (ptr.inside || carriedRef.current.length > 0) {
        const cx = ptr.nx * cssW;
        const cy = ptr.ny * cssH;
        const speedNorm = Math.min(
          1,
          Math.hypot(ptr.vx * cssW, ptr.vy * cssH) / 14
        );

        if (toolModeRef.current === 'scoop') {
          // Brass Dustpan Scoop pan holding gathered shavings
          ctx.save();
          ctx.translate(cx, cy);
          const tilt = ptr.active ? -0.14 : -0.04;
          ctx.rotate(tilt);

          // Scoop shadow
          ctx.fillStyle = 'rgba(20, 14, 8, 0.2)';
          ctx.beginPath();
          ctx.roundRect(-20, -10, 42, 26, 6);
          ctx.fill();

          // Metal pan body
          const panGrad = ctx.createLinearGradient(-20, -14, 20, 14);
          panGrad.addColorStop(0, '#E7C882');
          panGrad.addColorStop(0.55, '#CFA353');
          panGrad.addColorStop(1, '#A97D32');
          ctx.fillStyle = panGrad;
          ctx.strokeStyle = '#75541C';
          ctx.lineWidth = 1.25;
          ctx.beginPath();
          ctx.moveTo(-18, -12);
          ctx.lineTo(22, -9);
          ctx.lineTo(22, 11);
          ctx.lineTo(-18, 13);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();

          // Walnut grip handle protruding left
          ctx.fillStyle = '#5D3C22';
          ctx.beginPath();
          ctx.roundRect(-38, -4, 21, 8, 3);
          ctx.fill();

          // Shavings cradled inside scoop pan
          const pile = carriedRef.current;
          for (let i = 0; i < Math.min(28, pile.length); i++) {
            const p = pile[i];
            const ox = ((i * 11) % 24) - 10;
            const oy = ((i * 7) % 14) - 7;
            drawTrayShavingParticle(ctx, ox, oy, p, 0.78);
          }

          ctx.restore();
        } else {
          // Soft Drafting Bristle Brush cursor
          ctx.save();
          ctx.translate(cx, cy);
          const sweepAngle = Math.max(
            -0.45,
            Math.min(0.45, ptr.vx * 18 - 0.18)
          );
          ctx.rotate(sweepAngle);

          // Brush contact glow ring when pressing
          if (ptr.active) {
            ctx.beginPath();
            ctx.arc(0, 0, 26, 0, Math.PI * 2);
            ctx.strokeStyle = isDark
              ? 'rgba(240, 208, 140, 0.22)'
              : 'rgba(0, 122, 51, 0.22)';
            ctx.lineWidth = 1.5;
            ctx.stroke();
          }

          // Fanned horsehair bristles
          const bristleSpread = ptr.active ? 16 + speedNorm * 5 : 13;
          const bGrad = ctx.createLinearGradient(0, -10, 0, 12);
          bGrad.addColorStop(0, '#5B4631');
          bGrad.addColorStop(0.6, '#C8B08A');
          bGrad.addColorStop(1, '#EADBBF');
          ctx.fillStyle = bGrad;
          ctx.beginPath();
          ctx.moveTo(-11, -10);
          ctx.lineTo(11, -10);
          ctx.lineTo(bristleSpread, 10);
          ctx.lineTo(-bristleSpread, 10);
          ctx.closePath();
          ctx.fill();

          // Brass ferrule collar
          ctx.fillStyle = '#CFA353';
          ctx.fillRect(-12, -16, 24, 6);

          // Wooden drafting brush handle
          ctx.fillStyle = '#6A4427';
          ctx.beginPath();
          ctx.roundRect(-9, -32, 18, 16, 4);
          ctx.fill();

          ctx.restore();
        }
      }

      ctx.restore();
    }, []);

    const ensureLoop = useCallback(() => {
      if (rafRef.current !== null) return;

      const step = () => {
        const canvas = canvasRef.current;
        const cssW = canvas?.clientWidth || 720;
        const cssH = canvas?.clientHeight || 96;
        const list = particlesRef.current;
        const kept: TrayShavingParticle[] = [];
        const arrivedJar: KeepsakeJarEntry[] = [];
        let needsAnotherFrame =
          pointerRef.current.inside ||
          pointerRef.current.active ||
          sweepAnimRef.current.active;

        // Advance auto-sweep animation bar if active
        if (sweepAnimRef.current.active) {
          sweepAnimRef.current.progressX += 0.024;
          const barX = sweepAnimRef.current.progressX;
          for (let i = 0; i < list.length; i++) {
            const p = list[i];
            if (p.jarFlight === undefined && p.x <= barX + 0.03) {
              p.x = Math.max(p.x, barX + 0.025);
              p.vx = 0.024;
              p.vrot = 0.22;
            }
          }
          if (barX >= 0.94) {
            sweepAnimRef.current.active = false;
          }
        }

        for (let i = 0; i < list.length; i++) {
          const p = list[i];

          // Flight arc animation into keepsake jar mouth
          if (p.jarFlight !== undefined) {
            p.jarFlight += 0.075;
            p.rot += 0.18;
            if (p.jarFlight >= 1) {
              arrivedJar.push(toKeepsakeJarEntry(p));
              continue;
            }
            kept.push(p);
            needsAnotherFrame = true;
            continue;
          }

          // Vertical settling drop from canvas/sharpener
          if (p.fallOffsetY < 0 || Math.abs(p.fallVy) > 0.05) {
            p.fallVy += 0.55;
            p.fallOffsetY += p.fallVy;
            if (p.fallOffsetY >= 0) {
              p.fallOffsetY = 0;
              if (Math.abs(p.fallVy) > 1.4) {
                p.fallVy = -p.fallVy * 0.26;
              } else {
                p.fallVy = 0;
              }
            }
            needsAnotherFrame = true;
          }

          // Horizontal/vertical brush sliding across tray felt
          if (Math.abs(p.vx) > 0.0002 || Math.abs(p.vy) > 0.0004) {
            p.x += p.vx;
            p.y += p.vy;
            p.rot += p.vrot;
            p.vx *= 0.84;
            p.vy *= 0.84;
            p.vrot *= 0.84;
            needsAnotherFrame = true;
          } else {
            p.vx = 0;
            p.vy = 0;
          }

          // Clamp y inside trough
          if (p.y < 0.1) {
            p.y = 0.1;
            p.vy = Math.abs(p.vy) * 0.4;
          } else if (p.y > 0.9) {
            p.y = 0.9;
            p.vy = -Math.abs(p.vy) * 0.4;
          }
          if (p.x < 0.025) {
            p.x = 0.025;
            p.vx = Math.abs(p.vx) * 0.3;
          }

          // Check chute entry -> launch into Keepsake Glass Jar!
          if (p.x >= 0.865) {
            p.jarFlight = 0;
            p.jarStartX = p.x;
            p.jarStartY = p.y;
            kept.push(p);
            needsAnotherFrame = true;
            continue;
          }

          kept.push(p);
        }

        // Decay pointer velocity subtly so cursor settles
        pointerRef.current.vx *= 0.65;
        pointerRef.current.vy *= 0.65;

        particlesRef.current = kept;

        if (arrivedJar.length > 0) {
          onAddToJarRef.current(arrivedJar);
          triggerJarPulse();
          crayonAudio.playJarClink(jarFillRatioRef.current);
        }

        syncCounts();
        drawTrayScene();

        if (needsAnotherFrame || cssW <= 0 || cssH <= 0) {
          rafRef.current = window.requestAnimationFrame(step);
        } else {
          rafRef.current = null;
        }
      };

      rafRef.current = window.requestAnimationFrame(step);
    }, [drawTrayScene, syncCounts, triggerJarPulse]);

    const dropShavings = useCallback(
      (items: TrayShavingInput[], playAudio = true) => {
        if (!items || items.length === 0) return;
        const fresh = hydrateTrayParticles(items, particlesRef.current.length);
        const merged = [...particlesRef.current, ...fresh];
        if (merged.length > MAX_TRAY_PARTICLES) {
          // Keep newest particles while trimming very oldest excess dust
          particlesRef.current = merged.slice(
            merged.length - MAX_TRAY_PARTICLES
          );
        } else {
          particlesRef.current = merged;
        }
        if (playAudio) {
          crayonAudio.playTrayDrop(items.length);
        }
        syncCounts();
        ensureLoop();
      },
      [ensureLoop, syncCounts]
    );

    const sweepAllToJar = useCallback(() => {
      const restingCount = particlesRef.current.filter(
        (p) => p.jarFlight === undefined
      ).length;
      if (restingCount === 0 && carriedRef.current.length === 0) return;

      crayonAudio.playBrushSweep(1.0);

      // Flush anything in the scoop directly too
      if (carriedRef.current.length > 0) {
        const poured = carriedRef.current.map((p) => ({
          ...p,
          x: 0.88,
          y: 0.48,
          jarFlight: 0,
          jarStartX: 0.86,
          jarStartY: 0.48,
        }));
        particlesRef.current.push(...poured);
        carriedRef.current = [];
      }

      const reduceMotion =
        typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (reduceMotion) {
        const entries = particlesRef.current.map((p) => toKeepsakeJarEntry(p));
        particlesRef.current = [];
        if (entries.length > 0) {
          onAddToJarRef.current(entries);
          triggerJarPulse();
          crayonAudio.playJarClink(jarFillRatioRef.current);
        }
        syncCounts();
        drawTrayScene();
        return;
      }

      sweepAnimRef.current = {active: true, progressX: -0.04};
      ensureLoop();
    }, [drawTrayScene, ensureLoop, syncCounts, triggerJarPulse]);

    const clearTray = useCallback(() => {
      particlesRef.current = [];
      carriedRef.current = [];
      sweepAnimRef.current.active = false;
      syncCounts();
      drawTrayScene();
    }, [drawTrayScene, syncCounts]);

    useImperativeHandle(
      ref,
      () => ({
        dropShavings,
        sweepAllToJar,
        clearTray,
      }),
      [clearTray, dropShavings, sweepAllToJar]
    );

    // Redraw cleanly on mount & window resize
    useEffect(() => {
      drawTrayScene();
      const onResize = () => drawTrayScene();
      window.addEventListener('resize', onResize);
      return () => {
        window.removeEventListener('resize', onResize);
        if (rafRef.current !== null) {
          window.cancelAnimationFrame(rafRef.current);
        }
        if (jarPulseTimerRef.current !== null) {
          window.clearTimeout(jarPulseTimerRef.current);
        }
      };
    }, [drawTrayScene]);

    // Close jar inspector popover on outside click
    useEffect(() => {
      if (!jarOpen) return;
      const handleOutside = (e: MouseEvent) => {
        if (
          jarPopoverRef.current &&
          !jarPopoverRef.current.contains(e.target as Node)
        ) {
          setJarOpen(false);
        }
      };
      window.addEventListener('mousedown', handleOutside);
      return () => window.removeEventListener('mousedown', handleOutside);
    }, [jarOpen]);

    const applyPointerInteraction = useCallback(
      (nx: number, ny: number, isDown: boolean) => {
        const ptr = pointerRef.current;
        const dx = nx - ptr.prevNx;
        const dy = ny - ptr.prevNy;
        ptr.vx = dx;
        ptr.vy = dy;
        ptr.nx = nx;
        ptr.ny = ny;
        ptr.prevNx = nx;
        ptr.prevNy = ny;

        if (!isDown) return;

        const now = performance.now();
        const moveMag = Math.hypot(dx, dy);

        if (toolModeRef.current === 'brush') {
          const radiusX = 0.085;
          const radiusY = 0.34;
          let touched = false;
          const list = particlesRef.current;
          for (let i = 0; i < list.length; i++) {
            const p = list[i];
            if (p.jarFlight !== undefined) continue;
            const px = (p.x - nx) / radiusX;
            const py = (p.y - ny) / radiusY;
            const distSq = px * px + py * py;
            if (distSq <= 1) {
              touched = true;
              const influence = 1 - Math.sqrt(distSq) * 0.55;
              // Brush pushes crumbs smoothly along pointer stroke + gentle chute assist when sweeping right
              const sweepAssist = dx > 0 ? 0.0045 : 0;
              p.vx += dx * 0.85 * influence + sweepAssist;
              p.vy += dy * 0.85 * influence + (Math.random() - 0.5) * 0.005;
              p.vrot += (dx * 12 + (Math.random() - 0.5) * 0.2) * influence;
            }
          }
          if (touched && moveMag > 0.004 && now - lastBrushAudioRef.current > 110) {
            crayonAudio.playBrushSweep(Math.min(1.2, 0.45 + moveMag * 18));
            lastBrushAudioRef.current = now;
          }
        } else {
          // Scoop mode: gather particles into the brass scoop pan
          const pickRadiusX = 0.065;
          const pickRadiusY = 0.28;
          const remaining: TrayShavingParticle[] = [];
          let scoopedAny = false;
          for (let i = 0; i < particlesRef.current.length; i++) {
            const p = particlesRef.current[i];
            if (p.jarFlight === undefined && carriedRef.current.length < 48) {
              const px = (p.x - nx) / pickRadiusX;
              const py = (p.y - ny) / pickRadiusY;
              if (px * px + py * py <= 1) {
                carriedRef.current.push(p);
                scoopedAny = true;
                continue;
              }
            }
            remaining.push(p);
          }
          if (scoopedAny) {
            particlesRef.current = remaining;
            if (now - lastBrushAudioRef.current > 130) {
              crayonAudio.playTrayDrop(3);
              lastBrushAudioRef.current = now;
            }
          }

          // Pour directly if user carries loaded scoop past the chute rim
          if (nx >= 0.83 && carriedRef.current.length > 0) {
            const poured = carriedRef.current.map((p, idx) => ({
              ...p,
              x: 0.87,
              y: Math.max(0.2, Math.min(0.8, ny + ((idx % 5) - 2) * 0.03)),
              jarFlight: 0,
              jarStartX: 0.85,
              jarStartY: ny,
            }));
            particlesRef.current.push(...poured);
            carriedRef.current = [];
            crayonAudio.playBrushSweep(0.85);
          }
        }
      },
      []
    );

    const getNormCoords = (clientX: number, clientY: number) => {
      const canvas = canvasRef.current;
      if (!canvas) return {nx: 0.5, ny: 0.5};
      const rect = canvas.getBoundingClientRect();
      const nx = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
      const ny = Math.max(0, Math.min(1, (clientY - rect.top) / rect.height));
      return {nx, ny};
    };

    const handleTrayPointerDown = (
      e: React.PointerEvent<HTMLCanvasElement>
    ) => {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      e.currentTarget.setPointerCapture(e.pointerId);
      const {nx, ny} = getNormCoords(e.clientX, e.clientY);
      pointerRef.current = {
        active: true,
        inside: true,
        nx,
        ny,
        prevNx: nx,
        prevNy: ny,
        vx: 0,
        vy: 0,
      };
      setIsDraggingTray(true);
      applyPointerInteraction(nx, ny, true);
      ensureLoop();
    };

    const handleTrayPointerMove = (
      e: React.PointerEvent<HTMLCanvasElement>
    ) => {
      const {nx, ny} = getNormCoords(e.clientX, e.clientY);
      pointerRef.current.inside = true;
      applyPointerInteraction(nx, ny, pointerRef.current.active);
      ensureLoop();
    };

    const finishTrayDrag = (nx: number, ny: number) => {
      pointerRef.current.active = false;
      setIsDraggingTray(false);

      // If releasing Scoop tool with carried particles:
      if (toolModeRef.current === 'scoop' && carriedRef.current.length > 0) {
        if (nx >= 0.72) {
          // Released near chute -> pour into Keepsake Jar!
          const poured = carriedRef.current.map((p, idx) => ({
            ...p,
            x: 0.87,
            y: Math.max(0.24, Math.min(0.76, ny + ((idx % 5) - 2) * 0.03)),
            jarFlight: 0,
            jarStartX: Math.max(0.76, nx),
            jarStartY: ny,
          }));
          particlesRef.current.push(...poured);
          carriedRef.current = [];
          crayonAudio.playBrushSweep(0.8);
        } else {
          // Dropped back gently onto tray trough
          const dropped = carriedRef.current.map((p, idx) => ({
            ...p,
            x: Math.max(0.05, Math.min(0.82, nx + ((idx % 7) - 3) * 0.015)),
            y: Math.max(0.18, Math.min(0.82, ny + ((idx % 5) - 2) * 0.06)),
            fallOffsetY: -6 - (idx % 4) * 2,
            fallVy: 0.4,
            vx: 0,
            vy: 0,
          }));
          particlesRef.current.push(...dropped);
          carriedRef.current = [];
          crayonAudio.playTrayDrop(dropped.length);
        }
        syncCounts();
      }
      ensureLoop();
    };

    const handleTrayPointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
      const {nx, ny} = getNormCoords(e.clientX, e.clientY);
      finishTrayDrag(nx, ny);
    };

    const handleTrayPointerLeave = () => {
      pointerRef.current.inside = false;
      if (pointerRef.current.active) {
        finishTrayDrag(pointerRef.current.nx, pointerRef.current.ny);
      } else {
        drawTrayScene();
      }
    };

    const handleShakeJar = () => {
      if (jarState.entries.length === 0) return;
      setJarShaking(true);
      crayonAudio.playJarClink(jarFillRatioRef.current);
      if (onReorderJar) {
        const shuffled = [...jarState.entries]
          .sort(() => Math.random() - 0.5)
          .map((item) => ({
            ...item,
            xFrac: Math.max(0.09, Math.min(0.91, 0.1 + Math.random() * 0.8)),
            angleDeg: Math.round(Math.random() * 360),
          }));
        onReorderJar(shuffled);
      }
      window.setTimeout(() => setJarShaking(false), 380);
    };

    const handleDownloadJarSnapshot = () => {
      const card = document.createElement('canvas');
      card.width = 480;
      card.height = 560;
      const ctx = card.getContext('2d');
      if (!ctx) return;

      // Warm cream card backdrop
      ctx.fillStyle = '#FCF9F2';
      ctx.fillRect(0, 0, card.width, card.height);
      ctx.strokeStyle = '#D4C9B4';
      ctx.lineWidth = 4;
      ctx.strokeRect(14, 14, card.width - 28, card.height - 28);

      // Header text
      ctx.fillStyle = '#1F1B16';
      ctx.font = 'bold 26px "Fraunces", Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('Keepsake Wax & Shavings Jar', card.width / 2, 58);
      ctx.fillStyle = '#6B5F4E';
      ctx.font = '600 14px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(
        `${jarState.totalSavedCount.toLocaleString()} shavings collected (${fillPct}% full)`,
        card.width / 2,
        84
      );

      // Draw large jar body
      const jx = 120;
      const jy = 148;
      const jw = 240;
      const jh = 320;
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(jx, jy, jw, jh, 36);
      ctx.fillStyle = 'rgba(225, 240, 244, 0.45)';
      ctx.fill();
      ctx.clip();

      const entries = jarState.entries;
      entries.forEach((entry, idx) => {
        const layerRatio = idx / KEEPSAKE_JAR_CAPACITY;
        const py = jy + jh - 14 - layerRatio * (jh - 32);
        const px = jx + 22 + entry.xFrac * (jw - 44);
        drawTrayShavingParticle(
          ctx,
          px,
          py,
          {
            kind: entry.kind,
            rot: (entry.angleDeg * Math.PI) / 180,
            size: entry.size * 1.45,
            rgb: entry.rgb,
            paperHex: entry.paperHex,
            seed: entry.seed,
          },
          1.15
        );
      });
      ctx.restore();

      // Jar outline + cork
      ctx.strokeStyle = '#9AA8AA';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.roundRect(jx, jy, jw, jh, 36);
      ctx.stroke();

      ctx.fillStyle = '#C99A63';
      ctx.beginPath();
      ctx.roundRect(172, 110, 136, 36, 8);
      ctx.fill();

      ctx.fillStyle = '#FCF9F2';
      ctx.fillRect(166, 268, 148, 44);
      ctx.strokeStyle = '#C8BCA6';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(166, 268, 148, 44);
      ctx.fillStyle = '#4A4033';
      ctx.font = 'bold 14px "Plus Jakarta Sans", sans-serif';
      ctx.fillText('KEEPSAKE WAX', card.width / 2, 295);

      const url = card.toDataURL('image/png');
      const a = document.createElement('a');
      a.href = url;
      a.download = `keepsake-shavings-jar-${jarState.totalSavedCount}.png`;
      a.click();
    };

    const topColors = useMemo(
      () => summarizeJarColors(jarState.entries, 6),
      [jarState.entries]
    );

    const jarEntries = jarState.entries;

    return (
      <section
        aria-label="Shavings collector tray and keepsake jar"
        className={`mt-2.5 w-full max-w-[1440px] rounded-2xl border border-[#D4C9B4] bg-[#FCF9F2] shadow-sm transition-colors ${
          activeMallBg ? 'bg-[#FCF9F2]/95 backdrop-blur-xs' : ''
        }`}
      >
        {/* Top Control Header */}
        <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 border-b border-[#E5DCCB] bg-[#F5F0E6] rounded-t-2xl">
          <div className="flex flex-wrap items-center gap-2.5 min-w-0">
            <div className="flex items-center gap-1.5">
              <span
                className="w-2.5 h-2.5 rounded-full border border-black/15 shrink-0"
                style={{backgroundColor: activeCrayonHex}}
                title={`Active crayon: ${activeCrayonName}`}
              />
              <h3 className="text-xs font-bold tracking-tight text-[#1F1B16] whitespace-nowrap">
                Shavings Collector Tray
              </h3>
            </div>

            <span className="text-[11px] font-medium text-[#6B5F4E] tabular-nums whitespace-nowrap">
              {counts.total === 0
                ? 'Tray clean'
                : `${counts.total} gathered (${counts.crumbs} crumbs · ${counts.curls} curls)`}
            </span>

            {toolMode === 'scoop' && carriedCount > 0 && (
              <span className="text-[11px] font-semibold text-[#007A33] tabular-nums whitespace-nowrap">
                · {carriedCount} on scoop
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {/* Brush vs Scoop mode toggle */}
            <div
              role="group"
              aria-label="Collector tool mode"
              className="inline-flex items-center rounded-lg bg-[#EAE2D3] p-0.5 border border-[#DDD3BE]"
            >
              <button
                type="button"
                aria-pressed={toolMode === 'brush'}
                onClick={() => setToolMode('brush')}
                title="Brush mode: sweep shavings across the tray chute into the keepsake jar"
                className={`inline-flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  toolMode === 'brush'
                    ? 'bg-[#007A33] text-white shadow-xs'
                    : 'text-[#3D352A] hover:bg-white/60'
                }`}
              >
                <Brush className="w-3 h-3" />
                <span>Brush</span>
              </button>
              <button
                type="button"
                aria-pressed={toolMode === 'scoop'}
                onClick={() => setToolMode('scoop')}
                title="Scoop mode: gather crumbs on the brass scoop and pour into the jar"
                className={`inline-flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  toolMode === 'scoop'
                    ? 'bg-[#007A33] text-white shadow-xs'
                    : 'text-[#3D352A] hover:bg-white/60'
                }`}
              >
                <svg
                  viewBox="0 0 16 16"
                  className="w-3 h-3"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M2 8.5h4.5l2.5-3.5h5v6H9L6.5 8.5" />
                  <path d="M2 8.5L1 8.5" />
                </svg>
                <span>Scoop</span>
              </button>
            </div>

            {hasCanvasCrumbs && (
              <button
                type="button"
                onClick={onBrushCanvasCrumbs}
                title="Brush loose wax crumbs off the canvas straight into this collector tray"
                className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-semibold text-[#2E271E] bg-[#EFE8D8] hover:bg-[#E4DAC4] border border-[#D6CCB9] transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <Wind className="w-3 h-3 text-[#007A33]" />
                <span>Drop Paper Crumbs</span>
              </button>
            )}

            <button
              type="button"
              onClick={onSharpenActiveCrayon}
              title={`Sharpen ${activeCrayonName} over the tray to curl fresh wax shavings`}
              className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-semibold text-[#2E271E] bg-[#EFE8D8] hover:bg-[#E4DAC4] border border-[#D6CCB9] transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <PencilRuler className="w-3 h-3 text-[#8E5B1E]" />
              <span>Sharpen Crayon</span>
            </button>

            <button
              type="button"
              onClick={sweepAllToJar}
              disabled={counts.total === 0 && carriedCount === 0}
              title="Sweep all tray shavings smoothly into the keepsake glass jar"
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-[#007A33] text-white hover:bg-[#00662A] disabled:opacity-35 disabled:pointer-events-none transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Sparkles className="w-3 h-3" />
              <span>Sweep All to Jar</span>
            </button>

            <button
              type="button"
              onClick={clearTray}
              disabled={counts.total === 0 && carriedCount === 0}
              title="Discard current tray shavings without adding to jar"
              aria-label="Clear tray"
              className="inline-flex items-center justify-center p-1.5 rounded-lg text-[#6B5F4E] hover:text-[#1F1B16] hover:bg-[#EAE2D3] disabled:opacity-30 disabled:pointer-events-none transition-colors cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Recessed Collector Trough + Keepsake Glass Jar Dock */}
        <div className="p-2.5 flex items-stretch gap-3 relative">
          {/* Interactive Shavings Trough Canvas */}
          <div className="relative flex-1 min-w-0 rounded-xl border border-[#CFC3AC] overflow-hidden shadow-inner bg-[#F5EFE2]">
            <canvas
              ref={canvasRef}
              onPointerDown={handleTrayPointerDown}
              onPointerMove={handleTrayPointerMove}
              onPointerUp={handleTrayPointerUp}
              onPointerCancel={handleTrayPointerUp}
              onPointerLeave={handleTrayPointerLeave}
              aria-label="Interactive shavings trough canvas — drag to brush or scoop shavings into the jar"
              className={`block w-full h-[94px] touch-none select-none ${
                isDraggingTray ? 'cursor-grabbing' : 'cursor-none'
              }`}
            />
          </div>

          {/* Keepsake Glass Jar Dock */}
          <div ref={jarPopoverRef} className="relative shrink-0 flex items-center">
            <button
              type="button"
              onClick={() => setJarOpen((v) => !v)}
              aria-expanded={jarOpen}
              title="Inspect Keepsake Glass Jar, shake wax medley, or download card"
              className={`group flex items-center gap-2.5 px-2.5 py-1.5 rounded-xl border border-[#D4C9B4] bg-[#F5F0E6] hover:bg-[#EFE8D8] transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-[#007A33] ${
                jarShaking ? 'translate-y-[-2px] rotate-[-2deg]' : ''
              }`}
            >
              {/* Detailed Glass Apothecary Keepsake Jar SVG */}
              <div className="relative w-[54px] h-[76px] shrink-0">
                <svg
                  viewBox="0 0 64 88"
                  className="w-full h-full overflow-visible"
                  aria-hidden="true"
                >
                  <defs>
                    <clipPath id="keepsake-jar-cavity">
                      <rect x="11" y="24" width="42" height="54" rx="10" />
                    </clipPath>
                    <linearGradient
                      id="keepsake-glass-tint"
                      x1="0"
                      y1="0"
                      x2="1"
                      y2="0"
                    >
                      <stop offset="0%" stopColor="rgba(220,238,242,0.42)" />
                      <stop offset="28%" stopColor="rgba(255,255,255,0.22)" />
                      <stop offset="82%" stopColor="rgba(205,228,234,0.34)" />
                      <stop offset="100%" stopColor="rgba(166,194,200,0.45)" />
                    </linearGradient>
                  </defs>

                  {/* Soft wooden shelf shadow */}
                  <ellipse
                    cx="32"
                    cy="83"
                    rx="21"
                    ry="3.5"
                    fill="rgba(30,22,12,0.18)"
                  />

                  {/* Glass Jar Cavity */}
                  <rect
                    x="10"
                    y="23"
                    width="44"
                    height="56"
                    rx="11"
                    fill="url(#keepsake-glass-tint)"
                    stroke="#8EA2A6"
                    strokeWidth="1.6"
                  />

                  {/* Gathered colorful wax shavings stacked inside the jar */}
                  <g clipPath="url(#keepsake-jar-cavity)">
                    {jarEntries.map((entry, idx) => {
                      const ratio = idx / KEEPSAKE_JAR_CAPACITY;
                      const cy = 74 - ratio * 46;
                      const cx = 15 + entry.xFrac * 34;
                      const r = entry.kind === 'sharpener-curl' ? 3.9 : 2.3;
                      return (
                        <g
                          key={entry.id}
                          transform={`translate(${cx.toFixed(1)}, ${cy.toFixed(1)}) rotate(${entry.angleDeg})`}
                        >
                          {entry.kind === 'sharpener-curl' ? (
                            <>
                              <path
                                d={`M ${-r} 1 Q 0 ${-r * 1.15} ${r} 1 Q 0 0 ${-r} 1 Z`}
                                fill={entry.paperHex ?? '#EBDCB9'}
                              />
                              <path
                                d={`M ${-r * 0.72} 0.5 Q 0 ${-r * 0.85} ${r * 0.72} 0.5 Q 0 ${r * 0.5} ${-r * 0.72} 0.5 Z`}
                                fill={entry.hex}
                              />
                            </>
                          ) : (
                            <ellipse
                              rx={r}
                              ry={r * 0.72}
                              fill={entry.hex}
                              stroke="rgba(0,0,0,0.18)"
                              strokeWidth="0.4"
                            />
                          )}
                        </g>
                      );
                    })}
                  </g>

                  {/* Frosted Kraft Label */}
                  <rect
                    x="16"
                    y="43"
                    width="32"
                    height="14"
                    rx="2.5"
                    fill="#FCF9F2"
                    fillOpacity="0.88"
                    stroke="#C9BDA6"
                    strokeWidth="0.8"
                  />
                  <text
                    x="32"
                    y="52"
                    textAnchor="middle"
                    fontSize="5.4"
                    fontWeight="700"
                    letterSpacing="0.5"
                    fill="#4A4033"
                  >
                    KEEPSAKE
                  </text>

                  {/* Glass specular highlight streak */}
                  <path
                    d="M 15 28 L 15 72"
                    stroke="rgba(255,255,255,0.68)"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                  />
                  <path
                    d="M 48 31 L 48 67"
                    stroke="rgba(255,255,255,0.34)"
                    strokeWidth="1.2"
                    strokeLinecap="round"
                  />

                  {/* Glass rim neck */}
                  <rect
                    x="16"
                    y="17"
                    width="32"
                    height="6"
                    rx="2.5"
                    fill="#DAE9EC"
                    stroke="#8EA2A6"
                    strokeWidth="1.3"
                  />

                  {/* Cork Stopper (pops open smoothly when receiving shavings!) */}
                  <g
                    style={{
                      transform: jarReceiving
                        ? 'translateY(-7px) rotate(-14deg)'
                        : 'translateY(0px) rotate(0deg)',
                      transformOrigin: '32px 14px',
                      transition: 'transform 220ms cubic-bezier(0.22, 1, 0.36, 1)',
                    }}
                  >
                    <path
                      d="M 20 7 L 44 7 L 41 18 L 23 18 Z"
                      fill="#C6945D"
                      stroke="#875C2D"
                      strokeWidth="1.2"
                    />
                    <path
                      d="M 24 10 L 40 10"
                      stroke="rgba(255,240,210,0.45)"
                      strokeWidth="1"
                      strokeLinecap="round"
                    />
                  </g>
                </svg>
              </div>

              {/* Jar Readout */}
              <div className="text-left pr-1">
                <div className="text-[11px] font-bold text-[#1F1B16] whitespace-nowrap">
                  Keepsake Jar
                </div>
                <div className="text-[11px] font-semibold text-[#007A33] tabular-nums whitespace-nowrap">
                  {jarState.totalSavedCount.toLocaleString()} saved
                </div>
                <div className="mt-1 w-20 h-1.5 rounded-full bg-[#E1D8C6] overflow-hidden">
                  <div
                    className="h-full bg-[#007A33] transition-[width] duration-300"
                    style={{width: `${fillPct}%`}}
                  />
                </div>
                <div className="mt-0.5 text-[10px] text-[#6B5F4E] tabular-nums whitespace-nowrap">
                  {fillPct}% jar level
                </div>
              </div>
            </button>

            {/* Keepsake Jar Inspector Popover */}
            {jarOpen && (
              <div className="absolute right-0 bottom-full mb-2 w-72 rounded-xl border border-[#D4C9B4] bg-[#FCF9F2] shadow-xl p-3 z-40">
                <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#E5DCCB]">
                  <div>
                    <h4 className="text-xs font-bold text-[#1F1B16]">
                      Keepsake Glass Jar
                    </h4>
                    <p className="text-[11px] text-[#6B5F4E] tabular-nums">
                      {jarState.totalSavedCount.toLocaleString()} shavings saved
                      · {fillPct}% filled
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setJarOpen(false)}
                    aria-label="Close keepsake jar inspector"
                    className="p-1 rounded-md text-[#6B5F4E] hover:text-[#1F1B16] hover:bg-[#EAE2D3] cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="py-2.5">
                  <div className="text-[10px] font-semibold uppercase tracking-wider text-[#6B5F4E] mb-1.5">
                    Saved Pigment Medley
                  </div>
                  {topColors.length === 0 ? (
                    <p className="text-[11px] text-[#6B5F4E]">
                      Brush or scoop shavings across the collector tray to fill
                      your keepsake jar.
                    </p>
                  ) : (
                    <div className="grid grid-cols-2 gap-1.5">
                      {topColors.map((col) => (
                        <div
                          key={col.name}
                          className="flex items-center gap-1.5 px-2 py-1 rounded-lg bg-[#F5F0E6] border border-[#E5DCCB]"
                        >
                          <span
                            className="w-3 h-3 rounded-sm border border-black/15 shrink-0"
                            style={{backgroundColor: col.hex}}
                          />
                          <span className="text-[11px] font-medium text-[#2E271E] truncate flex-1">
                            {col.name}
                          </span>
                          <span className="text-[10px] font-semibold text-[#6B5F4E] tabular-nums">
                            {col.count}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="pt-2 border-t border-[#E5DCCB] flex items-center justify-between gap-1.5">
                  <button
                    type="button"
                    onClick={handleShakeJar}
                    disabled={jarEntries.length === 0}
                    className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-semibold text-[#2E271E] bg-[#EFE8D8] hover:bg-[#E4DAC4] disabled:opacity-35 disabled:pointer-events-none transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>Shake</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleDownloadJarSnapshot}
                    disabled={jarEntries.length === 0}
                    className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-semibold text-[#2E271E] bg-[#EFE8D8] hover:bg-[#E4DAC4] disabled:opacity-35 disabled:pointer-events-none transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <Download className="w-3 h-3 text-[#007A33]" />
                    <span>Save Card</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      onEmptyJar();
                      setJarOpen(false);
                    }}
                    disabled={jarState.totalSavedCount === 0}
                    className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-semibold text-[#8C2B1E] bg-[#F7EAE6] hover:bg-[#EFDCD6] disabled:opacity-35 disabled:pointer-events-none transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <Trash2 className="w-3 h-3" />
                    <span>Empty</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>
    );
  }
);

ShavingsCollectorTray.displayName = 'ShavingsCollectorTray';
