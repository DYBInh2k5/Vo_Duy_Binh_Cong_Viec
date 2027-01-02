import React, { useState, useEffect } from 'react';
import { RotateCcw, Flag, Bomb, Trophy } from 'lucide-react';
import { playSound } from '../../lib/audio';
import { readGameStat, writeGameStat } from './storage';

type DiffKey = 'easy' | 'medium' | 'hard';
const DIFFS: Record<DiffKey, { label: string; rows: number; cols: number; mines: number }> = {
  easy: { label: 'Dễ 9×9', rows: 9, cols: 9, mines: 10 },
  medium: { label: 'Vừa 12×12', rows: 12, cols: 12, mines: 22 },
  hard: { label: 'Khó 14×14', rows: 14, cols: 14, mines: 36 },
};

interface MCell {
  mine: boolean;
  revealed: boolean;
  flagged: boolean;
  adj: number;
}

function makeEmpty(rows: number, cols: number): MCell[][] {
  return Array.from({ length: rows }, () =>
    Array.from({ length: cols }, () => ({ mine: false, revealed: false, flagged: false, adj: 0 }))
  );
}

function seedMines(rows: number, cols: number, mines: number, safeR: number, safeC: number): MCell[][] {
  const b = makeEmpty(rows, cols);
  let placed = 0;
  while (placed < mines) {
    const r = Math.floor(Math.random() * rows);
    const c = Math.floor(Math.random() * cols);
    if (b[r][c].mine || (Math.abs(r - safeR) <= 1 && Math.abs(c - safeC) <= 1)) continue;
    b[r][c].mine = true;
    placed++;
  }
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (b[r][c].mine) continue;
      let count = 0;
      for (let dr = -1; dr <= 1; dr++) {
        for (let dc = -1; dc <= 1; dc++) {
          const nr = r + dr;
          const nc = c + dc;
          if (nr >= 0 && nr < rows && nc >= 0 && nc < cols && b[nr][nc].mine) count++;
        }
      }
      b[r][c].adj = count;
    }
  }
  return b;
}

function floodReveal(b: MCell[][], r: number, c: number) {
  const rows = b.length;
  const cols = b[0].length;
  const stack: [number, number][] = [[r, c]];
  while (stack.length) {
    const [cr, cc] = stack.pop()!;
    if (cr < 0 || cr >= rows || cc < 0 || cc >= cols) continue;
    const cell = b[cr][cc];
    if (cell.revealed || cell.flagged) continue;
    cell.revealed = true;
    if (cell.adj === 0 && !cell.mine) {
      for (let dr = -1; dr <= 1; dr++) {
        for (let dc = -1; dc <= 1; dc++) {
          if (dr !== 0 || dc !== 0) stack.push([cr + dr, cc + dc]);
        }
      }
    }
  }
}

const NUM_COLORS = [
  '',
  'text-bauhaus-blue',
  'text-green-700',
  'text-bauhaus-red',
  'text-indigo-900',
  'text-red-900',
  'text-teal-700',
  'text-black',
  'text-stone-600',
];

