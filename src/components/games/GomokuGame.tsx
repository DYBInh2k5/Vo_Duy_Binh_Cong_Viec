import React, { useState, useEffect, useCallback, useRef } from 'react';
import { RotateCcw, Undo2, Bot, Users, Trophy, Wifi } from 'lucide-react';
import { playSound } from '../../lib/audio';
import { readGameStat, writeGameStat } from './storage';
import {
  useOnlineGame,
  getInitialRoomCodeFromUrl,
  type OnlineRoomSnapshot,
} from '../../hooks/useOnlineGame';
import { OnlineRoomPanel } from './OnlineRoomPanel';

type Cell = 0 | 1 | 2; // 0 empty, 1 X (Red), 2 O (Blue)
const SIZE = 15;
const DIRS = [
  [1, 0],
  [0, 1],
  [1, 1],
  [1, -1],
];

function createEmpty(): Cell[][] {
  return Array.from({ length: SIZE }, () => Array<Cell>(SIZE).fill(0));
}

function checkWin(board: Cell[][], r: number, c: number, player: Cell): [number, number][] | null {
  for (const [dr, dc] of DIRS) {
    const line: [number, number][] = [[r, c]];
    for (let step = 1; step < 5; step++) {
      const nr = r + dr * step;
      const nc = c + dc * step;
      if (nr >= 0 && nr < SIZE && nc >= 0 && nc < SIZE && board[nr][nc] === player) {
        line.push([nr, nc]);
      } else break;
    }
    for (let step = 1; step < 5; step++) {
      const nr = r - dr * step;
      const nc = c - dc * step;
      if (nr >= 0 && nr < SIZE && nc >= 0 && nc < SIZE && board[nr][nc] === player) {
        line.push([nr, nc]);
      } else break;
    }
    if (line.length >= 5) return line;
  }
  return null;
}

function scoreLine(board: Cell[][], r: number, c: number, player: Cell): number {
  let total = 0;
  for (const [dr, dc] of DIRS) {
    let count = 1;
    let openEnds = 0;

    let nr = r + dr;
    let nc = c + dc;
    while (nr >= 0 && nr < SIZE && nc >= 0 && nc < SIZE && board[nr][nc] === player) {
      count++;
      nr += dr;
      nc += dc;
    }
    if (nr >= 0 && nr < SIZE && nc >= 0 && nc < SIZE && board[nr][nc] === 0) openEnds++;

    nr = r - dr;
    nc = c - dc;
    while (nr >= 0 && nr < SIZE && nc >= 0 && nc < SIZE && board[nr][nc] === player) {
      count++;
      nr -= dr;
      nc -= dc;
    }
    if (nr >= 0 && nr < SIZE && nc >= 0 && nc < SIZE && board[nr][nc] === 0) openEnds++;

    if (count >= 5) total += 100000;
    else if (count === 4) total += openEnds === 2 ? 15000 : openEnds === 1 ? 3000 : 0;
    else if (count === 3) total += openEnds === 2 ? 1200 : openEnds === 1 ? 200 : 0;
    else if (count === 2) total += openEnds === 2 ? 120 : openEnds === 1 ? 20 : 0;
  }
  return total;
}

function findBestMove(board: Cell[][]): [number, number] {
  let bestScore = -1;
  let best: [number, number] = [7, 7];

  for (let r = 0; r < SIZE; r++) {
    for (let c = 0; c < SIZE; c++) {
      if (board[r][c] !== 0) continue;
      // Only consider near existing pieces for speed
      let near = false;
      for (let dr = -2; dr <= 2 && !near; dr++) {
        for (let dc = -2; dc <= 2 && !near; dc++) {
          const nr = r + dr;
          const nc = c + dc;
          if (nr >= 0 && nr < SIZE && nc >= 0 && nc < SIZE && board[nr][nc] !== 0) {
            near = true;
          }
        }
      }
      if (!near && !(r === 7 && c === 7)) continue;

      const attack = scoreLine(board, r, c, 2);
      const defend = scoreLine(board, r, c, 1);
      const centerBonus = 14 - (Math.abs(r - 7) + Math.abs(c - 7));
      const score = attack * 1.1 + defend + centerBonus * 0.5;
      if (score > bestScore) {
        bestScore = score;
        best = [r, c];
      }
    }
  }
  return best;
}

