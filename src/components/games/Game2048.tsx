import React, { useState, useEffect, useCallback, useRef } from 'react';
import { RotateCcw, Undo2, ArrowUp, ArrowDown, ArrowLeft, ArrowRight, Trophy } from 'lucide-react';
import { playSound } from '../../lib/audio';
import { readGameStat, writeGameStat } from './storage';

type Grid = number[][];
const SIZE = 4;

function emptyGrid(): Grid {
  return Array.from({ length: SIZE }, () => Array(SIZE).fill(0));
}

function addRandomTile(grid: Grid): Grid {
  const empty: [number, number][] = [];
  for (let r = 0; r < SIZE; r++) {
    for (let c = 0; c < SIZE; c++) {
      if (grid[r][c] === 0) empty.push([r, c]);
    }
  }
  if (empty.length === 0) return grid;
  const [r, c] = empty[Math.floor(Math.random() * empty.length)];
  const next = grid.map((row) => [...row]);
  next[r][c] = Math.random() < 0.9 ? 2 : 4;
  return next;
}

function startGrid(): Grid {
  return addRandomTile(addRandomTile(emptyGrid()));
}

function slideRow(row: number[]): { row: number[]; gained: number; moved: boolean } {
  const filtered = row.filter((v) => v !== 0);
  const out: number[] = [];
  let gained = 0;
  for (let i = 0; i < filtered.length; i++) {
    if (filtered[i] === filtered[i + 1]) {
      const merged = filtered[i] * 2;
      out.push(merged);
      gained += merged;
      i++;
    } else {
      out.push(filtered[i]);
    }
  }
  while (out.length < SIZE) out.push(0);
  const moved = row.some((v, i) => v !== out[i]);
  return { row: out, gained, moved };
}

function rotateCW(g: Grid): Grid {
  const next = emptyGrid();
  for (let r = 0; r < SIZE; r++) {
    for (let c = 0; c < SIZE; c++) {
      next[c][SIZE - 1 - r] = g[r][c];
    }
  }
  return next;
}

function moveGrid(grid: Grid, dir: 'left' | 'right' | 'up' | 'down'): { grid: Grid; gained: number; moved: boolean } {
  const rotCount = dir === 'left' ? 0 : dir === 'down' ? 1 : dir === 'right' ? 2 : 3;
  let g = grid.map((r) => [...r]);
  for (let i = 0; i < rotCount; i++) g = rotateCW(g);

  let totalGained = 0;
  let anyMoved = false;
  const next = g.map((r) => {
    const res = slideRow(r);
    totalGained += res.gained;
    if (res.moved) anyMoved = true;
    return res.row;
  });

  let out = next;
  for (let i = 0; i < (4 - rotCount) % 4; i++) out = rotateCW(out);
  return { grid: out, gained: totalGained, moved: anyMoved };
}

function canMove(grid: Grid): boolean {
  for (let r = 0; r < SIZE; r++) {
    for (let c = 0; c < SIZE; c++) {
      if (grid[r][c] === 0) return true;
      if (c + 1 < SIZE && grid[r][c] === grid[r][c + 1]) return true;
      if (r + 1 < SIZE && grid[r][c] === grid[r + 1][c]) return true;
    }
  }
  return false;
}

const TILE_COLORS: Record<number, string> = {
  0: 'bg-black/5 dark:bg-white/5 text-transparent',
  2: 'bg-white text-black',
  4: 'bg-[#FFF3B0] text-black',
  8: 'bg-bauhaus-yellow text-black',
  16: 'bg-[#F97316] text-white',
  32: 'bg-bauhaus-red text-white',
  64: 'bg-[#991B1B] text-white',
  128: 'bg-[#60A5FA] text-black',
  256: 'bg-bauhaus-blue text-white',
  512: 'bg-[#1E3A8A] text-white',
  1024: 'bg-black text-bauhaus-yellow',
  2048: 'bg-bauhaus-yellow text-black ring-4 ring-bauhaus-red',
};

