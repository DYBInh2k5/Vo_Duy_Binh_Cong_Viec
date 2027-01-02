import React, { useState, useEffect, useCallback } from 'react';
import { Play, Pause, RotateCcw, ArrowLeft, ArrowRight, ArrowDown, RotateCw, ChevronsDown } from 'lucide-react';
import { playSound } from '../../lib/audio';
import { readGameStat, writeGameStat } from './storage';

const COLS = 10;
const ROWS = 20;

const SHAPES: Array<{ matrix: number[][]; color: string }> = [
  { matrix: [[1, 1, 1, 1]], color: '#2850CE' }, // I
  { matrix: [[1, 1], [1, 1]], color: '#FFD700' }, // O
  { matrix: [[0, 1, 0], [1, 1, 1]], color: '#D02020' }, // T
  { matrix: [[0, 1, 1], [1, 1, 0]], color: '#16A34A' }, // S
  { matrix: [[1, 1, 0], [0, 1, 1]], color: '#EA580C' }, // Z
  { matrix: [[1, 0, 0], [1, 1, 1]], color: '#1E40AF' }, // J
  { matrix: [[0, 0, 1], [1, 1, 1]], color: '#EAB308' }, // L
];

interface ActivePiece {
  matrix: number[][];
  color: string;
  x: number;
  y: number;
}

function emptyBoard(): (string | null)[][] {
  return Array.from({ length: ROWS }, () => Array<string | null>(COLS).fill(null));
}

function randomPiece(): ActivePiece {
  const s = SHAPES[Math.floor(Math.random() * SHAPES.length)];
  return {
    matrix: s.matrix.map((r) => [...r]),
    color: s.color,
    x: Math.floor((COLS - s.matrix[0].length) / 2),
    y: 0,
  };
}

function rotateMatrix(m: number[][]): number[][] {
  const rows = m.length;
  const cols = m[0].length;
  const res: number[][] = Array.from({ length: cols }, () => Array(rows).fill(0));
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      res[c][rows - 1 - r] = m[r][c];
    }
  }
  return res;
}

function collides(board: (string | null)[][], piece: ActivePiece, dx = 0, dy = 0, mat = piece.matrix): boolean {
  for (let r = 0; r < mat.length; r++) {
    for (let c = 0; c < mat[r].length; c++) {
      if (!mat[r][c]) continue;
      const nx = piece.x + c + dx;
      const ny = piece.y + r + dy;
      if (nx < 0 || nx >= COLS || ny >= ROWS) return true;
      if (ny >= 0 && board[ny][nx]) return true;
    }
  }
  return false;
}

