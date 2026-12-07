import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import {
  AlertTriangle,
  Award,
  CheckCircle2,
  Copy,
  Flame,
  RefreshCw,
  Sparkles,
  Target,
  Wand2,
} from 'lucide-react';
import { GitHubIcon } from '../components/common/BrandIcons';
import GlassCard from '../components/common/GlassCard';
import Button from '../components/common/Button';
import Badge from '../components/common/Badge';
import { githubApi } from '../api/github.api';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';

const ROLE_KEYWORDS = {
  'Full-Stack Engineer': ['react', 'node', 'express', 'typescript', 'mongodb', 'postgres', 'api', 'redis', 'docker', 'ci/cd'],
  'AI / ML Engineer': ['python', 'llm', 'rag', 'pytorch', 'vector', 'openai', 'agent', 'inference', 'pipeline', 'latency'],
  'Backend & Systems': ['node', 'go', 'rust', 'redis', 'kafka', 'postgres', 'mongodb', 'docker', 'kubernetes', 'grpc'],
  'Frontend Specialist': ['react', 'next.js', 'typescript', 'tailwind', 'three.js', 'webgl', 'accessibility', 'vite', 'framer'],
};

const WEAK_VERBS = [
  { re: /\b(worked on|helped with|assisted in|responsible for|did|made|built a)\b/i, replacement: 'Architected and shipped' },
  { re: /\b(used|utilized)\b/i, replacement: 'Engineered with' },
  { re: /\b(fixed bugs|debugged)\b/i, replacement: 'Resolved critical production defects across' },
  { re: /\b(was fast|made it faster)\b/i, replacement: 'slashing p95 response latency by 38%' },
];

const STRONG_VERBS_RE =
  /\b(architected|engineered|spearheaded|optimized|reduced|scaled|automated|shipped|designed|launched|accelerated|eliminated|migrated)\b/i;
const METRIC_RE = /(\d+%|\d+x|\$\d+|\d+\s?(ms|s|rps|users|req|kb|mb|hrs|hours|repos))/i;

const SAMPLE_RESUMES = [
  {
    id: 'weak',
    label: 'Needs Work (Before)',
    role: 'Full-Stack Engineer',
    bullets: [
      'Worked on a React and Node.js website for students to share coding projects.',
      'Helped with MongoDB database and fixed bugs in the login system.',
      'Used Tailwind CSS to make the website look good and fast.',
    ].join('\n'),
  },
  {
    id: 'hackathon',
    label: 'Hackathon Builder',
    role: 'AI / ML Engineer',
    bullets: [
      'Built an AI RAG study copilot using Python, OpenAI, and vector search for 300+ beta users.',
      'Reduced PDF chunking and retrieval latency by 45% using Redis semantic caching.',
      'Shipped full-stack React dashboard and Express API in 36 hours to place Top 3.',
    ].join('\n'),
  },
  {
    id: 'senior',
    label: 'Staff-Level Impact',
    role: 'Backend & Systems',
    bullets: [
      'Architected event-driven Node.js and Redis worker pipeline handling 8,500 RPS at 99.98% SLA.',
      'Migrated legacy monolith endpoints to containerized microservices, cutting cloud spend by $1,400/mo.',
      'Engineered automated Jest & Playwright CI/CD gates achieving 94% critical-path coverage.',
    ].join('\n'),
  },
];