export const MinesweeperGame: React.FC = () => {
  const [diff, setDiff] = useState<DiffKey>('easy');
  const cfg = DIFFS[diff];
  const [board, setBoard] = useState<MCell[][]>(() => makeEmpty(cfg.rows, cfg.cols));
  const [seeded, setSeeded] = useState(false);
  const [status, setStatus] = useState<'playing' | 'won' | 'lost'>('playing');
  const [flagMode, setFlagMode] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [bestTimes, setBestTimes] = useState<Record<string, number>>(() =>
    readGameStat('mines_best', {})
  );

  useEffect(() => {
    if (!seeded || status !== 'playing') return;
    const t = window.setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => window.clearInterval(t);
  }, [seeded, status]);

  const reset = (nextDiff: DiffKey = diff) => {
    setDiff(nextDiff);
    const c = DIFFS[nextDiff];
    setBoard(makeEmpty(c.rows, c.cols));
    setSeeded(false);
    setStatus('playing');
    setSeconds(0);
  };

  const flagCount = board.flat().filter((c) => c.flagged).length;

  const handleReveal = (r: number, c: number) => {
    if (status !== 'playing') return;
    if (flagMode) {
      handleFlag(r, c);
      return;
    }
    const target = board[r][c];
    if (target.revealed || target.flagged) return;

    let next: MCell[][];
    if (!seeded) {
      next = seedMines(cfg.rows, cfg.cols, cfg.mines, r, c);
      setSeeded(true);
    } else {
      next = board.map((row) => row.map((cell) => ({ ...cell })));
    }

    if (next[r][c].mine) {
      next.forEach((row) =>
        row.forEach((cell) => {
          if (cell.mine) cell.revealed = true;
        })
      );
      setBoard(next);
      setStatus('lost');
      playSound('node');
      return;
    }

    floodReveal(next, r, c);
    setBoard(next);
    playSound('click');

    const unrevealedSafe = next.flat().filter((cell) => !cell.mine && !cell.revealed).length;
    if (unrevealedSafe === 0) {
      setStatus('won');
      playSound('success');
      if (!bestTimes[diff] || seconds < bestTimes[diff]) {
        const updated = { ...bestTimes, [diff]: seconds };
        setBestTimes(updated);
        writeGameStat('mines_best', updated);
      }
    }
  };

  const handleFlag = (r: number, c: number) => {
    if (status !== 'playing') return;
    const cell = board[r][c];
    if (cell.revealed) return;
    const next = board.map((row) => row.map((x) => ({ ...x })));
    next[r][c].flagged = !next[r][c].flagged;
    setBoard(next);
    playSound('switch');
  };

  return (
    <div className="max-w-2xl mx-auto flex flex-col items-center gap-5">
      {/* Difficulty & Toolbar */}
      <div className="w-full flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-2">
          {(Object.keys(DIFFS) as DiffKey[]).map((k) => (
            <button
              key={k}
              type="button"
              onClick={() => reset(k)}
              className={`px-3 py-2 border-2 border-black dark:border-white font-black uppercase text-xs cursor-pointer ${
                diff === k
                  ? 'bg-bauhaus-blue text-white'
                  : 'bg-white dark:bg-[#1C1B1B] text-black dark:text-white'
              }`}
            >
              {DIFFS[k].label}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => setFlagMode((f) => !f)}
          className={`px-3 py-2 border-2 border-black dark:border-white font-black uppercase text-xs flex items-center gap-1.5 cursor-pointer ${
            flagMode ? 'bg-bauhaus-red text-white' : 'bg-white dark:bg-[#1C1B1B] text-black dark:text-white'
          }`}
        >
          <Flag size={13} /> {flagMode ? 'Đang cắm cờ' : 'Mở ô'}
        </button>
      </div>

      {/* Stats bar */}
      <div className="w-full grid grid-cols-3 border-4 border-black dark:border-white bg-white dark:bg-[#1C1B1B] hard-shadow divide-x-4 divide-black dark:divide-white text-center text-black dark:text-white">
        <div className="p-3">
          <div className="text-[10px] font-black uppercase opacity-65">MÌN CÒN</div>
          <div className="text-xl font-black font-mono text-bauhaus-red">
            {cfg.mines - flagCount}
          </div>
        </div>
        <div className="p-3">
          <div className="text-[10px] font-black uppercase opacity-65">THỜI GIAN</div>
          <div className="text-xl font-black font-mono">{seconds}s</div>
        </div>
        <button
          type="button"
          onClick={() => reset(diff)}
          className="p-3 bg-bauhaus-yellow text-black font-black uppercase text-xs flex flex-col items-center justify-center hover:bg-black hover:text-white transition-colors cursor-pointer"
        >
          <RotateCcw size={16} />
          <span className="mt-0.5">
            {status === 'won' ? 'THẮNG!' : status === 'lost' ? 'THUA' : 'LÀM MỚI'}
          </span>
        </button>
      </div>

      {/* Grid */}
      <div className="w-full overflow-x-auto flex justify-center">
        <div
          className="border-4 border-black dark:border-white bg-black p-1 hard-shadow-lg grid gap-0.5 select-none"
          style={{ gridTemplateColumns: `repeat(${cfg.cols}, minmax(26px, 38px))` }}
        >
          {board.map((row, r) =>
            row.map((cell, c) => (
              <button
                key={`${r}-${c}`}
                type="button"
                onClick={() => handleReveal(r, c)}
                onContextMenu={(e) => {
                  e.preventDefault();
                  handleFlag(r, c);
                }}
                className={`aspect-square flex items-center justify-center font-black text-xs sm:text-sm cursor-pointer transition-colors ${
                  cell.revealed
                    ? cell.mine
                      ? 'bg-bauhaus-red text-white'
                      : 'bg-[#F5F2EE] text-black'
                    : 'bg-bauhaus-blue hover:bg-bauhaus-yellow text-white hover:text-black'
                }`}
              >
                {cell.revealed ? (
                  cell.mine ? (
                    <Bomb size={14} />
                  ) : cell.adj > 0 ? (
                    <span className={NUM_COLORS[cell.adj]}>{cell.adj}</span>
                  ) : (
                    ''
                  )
                ) : cell.flagged ? (
                  <Flag size={13} className="text-bauhaus-yellow" />
                ) : (
                  ''
                )}
              </button>
            ))
          )}
        </div>
      </div>

      {bestTimes[diff] !== undefined && (
        <div className="inline-flex items-center gap-1.5 border-2 border-black dark:border-white bg-bauhaus-yellow text-black px-3 py-1 text-xs font-black uppercase">
          <Trophy size={13} /> Kỷ lục {DIFFS[diff].label}: {bestTimes[diff]}s
        </div>
      )}
      <p className="text-[11px] font-bold uppercase opacity-70 text-black dark:text-white text-center">
        Chuột trái mở ô · Chuột phải (hoặc bật chế độ cắm cờ trên điện thoại) để đánh dấu mìn
      </p>
    </div>
  );
};