export const TetrisGame: React.FC = () => {
  const [board, setBoard] = useState<(string | null)[][]>(emptyBoard);
  const [piece, setPiece] = useState<ActivePiece>(randomPiece);
  const [nextPiece, setNextPiece] = useState<ActivePiece>(randomPiece);
  const [score, setScore] = useState(0);
  const [lines, setLines] = useState(0);
  const [best, setBest] = useState<number>(() => readGameStat('tetris_best', 0));
  const [running, setRunning] = useState(false);
  const [gameOver, setGameOver] = useState(false);

  const level = Math.floor(lines / 8) + 1;

  const lockAndSpawn = useCallback(
    (cur: ActivePiece) => {
      const merged = board.map((r) => [...r]);
      for (let r = 0; r < cur.matrix.length; r++) {
        for (let c = 0; c < cur.matrix[r].length; c++) {
          if (!cur.matrix[r][c]) continue;
          const by = cur.y + r;
          const bx = cur.x + c;
          if (by >= 0 && by < ROWS && bx >= 0 && bx < COLS) {
            merged[by][bx] = cur.color;
          }
        }
      }

      const remaining = merged.filter((row) => row.some((cell) => cell === null));
      const cleared = ROWS - remaining.length;
      while (remaining.length < ROWS) remaining.unshift(Array<string | null>(COLS).fill(null));
      setBoard(remaining);

      if (cleared > 0) {
        const gained = [0, 100, 300, 500, 800][cleared] * level;
        const nextScore = score + gained;
        setScore(nextScore);
        setLines((l) => l + cleared);
        if (nextScore > best) {
          setBest(nextScore);
          writeGameStat('tetris_best', nextScore);
        }
        playSound('success');
      } else {
        playSound('click');
      }

      const incoming = nextPiece;
      if (collides(remaining, incoming)) {
        setGameOver(true);
        setRunning(false);
        playSound('node');
      } else {
        setPiece(incoming);
        setNextPiece(randomPiece());
      }
    },
    [board, level, score, best, nextPiece]
  );

  const stepDown = useCallback(() => {
    if (!collides(board, piece, 0, 1)) {
      setPiece((p) => ({ ...p, y: p.y + 1 }));
    } else {
      lockAndSpawn(piece);
    }
  }, [board, piece, lockAndSpawn]);

  const moveX = useCallback(
    (dx: number) => {
      if (!running || gameOver) return;
      if (!collides(board, piece, dx, 0)) setPiece((p) => ({ ...p, x: p.x + dx }));
    },
    [board, piece, running, gameOver]
  );

  const rotate = useCallback(() => {
    if (!running || gameOver) return;
    const rot = rotateMatrix(piece.matrix);
    if (!collides(board, piece, 0, 0, rot)) {
      setPiece((p) => ({ ...p, matrix: rot }));
      playSound('switch');
    } else if (!collides(board, piece, -1, 0, rot)) {
      setPiece((p) => ({ ...p, x: p.x - 1, matrix: rot }));
    } else if (!collides(board, piece, 1, 0, rot)) {
      setPiece((p) => ({ ...p, x: p.x + 1, matrix: rot }));
    }
  }, [board, piece, running, gameOver]);

  const hardDrop = useCallback(() => {
    if (!running || gameOver) return;
    let dy = 0;
    while (!collides(board, piece, 0, dy + 1)) dy++;
    lockAndSpawn({ ...piece, y: piece.y + dy });
  }, [board, piece, running, gameOver, lockAndSpawn]);

  useEffect(() => {
    if (!running || gameOver) return;
    const delay = Math.max(120, 620 - (level - 1) * 55);
    const id = window.setInterval(stepDown, delay);
    return () => window.clearInterval(id);
  }, [running, gameOver, level, stepDown]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        moveX(-1);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        moveX(1);
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        if (running && !gameOver) stepDown();
      } else if (e.key === 'ArrowUp' || e.key.toLowerCase() === 'w') {
        e.preventDefault();
        rotate();
      } else if (e.key === ' ') {
        e.preventDefault();
        if (!running && !gameOver) setRunning(true);
        else hardDrop();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [moveX, stepDown, rotate, hardDrop, running, gameOver]);

  const reset = () => {
    setBoard(emptyBoard());
    setPiece(randomPiece());
    setNextPiece(randomPiece());
    setScore(0);
    setLines(0);
    setGameOver(false);
    setRunning(true);
  };

  // Ghost piece Y
  let ghostY = piece.y;
  while (!collides(board, piece, 0, ghostY - piece.y + 1)) ghostY++;

  // Compose display cells
  const display = board.map((r) => [...r]);
  const ghostSet = new Set<string>();
  piece.matrix.forEach((row, r) =>
    row.forEach((val, c) => {
      if (!val) return;
      const gy = ghostY + r;
      const gx = piece.x + c;
      if (gy >= 0 && gy < ROWS && gx >= 0 && gx < COLS) ghostSet.add(`${gy},${gx}`);
    })
  );
  piece.matrix.forEach((row, r) =>
    row.forEach((val, c) => {
      if (!val) return;
      const py = piece.y + r;
      const px = piece.x + c;
      if (py >= 0 && py < ROWS && px >= 0 && px < COLS) display[py][px] = piece.color;
    })
  );

  return (
    <div className="max-w-2xl mx-auto grid grid-cols-1 sm:grid-cols-12 gap-6 items-start">
      {/* Playfield */}
      <div className="sm:col-span-7 flex flex-col items-center">
        <div
          className="relative w-full max-w-[300px] border-4 border-black dark:border-white bg-[#141313] grid hard-shadow-lg select-none"
          style={{
            aspectRatio: `${COLS}/${ROWS}`,
            gridTemplateColumns: `repeat(${COLS}, minmax(0, 1fr))`,
            gridTemplateRows: `repeat(${ROWS}, minmax(0, 1fr))`,
          }}
        >
          {display.flatMap((row, r) =>
            row.map((color, c) => {
              const isGhost = !color && ghostSet.has(`${r},${c}`);
              return (
                <div
                  key={`${r}-${c}`}
                  className="border border-white/10"
                  style={{
                    backgroundColor: color || (isGhost ? 'rgba(255,215,0,0.22)' : 'transparent'),
                    borderColor: color ? '#000' : undefined,
                  }}
                />
              );
            })
          )}

          {gameOver && (
            <div className="absolute inset-0 bg-black/85 flex flex-col items-center justify-center text-white p-4 text-center">
              <div className="text-3xl font-black uppercase text-bauhaus-yellow mb-2">HẾT VÁN</div>
              <div className="font-mono text-sm mb-4">ĐIỂM: {score}</div>
              <button
                type="button"
                onClick={reset}
                className="bg-bauhaus-red text-white px-5 py-2.5 border-2 border-white font-black uppercase text-xs cursor-pointer"
              >
                Chơi lại
              </button>
            </div>
          )}
        </div>

        {/* Mobile Controls */}
        <div className="grid grid-cols-5 gap-2 mt-4 w-full max-w-[300px]">
          <button type="button" onClick={() => moveX(-1)} className="h-11 border-2 border-black dark:border-white bg-white dark:bg-[#1C1B1B] text-black dark:text-white flex items-center justify-center cursor-pointer">
            <ArrowLeft size={18} />
          </button>
          <button type="button" onClick={rotate} className="h-11 border-2 border-black dark:border-white bg-bauhaus-yellow text-black flex items-center justify-center cursor-pointer">
            <RotateCw size={18} />
          </button>
          <button type="button" onClick={() => running && !gameOver && stepDown()} className="h-11 border-2 border-black dark:border-white bg-white dark:bg-[#1C1B1B] text-black dark:text-white flex items-center justify-center cursor-pointer">
            <ArrowDown size={18} />
          </button>
          <button type="button" onClick={hardDrop} className="h-11 border-2 border-black dark:border-white bg-bauhaus-red text-white flex items-center justify-center cursor-pointer">
            <ChevronsDown size={18} />
          </button>
          <button type="button" onClick={() => moveX(1)} className="h-11 border-2 border-black dark:border-white bg-white dark:bg-[#1C1B1B] text-black dark:text-white flex items-center justify-center cursor-pointer">
            <ArrowRight size={18} />
          </button>
        </div>
      </div>

      {/* Side Stats */}
      <div className="sm:col-span-5 space-y-4">
        <button
          type="button"
          onClick={() => (gameOver ? reset() : setRunning((r) => !r))}
          className="w-full py-3 border-4 border-black dark:border-white bg-bauhaus-yellow text-black font-black uppercase text-sm flex items-center justify-center gap-2 hard-shadow hover:bg-black hover:text-white transition-colors cursor-pointer"
        >
          {gameOver ? <RotateCcw size={16} /> : running ? <Pause size={16} /> : <Play size={16} />}
          {gameOver ? 'Chơi lại' : running ? 'Tạm dừng' : 'Bắt đầu'}
        </button>

        <div className="grid grid-cols-2 gap-3 text-black dark:text-white">
          <div className="border-4 border-black dark:border-white bg-white dark:bg-[#1C1B1B] p-3 hard-shadow">
            <div className="text-[10px] font-black uppercase opacity-65">ĐIỂM</div>
            <div className="text-2xl font-black font-mono">{score}</div>
          </div>
          <div className="border-4 border-black dark:border-white bg-white dark:bg-[#1C1B1B] p-3 hard-shadow">
            <div className="text-[10px] font-black uppercase opacity-65">KỶ LỤC</div>
            <div className="text-2xl font-black font-mono text-bauhaus-red">{best}</div>
          </div>
          <div className="border-4 border-black dark:border-white bg-white dark:bg-[#1C1B1B] p-3 hard-shadow">
            <div className="text-[10px] font-black uppercase opacity-65">CẤP</div>
            <div className="text-2xl font-black font-mono text-bauhaus-blue dark:text-bauhaus-yellow">{level}</div>
          </div>
          <div className="border-4 border-black dark:border-white bg-white dark:bg-[#1C1B1B] p-3 hard-shadow">
            <div className="text-[10px] font-black uppercase opacity-65">HÀNG</div>
            <div className="text-2xl font-black font-mono">{lines}</div>
          </div>
        </div>

        {/* Next Piece */}
        <div className="border-4 border-black dark:border-white bg-white dark:bg-[#1C1B1B] p-4 hard-shadow">
          <div className="text-[10px] font-black uppercase opacity-70 text-black dark:text-white mb-3">
            Khối tiếp theo
          </div>
          <div className="flex justify-center py-2">
            <div
              className="grid gap-1"
              style={{ gridTemplateColumns: `repeat(${nextPiece.matrix[0].length}, 22px)` }}
            >
              {nextPiece.matrix.flat().map((v, i) => (
                <div
                  key={i}
                  className="w-[22px] h-[22px]"
                  style={{
                    backgroundColor: v ? nextPiece.color : 'transparent',
                    border: v ? '2px solid #000' : 'none',
                  }}
                />
              ))}
            </div>
          </div>
        </div>
        <p className="text-[11px] font-bold uppercase opacity-70 text-black dark:text-white">
          ← → di chuyển · ↑ xoay · ↓ rơi nhanh · Space thả thẳng
        </p>
      </div>
    </div>
  );
};