export const Game2048: React.FC = () => {
  const [grid, setGrid] = useState<Grid>(startGrid);
  const [score, setScore] = useState(0);
  const [best, setBest] = useState<number>(() => readGameStat('2048_best', 0));
  const [prevState, setPrevState] = useState<{ grid: Grid; score: number } | null>(null);
  const [won, setWon] = useState(false);
  const [keepPlaying, setKeepPlaying] = useState(false);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

  const gameOver = !canMove(grid);

  const handleMove = useCallback(
    (dir: 'left' | 'right' | 'up' | 'down') => {
      if (gameOver) return;
      const res = moveGrid(grid, dir);
      if (!res.moved) return;

      setPrevState({ grid, score });
      const withNew = addRandomTile(res.grid);
      const nextScore = score + res.gained;
      setGrid(withNew);
      setScore(nextScore);
      if (nextScore > best) {
        setBest(nextScore);
        writeGameStat('2048_best', nextScore);
      }
      if (!won && withNew.some((row) => row.includes(2048))) {
        setWon(true);
        playSound('success');
      } else if (res.gained > 0) {
        playSound('node');
      } else {
        playSound('click');
      }
    },
    [grid, score, best, won, gameOver]
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const map: Record<string, 'left' | 'right' | 'up' | 'down'> = {
        ArrowLeft: 'left',
        a: 'left',
        A: 'left',
        ArrowRight: 'right',
        d: 'right',
        D: 'right',
        ArrowUp: 'up',
        w: 'up',
        W: 'up',
        ArrowDown: 'down',
        s: 'down',
        S: 'down',
      };
      const dir = map[e.key];
      if (dir) {
        e.preventDefault();
        handleMove(dir);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [handleMove]);

  const handleUndo = () => {
    if (!prevState) return;
    setGrid(prevState.grid);
    setScore(prevState.score);
    setPrevState(null);
  };

  const handleReset = () => {
    setGrid(startGrid());
    setScore(0);
    setPrevState(null);
    setWon(false);
    setKeepPlaying(false);
  };

  return (
    <div className="max-w-lg mx-auto flex flex-col gap-5">
      <div className="grid grid-cols-3 gap-3">
        <div className="border-4 border-black dark:border-white bg-bauhaus-yellow text-black p-3 text-center hard-shadow">
          <div className="text-[10px] font-black uppercase">ĐIỂM</div>
          <div className="text-2xl font-black font-mono">{score}</div>
        </div>
        <div className="border-4 border-black dark:border-white bg-bauhaus-blue text-white p-3 text-center hard-shadow">
          <div className="text-[10px] font-black uppercase">CAO NHẤT</div>
          <div className="text-2xl font-black font-mono">{best}</div>
        </div>
        <div className="flex flex-col gap-1.5">
          <button
            type="button"
            onClick={handleReset}
            className="flex-1 border-2 border-black dark:border-white bg-bauhaus-red text-white font-black uppercase text-xs flex items-center justify-center gap-1 cursor-pointer hover:bg-black"
          >
            <RotateCcw size={13} /> Mới
          </button>
          <button
            type="button"
            onClick={handleUndo}
            disabled={!prevState}
            className="flex-1 border-2 border-black dark:border-white bg-white dark:bg-[#1C1B1B] text-black dark:text-white font-black uppercase text-xs flex items-center justify-center gap-1 disabled:opacity-40 cursor-pointer"
          >
            <Undo2 size={13} /> Lùi
          </button>
        </div>
      </div>

      {/* Board */}
      <div
        className="relative w-full aspect-square border-4 border-black dark:border-white bg-white dark:bg-[#1C1B1B] p-3 grid grid-cols-4 grid-rows-4 gap-3 hard-shadow-lg select-none touch-none"
        onTouchStart={(e) => {
          touchStartRef.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
        }}
        onTouchEnd={(e) => {
          if (!touchStartRef.current) return;
          const dx = e.changedTouches[0].clientX - touchStartRef.current.x;
          const dy = e.changedTouches[0].clientY - touchStartRef.current.y;
          touchStartRef.current = null;
          if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) return;
          if (Math.abs(dx) > Math.abs(dy)) handleMove(dx > 0 ? 'right' : 'left');
          else handleMove(dy > 0 ? 'down' : 'up');
        }}
      >
        {grid.flat().map((val, idx) => (
          <div
            key={idx}
            className={`border-2 border-black flex items-center justify-center font-black transition-all ${
              val >= 1024 ? 'text-2xl sm:text-3xl' : val >= 128 ? 'text-3xl sm:text-4xl' : 'text-3xl sm:text-5xl'
            } ${TILE_COLORS[val] || 'bg-black text-white'}`}
          >
            {val > 0 ? val : ''}
          </div>
        ))}

        {((won && !keepPlaying) || gameOver) && (
          <div className="absolute inset-0 bg-black/80 flex flex-col items-center justify-center p-6 text-center text-white">
            <Trophy size={40} className="text-bauhaus-yellow mb-3" />
            <div className="text-3xl font-black uppercase mb-2">
              {won && !keepPlaying ? 'ĐẠT 2048!' : 'HẾT NƯỚC ĐI'}
            </div>
            <div className="flex gap-3 mt-3">
              {won && !keepPlaying && (
                <button
                  type="button"
                  onClick={() => setKeepPlaying(true)}
                  className="bg-bauhaus-yellow text-black px-5 py-2.5 border-2 border-white font-black uppercase text-xs cursor-pointer"
                >
                  Chơi tiếp
                </button>
              )}
              <button
                type="button"
                onClick={handleReset}
                className="bg-bauhaus-red text-white px-5 py-2.5 border-2 border-white font-black uppercase text-xs cursor-pointer"
              >
                Chơi lại
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Controls hint / mobile pad */}
      <div className="flex flex-col items-center gap-2">
        <button
          type="button"
          onClick={() => handleMove('up')}
          className="w-12 h-12 border-2 border-black dark:border-white bg-white dark:bg-[#1C1B1B] text-black dark:text-white flex items-center justify-center hard-shadow active:translate-y-0.5 cursor-pointer"
        >
          <ArrowUp size={20} />
        </button>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => handleMove('left')}
            className="w-12 h-12 border-2 border-black dark:border-white bg-white dark:bg-[#1C1B1B] text-black dark:text-white flex items-center justify-center hard-shadow active:translate-y-0.5 cursor-pointer"
          >
            <ArrowLeft size={20} />
          </button>
          <button
            type="button"
            onClick={() => handleMove('down')}
            className="w-12 h-12 border-2 border-black dark:border-white bg-white dark:bg-[#1C1B1B] text-black dark:text-white flex items-center justify-center hard-shadow active:translate-y-0.5 cursor-pointer"
          >
            <ArrowDown size={20} />
          </button>
          <button
            type="button"
            onClick={() => handleMove('right')}
            className="w-12 h-12 border-2 border-black dark:border-white bg-white dark:bg-[#1C1B1B] text-black dark:text-white flex items-center justify-center hard-shadow active:translate-y-0.5 cursor-pointer"
          >
            <ArrowRight size={20} />
          </button>
        </div>
        <p className="text-[11px] font-bold uppercase opacity-70 text-black dark:text-white mt-1">
          Dùng phím mũi tên, WASD hoặc vuốt màn hình
        </p>
      </div>
    </div>
  );
};
