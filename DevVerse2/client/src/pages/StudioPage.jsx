import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Activity,
  AlertTriangle,
  Cpu,
  Database,
  Download,
  Flame,
  Globe,
  Layers,
  Link2,
  Plus,
  Radio,
  RotateCcw,
  Server,
  Shield,
  Sparkles,
  Trash2,
  Zap,
} from 'lucide-react';
import GlassCard from '../components/common/GlassCard';
import Button from '../components/common/Button';
import Badge from '../components/common/Badge';
import { useToast } from '../hooks/useToast';
import { useTheme } from '../hooks/useTheme';

const NODE_CATALOG = {
  client: {
    type: 'client',
    label: 'React SPA',
    icon: Globe,
    color: '#4fe3c1',
    baseLatencyMs: 12,
    maxRpsPerReplica: 15000,
    costPerReplica: 0,
  },
  cdn: {
    type: 'cdn',
    label: 'Edge CDN / WAF',
    icon: Shield,
    color: '#7c6fff',
    baseLatencyMs: 8,
    maxRpsPerReplica: 25000,
    costPerReplica: 20,
  },
  gateway: {
    type: 'gateway',
    label: 'API Gateway',
    icon: Layers,
    color: '#7c6fff',
    baseLatencyMs: 14,
    maxRpsPerReplica: 4500,
    costPerReplica: 35,
  },
  auth: {
    type: 'auth',
    label: 'JWT / OAuth Engine',
    icon: Shield,
    color: '#f0c419',
    baseLatencyMs: 18,
    maxRpsPerReplica: 3200,
    costPerReplica: 25,
  },
  api: {
    type: 'api',
    label: 'Node / Express API',
    icon: Server,
    color: '#4fe3c1',
    baseLatencyMs: 28,
    maxRpsPerReplica: 2200,
    costPerReplica: 45,
  },
  ws: {
    type: 'ws',
    label: 'WebSocket Hub',
    icon: Radio,
    color: '#ffb86b',
    baseLatencyMs: 9,
    maxRpsPerReplica: 3800,
    costPerReplica: 40,
  },
  cache: {
    type: 'cache',
    label: 'Redis Cache',
    icon: Zap,
    color: '#ff6b5b',
    baseLatencyMs: 3,
    maxRpsPerReplica: 12000,
    costPerReplica: 30,
  },
  db: {
    type: 'db',
    label: 'MongoDB Atlas',
    icon: Database,
    color: '#4fe3c1',
    baseLatencyMs: 34,
    maxRpsPerReplica: 1800,
    costPerReplica: 75,
  },
  queue: {
    type: 'queue',
    label: 'Worker Queue',
    icon: Activity,
    color: '#ffb86b',
    baseLatencyMs: 16,
    maxRpsPerReplica: 5000,
    costPerReplica: 28,
  },
  ai: {
    type: 'ai',
    label: 'AI / Vector Node',
    icon: Cpu,
    color: '#7c6fff',
    baseLatencyMs: 85,
    maxRpsPerReplica: 900,
    costPerReplica: 120,
  },
};

