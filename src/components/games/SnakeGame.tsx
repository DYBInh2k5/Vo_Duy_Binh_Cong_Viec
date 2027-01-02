import React, { useState, useEffect, useRef } from 'react';
import { Play, Pause, RotateCcw, ArrowUp, ArrowDown, ArrowLeft, ArrowRight } from 'lucide-react';
import { playSound } from '../../lib/audio';
import { readGameStat, writeGameStat } from './storage';

const GRID = 18;
type Pt = { x: number; y: number };
type Dir = 'UP' | 'DOWN' | 'LEFT' | 'RIGHT';

const INITIAL_SNAKE: Pt[] = [
  { x: 9, y: 9 },
  { x: 8, y: 9 },
  { x: 7, y: 9 },
];

function randomFood(snake: Pt[]): Pt {
  const occupied = new Set(snake.map((p) => `${p.x},${p.y}`));
  const free: Pt[] = [];
  for (let y = 0; y < GRID; y++) {
    for (let x = 0; x < GRID; x++) {
      if (!occupied.has(`${x},${y}`)) free.push({ x, y });
    }
  }
  return free[Math.floor(Math.random() * free.length)] || { x: 0, y: 0 };
}

export const SnakeGame: React.FC = () => {
  const [snake, setSnake] = useState<Pt[]>(INITIAL_SNAKE);
  const [food, setFood] = useState<Pt>(() => randomFood(INITIAL_SNAKE));
  const [running, setRunning] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  const [score, setScore] = useState(0);
  const [best, setBest] = useState<number>(() => readGameStat('snake_best', 0));
  const dirRef = useRef<Dir>('RIGHT');
  const pendingDirRef = useRef<Dir>('RIGHT');

  const changeDir = (next: Dir) => {
    const cur = dirRef.current;
    if (
      (next === 'UP' && cur === 'DOWN') ||
      (next === 'DOWN' && cur === 'UP') ||
      (next === 'LEFT' && cur === 'RIGHT') ||
      (next === 'RIGHT' && cur === 'LEFT')
    ) {
      return;
    }
    pendingDirRef.current = next;
    if (!running && !gameOver) setRunning(true);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const map: Record<string, Dir> = {
        ArrowUp: 'UP',
        w: 'UP',
        W: 'UP',
        ArrowDown: 'DOWN',
        s: 'DOWN',
        S: 'DOWN',
        ArrowLeft: 'LEFT',
        a: 'LEFT',
        A: 'LEFT',
        ArrowRight: 'RIGHT',
        d: 'RIGHT',
        D: 'RIGHT',
      };
      if (e.key === ' ') {
        e.preventDefault();
        if (!gameOver) setRunning((r) => !r);
        return;
      }
      const d = map[e.key];
      if (d) {
        e.preventDefault();
        changeDir(d);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [gameOver, running]);

  useEffect(() => {
    if (!running || gameOver) return;
    const speed = Math.max(70, 155 - Math.floor(score / 4) * 10);
    const id = window.setInterval(() => {
      dirRef.current = pendingDirRef.current;
      setSnake((prev) => {
        const head = prev[0];
        const d = dirRef.current;
        const nextHead: Pt = {
          x: head.x + (d === 'RIGHT' ? 1 : d === 'LEFT' ? -1 : 0),
          y: head.y + (d === 'DOWN' ? 1 : d === 'UP' ? -1 : 0),
        };

        if (
          nextHead.x < 0 ||
          nextHead.x >= GRID ||
          nextHead.y < 0 ||
          nextHead.y >= GRID ||
          prev.some((p) => p.x === nextHead.x && p.y === nextHead.y)
        ) {
          setGameOver(true);
          setRunning(false);
          playSound('node');
          return prev;
        }

        const ate = nextHead.x === food.x && nextHead.y === food.y;
        const nextSnake = ate ? [nextHead, ...prev] : [nextHead, ...prev.slice(0, -1)];
        if (ate) {
          setFood(randomFood(nextSnake));
          setScore((s) => {
            const ns = s + 1;
            if (ns > best) {
              setBest(ns);
              writeGameStat('snake_best', ns);
            }
            return ns;
          });
          playSound('click');
        }
        return nextSnake;
      });
    }, speed);
    return () => window.clearInterval(id);
  }, [running, gameOver, food, score, best]);

  const reset = () => {
    setSnake(INITIAL_SNAKE);
    setFood(randomFood(INITIAL_SNAKE));
    dirRef.current = 'RIGHT';
    pendingDirRef.current = 'RIGHT';
    setScore(0);
    setGameOver(false);
    setRunning(true);
  };

  const snakeMap = new Map<string, number>();
  snake.forEach((p, idx) => snakeMap.set(`${p.x},${p.y}`, idx));

  return (
    <div className="max-w-md mx-auto flex flex-col items-center gap-5">
      <div className="w-full grid grid-cols-3 border-4 border-black dark:border-white bg-white dark:bg-[#1C1B1B] hard-shadow divide-x-4 divide-black dark:divide-white text-center text-black dark:text-white">
        <div className="p-3">
          <div className="text-[10px] font-black uppercase opacity-65">ĐIỂM</div>
          <div className="text-2xl font-black font-mono text-bauhaus-blue dark:text-bauhaus-yellow">{score}</div>
        </div>
        <div className="p-3">
          <div className="text-[10px] font-black uppercase opacity-65">KỶ LỤC</div>
          <div className="text-2xl font-black font-mono text-bauhaus-red">{best}</div>
        </div>
        <button
          type="button"
          onClick={() => (gameOver ? reset() : setRunning((r) => !r))}
          className="p-3 bg-bauhaus-yellow text-black font-black uppercase text-xs flex flex-col items-center justify-center hover:bg-black hover:text-white transition-colors cursor-pointer"
        >
          {gameOver ? <RotateCcw size={16} /> : running ? <Pause size={16} /> : <Play size={16} />}
          <span className="mt-0.5">{gameOver ? 'CHƠI LẠI' : running ? 'TẠM DỪNG' : 'BẮT ĐẦU'}</span>
        </button>
      </div>

      {/* Board */}
      <div
        className="relative w-full aspect-square border-4 border-black dark:border-white bg-[#FCF9F8] dark:bg-[#141313] grid hard-shadow-lg select-none"
        style={{
          gridTemplateColumns: `repeat(${GRID}, minmax(0, 1fr))`,
          gridTemplateRows: `repeat(${GRID}, minmax(0, 1fr))`,
        }}
      >
        {Array.from({ length: GRID * GRID }).map((_, i) => {
          const x = i % GRID;
          const y = Math.floor(i / GRID);
          const sIdx = snakeMap.get(`${x},${y}`);
          const isFood = food.x === x && food.y === y;
          return (
            <div
              key={i}
              className={`border-[0.5px] border-black/5 dark:border-white/5 ${
                sIdx === 0
                  ? 'bg-bauhaus-blue border border-black'
                  : sIdx !== undefined
                  ? 'bg-black dark:bg-bauhaus-yellow'
                  : isFood
                  ? 'bg-bauhaus-red rounded-full scale-90'
                  : ''
              }`}
            />
          );
        })}

        {gameOver && (
          <div className="absolute inset-0 bg-black/80 flex flex-col items-center justify-center text-white text-center p-4">
            <div className="text-3xl font-black uppercase text-bauhaus-yellow mb-2">GAME OVER</div>
            <div className="font-mono text-sm mb-4">ĐIỂM: {score}</div>
            <button
              type="button"
              onClick={reset}
              className="bg-bauhaus-red text-white px-6 py-2.5 border-2 border-white font-black uppercase text-xs cursor-pointer"
            >
              Chơi lại
            </button>
          </div>
        )}
      </div>

      {/* Mobile D-Pad */}
      <div className="flex flex-col items-center gap-2">
        <button
          type="button"
          onClick={() => changeDir('UP')}
          className="w-12 h-12 border-2 border-black dark:border-white bg-white dark:bg-[#1C1B1B] text-black dark:text-white flex items-center justify-center hard-shadow cursor-pointer"
        >
          <ArrowUp size={20} />
        </button>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => changeDir('LEFT')}
            className="w-12 h-12 border-2 border-black dark:border-white bg-white dark:bg-[#1C1B1B] text-black dark:text-white flex items-center justify-center hard-shadow cursor-pointer"
          >
            <ArrowLeft size={20} />
          </button>
          <button
            type="button"
            onClick={() => changeDir('DOWN')}
            className="w-12 h-12 border-2 border-black dark:border-white bg-white dark:bg-[#1C1B1B] text-black dark:text-white flex items-center justify-center hard-shadow cursor-pointer"
          >
            <ArrowDown size={20} />
          </button>
          <button
            type="button"
            onClick={() => changeDir('RIGHT')}
            className="w-12 h-12 border-2 border-black dark:border-white bg-white dark:bg-[#1C1B1B] text-black dark:text-white flex items-center justify-center hard-shadow cursor-pointer"
          >
            <ArrowRight size={20} />
          </button>
        </div>
      </div>
    </div>
  );
};
