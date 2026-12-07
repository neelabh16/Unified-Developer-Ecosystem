import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Atom,
  Copy,
  Flame,
  Plus,
  RotateCcw,
  Sparkles,
  Trophy,
  Users,
  Wand2,
  Zap,
} from 'lucide-react';
import GlassCard from '../components/common/GlassCard';
import Button from '../components/common/Button';
import Badge from '../components/common/Badge';
import { useTheme } from '../hooks/useTheme';
import { useToast } from '../hooks/useToast';

const TECH_ORBS = [
  { id: 'react', label: 'React 18', short: 'React', color: '#61dafb', category: 'Frontend', prefix: 'Prism' },
  { id: 'three', label: 'Three.js', short: '3D', color: '#7c6fff', category: 'Graphics', prefix: 'Voxel' },
  { id: 'ai', label: 'OpenAI / LLM', short: 'AI', color: '#4fe3c1', category: 'AI & ML', prefix: 'Synapse' },
  { id: 'node', label: 'Node + Express', short: 'Node', color: '#22c55e', category: 'Systems', prefix: 'Pulse' },
  { id: 'redis', label: 'Redis Streams', short: 'Redis', color: '#ff6b5b', category: 'Data & Infra', prefix: 'Flash' },
  { id: 'ws', label: 'WebSockets', short: 'WS', color: '#ffb86b', category: 'Web Apps', prefix: 'Sync' },
  { id: 'mongo', label: 'MongoDB', short: 'Mongo', color: '#10b981', category: 'Data & Infra', prefix: 'Atlas' },
  { id: 'wasm', label: 'Rust / WASM', short: 'WASM', color: '#f97316', category: 'Systems', prefix: 'Forge' },
  { id: 'audio', label: 'WebAudio', short: 'Audio', color: '#ec4899', category: 'Frontend', prefix: 'Sonic' },
  { id: 'auth', label: 'WebAuthn', short: 'Auth', color: '#f0c419', category: 'Security', prefix: 'Vault' },
];

const SUFFIXES = ['Lab', 'Mesh', 'Studio', 'OS', 'Grid', 'Core', 'Engine', 'Pulse'];

function synthesizeBuild(fusedOrbs) {
  if (fusedOrbs.length < 2) return null;
  const ids = new Set(fusedOrbs.map((o) => o.id));
  const labels = fusedOrbs.map((o) => o.label);
  const lead = fusedOrbs[0];
  const second = fusedOrbs[1];
  const suffix = SUFFIXES[(lead.label.length + second.label.length + fusedOrbs.length) % SUFFIXES.length];
  const title = `${lead.prefix}${second.short}${suffix}`.replace(/\s+/g, '');

  const clauses = [];
  if (ids.has('ai')) clauses.push('an autonomous AI copilot that reasons over live user context');
  if (ids.has('three')) clauses.push('an interactive 3D WebGL spatial canvas');
  if (ids.has('ws')) clauses.push('sub-50ms multiplayer cursor & state sync');
  if (ids.has('redis')) clauses.push('a high-throughput Redis event stream');
  if (ids.has('wasm')) clauses.push('near-native Rust/WASM client-side compute');
  if (ids.has('audio')) clauses.push('real-time procedural WebAudio soundscapes');
  if (ids.has('auth')) clauses.push('zero-trust hardware passkey authentication');
  if (ids.has('mongo')) clauses.push('flexible document persistence with instant analytics');
  if (clauses.length < 2) {
    clauses.push(`a high-craft ${lead.label} interface powered by ${second.label}`);
  }

  const pitch = `Combine ${labels.join(' + ')} into ${clauses.slice(0, 3).join(', paired with ')}.`;
  const category =
    fusedOrbs.find((o) => o.category === 'AI & ML')?.category ||
    fusedOrbs.find((o) => o.category === 'Graphics')?.category ||
    lead.category ||
    'Developer Tools';

  const noveltyScore = Math.min(99, 68 + fusedOrbs.length * 7 + (ids.has('three') || ids.has('wasm') || ids.has('audio') ? 8 : 3));
  const complexity = fusedOrbs.length >= 4 ? 'Advanced' : fusedOrbs.length === 3 ? 'Intermediate' : 'Beginner';

  const steps = [
    `Scaffold ${lead.label} shell & configure ${second.label} core pipeline`,
    `Connect ${fusedOrbs.map((o) => o.short).join(' ↔ ')} data flow with live telemetry`,
    `Polish interactive states, deploy demo, and ship to DevVerse Explore`,
  ];

  return {
    title,
    pitch,
    category,
    complexity,
    noveltyScore,
    tags: labels,
    steps,
  };
}