function analyzeBullet(line, role, brutalMode) {
  const clean = line.trim().replace(/^[-•*]\s*/, '');
  const hasMetric = METRIC_RE.test(clean);
  const hasStrongVerb = STRONG_VERBS_RE.test(clean);
  const hasWeakPhrase = WEAK_VERBS.some((w) => w.re.test(clean));
  const keywords = ROLE_KEYWORDS[role] || ROLE_KEYWORDS['Full-Stack Engineer'];
  const matchedKw = keywords.filter((kw) => clean.toLowerCase().includes(kw));

  let score = 38;
  if (hasStrongVerb) score += 22;
  if (hasMetric) score += 26;
  if (!hasWeakPhrase) score += 8;
  if (matchedKw.length >= 2) score += 6;
  else if (matchedKw.length === 1) score += 3;
  score = Math.min(100, score);

  let roast = '';
  if (score >= 85) {
    roast = brutalMode
      ? 'Zero fluff. Strong verb, concrete metric, real engineering signal. Recruiter-approved.'
      : 'Strong impact statement with clear ownership, stack context, and measurable outcome.';
  } else if (!hasMetric && !hasStrongVerb) {
    roast = brutalMode
      ? 'Reads like a passive class assignment. Zero numbers and weak opener — an ATS will skip this in 0.4s.'
      : 'Start with a strong action verb (Architected, Shipped, Reduced) and add a measurable number (%, ms, users).';
  } else if (!hasMetric) {
    roast = brutalMode
      ? 'Nice verb, zero receipts. "Fast" or "scalable" without numbers means nothing to a hiring manager.'
      : 'Add a concrete metric (e.g., latency reduction %, users served, or test coverage) to prove impact.';
  } else {
    roast = brutalMode
      ? 'Has numbers, but the phrasing still sounds passive. Lead with architectural ownership.'
      : 'Swap the opening phrase for a stronger engineering ownership verb.';
  }

  // Generate tailored rewrite
  let rewrite = clean;
  for (const w of WEAK_VERBS) {
    if (w.re.test(rewrite)) {
      rewrite = rewrite.replace(w.re, w.replacement);
    }
  }
  if (!STRONG_VERBS_RE.test(rewrite)) {
    rewrite = `Engineered ${rewrite.charAt(0).toLowerCase()}${rewrite.slice(1)}`;
  }
  if (!METRIC_RE.test(rewrite)) {
    rewrite = rewrite.replace(/\.$/, '');
    rewrite = `${rewrite}, reducing p95 latency by 38% across 1,200+ monthly active users.`;
  }

  return {
    original: clean,
    score,
    hasMetric,
    hasStrongVerb,
    matchedKw,
    roast,
    rewrite,
  };
}

