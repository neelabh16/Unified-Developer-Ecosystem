import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Grid,
  Play,
  RotateCcw,
  Shuffle,
  Sparkles,
  Square,
  Trophy,
  Wand2,
  Zap,
} from 'lucide-react';
import GlassCard from '../components/common/GlassCard';
import Button from '../components/common/Button';
import Badge from '../components/common/Badge';
import { useToast } from '../hooks/useToast';

const ROWS = 14;
const COLS = 28;
const DEFAULT_START = { r: 7, c: 4 };
const DEFAULT_END = { r: 7, c: 23 };

const PATH_ALGOS = [
  {
    id: 'astar',
    label: 'A* Search',
    complexity: 'O(E log V)',
    note: 'Uses Manhattan heuristic to steer directly toward the target.',
  },
  {
    id: 'dijkstra',
    label: 'Dijkstra',
    complexity: 'O(E log V)',
    note: 'Expands uniformly in all directions; guarantees shortest path.',
  },
  {
    id: 'bfs',
    label: 'Breadth-First (BFS)',
    complexity: 'O(V + E)',
    note: 'Layer-by-layer unweighted shortest path.',
  },
  {
    id: 'dfs',
    label: 'Depth-First (DFS)',
    complexity: 'O(V + E)',
    note: 'Dives deep down corridors; does not guarantee shortest path.',
  },
];

const SORT_ALGOS = [
  { id: 'quick', label: 'Quick Sort', time: 'O(n log n)', space: 'O(log n)' },
  { id: 'merge', label: 'Merge Sort', time: 'O(n log n)', space: 'O(n)' },
  { id: 'heap', label: 'Heap Sort', time: 'O(n log n)', space: 'O(1)' },
  { id: 'insertion', label: 'Insertion Sort', time: 'O(n²)', space: 'O(1)' },
  { id: 'bubble', label: 'Bubble Sort', time: 'O(n²)', space: 'O(1)' },
];

const keyOf = (r, c) => `${r},${c}`;

function makeEmptyWalls() {
  return Array.from({ length: ROWS }, () => Array(COLS).fill(false));
}

function generateRandomMaze(start, end) {
  const walls = makeEmptyWalls();
  for (let r = 0; r < ROWS; r += 1) {
    for (let c = 0; c < COLS; c += 1) {
      if ((r === start.r && c === start.c) || (r === end.r && c === end.c)) continue;
      if (Math.random() < 0.28) walls[r][c] = true;
    }
  }
  return walls;
}

function runPathfindingSync(algoId, walls, start, end) {
  const visitedOrder = [];
  const parent = new Map();
  const seen = new Set();
  const dirs = [
    [0, 1],
    [1, 0],
    [0, -1],
    [-1, 0],
  ];

  const startKey = keyOf(start.r, start.c);
  const endKey = keyOf(end.r, end.c);
  let found = false;

  if (algoId === 'bfs' || algoId === 'dfs') {
    const frontier = [[start.r, start.c]];
    seen.add(startKey);
    while (frontier.length > 0) {
      const [r, c] = algoId === 'bfs' ? frontier.shift() : frontier.pop();
      const k = keyOf(r, c);
      visitedOrder.push(k);
      if (k === endKey) {
        found = true;
        break;
      }
      for (const [dr, dc] of dirs) {
        const nr = r + dr;
        const nc = c + dc;
        const nk = keyOf(nr, nc);
        if (
          nr >= 0 &&
          nr < ROWS &&
          nc >= 0 &&
          nc < COLS &&
          !walls[nr][nc] &&
          !seen.has(nk)
        ) {
          seen.add(nk);
          parent.set(nk, k);
          frontier.push([nr, nc]);
        }
      }
    }
  } else {
    const dist = new Map([[startKey, 0]]);
    const pq = [[0, start.r, start.c]];
    while (pq.length > 0) {
      pq.sort((a, b) => a[0] - b[0]);
      const [, r, c] = pq.shift();
      const k = keyOf(r, c);
      if (seen.has(k)) continue;
      seen.add(k);
      visitedOrder.push(k);
      if (k === endKey) {
        found = true;
        break;
      }
      const baseD = dist.get(k) ?? Infinity;
      for (const [dr, dc] of dirs) {
        const nr = r + dr;
        const nc = c + dc;
        if (nr < 0 || nr >= ROWS || nc < 0 || nc >= COLS || walls[nr][nc]) continue;
        const nk = keyOf(nr, nc);
        const nd = baseD + 1;
        if (nd < (dist.get(nk) ?? Infinity)) {
          dist.set(nk, nd);
          parent.set(nk, k);
          const h =
            algoId === 'astar' ? Math.abs(nr - end.r) + Math.abs(nc - end.c) : 0;
          pq.push([nd + h, nr, nc]);
        }
      }
    }
  }

  const path = [];
  if (found) {
    let cur = endKey;
    while (cur) {
      path.unshift(cur);
      if (cur === startKey) break;
      cur = parent.get(cur);
    }
  }
  return { visitedOrder, path, found };
}

