import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Check,
  CheckSquare,
  Copy,
  Download,
  FileText,
  Image as ImageIcon,
  Rocket,
  Sparkles,
  Square,
} from 'lucide-react';
import GlassCard from '../components/common/GlassCard';
import Button from '../components/common/Button';
import Badge from '../components/common/Badge';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';

const STACK_OPTIONS = [
  { id: 'React 18', group: 'Frontend', badge: 'React-18-61DAFB?logo=react&logoColor=black' },
  { id: 'Next.js', group: 'Frontend', badge: 'Next.js-15-000000?logo=nextdotjs' },
  { id: 'TypeScript', group: 'Language', badge: 'TypeScript-5-3178C6?logo=typescript' },
  { id: 'Tailwind CSS', group: 'Styling', badge: 'Tailwind-CSS-06B6D4?logo=tailwindcss' },
  { id: 'Three.js', group: '3D', badge: 'Three.js-WebGL-000000?logo=threedotjs' },
  { id: 'Node + Express', group: 'Backend', badge: 'Express-4.x-339933?logo=nodedotjs' },
  { id: 'FastAPI', group: 'Backend', badge: 'FastAPI-009688?logo=fastapi' },
  { id: 'MongoDB', group: 'Database', badge: 'MongoDB-Atlas-47A248?logo=mongodb' },
  { id: 'PostgreSQL', group: 'Database', badge: 'PostgreSQL-4169E1?logo=postgresql' },
  { id: 'Redis', group: 'Cache', badge: 'Redis-DC382D?logo=redis' },
  { id: 'OpenAI / Gemini', group: 'AI', badge: 'AI_SDK-7C6FFF?logo=openai' },
  { id: 'Docker', group: 'DevOps', badge: 'Docker-2496ED?logo=docker' },
];

const IDEA_PRESETS = [
  {
    id: 'ai-copilot',
    label: 'AI Study Copilot',
    title: 'SynapseAI',
    pitch: 'Turn lecture PDFs and codebases into interactive flashcards, quizzes, and voice study sessions.',
    category: 'AI & ML',
    stack: ['React 18', 'Tailwind CSS', 'Node + Express', 'MongoDB', 'OpenAI / Gemini'],
    theme: 'violet',
  },
  {
    id: 'hackathon-collab',
    label: 'Realtime Squad Board',
    title: 'PulseBoard',
    pitch: 'Zero-latency collaborative sprint board with live cursor presence and GitHub PR sync.',
    category: 'Developer Tools',
    stack: ['Next.js', 'TypeScript', 'Tailwind CSS', 'Redis', 'PostgreSQL'],
    theme: 'cyan',
  },
  {
    id: 'fintech-tracker',
    label: 'Smart Expense Radar',
    title: 'LedgerPulse',
    pitch: 'Automated invoice parsing, subscription leak detection, and runway forecasting for freelancers.',
    category: 'Web Apps',
    stack: ['React 18', 'TypeScript', 'Node + Express', 'PostgreSQL', 'Docker'],
    theme: 'amber',
  },
  {
    id: '3d-showcase',
    label: 'Interactive 3D Portfolio',
    title: 'PrismSpace',
    pitch: 'WebGL interactive product showcase with spatial audio, custom shaders, and instant CMS editing.',
    category: 'Systems',
    stack: ['React 18', 'Three.js', 'Tailwind CSS', 'Node + Express', 'MongoDB'],
    theme: 'coral',
  },
];

const CARD_THEMES = [
  { id: 'violet', label: 'Aurora Violet', c1: '#7c6fff', c2: '#4fe3c1' },
  { id: 'cyan', label: 'Cyber Mint', c1: '#4fe3c1', c2: '#38bdf8' },
  { id: 'coral', label: 'Laser Coral', c1: '#ff6b5b', c2: '#f43f5e' },
  { id: 'amber', label: 'Solar Amber', c1: '#ffb86b', c2: '#f59e0b' },
  { id: 'legend', label: 'Legend Gold', c1: '#f0c419', c2: '#7c6fff' },
];

const DEFAULT_SPRINT_TASKS = [
  { id: 't1', phase: 'Hours 0–6', text: 'Initialize repository, auth flow, and database schema' },
  { id: 't2', phase: 'Hours 6–18', text: 'Build core API endpoints and primary interactive UI' },
  { id: 't3', phase: 'Hours 18–30', text: 'Add real-time states, error handling, and responsive layout' },
  { id: 't4', phase: 'Hours 30–40', text: 'Write automated tests and polish animations / micro-interactions' },
  { id: 't5', phase: 'Hours 40–48', text: 'Generate README, export OG card, deploy, and ship to DevVerse' },
];