type GameMode = 'ai' | 'local' | 'online';

interface SerializedCaroMove {
  r: number;
  c: number;
  player: Cell;
}

function replayGomokuMoves(rawMoves: unknown[]) {
  const b = createEmpty();
  const hist: [number, number][] = [];
  let t: Cell = 1;
  let win: Cell | null = null;
  let line: [number, number][] = [];

  for (const item of rawMoves) {
    if (!item || typeof item !== 'object') continue;
    const m = item as SerializedCaroMove;
    const { r, c, player } = m;
    if (r < 0 || r >= SIZE || c < 0 || c >= SIZE) continue;
    if (b[r][c] !== 0 || win) continue;
    b[r][c] = player === 2 ? 2 : 1;
    hist.push([r, c]);
    const found = checkWin(b, r, c, b[r][c]);
    if (found) {
      win = b[r][c];
      line = found;
    } else {
      t = b[r][c] === 1 ? 2 : 1;
    }
  }
  return { board: b, history: hist, turn: t, winner: win, winLine: line };
}

export const GomokuGame: React.FC = () => {
  const [board, setBoard] = useState<Cell[][]>(createEmpty);
  const [turn, setTurn] = useState<Cell>(1);
  const [winner, setWinner] = useState<Cell | null>(null);
  const [winLine, setWinLine] = useState<[number, number][]>([]);
  const [history, setHistory] = useState<[number, number][]>([]);
  const [mode, setMode] = useState<GameMode>(() =>
    getInitialRoomCodeFromUrl() ? 'online' : 'ai'
  );
  const [scores, setScores] = useState<{ x: number; o: number }>(() =>
    readGameStat('caro_scores', { x: 0, o: 0 })
  );

  const appliedSeqRef = useRef<number>(-1);
  const placeStoneRef = useRef<(r: number, c: number, player: Cell) => void>(() => {});
  const roleRef = useRef<'p1' | 'p2' | 'spectator' | null>(null);

  const placeStone = useCallback(
    (r: number, c: number, player: Cell) => {
      if (board[r][c] !== 0 || winner) return;
      const next = board.map((row) => [...row]);
      next[r][c] = player;
      setBoard(next);
      setHistory((h) => [...h, [r, c]]);
      playSound('click');

      const line = checkWin(next, r, c, player);
      if (line) {
        setWinner(player);
        setWinLine(line);
        playSound('success');
        const nextScores = {
          x: scores.x + (player === 1 ? 1 : 0),
          o: scores.o + (player === 2 ? 1 : 0),
        };
        setScores(nextScores);
        writeGameStat('caro_scores', nextScores);
      } else {
        setTurn(player === 1 ? 2 : 1);
      }
    },
    [board, winner, scores]
  );

  useEffect(() => {
    placeStoneRef.current = placeStone;
  }, [placeStone]);

  const handleSyncState = useCallback((room: OnlineRoomSnapshot, resetBy?: 'p1' | 'p2') => {
    if (!resetBy && room.seq === appliedSeqRef.current) return;
    appliedSeqRef.current = room.seq;
    const state = replayGomokuMoves(room.moves);
    setBoard(state.board);
    setHistory(state.history);
    setTurn(state.turn);
    setWinner(state.winner);
    setWinLine(state.winLine);
  }, []);

  const handleRemoteMove = useCallback(
    (raw: unknown, seq: number, _turn: 'p1' | 'p2', by: 'p1' | 'p2') => {
      if (seq <= appliedSeqRef.current) return;
      appliedSeqRef.current = seq;
      if (by === roleRef.current) return;
      const m = raw as SerializedCaroMove | null;
      if (!m || typeof m.r !== 'number' || typeof m.c !== 'number') return;
      placeStoneRef.current(m.r, m.c, m.player === 2 ? 2 : 1);
    },
    []
  );

  const online = useOnlineGame({
    game: 'caro',
    enabled: mode === 'online',
    onSyncState: handleSyncState,
    onRemoteMove: handleRemoteMove,
  });

  useEffect(() => {
    roleRef.current = online.role;
  }, [online.role]);

  useEffect(() => {
    if (mode !== 'ai' || turn !== 2 || winner) return;
    const timer = window.setTimeout(() => {
      const [r, c] = findBestMove(board);
      placeStone(r, c, 2);
    }, 180);
    return () => window.clearTimeout(timer);
  }, [mode, turn, winner, board, placeStone]);

  const handleUndo = () => {
    if (mode === 'online' || history.length === 0) return;
    const removeCount = mode === 'ai' && turn === 1 && !winner && history.length >= 2 ? 2 : 1;
    const nextHist = history.slice(0, history.length - removeCount);
    const nextBoard = createEmpty();
    nextHist.forEach(([r, c], i) => {
      nextBoard[r][c] = i % 2 === 0 ? 1 : 2;
    });
    setBoard(nextBoard);
    setHistory(nextHist);
    setWinner(null);
    setWinLine([]);
    setTurn(nextHist.length % 2 === 0 ? 1 : 2);
  };

  const handleLocalReset = () => {
    setBoard(createEmpty());
    setHistory([]);
    setWinner(null);
    setWinLine([]);
    setTurn(1);
  };

  const handleReset = () => {
    if (mode === 'online' && online.room) {
      online.sendReset();
      return;
    }
    handleLocalReset();
  };

  const switchMode = (nextMode: GameMode) => {
    setMode(nextMode);
    appliedSeqRef.current = -1;
    handleLocalReset();
  };

  const winSet = new Set(winLine.map(([r, c]) => `${r},${c}`));
  const last = history[history.length - 1];

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
      <div className="xl:col-span-8 flex flex-col items-center">
        <div className="w-full max-w-[560px] mb-4 flex flex-wrap items-center justify-between gap-2 border-4 border-black dark:border-white bg-white dark:bg-[#1C1B1B] px-4 py-3 hard-shadow text-black dark:text-white">
          <div className="font-black uppercase text-xs sm:text-sm flex items-center gap-2">
            {winner ? (
              <span className="text-bauhaus-red flex items-center gap-1.5">
                <Trophy size={16} /> {winner === 1 ? 'X (ĐỎ)' : 'O (XANH)'} CHIẾN THẮNG!
              </span>
            ) : (
              <span>
                LƯỢT: {turn === 1 ? 'X (ĐỎ)' : 'O (XANH)'}
                {mode === 'online' && online.room && !online.isBothConnected
                  ? ' · CHỜ ĐỐI THỦ'
                  : mode === 'online' && online.room
                  ? online.canMove
                    ? ' · ĐẾN LƯỢT BẠN'
                    : online.role === 'spectator'
                    ? ' · ĐANG XEM'
                    : ' · LƯỢT ĐỐI THỦ'
                  : ''}
              </span>
            )}
          </div>
          <div className="font-mono text-xs font-black">
            X: <span className="text-bauhaus-red">{scores.x}</span> · O:{' '}
            <span className="text-bauhaus-blue dark:text-bauhaus-yellow">{scores.o}</span>
          </div>
        </div>

        <div
          className="w-full max-w-[560px] aspect-square border-4 border-black dark:border-white bg-[#FFFDF7] grid hard-shadow-lg select-none"
          style={{ gridTemplateColumns: 'repeat(15, minmax(0, 1fr))', gridTemplateRows: 'repeat(15, minmax(0, 1fr))' }}
        >
          {board.map((row, r) =>
            row.map((cell, c) => {
              const isWin = winSet.has(`${r},${c}`);
              const isLast = last && last[0] === r && last[1] === c;
              return (
                <button
                  key={`${r}-${c}`}
                  type="button"
                  onClick={() => {
                    if (winner || board[r][c] !== 0) return;
                    if (mode === 'ai' && turn !== 1) return;
                    if (mode === 'online') {
                      const myCell: Cell | null =
                        online.role === 'p1' ? 1 : online.role === 'p2' ? 2 : null;
                      if (!online.canMove || myCell !== turn) return;
                      placeStone(r, c, turn);
                      online.sendMove({ r, c, player: turn });
                      return;
                    }
                    placeStone(r, c, turn);
                  }}
                  className={`border border-black/20 flex items-center justify-center font-black text-sm sm:text-xl leading-none cursor-pointer transition-colors ${
                    isWin
                      ? 'bg-bauhaus-yellow'
                      : isLast
                      ? 'bg-bauhaus-yellow/40'
                      : 'hover:bg-black/5'
                  }`}
                >
                  {cell === 1 && <span className="text-bauhaus-red">✕</span>}
                  {cell === 2 && <span className="text-bauhaus-blue">○</span>}
                </button>
              );
            })
          )}
        </div>
      </div>

      <div className="xl:col-span-4 space-y-4">
        <div className="border-4 border-black dark:border-white bg-white dark:bg-[#1C1B1B] p-5 hard-shadow space-y-3">
          <div className="grid grid-cols-3 gap-1.5">
            <button
              type="button"
              onClick={() => switchMode('ai')}
              className={`py-2 px-1.5 border-2 border-black dark:border-white font-black uppercase text-[10px] sm:text-[11px] flex items-center justify-center gap-1 cursor-pointer ${
                mode === 'ai' ? 'bg-bauhaus-red text-white' : 'bg-bauhaus-off-white dark:bg-stone-800 text-black dark:text-white'
              }`}
            >
              <Bot size={13} /> AI
            </button>
            <button
              type="button"
              onClick={() => switchMode('local')}
              className={`py-2 px-1.5 border-2 border-black dark:border-white font-black uppercase text-[10px] sm:text-[11px] flex items-center justify-center gap-1 cursor-pointer ${
                mode === 'local' ? 'bg-bauhaus-blue text-white' : 'bg-bauhaus-off-white dark:bg-stone-800 text-black dark:text-white'
              }`}
            >
              <Users size={13} /> 2P máy
            </button>
            <button
              type="button"
              onClick={() => switchMode('online')}
              className={`py-2 px-1.5 border-2 border-black dark:border-white font-black uppercase text-[10px] sm:text-[11px] flex items-center justify-center gap-1 cursor-pointer ${
                mode === 'online' ? 'bg-bauhaus-yellow text-black' : 'bg-bauhaus-off-white dark:bg-stone-800 text-black dark:text-white'
              }`}
            >
              <Wifi size={13} /> Online
            </button>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={handleUndo}
              disabled={mode === 'online' || history.length === 0}
              className="py-2.5 border-2 border-black dark:border-white bg-white dark:bg-stone-800 text-black dark:text-white font-black uppercase text-xs flex items-center justify-center gap-1.5 hover:bg-bauhaus-yellow hover:text-black disabled:opacity-40 cursor-pointer"
            >
              <Undo2 size={14} /> Đi lại
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="py-2.5 border-2 border-black dark:border-white bg-bauhaus-yellow text-black font-black uppercase text-xs flex items-center justify-center gap-1.5 hover:bg-black hover:text-white cursor-pointer"
            >
              <RotateCcw size={14} /> Ván mới
            </button>
          </div>
        </div>

        {mode === 'online' && (
          <OnlineRoomPanel
            status={online.status}
            room={online.room}
            role={online.role}
            error={online.error}
            playerName={online.playerName}
            onPlayerNameChange={online.setPlayerName}
            onCreateRoom={online.createRoom}
            onJoinRoom={online.joinRoom}
            onLeaveRoom={online.leaveRoom}
            onSendChat={online.sendChat}
            inviteUrl={online.inviteUrl}
            p1Label="X (ĐỎ)"
            p2Label="O (XANH)"
            p1AccentClass="bg-bauhaus-red text-white"
            p2AccentClass="bg-bauhaus-blue text-white"
          />
        )}
        <div className="border-4 border-black dark:border-white bg-bauhaus-blue text-white p-4 hard-shadow text-xs font-bold leading-relaxed">
          Luật: Xếp đủ <strong>5 quân liên tiếp</strong> theo hàng ngang, dọc hoặc chéo để thắng. AI tự tính điểm công và chặn thế 3–4 nguy hiểm.
        </div>
      </div>
    </div>
  );
};