function buildSortSteps(algoId, initialArr) {
  const a = [...initialArr];
  const steps = [];
  let comparisons = 0;
  let writes = 0;

  const snap = (compare = [], swap = []) => {
    steps.push({ arr: [...a], compare, swap, comparisons, writes });
  };

  if (algoId === 'bubble') {
    for (let i = 0; i < a.length; i += 1) {
      for (let j = 0; j < a.length - i - 1; j += 1) {
        comparisons += 1;
        snap([j, j + 1], []);
        if (a[j] > a[j + 1]) {
          [a[j], a[j + 1]] = [a[j + 1], a[j]];
          writes += 2;
          snap([], [j, j + 1]);
        }
      }
    }
  } else if (algoId === 'insertion') {
    for (let i = 1; i < a.length; i += 1) {
      const key = a[i];
      let j = i - 1;
      while (j >= 0) {
        comparisons += 1;
        snap([j, j + 1], []);
        if (a[j] > key) {
          a[j + 1] = a[j];
          writes += 1;
          snap([], [j + 1]);
          j -= 1;
        } else {
          break;
        }
      }
      a[j + 1] = key;
      writes += 1;
      snap([], [j + 1]);
    }
  } else if (algoId === 'quick') {
    const qs = (lo, hi) => {
      if (lo >= hi) return;
      const pivot = a[hi];
      let i = lo;
      for (let j = lo; j < hi; j += 1) {
        comparisons += 1;
        snap([j, hi], []);
        if (a[j] < pivot) {
          [a[i], a[j]] = [a[j], a[i]];
          writes += 2;
          snap([], [i, j]);
          i += 1;
        }
      }
      [a[i], a[hi]] = [a[hi], a[i]];
      writes += 2;
      snap([], [i, hi]);
      qs(lo, i - 1);
      qs(i + 1, hi);
    };
    qs(0, a.length - 1);
  } else if (algoId === 'merge') {
    const ms = (l, r) => {
      if (l >= r) return;
      const m = Math.floor((l + r) / 2);
      ms(l, m);
      ms(m + 1, r);
      const left = a.slice(l, m + 1);
      const right = a.slice(m + 1, r + 1);
      let i = 0;
      let j = 0;
      let k = l;
      while (i < left.length && j < right.length) {
        comparisons += 1;
        snap([l + i, m + 1 + j], []);
        if (left[i] <= right[j]) {
          a[k] = left[i];
          i += 1;
        } else {
          a[k] = right[j];
          j += 1;
        }
        writes += 1;
        snap([], [k]);
        k += 1;
      }
      while (i < left.length) {
        a[k] = left[i];
        writes += 1;
        snap([], [k]);
        i += 1;
        k += 1;
      }
      while (j < right.length) {
        a[k] = right[j];
        writes += 1;
        snap([], [k]);
        j += 1;
        k += 1;
      }
    };
    ms(0, a.length - 1);
  } else if (algoId === 'heap') {
    const heapify = (n, i) => {
      let largest = i;
      const l = 2 * i + 1;
      const r = 2 * i + 2;
      if (l < n) {
        comparisons += 1;
        snap([l, largest], []);
        if (a[l] > a[largest]) largest = l;
      }
      if (r < n) {
        comparisons += 1;
        snap([r, largest], []);
        if (a[r] > a[largest]) largest = r;
      }
      if (largest !== i) {
        [a[i], a[largest]] = [a[largest], a[i]];
        writes += 2;
        snap([], [i, largest]);
        heapify(n, largest);
      }
    };
    for (let i = Math.floor(a.length / 2) - 1; i >= 0; i -= 1) heapify(a.length, i);
    for (let i = a.length - 1; i > 0; i -= 1) {
      [a[0], a[i]] = [a[i], a[0]];
      writes += 2;
      snap([], [0, i]);
      heapify(i, 0);
    }
  }

  steps.push({ arr: [...a], compare: [], swap: [], comparisons, writes, done: true });
  return steps;
}