export default function StudioPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { showToast } = useToast();

  const [title, setTitle] = useState(IDEA_PRESETS[0].title);
  const [pitch, setPitch] = useState(IDEA_PRESETS[0].pitch);
  const [category, setCategory] = useState(IDEA_PRESETS[0].category);
  const [handle, setHandle] = useState(user?.username || 'neelabh16');
  const [selectedStack, setSelectedStack] = useState(IDEA_PRESETS[0].stack);
  const [cardThemeId, setCardThemeId] = useState(IDEA_PRESETS[0].theme);
  const [activeTab, setActiveTab] = useState('card');
  const [completedTasks, setCompletedTasks] = useState(['t1']);

  const activeTheme = useMemo(
    () => CARD_THEMES.find((t) => t.id === cardThemeId) || CARD_THEMES[0],
    [cardThemeId]
  );

  const toggleStack = (tech) => {
    setSelectedStack((prev) =>
      prev.includes(tech) ? prev.filter((item) => item !== tech) : [...prev, tech]
    );
  };

  const applyPreset = (preset) => {
    setTitle(preset.title);
    setPitch(preset.pitch);
    setCategory(preset.category);
    setSelectedStack(preset.stack);
    setCardThemeId(preset.theme);
    showToast(`Loaded "${preset.label}" template`, 'info');
  };

  const toggleTask = (taskId) => {
    setCompletedTasks((prev) =>
      prev.includes(taskId) ? prev.filter((id) => id !== taskId) : [...prev, taskId]
    );
  };

  const readmeMarkdown = useMemo(() => {
    const cleanTitle = title.trim() || 'Untitled Project';
    const cleanPitch = pitch.trim() || 'Built with DevVerse Launchpad.';
    const cleanHandle = (handle || 'builder').replace(/^@/, '');
    const slug = cleanTitle.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'project';
    const badges = selectedStack
      .map((s) => {
        const spec = STACK_OPTIONS.find((o) => o.id === s);
        return spec ? `![${s}](https://img.shields.io/badge/${spec.badge}&style=for-the-badge)` : '';
      })
      .filter(Boolean)
      .join(' ');

    const hasBackend = selectedStack.some((s) => ['Node + Express', 'FastAPI'].includes(s));
    const hasDb = selectedStack.some((s) => ['MongoDB', 'PostgreSQL', 'Redis'].includes(s));

    return `# ${cleanTitle}

> ${cleanPitch}

${badges}

## Overview
**${cleanTitle}** is a **${category}** project built by [@${cleanHandle}](https://github.com/${cleanHandle}).

## Tech Stack
${selectedStack.map((s) => `- **${s}**`).join('\n') || '- Add stack items in Studio'}

## Quick Start
\`\`\`bash
git clone https://github.com/${cleanHandle}/${slug}.git
cd ${slug}
npm install
npm run dev
\`\`\`
${hasBackend ? `\n## Environment Variables\n\`\`\`env\nPORT=5000\n${hasDb ? 'DATABASE_URL=your_connection_string\n' : ''}JWT_SECRET=your_secret_key\n\`\`\`\n` : ''}
## Architecture Summary
- **Client:** ${selectedStack.filter((s) => ['React 18', 'Next.js', 'Tailwind CSS', 'Three.js', 'TypeScript'].includes(s)).join(', ') || 'Modern Web UI'}
- **Services:** ${selectedStack.filter((s) => ['Node + Express', 'FastAPI', 'OpenAI / Gemini', 'Docker'].includes(s)).join(', ') || 'Modular Core'}
- **Data:** ${selectedStack.filter((s) => ['MongoDB', 'PostgreSQL', 'Redis'].includes(s)).join(', ') || 'Local / Cloud State'}
`;
  }, [title, pitch, category, handle, selectedStack]);

  const handleCopyReadme = async () => {
    try {
      await navigator.clipboard?.writeText(readmeMarkdown);
      showToast('README.md copied to clipboard!', 'success');
    } catch {
      showToast('Could not copy automatically', 'error');
    }
  };

  const handleDownloadReadme = () => {
    const blob = new Blob([readmeMarkdown], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${(title || 'project').toLowerCase().replace(/[^a-z0-9]+/g, '-')}-README.md`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Downloaded README.md', 'success');
  };

  const handleDownloadOgPng = () => {
    const canvas = document.createElement('canvas');
    canvas.width = 1200;
    canvas.height = 630;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Background
    ctx.fillStyle = '#07080c';
    ctx.fillRect(0, 0, 1200, 630);

    // Dual radial glow
    const g1 = ctx.createRadialGradient(220, 140, 20, 220, 140, 480);
    g1.addColorStop(0, `${activeTheme.c1}55`);
    g1.addColorStop(1, 'transparent');
    ctx.fillStyle = g1;
    ctx.fillRect(0, 0, 1200, 630);

    const g2 = ctx.createRadialGradient(980, 500, 20, 980, 500, 480);
    g2.addColorStop(0, `${activeTheme.c2}44`);
    g2.addColorStop(1, 'transparent');
    ctx.fillStyle = g2;
    ctx.fillRect(0, 0, 1200, 630);

    // Frosted frame
    ctx.fillStyle = 'rgba(18, 22, 34, 0.78)';
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(56, 56, 1088, 518, 28);
    ctx.fill();
    ctx.stroke();

    // Category pill
    ctx.fillStyle = `${activeTheme.c1}33`;
    ctx.beginPath();
    ctx.roundRect(96, 98, 220, 38, 19);
    ctx.fill();
    ctx.fillStyle = activeTheme.c2;
    ctx.font = 'bold 16px monospace';
    ctx.fillText(category.toUpperCase(), 118, 123);

    // Title
    ctx.fillStyle = '#f4f6fb';
    ctx.font = 'bold 64px sans-serif';
    ctx.fillText((title || 'Untitled Project').slice(0, 26), 96, 225);

    // Pitch (wrapped)
    ctx.fillStyle = '#b4bad0';
    ctx.font = '26px sans-serif';
    const words = (pitch || '').split(' ');
    let line = '';
    let y = 290;
    for (const w of words) {
      const test = `${line}${w} `;
      if (ctx.measureText(test).width > 980) {
        ctx.fillText(line.trim(), 96, y);
        line = `${w} `;
        y += 38;
        if (y > 410) break;
      } else {
        line = test;
      }
    }
    if (line.trim() && y <= 410) ctx.fillText(line.trim(), 96, y);

    // Stack pills
    let px = 96;
    ctx.font = 'bold 18px monospace';
    selectedStack.slice(0, 5).forEach((tech) => {
      const w = ctx.measureText(tech).width + 32;
      if (px + w > 1100) return;
      ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
      ctx.beginPath();
      ctx.roundRect(px, 445, w, 40, 12);
      ctx.fill();
      ctx.fillStyle = '#f4f6fb';
      ctx.fillText(tech, px + 16, 471);
      px += w + 12;
    });

    // Footer signature
    ctx.fillStyle = activeTheme.c1;
    ctx.font = 'bold 20px monospace';
    ctx.fillText(`@${(handle || 'builder').replace(/^@/, '')} · Built on DevVerse`, 96, 535);

    const link = document.createElement('a');
    link.download = `${(title || 'devverse-card').toLowerCase().replace(/[^a-z0-9]+/g, '-')}-og.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
    showToast('Downloaded 1200×630 Social OG Card!', 'success');
  };

  const handleLaunchToSubmit = () => {
    const params = new URLSearchParams({
      title: title.trim(),
      desc: pitch.trim(),
      category,
      tags: selectedStack.slice(0, 5).join(', '),
    });
    navigate(`/submit-project?${params.toString()}`);
  };

  const sprintPct = Math.round((completedTasks.length / DEFAULT_SPRINT_TASKS.length) * 100);

  return (
    <div className="wrap page-header" data-testid="page-studio">
      <div className="page-header-flex mb-8">
        <div className="page-header-text">
          <span className="eyebrow">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            DevVerse Launch Studio
          </span>
          <h1 className="mb-3">
            Project Pitch, <span className="grad-text">OG Card &amp; README Studio</span>
          </h1>
          <p className="lede">
            Enter your project idea and click your tech stack below to instantly generate a
            shareable 1200×630 social card, a complete GitHub README.md, and a 48-hour build plan.
          </p>
        </div>

        <Button type="button" variant="primary" onClick={handleLaunchToSubmit}>
          <Rocket className="h-4 w-4" aria-hidden="true" />
          Submit This Project (+25 XP)
        </Button>
      </div>

      {/* Quick Idea Presets */}
      <GlassCard className="mb-6 p-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="mono mr-2 text-xs font-semibold uppercase tracking-wider text-[var(--text-tertiary)]">
            Try an Idea:
          </span>
          {IDEA_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => applyPreset(preset)}
              className="rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3.5 py-1.5 text-xs font-semibold text-[var(--text-secondary)] transition-colors hover:border-[var(--accent)] hover:text-[var(--text-primary)]"
            >
              {preset.label}
            </button>
          ))}
        </div>
      </GlassCard>

      <div className="grid gap-6 lg:grid-cols-[400px_1fr]">
        {/* Left: Simple Self-Explanatory Controls */}
        <GlassCard className="space-y-5 p-6">
          <div>
            <h2 className="text-lg font-bold">1. Describe Your Project</h2>
            <p className="text-xs text-[var(--text-tertiary)]">
              Everything on the right updates live as you type.
            </p>
          </div>

          <div className="field mb-0">
            <label htmlFor="studio-title">Project Name</label>
            <input
              id="studio-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. SynapseAI"
            />
          </div>

          <div className="field mb-0">
            <label htmlFor="studio-pitch">One-Line Pitch</label>
            <textarea
              id="studio-pitch"
              rows={3}
              value={pitch}
              onChange={(e) => setPitch(e.target.value)}
              placeholder="What problem does it solve?"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="field mb-0">
              <label htmlFor="studio-cat">Category</label>
              <select
                id="studio-cat"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                <option value="AI & ML">AI &amp; ML</option>
                <option value="Developer Tools">Developer Tools</option>
                <option value="Web Apps">Web Apps</option>
                <option value="Systems">Systems</option>
                <option value="Open Source">Open Source</option>
                <option value="Security">Security</option>
              </select>
            </div>
            <div className="field mb-0">
              <label htmlFor="studio-handle">GitHub Handle</label>
              <input
                id="studio-handle"
                type="text"
                value={handle}
                onChange={(e) => setHandle(e.target.value)}
                placeholder="neelabh16"
              />
            </div>
          </div>

          <div>
            <div className="mb-2 text-xs font-semibold uppercase tracking-wider text-[var(--text-tertiary)]">
              2. Pick Your Tech Stack ({selectedStack.length})
            </div>
            <div className="flex flex-wrap gap-1.5">
              {STACK_OPTIONS.map((opt) => {
                const active = selectedStack.includes(opt.id);
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => toggleStack(opt.id)}
                    className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-medium transition-all ${
                      active
                        ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--text-primary)]'
                        : 'border-[var(--border)] bg-[var(--surface)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]'
                    }`}
                  >
                    {active && <Check className="h-3 w-3 text-[var(--accent)]" />}
                    {opt.id}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <div className="mb-2 text-xs font-semibold uppercase tracking-wider text-[var(--text-tertiary)]">
              3. Card Glow Color
            </div>
            <div className="flex flex-wrap gap-2">
              {CARD_THEMES.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  title={t.label}
                  aria-label={`Set card theme to ${t.label}`}
                  onClick={() => setCardThemeId(t.id)}
                  className={`h-8 w-8 rounded-lg border-2 transition-transform ${
                    cardThemeId === t.id
                      ? 'scale-110 border-[var(--text-primary)]'
                      : 'border-transparent opacity-75 hover:opacity-100'
                  }`}
                  style={{ background: `linear-gradient(135deg, ${t.c1}, ${t.c2})` }}
                />
              ))}
            </div>
          </div>
        </GlassCard>

        {/* Right: Live Tabbed Outputs */}
        <GlassCard className="flex flex-col p-6">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div className="pill-toggle" role="tablist" aria-label="Studio output views">
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'card'}
                onClick={() => setActiveTab('card')}
                className={activeTab === 'card' ? 'active' : ''}
              >
                <span className="inline-flex items-center gap-1.5">
                  <ImageIcon className="h-3.5 w-3.5" /> Social OG Card
                </span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'readme'}
                onClick={() => setActiveTab('readme')}
                className={activeTab === 'readme' ? 'active' : ''}
              >
                <span className="inline-flex items-center gap-1.5">
                  <FileText className="h-3.5 w-3.5" /> README.md
                </span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'sprint'}
                onClick={() => setActiveTab('sprint')}
                className={activeTab === 'sprint' ? 'active' : ''}
              >
                <span className="inline-flex items-center gap-1.5">
                  <CheckSquare className="h-3.5 w-3.5" /> 48h Sprint ({sprintPct}%)
                </span>
              </button>
            </div>

            {activeTab === 'card' && (
              <Button type="button" variant="outline" size="sm" onClick={handleDownloadOgPng}>
                <Download className="h-3.5 w-3.5" />
                Download 1200×630 PNG
              </Button>
            )}
            {activeTab === 'readme' && (
              <div className="flex gap-2">
                <Button type="button" variant="outline" size="sm" onClick={handleCopyReadme}>
                  <Copy className="h-3.5 w-3.5" />
                  Copy Markdown
                </Button>
                <Button type="button" variant="ghost" size="sm" onClick={handleDownloadReadme}>
                  <Download className="h-3.5 w-3.5" />
                  .md
                </Button>
              </div>
            )}
          </div>

          {activeTab === 'card' && (
            <motion.div
              key="tab-card"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex flex-1 flex-col justify-between"
            >
              <div
                className="relative overflow-hidden rounded-2xl border border-white/15 p-7 sm:p-10"
                style={{
                  background: `radial-gradient(circle at 18% 18%, ${activeTheme.c1}35, transparent 50%), radial-gradient(circle at 85% 85%, ${activeTheme.c2}30, transparent 55%), #07080c`,
                }}
              >
                <div className="mb-5 flex items-center justify-between gap-3">
                  <span
                    className="mono rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wider"
                    style={{ background: `${activeTheme.c1}30`, color: activeTheme.c2 }}
                  >
                    {category}
                  </span>
                  <span className="mono text-xs text-white/60">devverse.os</span>
                </div>

                <h3 className="mb-3 text-3xl font-extrabold tracking-tight text-white sm:text-5xl">
                  {title || 'Untitled Project'}
                </h3>
                <p className="mb-8 max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-base">
                  {pitch || 'Add a clear one-line pitch on the left to preview your social card.'}
                </p>

                <div className="mb-6 flex flex-wrap gap-2">
                  {selectedStack.slice(0, 6).map((tech) => (
                    <Badge key={tech} className="border-white/15 bg-white/10 text-white">
                      {tech}
                    </Badge>
                  ))}
                </div>

                <div className="flex items-center justify-between border-t border-white/10 pt-4 text-xs">
                  <span className="mono font-semibold" style={{ color: activeTheme.c1 }}>
                    @{(handle || 'builder').replace(/^@/, '')} · Built on DevVerse
                  </span>
                  <span className="mono text-white/50">1200 × 630 OG READY</span>
                </div>
              </div>

              <p className="mt-4 text-xs text-[var(--text-tertiary)]">
                Tip: Download this 1200×630 PNG to use as your GitHub social preview, DevVerse
                thumbnail, or LinkedIn launch post.
              </p>
            </motion.div>
          )}

          {activeTab === 'readme' && (
            <motion.div
              key="tab-readme"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex-1"
            >
              <pre className="mono max-h-[430px] overflow-auto rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] p-5 text-xs leading-relaxed text-[var(--text-primary)]">
                {readmeMarkdown}
              </pre>
            </motion.div>
          )}

          {activeTab === 'sprint' && (
            <motion.div
              key="tab-sprint"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-3"
            >
              <div className="mb-2 flex items-center justify-between text-xs">
                <span className="text-[var(--text-secondary)]">
                  Hackathon &amp; Launch Readiness Checklist
                </span>
                <span className="mono font-bold text-[var(--cyan)]">{sprintPct}% Complete</span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--surface)]">
                <div
                  className="h-full rounded-full bg-[var(--accent)] transition-all duration-300"
                  style={{ width: `${sprintPct}%` }}
                />
              </div>

              <div className="space-y-2.5 pt-2">
                {DEFAULT_SPRINT_TASKS.map((task) => {
                  const done = completedTasks.includes(task.id);
                  return (
                    <button
                      key={task.id}
                      type="button"
                      onClick={() => toggleTask(task.id)}
                      className={`flex w-full items-center gap-3 rounded-xl border p-3.5 text-left transition-colors ${
                        done
                          ? 'border-[var(--cyan)]/40 bg-[var(--cyan-soft)]'
                          : 'border-[var(--border)] bg-[var(--surface)] hover:border-[var(--border-strong)]'
                      }`}
                    >
                      {done ? (
                        <CheckSquare className="h-4 w-4 shrink-0 text-[var(--cyan)]" />
                      ) : (
                        <Square className="h-4 w-4 shrink-0 text-[var(--text-tertiary)]" />
                      )}
                      <div className="min-w-0 flex-1">
                        <div className="mono text-[10px] font-semibold uppercase text-[var(--text-tertiary)]">
                          {task.phase}
                        </div>
                        <div
                          className={`text-sm font-medium ${
                            done
                              ? 'line-through text-[var(--text-secondary)]'
                              : 'text-[var(--text-primary)]'
                          }`}
                        >
                          {task.text}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </motion.div>
          )}
        </GlassCard>
      </div>
    </div>
  );
}