const PRESETS = [
  {
    id: 'devverse-mern',
    name: 'DevVerse MERN Stack',
    subtitle: 'Production SPA + Express API + Redis + MongoDB Atlas',
    nodes: [
      { id: 'n1', type: 'client', label: 'React 18 SPA', x: 70, y: 170, replicas: 1, cachePct: 0, down: false },
      { id: 'n2', type: 'cdn', label: 'Edge CDN / WAF', x: 255, y: 170, replicas: 1, cachePct: 65, down: false },
      { id: 'n3', type: 'gateway', label: 'Express Gateway', x: 450, y: 170, replicas: 2, cachePct: 0, down: false },
      { id: 'n4', type: 'auth', label: 'JWT + OAuth 2.0', x: 645, y: 75, replicas: 2, cachePct: 20, down: false },
      { id: 'n5', type: 'cache', label: 'Redis Cache', x: 645, y: 265, replicas: 1, cachePct: 75, down: false },
      { id: 'n6', type: 'db', label: 'MongoDB Atlas', x: 800, y: 170, replicas: 2, cachePct: 0, down: false },
    ],
    edges: [
      { id: 'e1', from: 'n1', to: 'n2' },
      { id: 'e2', from: 'n2', to: 'n3' },
      { id: 'e3', from: 'n3', to: 'n4' },
      { id: 'e4', from: 'n3', to: 'n5' },
      { id: 'e5', from: 'n4', to: 'n6' },
      { id: 'e6', from: 'n5', to: 'n6' },
    ],
  },
  {
    id: 'edge-ai-gateway',
    name: 'Global Edge AI Gateway',
    subtitle: 'Low-latency semantic cache + vector inference pipeline',
    nodes: [
      { id: 'n1', type: 'client', label: 'Web / Mobile SDK', x: 70, y: 170, replicas: 1, cachePct: 0, down: false },
      { id: 'n2', type: 'cdn', label: 'Cloud Edge Router', x: 260, y: 170, replicas: 2, cachePct: 55, down: false },
      { id: 'n3', type: 'cache', label: 'Semantic Cache', x: 465, y: 80, replicas: 2, cachePct: 70, down: false },
      { id: 'n4', type: 'ai', label: 'LLM Inference Pool', x: 675, y: 80, replicas: 3, cachePct: 0, down: false },
      { id: 'n5', type: 'queue', label: 'Async Eval Queue', x: 465, y: 260, replicas: 1, cachePct: 0, down: false },
      { id: 'n6', type: 'db', label: 'Vector + Telemetry DB', x: 675, y: 260, replicas: 2, cachePct: 0, down: false },
    ],
    edges: [
      { id: 'e1', from: 'n1', to: 'n2' },
      { id: 'e2', from: 'n2', to: 'n3' },
      { id: 'e3', from: 'n3', to: 'n4' },
      { id: 'e4', from: 'n2', to: 'n5' },
      { id: 'e5', from: 'n5', to: 'n6' },
      { id: 'e6', from: 'n4', to: 'n6' },
    ],
  },
  {
    id: 'hackathon-realtime',
    name: 'Realtime Hackathon Arena',
    subtitle: 'WebSocket live leaderboard + burst worker ingestion',
    nodes: [
      { id: 'n1', type: 'client', label: 'Arena Client', x: 70, y: 170, replicas: 1, cachePct: 0, down: false },
      { id: 'n2', type: 'gateway', label: 'Load Balancer', x: 265, y: 170, replicas: 2, cachePct: 0, down: false },
      { id: 'n3', type: 'ws', label: 'WS Pub/Sub Hub', x: 470, y: 80, replicas: 2, cachePct: 0, down: false },
      { id: 'n4', type: 'api', label: 'Submission API', x: 470, y: 260, replicas: 2, cachePct: 0, down: false },
      { id: 'n5', type: 'queue', label: 'Judge Queue', x: 670, y: 260, replicas: 2, cachePct: 0, down: false },
      { id: 'n6', type: 'db', label: 'MongoDB Cluster', x: 800, y: 170, replicas: 2, cachePct: 0, down: false },
    ],
    edges: [
      { id: 'e1', from: 'n1', to: 'n2' },
      { id: 'e2', from: 'n2', to: 'n3' },
      { id: 'e3', from: 'n2', to: 'n4' },
      { id: 'e4', from: 'n4', to: 'n5' },
      { id: 'e5', from: 'n3', to: 'n6' },
      { id: 'e6', from: 'n5', to: 'n6' },
    ],
  },
];

const CANVAS_W = 960;
const CANVAS_H = 380;

function computeBezierPath(fromNode, toNode) {
  const x1 = fromNode.x + 68;
  const y1 = fromNode.y + 30;
  const x2 = toNode.x;
  const y2 = toNode.y + 30;
  const dx = Math.max(48, Math.abs(x2 - x1) * 0.45);
  return {
    x1,
    y1,
    cx1: x1 + dx,
    cy1: y1,
    cx2: x2 - dx,
    cy2: y2,
    x2,
    y2,
    d: `M ${x1} ${y1} C ${x1 + dx} ${y1}, ${x2 - dx} ${y2}, ${x2} ${y2}`,
  };
}