const CANVAS_W = 860;
const CANVAS_H = 440;
const REACTOR_X = CANVAS_W / 2;
const REACTOR_Y = CANVAS_H / 2;
const REACTOR_R = 88;

function createInitialBodies() {
  return TECH_ORBS.slice(0, 8).map((spec, idx) => {
    const angle = (idx / 8) * Math.PI * 2;
    const dist = 165 + (idx % 2) * 35;
    return {
      ...spec,
      x: REACTOR_X + Math.cos(angle) * dist,
      y: REACTOR_Y + Math.sin(angle) * dist * 0.72,
      vx: Math.cos(angle + 1.4) * 1.1,
      vy: Math.sin(angle + 1.4) * 1.1,
      r: 30,
      fused: false,
    };
  });
}

export default function StudioPage() {
  const { theme } = useTheme();
  const { showToast } = useToast();
  const isLight = theme === 'light';

  const canvasRef = useRef(null);
  const bodiesRef = useRef(createInitialBodies());
  const particlesRef = useRef([]);
  const dragRef = useRef({ idx: -1, lastX: 0, lastY: 0, vx: 0, vy: 0 });
  const isLightRef = useRef(isLight);

  useEffect(() => {
    isLightRef.current = isLight;
  }, [isLight]);

  const [fusedIds, setFusedIds] = useState([]);
  const [orbCount, setOrbCount] = useState(8);
  const [ignitedBuild, setIgnitedBuild] = useState(null);

  const spawnBurst = useCallback((x, y, color, count = 16) => {
    for (let i = 0; i < count; i += 1) {
      const a = (i / count) * Math.PI * 2 + Math.random() * 0.4;
      const spd = 1.5 + Math.random() * 4.5;
      particlesRef.current.push({
        x,
        y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd,
        life: 1,
        color,
      });
    }
  }, []);

  const syncFusedList = useCallback(() => {
    const inside = bodiesRef.current.filter((b) => b.fused).map((b) => b.id);
    setFusedIds((prev) => {
      if (prev.length === inside.length && prev.every((v, i) => v === inside[i])) return prev;
      return inside;
    });
  }, []);

  // Main 60fps 2D physics loop
  useEffect(() => {
    let rafId = 0;
    const step = () => {
      const bodies = bodiesRef.current;
      const light = isLightRef.current;
      const drag = dragRef.current;

      // Update positions & wall bounces
      for (let i = 0; i < bodies.length; i += 1) {
        const b = bodies[i];
        if (i === drag.idx) continue;

        const dxR = REACTOR_X - b.x;
        const dyR = REACTOR_Y - b.y;
        const distR = Math.hypot(dxR, dyR) || 1;

        if (b.fused) {
          // Gentle orbital pull inside the Reactor
          b.vx += (dxR / distR) * 0.16 - (dyR / distR) * 0.045;
          b.vy += (dyR / distR) * 0.16 + (dxR / distR) * 0.045;
          b.vx *= 0.94;
          b.vy *= 0.94;
        } else {
          // Subtle ambient drift
          b.vx *= 0.992;
          b.vy *= 0.992;
        }

        b.x += b.vx;
        b.y += b.vy;

        if (b.x - b.r < 10) {
          b.x = 10 + b.r;
          b.vx = Math.abs(b.vx) * 0.85;
        } else if (b.x + b.r > CANVAS_W - 10) {
          b.x = CANVAS_W - 10 - b.r;
          b.vx = -Math.abs(b.vx) * 0.85;
        }
        if (b.y - b.r < 10) {
          b.y = 10 + b.r;
          b.vy = Math.abs(b.vy) * 0.85;
        } else if (b.y + b.r > CANVAS_H - 10) {
          b.y = CANVAS_H - 10 - b.r;
          b.vy = -Math.abs(b.vy) * 0.85;
        }

        // Auto-capture when thrown into Reactor core
        const nowDist = Math.hypot(REACTOR_X - b.x, REACTOR_Y - b.y);
        if (!b.fused && nowDist < REACTOR_R - 8) {
          const currentFused = bodies.filter((o) => o.fused).length;
          if (currentFused < 4) {
            b.fused = true;
            spawnBurst(b.x, b.y, b.color, 18);
          } else {
            b.vx = ((b.x - REACTOR_X) / (nowDist || 1)) * 4;
            b.vy = ((b.y - REACTOR_Y) / (nowDist || 1)) * 4;
          }
        } else if (b.fused && nowDist > REACTOR_R + 28) {
          b.fused = false;
        }
      }

      // Elastic orb-to-orb collisions
      for (let i = 0; i < bodies.length; i += 1) {
        for (let j = i + 1; j < bodies.length; j += 1) {
          const a = bodies[i];
          const b = bodies[j];
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const dist = Math.hypot(dx, dy) || 0.01;
          const minDist = a.r + b.r + 3;
          if (dist < minDist) {
            const nx = dx / dist;
            const ny = dy / dist;
            const overlap = (minDist - dist) * 0.5;
            if (i !== drag.idx) {
              a.x -= nx * overlap;
              a.y -= ny * overlap;
            }
            if (j !== drag.idx) {
              b.x += nx * overlap;
              b.y += ny * overlap;
            }
            const rvx = b.vx - a.vx;
            const rvy = b.vy - a.vy;
            const velAlongNormal = rvx * nx + rvy * ny;
            if (velAlongNormal < 0) {
              const impulse = -0.92 * velAlongNormal;
              if (i !== drag.idx) {
                a.vx -= impulse * nx;
                a.vy -= impulse * ny;
              }
              if (j !== drag.idx) {
                b.vx += impulse * nx;
                b.vy += impulse * ny;
              }
            }
          }
        }
      }

      syncFusedList();

      // Render canvas
      const canvas = canvasRef.current;
      const ctx = canvas?.getContext('2d');
      if (ctx) {
        ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);
        ctx.fillStyle = light ? '#f8fafc' : '#080a11';
        ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

        // Subtle grid dots
        ctx.fillStyle = light ? 'rgba(15,23,42,0.08)' : 'rgba(255,255,255,0.07)';
        for (let gx = 24; gx < CANVAS_W; gx += 28) {
          for (let gy = 24; gy < CANVAS_H; gy += 28) {
            ctx.fillRect(gx, gy, 1.5, 1.5);
          }
        }

        // Reactor core glow
        const fusedCount = bodies.filter((b) => b.fused).length;
        const rg = ctx.createRadialGradient(REACTOR_X, REACTOR_Y, 12, REACTOR_X, REACTOR_Y, REACTOR_R + 40);
        rg.addColorStop(0, fusedCount >= 2 ? 'rgba(79,227,193,0.34)' : 'rgba(124,111,255,0.22)');
        rg.addColorStop(1, 'transparent');
        ctx.fillStyle = rg;
        ctx.beginPath();
        ctx.arc(REACTOR_X, REACTOR_Y, REACTOR_R + 40, 0, Math.PI * 2);
        ctx.fill();

        // Reactor ring
        ctx.save();
        ctx.strokeStyle = fusedCount >= 2 ? '#4fe3c1' : light ? '#1d4ed8' : '#7c6fff';
        ctx.lineWidth = 2.5;
        ctx.setLineDash([10, 7]);
        ctx.beginPath();
        ctx.arc(REACTOR_X, REACTOR_Y, REACTOR_R, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();

        ctx.fillStyle = light ? 'rgba(15,23,42,0.45)' : 'rgba(255,255,255,0.45)';
        ctx.font = 'bold 11px monospace';
        ctx.textAlign = 'center';
        ctx.fillText(
          fusedCount === 0 ? 'DROP 2–4 ORBS HERE' : `REACTOR (${fusedCount}/4)`,
          REACTOR_X,
          REACTOR_Y - REACTOR_R - 12
        );

        // Particles
        particlesRef.current = particlesRef.current.filter((p) => p.life > 0.04);
        for (const p of particlesRef.current) {
          p.x += p.vx;
          p.y += p.vy;
          p.life *= 0.92;
          ctx.globalAlpha = p.life;
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(p.x, p.y, 3.2, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = 1;

        // Orbs
        for (let i = 0; i < bodies.length; i += 1) {
          const b = bodies[i];
          ctx.save();
          // Outer halo
          ctx.shadowColor = b.color;
          ctx.shadowBlur = b.fused ? 22 : 12;
          ctx.fillStyle = light ? 'rgba(255,255,255,0.94)' : 'rgba(18,22,34,0.92)';
          ctx.strokeStyle = b.color;
          ctx.lineWidth = b.fused ? 3 : 2;
          ctx.beginPath();
          ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.restore();

          ctx.fillStyle = light ? '#0f172a' : '#f4f6fb';
          ctx.font = 'bold 11.5px sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(b.short, b.x, b.y);
        }
      }

      rafId = requestAnimationFrame(step);
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [spawnBurst, syncFusedList]);

  const toCanvasCoords = (e) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * CANVAS_W,
      y: ((e.clientY - rect.top) / rect.height) * CANVAS_H,
    };
  };

  const handlePointerDown = (e) => {
    const { x, y } = toCanvasCoords(e);
    const bodies = bodiesRef.current;
    for (let i = bodies.length - 1; i >= 0; i -= 1) {
      const b = bodies[i];
      if (Math.hypot(x - b.x, y - b.y) <= b.r + 6) {
        dragRef.current = { idx: i, lastX: x, lastY: y, vx: 0, vy: 0 };
        b.vx = 0;
        b.vy = 0;
        e.currentTarget.setPointerCapture?.(e.pointerId);
        return;
      }
    }
  };

  const handlePointerMove = (e) => {
    const drag = dragRef.current;
    if (drag.idx < 0) return;
    const { x, y } = toCanvasCoords(e);
    const b = bodiesRef.current[drag.idx];
    if (!b) return;
    drag.vx = Math.max(-14, Math.min(14, (x - drag.lastX) * 0.75));
    drag.vy = Math.max(-14, Math.min(14, (y - drag.lastY) * 0.75));
    drag.lastX = x;
    drag.lastY = y;
    b.x = Math.max(b.r + 10, Math.min(CANVAS_W - b.r - 10, x));
    b.y = Math.max(b.r + 10, Math.min(CANVAS_H - b.r - 10, y));
  };

  const handlePointerUp = () => {
    const drag = dragRef.current;
    if (drag.idx >= 0) {
      const b = bodiesRef.current[drag.idx];
      if (b) {
        b.vx = drag.vx;
        b.vy = drag.vy;
      }
    }
    dragRef.current = { idx: -1, lastX: 0, lastY: 0, vx: 0, vy: 0 };
  };

  const fusedOrbs = useMemo(
    () => fusedIds.map((id) => TECH_ORBS.find((o) => o.id === id)).filter(Boolean),
    [fusedIds]
  );

  const liveBuild = useMemo(() => synthesizeBuild(fusedOrbs), [fusedOrbs]);

  const handleSurpriseFuse = () => {
    const bodies = bodiesRef.current;
    bodies.forEach((b) => {
      b.fused = false;
    });
    const shuffled = [...bodies].sort(() => Math.random() - 0.5).slice(0, 3);
    shuffled.forEach((b, idx) => {
      const a = (idx / 3) * Math.PI * 2;
      b.x = REACTOR_X + Math.cos(a) * 40;
      b.y = REACTOR_Y + Math.sin(a) * 40;
      b.fused = true;
      spawnBurst(b.x, b.y, b.color, 20);
    });
    syncFusedList();
    const nextBuild = synthesizeBuild(shuffled);
    setIgnitedBuild(nextBuild);
    showToast('3 random technologies fused into a new build!', 'success');
  };

  const handleIgniteFusion = () => {
    if (!liveBuild) {
      showToast('Drop at least 2 tech orbs into the center Reactor first!', 'error');
      return;
    }
    spawnBurst(REACTOR_X, REACTOR_Y, '#4fe3c1', 36);
    setIgnitedBuild(liveBuild);
    showToast(`Fused ${liveBuild.title}!`, 'success');
  };

  const handleAddOrb = useCallback(
    (spec) => {
      const exists = bodiesRef.current.some((b) => b.id === spec.id);
      const n = bodiesRef.current.length;
      if (exists) {
        const target = bodiesRef.current.find((b) => b.id === spec.id);
        if (target) {
          target.x = REACTOR_X + ((n % 3) - 1) * 18;
          target.y = REACTOR_Y + (((n + 1) % 3) - 1) * 18;
          target.fused = true;
          spawnBurst(target.x, target.y, target.color, 16);
          syncFusedList();
        }
        return;
      }
      bodiesRef.current.push({
        ...spec,
        x: 110 + (n % 4) * 38,
        y: 110 + (n % 3) * 42,
        vx: 2.5,
        vy: 1.5,
        r: 30,
        fused: false,
      });
      setOrbCount(bodiesRef.current.length);
    },
    [spawnBurst, syncFusedList]
  );

  const handleReset = () => {
    bodiesRef.current = createInitialBodies();
    setOrbCount(bodiesRef.current.length);
    setFusedIds([]);
    setIgnitedBuild(null);
  };

  const displayedBuild = ignitedBuild || liveBuild;

  const handleCopyPitch = async () => {
    if (!displayedBuild) return;
    const text = `${displayedBuild.title} (${displayedBuild.category})\n${displayedBuild.pitch}\nStack: ${displayedBuild.tags.join(', ')}`;
    try {
      await navigator.clipboard?.writeText(text);
      showToast('Hackathon pitch copied to clipboard!', 'success');
    } catch {
      showToast('Could not copy automatically', 'error');
    }
  };

  return (
    <div className="wrap page-header" data-testid="page-studio">
      <div className="page-header-flex mb-8">
        <div className="page-header-text">
          <span className="eyebrow">
            <Atom className="h-3.5 w-3.5" aria-hidden="true" />
            DevVerse Stack Fusion Lab
          </span>
          <h1 className="mb-3">
            Throw &amp; Collide Tech Orbs to{' '}
            <span className="grad-text">Invent Your Next Build</span>
          </h1>
          <p className="lede">
            A real-time 2D physics playground: grab and throw tech orbs into the center Fusion
            Reactor (or click <strong>Surprise Fuse</strong>) to pitch a custom hackathon idea and
            rally a squad around it.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Button type="button" variant="outline" size="sm" onClick={handleSurpriseFuse}>
            <Wand2 className="h-4 w-4" aria-hidden="true" />
            Surprise Fuse (3 Orbs)
          </Button>
          <Button type="button" variant="ghost" size="sm" onClick={handleReset}>
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            Reset
          </Button>
        </div>
      </div>

      {/* Quick Orb Launcher Bar */}
      <GlassCard className="mb-6 p-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="mono mr-1 text-xs font-semibold uppercase tracking-wider text-[var(--text-tertiary)]">
            Orbs ({orbCount}) — Click to Add/Dock:
          </span>
          {TECH_ORBS.map((spec) => {
            const inReactor = fusedIds.includes(spec.id);
            return (
              <button
                key={spec.id}
                type="button"
                onClick={() => handleAddOrb(spec)}
                className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition-all ${
                  inReactor
                    ? 'border-[var(--cyan)] bg-[var(--cyan-soft)] text-[var(--text-primary)]'
                    : 'border-[var(--border)] bg-[var(--surface)] text-[var(--text-secondary)] hover:border-[var(--accent)] hover:text-[var(--text-primary)]'
                }`}
              >
                <span
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ background: spec.color }}
                />
                {spec.label}
                {!inReactor && <Plus className="h-3 w-3 opacity-60" />}
              </button>
            );
          })}
        </div>
      </GlassCard>

      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        {/* Left: Interactive 2D Physics Canvas */}
        <GlassCard className="overflow-hidden p-4">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs text-[var(--text-secondary)]">
              <strong>Tip:</strong> Grab any orb and fling it into the dashed center{' '}
              <strong>Reactor</strong> ring.
            </span>
            <Button
              type="button"
              variant="primary"
              size="sm"
              disabled={fusedOrbs.length < 2}
              onClick={handleIgniteFusion}
            >
              <Flame className="h-3.5 w-3.5" />
              Ignite Fusion ({fusedOrbs.length}/4)
            </Button>
          </div>

          <div className="overflow-hidden rounded-2xl border border-[var(--border)]">
            <canvas
              ref={canvasRef}
              width={CANVAS_W}
              height={CANVAS_H}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
              className="block h-auto w-full cursor-grab active:cursor-grabbing touch-none"
            />
          </div>
        </GlassCard>

        {/* Right: Fusion Blueprint Output */}
        <GlassCard className="flex flex-col justify-between p-6">
          <div>
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Zap className="h-4 w-4 text-[var(--cyan)]" />
                <h2 className="text-lg font-bold">Fusion Output</h2>
              </div>
              {displayedBuild && (
                <Badge variant="accent" className="bg-[var(--cyan-soft)] text-[var(--cyan)]">
                  Novelty {displayedBuild.noveltyScore}%
                </Badge>
              )}
            </div>

            {!displayedBuild ? (
              <div className="rounded-2xl border border-dashed border-[var(--border-strong)] bg-[var(--surface)] p-6 text-center">
                <Sparkles className="mx-auto mb-2 h-6 w-6 text-[var(--accent)]" />
                <p className="text-sm font-semibold text-[var(--text-primary)]">
                  Reactor Waiting for Orbs
                </p>
                <p className="mt-1 text-xs text-[var(--text-secondary)]">
                  Drag 2–4 tech orbs into the center circle (or click <strong>Surprise Fuse</strong>)
                  to invent a custom project.
                </p>
              </div>
            ) : (
              <motion.div
                key={displayedBuild.title}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-4"
              >
                <div>
                  <div className="mb-1 flex items-center gap-2">
                    <Badge>{displayedBuild.category}</Badge>
                    <Badge variant="accent">{displayedBuild.complexity}</Badge>
                  </div>
                  <h3 className="text-2xl font-extrabold text-[var(--text-primary)]">
                    {displayedBuild.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
                    {displayedBuild.pitch}
                  </p>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {displayedBuild.tags.map((tag) => (
                    <Badge key={tag}>#{tag}</Badge>
                  ))}
                </div>

                <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4">
                  <div className="mono mb-2 text-[10px] font-bold uppercase tracking-wider text-[var(--text-tertiary)]">
                    48h Execution Plan
                  </div>
                  <ol className="space-y-2 text-xs text-[var(--text-secondary)]">
                    {displayedBuild.steps.map((st, idx) => (
                      <li key={idx} className="flex gap-2">
                        <span className="mono font-bold text-[var(--accent)]">0{idx + 1}.</span>
                        <span>{st}</span>
                      </li>
                    ))}
                  </ol>
                </div>
              </motion.div>
            )}
          </div>

          {displayedBuild && (
            <div className="mt-5 space-y-2">
              <div className="flex gap-2">
                <Link to="/squads" className="btn btn-primary btn-sm flex-1">
                  <Users className="h-3.5 w-3.5" aria-hidden="true" />
                  Form Squad
                </Link>
                <Link to="/hackathons" className="btn btn-outline btn-sm flex-1">
                  <Trophy className="h-3.5 w-3.5" aria-hidden="true" />
                  Hackathons
                </Link>
              </div>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="w-full"
                onClick={handleCopyPitch}
              >
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                Copy Hackathon Pitch
              </Button>
            </div>
          )}
        </GlassCard>
      </div>
    </div>
  );
}