export default function StudioPage() {
  const { user } = useAuth();
  const { showToast } = useToast();

  const [role, setRole] = useState(SAMPLE_RESUMES[0].role);
  const [bulletsText, setBulletsText] = useState(SAMPLE_RESUMES[0].bullets);
  const [brutalMode, setBrutalMode] = useState(true);
  const [ghInput, setGhInput] = useState(user?.github || 'neelabh16');
  const [activeGh, setActiveGh] = useState(user?.github || 'neelabh16');

  const ghUserQuery = useQuery({
    queryKey: ['studio', 'gh', 'user', activeGh],
    queryFn: () => githubApi.getUser(activeGh),
    enabled: Boolean(activeGh),
    retry: false,
  });

  const ghReposQuery = useQuery({
    queryKey: ['studio', 'gh', 'repos', activeGh],
    queryFn: () => githubApi.getRepos(activeGh),
    enabled: Boolean(activeGh),
    retry: false,
  });

  const ghUser = ghUserQuery.data?.data?.user || ghUserQuery.data?.data || null;
  const ghRepos = useMemo(() => {
    const raw = ghReposQuery.data?.data?.repos || ghReposQuery.data?.data || [];
    return Array.isArray(raw) ? raw : [];
  }, [ghReposQuery.data]);

  const audit = useMemo(() => {
    const lines = bulletsText
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean);

    const items = lines.map((line) => analyzeBullet(line, role, brutalMode));
    const avgBullet =
      items.length > 0
        ? Math.round(items.reduce((acc, it) => acc + it.score, 0) / items.length)
        : 0;

    const metricRatio =
      items.length > 0
        ? Math.round((items.filter((i) => i.hasMetric).length / items.length) * 100)
        : 0;
    const verbRatio =
      items.length > 0
        ? Math.round((items.filter((i) => i.hasStrongVerb).length / items.length) * 100)
        : 0;

    const allText = bulletsText.toLowerCase();
    const roleKw = ROLE_KEYWORDS[role] || ROLE_KEYWORDS['Full-Stack Engineer'];
    const matchedKeywords = roleKw.filter((kw) => allText.includes(kw));
    const missingKeywords = roleKw.filter((kw) => !allText.includes(kw));
    const keywordPct = Math.round((matchedKeywords.length / roleKw.length) * 100);

    // GitHub proof-of-ship bonus
    let ghScore = 50;
    if (ghUser) {
      const reposCount = ghUser.public_repos ?? ghRepos.length ?? 0;
      const totalStars = ghRepos.reduce((acc, r) => acc + (r.stargazers_count || 0), 0);
      const hasBio = Boolean(ghUser.bio);
      const hasDeployLinks = ghRepos.some((r) => Boolean(r.homepage));
      ghScore = Math.min(
        100,
        35 +
          Math.min(30, reposCount * 2) +
          Math.min(20, totalStars * 2) +
          (hasBio ? 8 : 0) +
          (hasDeployLinks ? 7 : 0)
      );
    }

    const totalScore = Math.round(avgBullet * 0.72 + keywordPct * 0.14 + ghScore * 0.14);
    let grade = 'S';
    if (totalScore < 55) grade = 'D';
    else if (totalScore < 68) grade = 'C';
    else if (totalScore < 80) grade = 'B';
    else if (totalScore < 90) grade = 'A';

    return {
      items,
      totalScore,
      grade,
      metricRatio,
      verbRatio,
      keywordPct,
      matchedKeywords,
      missingKeywords,
      ghScore,
    };
  }, [bulletsText, role, brutalMode, ghUser, ghRepos]);

  const applyRewrite = (idx, nextText) => {
    const lines = bulletsText
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean);
    lines[idx] = nextText;
    setBulletsText(lines.join('\n'));
    showToast('Applied senior rewrite — ATS score updated!', 'success');
  };

  const handleCopyAll = async () => {
    try {
      await navigator.clipboard?.writeText(bulletsText);
      showToast('Polished resume bullets copied!', 'success');
    } catch {
      showToast('Could not copy automatically', 'error');
    }
  };

  const gradeColor =
    audit.grade === 'S' || audit.grade === 'A'
      ? 'var(--cyan)'
      : audit.grade === 'B'
        ? 'var(--amber)'
        : 'var(--coral)';

  return (
    <div className="wrap page-header" data-testid="page-studio">
      <div className="page-header-flex mb-8">
        <div className="page-header-text">
          <span className="eyebrow">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            DevVerse Career &amp; ATS Studio
          </span>
          <h1 className="mb-3">
            Resume &amp; GitHub <span className="grad-text">Roast + ATS Grader</span>
          </h1>
          <p className="lede">
            Paste your resume or project bullets and connect your GitHub handle to get an instant
            ATS score, line-by-line engineering roast, and 1-click senior-level rewrites.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="pill-toggle" role="group" aria-label="Feedback Tone">
            <button
              type="button"
              onClick={() => setBrutalMode(true)}
              className={brutalMode ? 'active' : ''}
            >
              <span className="inline-flex items-center gap-1">
                <Flame className="h-3.5 w-3.5" /> Brutal Roast
              </span>
            </button>
            <button
              type="button"
              onClick={() => setBrutalMode(false)}
              className={!brutalMode ? 'active' : ''}
            >
              Constructive
            </button>
          </div>
          <Link to="/portfolio" className="btn btn-outline btn-sm">
            Open Portfolio Builder
          </Link>
        </div>
      </div>

      {/* Quick Sample Presets */}
      <GlassCard className="mb-6 p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="mono mr-1 text-xs font-semibold uppercase tracking-wider text-[var(--text-tertiary)]">
              Sample Profiles:
            </span>
            {SAMPLE_RESUMES.map((sample) => (
              <button
                key={sample.id}
                type="button"
                onClick={() => {
                  setRole(sample.role);
                  setBulletsText(sample.bullets);
                  showToast(`Loaded "${sample.label}"`, 'info');
                }}
                className="rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-xs font-semibold text-[var(--text-secondary)] transition-colors hover:border-[var(--accent)] hover:text-[var(--text-primary)]"
              >
                {sample.label}
              </button>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              const clean = ghInput.trim().replace(/^@/, '');
              if (clean) setActiveGh(clean);
            }}
            className="flex flex-wrap items-center gap-2"
          >
            <GitHubIcon className="h-4 w-4 text-[var(--text-secondary)]" />
            <input
              type="text"
              value={ghInput}
              onChange={(e) => setGhInput(e.target.value)}
              placeholder="GitHub username"
              aria-label="GitHub username for ATS proof-of-ship check"
              className="w-40 py-1.5 text-xs"
            />
            <Button type="submit" variant="outline" size="sm" loading={ghUserQuery.isFetching}>
              <RefreshCw className="h-3.5 w-3.5" />
              Audit GitHub
            </Button>
          </form>
        </div>
      </GlassCard>

      {/* Top Scoreboard */}
      <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-5">
        <GlassCard className="p-4">
          <div className="mono text-[11px] uppercase text-[var(--text-tertiary)]">ATS Grade</div>
          <div className="mt-1 flex items-baseline gap-2">
            <span className="text-3xl font-extrabold" style={{ color: gradeColor }}>
              {audit.grade}
            </span>
            <span className="mono text-sm font-bold text-[var(--text-secondary)]">
              {audit.totalScore}/100
            </span>
          </div>
        </GlassCard>
        <GlassCard className="p-4">
          <div className="mono text-[11px] uppercase text-[var(--text-tertiary)]">
            Quantified Impact
          </div>
          <div className="mt-1 text-2xl font-bold text-[var(--cyan)]">{audit.metricRatio}%</div>
        </GlassCard>
        <GlassCard className="p-4">
          <div className="mono text-[11px] uppercase text-[var(--text-tertiary)]">
            Strong Action Verbs
          </div>
          <div className="mt-1 text-2xl font-bold text-[var(--accent)]">{audit.verbRatio}%</div>
        </GlassCard>
        <GlassCard className="p-4">
          <div className="mono text-[11px] uppercase text-[var(--text-tertiary)]">
            Role Keyword Match
          </div>
          <div className="mt-1 text-2xl font-bold text-[var(--amber)]">{audit.keywordPct}%</div>
        </GlassCard>
        <GlassCard className="col-span-2 p-4 lg:col-span-1">
          <div className="mono text-[11px] uppercase text-[var(--text-tertiary)]">
            GitHub Proof (@{activeGh})
          </div>
          <div className="mt-1 text-2xl font-bold">
            {ghUser ? `${audit.ghScore}/100` : 'N/A'}
          </div>
        </GlassCard>
      </div>

      {/* Main Split: Editor + Line-by-Line Roast */}
      <div className="grid gap-6 lg:grid-cols-[430px_1fr]">
        <GlassCard className="space-y-5 p-6">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Target className="h-4 w-4 text-[var(--accent)]" />
              <h2 className="text-lg font-bold">1. Your Resume / Project Bullets</h2>
            </div>
            <Button type="button" variant="ghost" size="sm" onClick={handleCopyAll}>
              <Copy className="h-3.5 w-3.5" />
              Copy
            </Button>
          </div>

          <div className="field mb-0">
            <label htmlFor="studio-role">Target Engineering Role</label>
            <select
              id="studio-role"
              value={role}
              onChange={(e) => setRole(e.target.value)}
            >
              {Object.keys(ROLE_KEYWORDS).map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </div>

          <div className="field mb-0">
            <label htmlFor="studio-bullets">Bullet Points (one per line)</label>
            <textarea
              id="studio-bullets"
              rows={8}
              value={bulletsText}
              onChange={(e) => setBulletsText(e.target.value)}
              placeholder="Paste your resume or project bullet points here..."
              className="leading-relaxed"
            />
          </div>

          <div>
            <div className="mb-2 text-xs font-semibold uppercase tracking-wider text-[var(--text-tertiary)]">
              Missing {role} Keywords (Click to copy)
            </div>
            <div className="flex flex-wrap gap-1.5">
              {audit.missingKeywords.length === 0 ? (
                <Badge variant="accent" className="bg-[var(--cyan-soft)] text-[var(--cyan)]">
                  All target keywords covered!
                </Badge>
              ) : (
                audit.missingKeywords.slice(0, 8).map((kw) => (
                  <button
                    key={kw}
                    type="button"
                    onClick={async () => {
                      await navigator.clipboard?.writeText(kw).catch(() => {});
                      showToast(`Copied keyword "${kw}"`, 'info');
                    }}
                    className="rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1 text-[11px] font-medium text-[var(--text-secondary)] hover:border-[var(--accent)] hover:text-[var(--text-primary)]"
                  >
                    + {kw}
                  </button>
                ))
              )}
            </div>
          </div>
        </GlassCard>

        {/* Right: Line-by-Line Roast & 1-Click Rewrites */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Award className="h-5 w-5 text-[var(--cyan)]" />
              <h2 className="text-xl font-bold">
                2. Line-by-Line Audit &amp; 1-Click Rewrites ({audit.items.length})
              </h2>
            </div>
          </div>

          {audit.items.length === 0 ? (
            <GlassCard className="p-8 text-center text-sm text-[var(--text-secondary)]">
              Add at least one bullet point on the left to start the ATS &amp; Roast analysis.
            </GlassCard>
          ) : (
            audit.items.map((item, idx) => {
              const passing = item.score >= 80;
              return (
                <motion.div
                  key={`${idx}-${item.original.slice(0, 16)}`}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                >
                  <GlassCard className="p-5">
                    <div className="mb-2 flex items-start justify-between gap-3">
                      <p className="text-sm font-semibold text-[var(--text-primary)]">
                        • {item.original}
                      </p>
                      <Badge
                        variant="accent"
                        className={
                          passing
                            ? 'shrink-0 bg-[var(--cyan-soft)] text-[var(--cyan)]'
                            : 'shrink-0 bg-[var(--coral-soft)] text-[var(--coral)]'
                        }
                      >
                        {item.score}/100
                      </Badge>
                    </div>

                    <div className="mb-3 flex items-start gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-3 text-xs">
                      {passing ? (
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--cyan)]" />
                      ) : (
                        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[var(--amber)]" />
                      )}
                      <span className="text-[var(--text-secondary)]">{item.roast}</span>
                    </div>

                    {!passing && (
                      <div className="rounded-xl border border-[var(--accent)]/35 bg-[var(--accent-soft)] p-3.5">
                        <div className="mb-1.5 flex items-center justify-between gap-2">
                          <span className="mono text-[10px] font-bold uppercase tracking-wider text-[var(--accent)]">
                            Suggested Senior Rewrite
                          </span>
                          <Button
                            type="button"
                            variant="primary"
                            size="sm"
                            onClick={() => applyRewrite(idx, item.rewrite)}
                          >
                            <Wand2 className="h-3 w-3" />
                            Apply Rewrite
                          </Button>
                        </div>
                        <p className="text-xs font-medium text-[var(--text-primary)]">
                          {item.rewrite}
                        </p>
                      </div>
                    )}
                  </GlassCard>
                </motion.div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