function evalCubicBezier(p, t) {
  const mt = 1 - t;
  const x =
    mt * mt * mt * p.x1 +
    3 * mt * mt * t * p.cx1 +
    3 * mt * t * t * p.cx2 +
    t * t * t * p.x2;
  const y =
    mt * mt * mt * p.y1 +
    3 * mt * mt * t * p.cy1 +
    3 * mt * t * t * p.cy2 +
    t * t * t * p.y2;
  return { x, y };
}

export default function StudioPage() {
  const { showToast } = useToast();
  const { theme } = useTheme();
  const isLight = theme === 'light';
  const svgRef = useRef(null);

  const [presetId, setPresetId] = useState(PRESETS[0].id);
  const [nodes, setNodes] = useState(() => PRESETS[0].nodes.map((n) => ({ ...n })));
  const [edges, setEdges] = useState(() => PRESETS[0].edges.map((e) => ({ ...e })));
  const [selectedId, setSelectedId] = useState('n3');
  const [rps, setRps] = useState(2400);
  const [connectFrom, setConnectFrom] = useState(null);
  const [connectMode, setConnectMode] = useState(false);
  const [tick, setTick] = useState(0);

  const dragRef = useRef(null);

  // Smooth animated packet phase
  useEffect(() => {
    let rafId = 0;
    let last = performance.now();
    const step = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      setTick((prev) => (prev + dt * (0.35 + Math.min(rps / 4000, 1.8))) % 1000);
      rafId = requestAnimationFrame(step);
    };
    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [rps]);

  const loadPreset = useCallback(
    (id) => {
      const found = PRESETS.find((p) => p.id === id);
      if (!found) return;
      setPresetId(id);
      setNodes(found.nodes.map((n) => ({ ...n })));
      setEdges(found.edges.map((e) => ({ ...e })));
      setSelectedId(found.nodes[1]?.id || found.nodes[0]?.id || null);
      setConnectMode(false);
      setConnectFrom(null);
      showToast(`Loaded "${found.name}"`, 'info');
    },
    [showToast]
  );

  // Deterministic telemetry & bottleneck analysis
  const analysis = useMemo(() => {
    const nodeMetrics = new Map();
    let totalCost = 0;
    let totalLatency = 0;
    let minCapacity = Infinity;
    let downCount = 0;
    const warnings = [];

    // Estimate effective traffic reduction from caches
    const cacheNodes = nodes.filter((n) => (n.type === 'cache' || n.type === 'cdn') && !n.down);
    const cacheShield = cacheNodes.reduce((acc, n) => acc + (n.cachePct || 0) * 0.45, 0);
    const dbLoadFactor = Math.max(0.22, 1 - Math.min(72, cacheShield) / 100);

    nodes.forEach((n) => {
      const spec = NODE_CATALOG[n.type] || NODE_CATALOG.api;
      const effRps =
        n.type === 'db' || n.type === 'ai' ? Math.round(rps * dbLoadFactor) : rps;
      const capacity = n.down ? 0 : spec.maxRpsPerReplica * (n.replicas || 1);
      const loadRatio = n.down ? 2 : effRps / Math.max(1, capacity);
      const status = n.down
        ? 'down'
        : loadRatio > 1
          ? 'critical'
          : loadRatio > 0.75
            ? 'warm'
            : 'healthy';

      const nodeLatency = n.down
        ? 999
        : Math.round(
            spec.baseLatencyMs * (loadRatio > 0.75 ? 1 + (loadRatio - 0.7) * 3.2 : 1) *
              (1 - Math.min(0.45, (n.cachePct || 0) / 200))
          );

      totalCost += spec.costPerReplica * (n.replicas || 1);
      if (!n.down) {
        totalLatency += nodeLatency * 0.65;
        minCapacity = Math.min(minCapacity, capacity);
      } else {
        downCount += 1;
      }

      if (n.down) {
        warnings.push({
          nodeId: n.id,
          severity: 'critical',
          text: `${n.label} is offline (Chaos injected) — traffic blackholed.`,
          actionLabel: 'Restore Node',
          fix: { down: false },
        });
      } else if (loadRatio > 1) {
        warnings.push({
          nodeId: n.id,
          severity: 'critical',
          text: `${n.label} saturated at ${Math.round(loadRatio * 100)}% capacity (${effRps} / ${capacity} RPS).`,
          actionLabel: '+1 Replica',
          fix: { replicas: Math.min(8, (n.replicas || 1) + 1) },
        });
      } else if (n.replicas === 1 && n.type !== 'client') {
        warnings.push({
          nodeId: n.id,
          severity: 'warn',
          text: `${n.label} is a Single Point of Failure (1 replica).`,
          actionLabel: 'Make HA (2x)',
          fix: { replicas: 2 },
        });
      }

      nodeMetrics.set(n.id, {
        spec,
        effRps,
        capacity,
        loadRatio,
        status,
        nodeLatency,
      });
    });

    const p95Latency = downCount > 0 ? 999 : Math.max(12, Math.round(totalLatency));
    const maxSustained = minCapacity === Infinity ? 0 : minCapacity;
    const criticalCount = warnings.filter((w) => w.severity === 'critical').length;
    const availability =
      downCount > 0 ? Math.max(0, 100 - downCount * 38).toFixed(1) : criticalCount > 0 ? '96.4' : '99.99';

    let grade = 'S';
    if (downCount > 0 || criticalCount >= 2) grade = 'F';
    else if (criticalCount === 1) grade = 'C';
    else if (warnings.length >= 2 || p95Latency > 160) grade = 'B';
    else if (warnings.length === 1) grade = 'A';

    return {
      nodeMetrics,
      totalCost,
      p95Latency,
      maxSustained,
      availability,
      grade,
      warnings,
    };
  }, [nodes, rps]);

  const selectedNode = useMemo(
    () => nodes.find((n) => n.id === selectedId) || null,
    [nodes, selectedId]
  );

  const updateNode = useCallback((id, patch) => {
    setNodes((prev) => prev.map((n) => (n.id === id ? { ...n, ...patch } : n)));
  }, []);

  const addNode = useCallback(
    (type) => {
      const spec = NODE_CATALOG[type];
      if (!spec) return;
      const id = `n_${Date.now().toString(36)}`;
      const offset = (nodes.length % 5) * 28;
      const created = {
        id,
        type,
        label: spec.label,
        x: 180 + offset,
        y: 90 + offset,
        replicas: 2,
        cachePct: type === 'cache' || type === 'cdn' ? 60 : 0,
        down: false,
      };
      setNodes((prev) => [...prev, created]);
      setSelectedId(id);
      showToast(`Added ${spec.label} to canvas`, 'success');
    },
    [nodes.length, showToast]
  );

  const removeNode = useCallback(
    (id) => {
      setNodes((prev) => prev.filter((n) => n.id !== id));
      setEdges((prev) => prev.filter((e) => e.from !== id && e.to !== id));
      if (selectedId === id) setSelectedId(null);
    },
    [selectedId]
  );

  const handleNodePointerDown = (e, node) => {
    if (connectMode) {
      e.stopPropagation();
      if (!connectFrom) {
        setConnectFrom(node.id);
        showToast(`Select target node to connect from ${node.label}`, 'info');
      } else if (connectFrom !== node.id) {
        const exists = edges.some((ed) => ed.from === connectFrom && ed.to === node.id);
        if (!exists) {
          setEdges((prev) => [...prev, { id: `e_${Date.now()}`, from: connectFrom, to: node.id }]);
          showToast('Connection wired', 'success');
        }
        setConnectFrom(null);
        setConnectMode(false);
      } else {
        setConnectFrom(null);
      }
      return;
    }

    setSelectedId(node.id);
    const svg = svgRef.current;
    if (!svg) return;
    const rect = svg.getBoundingClientRect();
    const scaleX = CANVAS_W / rect.width;
    const scaleY = CANVAS_H / rect.height;
    dragRef.current = {
      id: node.id,
      startX: e.clientX,
      startY: e.clientY,
      origX: node.x,
      origY: node.y,
      scaleX,
      scaleY,
    };
  };

  const handleCanvasPointerMove = (e) => {
    const drag = dragRef.current;
    if (!drag) return;
    const dx = (e.clientX - drag.startX) * drag.scaleX;
    const dy = (e.clientY - drag.startY) * drag.scaleY;
    const nextX = Math.max(12, Math.min(CANVAS_W - 150, drag.origX + dx));
    const nextY = Math.max(12, Math.min(CANVAS_H - 76, drag.origY + dy));
    setNodes((prev) => prev.map((n) => (n.id === drag.id ? { ...n, x: nextX, y: nextY } : n)));
  };

  const handleCanvasPointerUp = () => {
    dragRef.current = null;
  };

  const handleExportBlueprint = async () => {
    const spec = [
      `# DevVerse Architecture Blueprint`,
      `- **Grade:** ${analysis.grade} (${analysis.availability}% SLA)`,
      `- **Load Tested:** ${rps.toLocaleString()} RPS | **p95 Latency:** ${analysis.p95Latency} ms | **Est. Cost:** $${analysis.totalCost}/mo`,
      ``,
      `## Topology Nodes (${nodes.length})`,
      ...nodes.map((n) => `- **${n.label}** (${n.type}) — ${n.replicas}x replicas${n.cachePct ? `, ${n.cachePct}% cache` : ''}${n.down ? ' [OFFLINE]' : ''}`),
      ``,
      `## Bottleneck Radar (${analysis.warnings.length})`,
      ...(analysis.warnings.length
        ? analysis.warnings.map((w) => `- [${w.severity.toUpperCase()}] ${w.text}`)
        : ['- Zero single points of failure detected.']),
    ].join('\n');

    try {
      await navigator.clipboard?.writeText(spec);
      showToast('Architecture Blueprint copied as Markdown!', 'success');
    } catch {
      showToast('Could not access clipboard automatically', 'error');
    }
  };

  const gradeColor =
    analysis.grade === 'S' || analysis.grade === 'A'
      ? 'var(--cyan)'
      : analysis.grade === 'B'
        ? 'var(--amber)'
        : 'var(--coral)';

  return (
    <div className="wrap page-header" data-testid="page-studio">
      <div className="page-header-flex mb-8">
        <div className="page-header-text">
          <span className="eyebrow">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            DevVerse Architecture Studio
          </span>
          <h1 className="mb-3">
            Live System <span className="grad-text">Topology &amp; Chaos Lab</span>
          </h1>
          <p className="lede">
            An interactive system-design simulator: visually test how your backend, cache, and
            database hold up under real traffic spikes or server outages before you deploy.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button type="button" variant="outline" size="sm" onClick={handleExportBlueprint}>
            <Download className="h-4 w-4" aria-hidden="true" />
            Export Blueprint
          </Button>
          <Link to="/submit-project" className="btn btn-primary btn-sm">
            Ship Project
          </Link>
        </div>
      </div>

      {/* Plain-English 3-Step Guide */}
      <div className="mb-6 grid gap-3 sm:grid-cols-3">
        <GlassCard className="p-4">
          <div className="mono mb-1 text-[11px] font-bold uppercase tracking-wider text-[var(--accent)]">
            01 · Pick or Build Stack
          </div>
          <p className="text-xs text-[var(--text-secondary)]">
            Choose a stack preset below or drag, add, and connect your own API, cache, and DB nodes.
          </p>
        </GlassCard>
        <GlassCard className="p-4">
          <div className="mono mb-1 text-[11px] font-bold uppercase tracking-wider text-[var(--cyan)]">
            02 · Stress-Test Traffic
          </div>
          <p className="text-xs text-[var(--text-secondary)]">
            Slide <strong>Traffic Load (RPS)</strong> up or click <strong>Simulate Outage</strong> on a node to watch live packets react.
          </p>
        </GlassCard>
        <GlassCard className="p-4">
          <div className="mono mb-1 text-[11px] font-bold uppercase tracking-wider text-[var(--amber)]">
            03 · Auto-Fix &amp; Export
          </div>
          <p className="text-xs text-[var(--text-secondary)]">
            Use <strong>Bottleneck Radar</strong> to add replicas or caching until you hit <strong>Grade S</strong>, then copy the spec.
          </p>
        </GlassCard>
      </div>

      {/* Preset switcher + Traffic Load slider */}
      <GlassCard className="mb-6 p-5">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap gap-2">
            {PRESETS.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => loadPreset(p.id)}
                className={`rounded-xl border px-3.5 py-2 text-xs font-semibold transition-all ${
                  presetId === p.id
                    ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--text-primary)]'
                    : 'border-[var(--border)] bg-[var(--surface)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]'
                }`}
              >
                {p.name}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <label htmlFor="studio-rps" className="mono text-xs font-semibold text-[var(--text-secondary)]">
              TRAFFIC LOAD:{' '}
              <span className="text-[var(--cyan)]">{rps.toLocaleString()} RPS</span>
            </label>
            <input
              id="studio-rps"
              type="range"
              min={200}
              max={12000}
              step={200}
              value={rps}
              onChange={(e) => setRps(Number(e.target.value))}
              className="w-44 accent-[var(--accent)]"
            />
          </div>
        </div>
      </GlassCard>

      {/* Live Telemetry KPIs */}
      <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-5">
        <GlassCard className="p-4">
          <div className="mono text-[11px] uppercase tracking-wider text-[var(--text-tertiary)]">
            Arch Grade
          </div>
          <div className="mt-1 text-3xl font-extrabold" style={{ color: gradeColor }}>
            {analysis.grade}
          </div>
        </GlassCard>
        <GlassCard className="p-4">
          <div className="mono text-[11px] uppercase tracking-wider text-[var(--text-tertiary)]">
            p95 Latency
          </div>
          <div className="mt-1 text-2xl font-bold">
            {analysis.p95Latency >= 999 ? 'TIMEOUT' : `${analysis.p95Latency} ms`}
          </div>
        </GlassCard>
        <GlassCard className="p-4">
          <div className="mono text-[11px] uppercase tracking-wider text-[var(--text-tertiary)]">
            Availability
          </div>
          <div className="mt-1 text-2xl font-bold text-[var(--cyan)]">{analysis.availability}%</div>
        </GlassCard>
        <GlassCard className="p-4">
          <div className="mono text-[11px] uppercase tracking-wider text-[var(--text-tertiary)]">
            Max Capacity
          </div>
          <div className="mt-1 text-2xl font-bold">
            {analysis.maxSustained.toLocaleString()} <span className="text-xs font-normal">RPS</span>
          </div>
        </GlassCard>
        <GlassCard className="col-span-2 p-4 lg:col-span-1">
          <div className="mono text-[11px] uppercase tracking-wider text-[var(--text-tertiary)]">
            Est. Cloud Cost
          </div>
          <div className="mt-1 text-2xl font-bold text-[var(--amber)]">
            ${analysis.totalCost}
            <span className="text-xs font-normal">/mo</span>
          </div>
        </GlassCard>
      </div>

      {/* Main Interactive Topology Canvas + Inspector */}
      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <GlassCard className="overflow-hidden p-4 sm:p-5">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              {Object.values(NODE_CATALOG).slice(0, 6).map((item) => (
                <button
                  key={item.type}
                  type="button"
                  onClick={() => addNode(item.type)}
                  className="inline-flex items-center gap-1 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1 text-[11px] font-medium text-[var(--text-secondary)] hover:border-[var(--accent)] hover:text-[var(--text-primary)]"
                >
                  <Plus className="h-3 w-3" />
                  {item.label}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant={connectMode ? 'primary' : 'outline'}
                size="sm"
                onClick={() => {
                  setConnectMode((v) => !v);
                  setConnectFrom(null);
                }}
              >
                <Link2 className="h-3.5 w-3.5" />
                {connectMode ? 'Click 2 Nodes…' : 'Connect Services'}
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => loadPreset(presetId)}
                aria-label="Reset topology"
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </Button>
            </div>
          </div>

          <div className="relative overflow-x-auto rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)]">
            <svg
              ref={svgRef}
              viewBox={`0 0 ${CANVAS_W} ${CANVAS_H}`}
              className="h-[340px] w-full min-w-[680px] select-none touch-none sm:h-[380px]"
              onPointerMove={handleCanvasPointerMove}
              onPointerUp={handleCanvasPointerUp}
              onPointerLeave={handleCanvasPointerUp}
            >
              <defs>
                <pattern id="studio-grid" width="24" height="24" patternUnits="userSpaceOnUse">
                  <circle
                    cx="1.5"
                    cy="1.5"
                    r="1"
                    fill={isLight ? 'rgba(15,23,42,0.12)' : 'rgba(255,255,255,0.09)'}
                  />
                </pattern>
              </defs>
              <rect width={CANVAS_W} height={CANVAS_H} fill="url(#studio-grid)" />

              {/* Edges + Animated Data Packets */}
              {edges.map((edge, idx) => {
                const fromNode = nodes.find((n) => n.id === edge.from);
                const toNode = nodes.find((n) => n.id === edge.to);
                if (!fromNode || !toNode) return null;
                const bez = computeBezierPath(fromNode, toNode);
                const fromMetric = analysis.nodeMetrics.get(fromNode.id);
                const toMetric = analysis.nodeMetrics.get(toNode.id);
                const broken = fromNode.down || toNode.down;
                const hot =
                  fromMetric?.status === 'critical' || toMetric?.status === 'critical';
                const warm =
                  fromMetric?.status === 'warm' || toMetric?.status === 'warm';
                const strokeColor = broken
                  ? '#ff6b5b'
                  : hot
                    ? '#ff6b5b'
                    : warm
                      ? '#ffb86b'
                      : '#4fe3c1';

                const packetT1 = (tick * 0.42 + idx * 0.23) % 1;
                const packetT2 = (tick * 0.42 + idx * 0.23 + 0.5) % 1;
                const p1 = evalCubicBezier(bez, packetT1);
                const p2 = evalCubicBezier(bez, packetT2);

                return (
                  <g key={edge.id}>
                    <path
                      d={bez.d}
                      fill="none"
                      stroke={strokeColor}
                      strokeOpacity={broken ? 0.3 : 0.45}
                      strokeWidth={broken ? 1.5 : 2.2}
                      strokeDasharray={broken ? '5 5' : undefined}
                    />
                    {!broken && (
                      <>
                        <circle cx={p1.x} cy={p1.y} r="3.6" fill={strokeColor} />
                        <circle cx={p2.x} cy={p2.y} r="2.8" fill="#ffffff" fillOpacity="0.85" />
                      </>
                    )}
                  </g>
                );
              })}

              {/* Interactive Nodes */}
              {nodes.map((node) => {
                const metric = analysis.nodeMetrics.get(node.id);
                const spec = metric?.spec || NODE_CATALOG.api;
                const isSelected = selectedId === node.id;
                const isConnectSrc = connectFrom === node.id;
                const borderCol = node.down
                  ? '#e11d48'
                  : metric?.status === 'critical'
                    ? '#e11d48'
                    : metric?.status === 'warm'
                      ? '#d97706'
                      : isSelected || isConnectSrc
                        ? '#5b4df5'
                        : isLight
                          ? 'rgba(15,23,42,0.18)'
                          : 'rgba(255,255,255,0.18)';

                return (
                  <g
                    key={node.id}
                    transform={`translate(${node.x}, ${node.y})`}
                    onPointerDown={(e) => handleNodePointerDown(e, node)}
                    style={{ cursor: connectMode ? 'crosshair' : 'grab' }}
                  >
                    <rect
                      width="136"
                      height="60"
                      rx="14"
                      fill={
                        node.down
                          ? isLight
                            ? 'rgba(225,29,72,0.10)'
                            : 'rgba(255,107,91,0.14)'
                          : isLight
                            ? 'rgba(255,255,255,0.96)'
                            : 'rgba(16,19,28,0.94)'
                      }
                      stroke={borderCol}
                      strokeWidth={isSelected || isConnectSrc ? 2.2 : 1.2}
                    />
                    <circle
                      cx="16"
                      cy="20"
                      r="4.5"
                      fill={
                        node.down
                          ? '#ff6b5b'
                          : metric?.status === 'critical'
                            ? '#ff6b5b'
                            : metric?.status === 'warm'
                              ? '#ffb86b'
                              : '#4fe3c1'
                      }
                    />
                    <text
                      x="28"
                      y="24"
                      fill={isLight ? '#0f172a' : '#f2f3f8'}
                      fontSize="11.5"
                      fontWeight="600"
                      fontFamily="Inter, sans-serif"
                    >
                      {node.label.slice(0, 15)}
                    </text>
                    <text
                      x="14"
                      y="44"
                      fill={isLight ? '#475569' : '#9aa0b4'}
                      fontSize="10"
                      fontFamily="JetBrains Mono, monospace"
                    >
                      {node.down
                        ? 'OFFLINE'
                        : `${node.replicas}x · ${metric?.nodeLatency || 0}ms`}
                    </text>
                    <text
                      x="122"
                      y="44"
                      textAnchor="end"
                      fill={spec.color}
                      fontSize="10"
                      fontFamily="JetBrains Mono, monospace"
                    >
                      {node.down ? '0%' : `${Math.min(199, Math.round((metric?.loadRatio || 0) * 100))}%`}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
        </GlassCard>

        {/* Node Inspector + Bottleneck Radar */}
        <div className="space-y-5">
          <GlassCard className="p-5">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-base font-bold">Node Inspector</h2>
              {selectedNode && (
                <Badge variant={selectedNode.down ? 'default' : 'accent'}>
                  {selectedNode.type.toUpperCase()}
                </Badge>
              )}
            </div>

            {!selectedNode ? (
              <p className="text-xs text-[var(--text-secondary)]">
                Click any node on the canvas to tune replicas, cache hit ratio, or inject chaos.
              </p>
            ) : (
              <div className="space-y-4">
                <div className="field mb-0">
                  <label htmlFor="studio-node-label">Label</label>
                  <input
                    id="studio-node-label"
                    type="text"
                    value={selectedNode.label}
                    onChange={(e) => updateNode(selectedNode.id, { label: e.target.value })}
                  />
                </div>

                <div>
                  <div className="mb-1 flex justify-between text-xs">
                    <span className="text-[var(--text-secondary)]">Replicas</span>
                    <span className="mono font-bold text-[var(--cyan)]">
                      {selectedNode.replicas}x
                    </span>
                  </div>
                  <input
                    type="range"
                    min={1}
                    max={8}
                    value={selectedNode.replicas}
                    onChange={(e) =>
                      updateNode(selectedNode.id, { replicas: Number(e.target.value) })
                    }
                    className="w-full accent-[var(--accent)]"
                  />
                </div>

                <div>
                  <div className="mb-1 flex justify-between text-xs">
                    <span className="text-[var(--text-secondary)]">Edge / Cache Hit %</span>
                    <span className="mono font-bold text-[var(--amber)]">
                      {selectedNode.cachePct || 0}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={95}
                    step={5}
                    value={selectedNode.cachePct || 0}
                    onChange={(e) =>
                      updateNode(selectedNode.id, { cachePct: Number(e.target.value) })
                    }
                    className="w-full accent-[var(--accent)]"
                  />
                </div>

                <div className="flex gap-2 pt-1">
                  <Button
                    type="button"
                    variant={selectedNode.down ? 'primary' : 'danger'}
                    size="sm"
                    className="flex-1"
                    onClick={() => updateNode(selectedNode.id, { down: !selectedNode.down })}
                  >
                    <Flame className="h-3.5 w-3.5" />
                    {selectedNode.down ? 'Restore Service' : 'Simulate Outage'}
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => removeNode(selectedNode.id)}
                    aria-label="Delete node"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </div>
            )}
          </GlassCard>

          <GlassCard className="p-5">
            <div className="mb-3 flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-[var(--amber)]" />
              <h2 className="text-base font-bold">Bottleneck &amp; SPOF Radar</h2>
            </div>

            {analysis.warnings.length === 0 ? (
              <div className="rounded-xl border border-[var(--cyan)]/30 bg-[var(--cyan-soft)] p-3 text-xs text-[var(--cyan)]">
                Zero bottlenecks or single points of failure at {rps.toLocaleString()} RPS.
              </div>
            ) : (
              <div className="max-h-56 space-y-2.5 overflow-y-auto pr-1">
                {analysis.warnings.map((w, idx) => (
                  <motion.div
                    key={w.nodeId + idx}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-3 text-xs"
                  >
                    <p
                      className={
                        w.severity === 'critical'
                          ? 'mb-2 font-medium text-[var(--coral)]'
                          : 'mb-2 font-medium text-[var(--amber)]'
                      }
                    >
                      {w.text}
                    </p>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => updateNode(w.nodeId, w.fix)}
                    >
                      Auto-Fix: {w.actionLabel}
                    </Button>
                  </motion.div>
                ))}
              </div>
            )}
          </GlassCard>
        </div>
      </div>
    </div>
  );
}