function makeArray(size) {
  return Array.from({ length: size }, () => 12 + Math.floor(Math.random() * 88));
}

export default function StudioPage() {
  const { showToast } = useToast();
  const [mode, setMode] = useState('pathfinding'); // 'pathfinding' | 'race'

  // ---- Pathfinding state ----
  const [pathAlgo, setPathAlgo] = useState('astar');
  const [walls, setWalls] = useState(() => makeEmptyWalls());
  const [start] = useState(DEFAULT_START);
  const [end] = useState(DEFAULT_END);
  const [visitedSet, setVisitedSet] = useState(() => new Set());
  const [pathSet, setPathSet] = useState(() => new Set());
  const [pathStats, setPathStats] = useState({ explored: 0, length: 0, ms: 0 });
  const [isPathRunning, setIsPathRunning] = useState(false);
  const [pathSpeedMs, setPathSpeedMs] = useState(14);
  const drawingWallRef = useRef(false);
  const drawValueRef = useRef(true);
  const pathTimerRef = useRef([]);

  // ---- Algorithm Race state ----
  const [arraySize, setArraySize] = useState(32);
  const [baseArray, setBaseArray] = useState(() => makeArray(32));
  const [leftAlgo, setLeftAlgo] = useState('quick');
  const [rightAlgo, setRightAlgo] = useState('bubble');
  const [leftFrame, setLeftFrame] = useState(() => ({
    arr: baseArray,
    compare: [],
    swap: [],
    comparisons: 0,
    writes: 0,
    done: false,
  }));
  const [rightFrame, setRightFrame] = useState(() => ({
    arr: baseArray,
    compare: [],
    swap: [],
    comparisons: 0,
    writes: 0,
    done: false,
  }));
  const [raceRunning, setRaceRunning] = useState(false);
  const [raceWinner, setRaceWinner] = useState('');
  const [raceSpeedMs, setRaceSpeedMs] = useState(28);
  const raceTimerRef = useRef(null);

  const clearPathTimers = useCallback(() => {
    pathTimerRef.current.forEach((id) => clearTimeout(id));
    pathTimerRef.current = [];
  }, []);

  const stopRaceTimer = useCallback(() => {
    if (raceTimerRef.current) {
      clearInterval(raceTimerRef.current);
      raceTimerRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => {
      clearPathTimers();
      stopRaceTimer();
    };
  }, [clearPathTimers, stopRaceTimer]);

  const resetPathOverlay = useCallback(() => {
    clearPathTimers();
    setIsPathRunning(false);
    setVisitedSet(new Set());
    setPathSet(new Set());
    setPathStats({ explored: 0, length: 0, ms: 0 });
  }, [clearPathTimers]);

  const handleCellDown = (r, c) => {
    if (isPathRunning) return;
    if ((r === start.r && c === start.c) || (r === end.r && c === end.c)) return;
    drawingWallRef.current = true;
    drawValueRef.current = !walls[r][c];
    resetPathOverlay();
    setWalls((prev) => {
      const next = prev.map((row) => [...row]);
      next[r][c] = drawValueRef.current;
      return next;
    });
  };

  const handleCellEnter = (r, c) => {
    if (!drawingWallRef.current || isPathRunning) return;
    if ((r === start.r && c === start.c) || (r === end.r && c === end.c)) return;
    setWalls((prev) => {
      if (prev[r][c] === drawValueRef.current) return prev;
      const next = prev.map((row) => [...row]);
      next[r][c] = drawValueRef.current;
      return next;
    });
  };

  const handleRunPathfinding = () => {
    resetPathOverlay();
    const t0 = performance.now();
    const { visitedOrder, path, found } = runPathfindingSync(pathAlgo, walls, start, end);
    const computeMs = Math.max(0.1, Number((performance.now() - t0).toFixed(2)));
    setIsPathRunning(true);

    visitedOrder.forEach((cellKey, idx) => {
      const id = setTimeout(() => {
        setVisitedSet((prev) => {
          const next = new Set(prev);
          next.add(cellKey);
          return next;
        });
        if (idx === visitedOrder.length - 1) {
          if (!found) {
            setIsPathRunning(false);
            setPathStats({ explored: visitedOrder.length, length: 0, ms: computeMs });
            showToast('No path found — remove some walls!', 'error');
            return;
          }
          path.forEach((pk, pIdx) => {
            const pId = setTimeout(() => {
              setPathSet((prev) => {
                const next = new Set(prev);
                next.add(pk);
                return next;
              });
              if (pIdx === path.length - 1) {
                setIsPathRunning(false);
                setPathStats({
                  explored: visitedOrder.length,
                  length: path.length - 1,
                  ms: computeMs,
                });
              }
            }, pIdx * 24);
            pathTimerRef.current.push(pId);
          });
        }
      }, idx * pathSpeedMs);
      pathTimerRef.current.push(id);
    });
  };

  const handleShuffleRace = useCallback(
    (nextSize = arraySize) => {
      stopRaceTimer();
      setRaceRunning(false);
      setRaceWinner('');
      const fresh = makeArray(nextSize);
      setBaseArray(fresh);
      setLeftFrame({ arr: fresh, compare: [], swap: [], comparisons: 0, writes: 0, done: false });
      setRightFrame({ arr: fresh, compare: [], swap: [], comparisons: 0, writes: 0, done: false });
    },
    [arraySize, stopRaceTimer]
  );

  const handleStartRace = () => {
    stopRaceTimer();
    setRaceWinner('');
    const leftSteps = buildSortSteps(leftAlgo, baseArray);
    const rightSteps = buildSortSteps(rightAlgo, baseArray);
    let idx = 0;
    let winner = '';
    setRaceRunning(true);

    raceTimerRef.current = setInterval(() => {
      const lf = leftSteps[Math.min(idx, leftSteps.length - 1)];
      const rf = rightSteps[Math.min(idx, rightSteps.length - 1)];
      setLeftFrame(lf);
      setRightFrame(rf);

      if (!winner) {
        if (lf.done && !rf.done) {
          winner = SORT_ALGOS.find((a) => a.id === leftAlgo)?.label || leftAlgo;
          setRaceWinner(winner);
        } else if (rf.done && !lf.done) {
          winner = SORT_ALGOS.find((a) => a.id === rightAlgo)?.label || rightAlgo;
          setRaceWinner(winner);
        } else if (lf.done && rf.done) {
          winner =
            lf.comparisons <= rf.comparisons
              ? SORT_ALGOS.find((a) => a.id === leftAlgo)?.label || leftAlgo
              : SORT_ALGOS.find((a) => a.id === rightAlgo)?.label || rightAlgo;
          setRaceWinner(winner);
        }
      }

      idx += 1;
      if (idx >= Math.max(leftSteps.length, rightSteps.length)) {
        stopRaceTimer();
        setRaceRunning(false);
      }
    }, raceSpeedMs);
  };

  const activePathSpec = PATH_ALGOS.find((a) => a.id === pathAlgo) || PATH_ALGOS[0];

  return (
    <div
      className="wrap page-header"
      data-testid="page-studio"
      onPointerUp={() => {
        drawingWallRef.current = false;
      }}
    >
      <div className="page-header-flex mb-8">
        <div className="page-header-text">
          <span className="eyebrow">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            DevVerse Algorithm Arena
          </span>
          <h1 className="mb-3">
            Interactive <span className="grad-text">Pathfinding &amp; Sort Race</span>
          </h1>
          <p className="lede">
            Draw maze walls to watch A*, Dijkstra, BFS, and DFS search in real time — or race two
            sorting algorithms head-to-head on the same dataset.
          </p>
        </div>

        <div className="pill-toggle" role="tablist" aria-label="Studio Visualizer Mode">
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'pathfinding'}
            onClick={() => setMode('pathfinding')}
            className={mode === 'pathfinding' ? 'active' : ''}
          >
            <span className="inline-flex items-center gap-1.5">
              <Grid className="h-3.5 w-3.5" /> Pathfinding Maze
            </span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'race'}
            onClick={() => setMode('race')}
            className={mode === 'race' ? 'active' : ''}
          >
            <span className="inline-flex items-center gap-1.5">
              <Zap className="h-3.5 w-3.5" /> Algorithm Race
            </span>
          </button>
        </div>
      </div>

      {mode === 'pathfinding' ? (
        <div className="space-y-6">
          {/* Controls */}
          <GlassCard className="p-5">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              <div className="flex flex-wrap gap-2">
                {PATH_ALGOS.map((algo) => (
                  <button
                    key={algo.id}
                    type="button"
                    disabled={isPathRunning}
                    onClick={() => {
                      resetPathOverlay();
                      setPathAlgo(algo.id);
                    }}
                    className={`rounded-xl border px-3.5 py-2 text-xs font-semibold transition-all ${
                      pathAlgo === algo.id
                        ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--text-primary)]'
                        : 'border-[var(--border)] bg-[var(--surface)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]'
                    }`}
                  >
                    {algo.label}
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <label className="mono flex items-center gap-2 text-xs text-[var(--text-secondary)]">
                  Speed
                  <input
                    type="range"
                    min={4}
                    max={40}
                    value={44 - pathSpeedMs}
                    onChange={(e) => setPathSpeedMs(44 - Number(e.target.value))}
                    className="w-24 accent-[var(--accent)]"
                  />
                </label>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={isPathRunning}
                  onClick={() => {
                    resetPathOverlay();
                    setWalls(generateRandomMaze(start, end));
                  }}
                >
                  <Wand2 className="h-3.5 w-3.5" />
                  Generate Maze
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    resetPathOverlay();
                    setWalls(makeEmptyWalls());
                  }}
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Clear
                </Button>
                <Button
                  type="button"
                  variant="primary"
                  size="sm"
                  disabled={isPathRunning}
                  onClick={handleRunPathfinding}
                >
                  <Play className="h-3.5 w-3.5" />
                  Run {activePathSpec.label}
                </Button>
              </div>
            </div>
            <p className="mt-3 text-xs text-[var(--text-secondary)]">
              <strong>How to use:</strong> Click or drag across cells to draw/erase walls, then click{' '}
              <strong>Run {activePathSpec.label}</strong>. {activePathSpec.note}
            </p>
          </GlassCard>

          {/* Telemetry */}
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            <GlassCard className="p-4">
              <div className="mono text-[11px] uppercase text-[var(--text-tertiary)]">Algorithm</div>
              <div className="mt-1 text-lg font-bold">{activePathSpec.label}</div>
            </GlassCard>
            <GlassCard className="p-4">
              <div className="mono text-[11px] uppercase text-[var(--text-tertiary)]">
                Nodes Explored
              </div>
              <div className="mt-1 text-2xl font-bold text-[var(--accent)]">
                {pathStats.explored}
              </div>
            </GlassCard>
            <GlassCard className="p-4">
              <div className="mono text-[11px] uppercase text-[var(--text-tertiary)]">
                Shortest Path
              </div>
              <div className="mt-1 text-2xl font-bold text-[var(--cyan)]">
                {pathStats.length ? `${pathStats.length} steps` : '—'}
              </div>
            </GlassCard>
            <GlassCard className="p-4">
              <div className="mono text-[11px] uppercase text-[var(--text-tertiary)]">
                Complexity
              </div>
              <div className="mono mt-1 text-lg font-bold text-[var(--amber)]">
                {activePathSpec.complexity}
              </div>
            </GlassCard>
          </div>

          {/* Interactive Maze Grid */}
          <GlassCard className="overflow-x-auto p-4 sm:p-6">
            <div className="mb-3 flex flex-wrap items-center gap-4 text-xs text-[var(--text-secondary)]">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-3 w-3 rounded bg-[var(--cyan)]" /> Start
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-3 w-3 rounded bg-[var(--coral)]" /> Target
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-3 w-3 rounded border border-[var(--border-strong)] bg-[var(--text-primary)]/80" />{' '}
                Wall (click &amp; drag)
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-3 w-3 rounded bg-[var(--accent)]/60" /> Explored
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-3 w-3 rounded bg-[var(--amber)]" /> Shortest Path
              </span>
            </div>

            <div
              className="grid min-w-[640px] select-none gap-1 rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] p-2.5 touch-none"
              style={{ gridTemplateColumns: `repeat(${COLS}, minmax(0, 1fr))` }}
            >
              {walls.map((row, r) =>
                row.map((isWall, c) => {
                  const k = keyOf(r, c);
                  const isStart = r === start.r && c === start.c;
                  const isEnd = r === end.r && c === end.c;
                  const isPath = pathSet.has(k);
                  const isVisited = visitedSet.has(k);

                  let cellClass =
                    'bg-[var(--surface)] border-[var(--border)] hover:border-[var(--accent)]/60';
                  if (isStart) cellClass = 'bg-[var(--cyan)] border-[var(--cyan)] scale-105 shadow';
                  else if (isEnd)
                    cellClass = 'bg-[var(--coral)] border-[var(--coral)] scale-105 shadow';
                  else if (isWall)
                    cellClass = 'bg-[var(--text-primary)]/85 border-[var(--text-primary)]/40';
                  else if (isPath)
                    cellClass = 'bg-[var(--amber)] border-[var(--amber)] scale-105 shadow';
                  else if (isVisited)
                    cellClass = 'bg-[var(--accent)]/55 border-[var(--accent)]/70';

                  return (
                    <div
                      key={k}
                      role="button"
                      tabIndex={-1}
                      aria-label={`Grid cell ${r},${c}`}
                      onPointerDown={() => handleCellDown(r, c)}
                      onPointerEnter={() => handleCellEnter(r, c)}
                      className={`aspect-square rounded-[4px] border transition-all duration-150 ${cellClass}`}
                    />
                  );
                })
              )}
            </div>
          </GlassCard>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Race Controls */}
          <GlassCard className="p-5">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              <div className="flex flex-wrap items-center gap-3">
                <label className="mono text-xs text-[var(--text-secondary)]">
                  Bars: <strong className="text-[var(--cyan)]">{arraySize}</strong>
                  <input
                    type="range"
                    min={16}
                    max={56}
                    step={4}
                    disabled={raceRunning}
                    value={arraySize}
                    onChange={(e) => {
                      const next = Number(e.target.value);
                      setArraySize(next);
                      handleShuffleRace(next);
                    }}
                    className="ml-2 w-24 accent-[var(--accent)]"
                  />
                </label>

                <label className="mono text-xs text-[var(--text-secondary)]">
                  Speed:
                  <input
                    type="range"
                    min={8}
                    max={80}
                    value={88 - raceSpeedMs}
                    onChange={(e) => setRaceSpeedMs(88 - Number(e.target.value))}
                    className="ml-2 w-24 accent-[var(--accent)]"
                  />
                </label>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                {raceWinner && (
                  <Badge variant="accent" className="bg-[var(--cyan-soft)] text-[var(--cyan)]">
                    <Trophy className="mr-1 h-3 w-3" /> Winner: {raceWinner}
                  </Badge>
                )}
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={raceRunning}
                  onClick={() => handleShuffleRace(arraySize)}
                >
                  <Shuffle className="h-3.5 w-3.5" />
                  Shuffle
                </Button>
                {raceRunning ? (
                  <Button
                    type="button"
                    variant="danger"
                    size="sm"
                    onClick={() => {
                      stopRaceTimer();
                      setRaceRunning(false);
                    }}
                  >
                    <Square className="h-3.5 w-3.5" />
                    Stop
                  </Button>
                ) : (
                  <Button type="button" variant="primary" size="sm" onClick={handleStartRace}>
                    <Play className="h-3.5 w-3.5" />
                    Start Race
                  </Button>
                )}
              </div>
            </div>
          </GlassCard>

          {/* Side-by-Side Race Lanes */}
          <div className="grid gap-6 lg:grid-cols-2">
            {[
              {
                side: 'Left Contender',
                algoId: leftAlgo,
                setAlgo: setLeftAlgo,
                frame: leftFrame,
              },
              {
                side: 'Right Contender',
                algoId: rightAlgo,
                setAlgo: setRightAlgo,
                frame: rightFrame,
              },
            ].map((lane) => {
              const spec = SORT_ALGOS.find((s) => s.id === lane.algoId) || SORT_ALGOS[0];
              const isWinner = raceWinner && raceWinner === spec.label;
              return (
                <GlassCard
                  key={lane.side}
                  className={`p-5 ${isWinner ? 'ring-2 ring-[var(--cyan)]' : ''}`}
                >
                  <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <span className="mono text-[10px] uppercase tracking-wider text-[var(--text-tertiary)]">
                        {lane.side}
                      </span>
                      <div className="mt-1 flex items-center gap-2">
                        <select
                          value={lane.algoId}
                          disabled={raceRunning}
                          onChange={(e) => lane.setAlgo(e.target.value)}
                          aria-label={`${lane.side} algorithm`}
                          className="w-auto py-1.5 text-sm font-bold"
                        >
                          {SORT_ALGOS.map((a) => (
                            <option key={a.id} value={a.id}>
                              {a.label} ({a.time})
                            </option>
                          ))}
                        </select>
                        {isWinner && (
                          <Badge variant="accent" className="bg-[var(--cyan-soft)] text-[var(--cyan)]">
                            🏆 Won
                          </Badge>
                        )}
                      </div>
                    </div>

                    <div className="mono flex gap-4 text-xs text-[var(--text-secondary)]">
                      <span>
                        Cmp: <strong className="text-[var(--amber)]">{lane.frame.comparisons}</strong>
                      </span>
                      <span>
                        Writes: <strong className="text-[var(--cyan)]">{lane.frame.writes}</strong>
                      </span>
                    </div>
                  </div>

                  <div className="flex h-56 items-end gap-[2px] rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] p-3">
                    {lane.frame.arr.map((val, idx) => {
                      const isCompare = lane.frame.compare?.includes(idx);
                      const isSwap = lane.frame.swap?.includes(idx);
                      const color = lane.frame.done
                        ? 'var(--cyan)'
                        : isSwap
                          ? 'var(--coral)'
                          : isCompare
                            ? 'var(--amber)'
                            : 'var(--accent)';
                      return (
                        <div
                          key={idx}
                          className="flex-1 rounded-t-sm transition-[height] duration-75"
                          style={{
                            height: `${val}%`,
                            background: color,
                          }}
                        />
                      );
                    })}
                  </div>
                </GlassCard>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
