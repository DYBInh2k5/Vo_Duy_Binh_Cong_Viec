import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { RotateCcw, Undo2, Bot, Users, Crown, Wifi } from 'lucide-react';
import { playSound } from '../../lib/audio';
import {
  useOnlineGame,
  getInitialRoomCodeFromUrl,
  type OnlineRoomSnapshot,
} from '../../hooks/useOnlineGame';
import { OnlineRoomPanel } from './OnlineRoomPanel';

type Side = 'r' | 'b'; // Red (bottom, moves first) vs Black (top)
type XType = 'G' | 'A' | 'E' | 'H' | 'R' | 'C' | 'S';
interface XPiece {
  type: XType;
  side: Side;
}
type XBoard = (XPiece | null)[][]; // 10 rows x 9 cols
interface XMove {
  from: [number, number];
  to: [number, number];
  captured?: XPiece | null;
}

const CHARS: Record<Side, Record<XType, string>> = {
  r: { G: '帥', A: '仕', E: '相', H: '傌', R: '俥', C: '炮', S: '兵' },
  b: { G: '將', A: '士', E: '象', H: '馬', R: '車', C: '砲', S: '卒' },
};

const X_VALUES: Record<XType, number> = {
  G: 10000,
  R: 900,
  C: 450,
  H: 400,
  E: 200,
  A: 200,
  S: 100,
};

function initXiangqiBoard(): XBoard {
  const b: XBoard = Array.from({ length: 10 }, () => Array(9).fill(null));
  const back: XType[] = ['R', 'H', 'E', 'A', 'G', 'A', 'E', 'H', 'R'];
  for (let c = 0; c < 9; c++) {
    b[0][c] = { type: back[c], side: 'b' };
    b[9][c] = { type: back[c], side: 'r' };
  }
  b[2][1] = { type: 'C', side: 'b' };
  b[2][7] = { type: 'C', side: 'b' };
  b[7][1] = { type: 'C', side: 'r' };
  b[7][7] = { type: 'C', side: 'r' };
  for (const c of [0, 2, 4, 6, 8]) {
    b[3][c] = { type: 'S', side: 'b' };
    b[6][c] = { type: 'S', side: 'r' };
  }
  return b;
}

function cloneX(board: XBoard): XBoard {
  return board.map((r) => r.map((p) => (p ? { ...p } : null)));
}

function inXBounds(r: number, c: number): boolean {
  return r >= 0 && r < 10 && c >= 0 && c < 9;
}

function inPalace(r: number, c: number, side: Side): boolean {
  if (c < 3 || c > 5) return false;
  return side === 'r' ? r >= 7 && r <= 9 : r >= 0 && r <= 2;
}

function findGeneral(board: XBoard, side: Side): [number, number] | null {
  for (let r = 0; r < 10; r++) {
    for (let c = 0; c < 9; c++) {
      const p = board[r][c];
      if (p && p.side === side && p.type === 'G') return [r, c];
    }
  }
  return null;
}

function generalsFaceEachOther(board: XBoard): boolean {
  const rg = findGeneral(board, 'r');
  const bg = findGeneral(board, 'b');
  if (!rg || !bg || rg[1] !== bg[1]) return false;
  const col = rg[1];
  for (let r = bg[0] + 1; r < rg[0]; r++) {
    if (board[r][col]) return false;
  }
  return true;
}

function getPiecePseudoMoves(board: XBoard, r: number, c: number): XMove[] {
  const p = board[r][c];
  if (!p) return [];
  const moves: XMove[] = [];
  const push = (tr: number, tc: number) => {
    if (!inXBounds(tr, tc)) return;
    const t = board[tr][tc];
    if (t && t.side === p.side) return;
    moves.push({ from: [r, c], to: [tr, tc], captured: t });
  };

  if (p.type === 'G') {
    for (const [dr, dc] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
      const nr = r + dr;
      const nc = c + dc;
      if (inPalace(nr, nc, p.side)) push(nr, nc);
    }
  } else if (p.type === 'A') {
    for (const [dr, dc] of [[-1, -1], [-1, 1], [1, -1], [1, 1]]) {
      const nr = r + dr;
      const nc = c + dc;
      if (inPalace(nr, nc, p.side)) push(nr, nc);
    }
  } else if (p.type === 'E') {
    for (const [dr, dc] of [[-2, -2], [-2, 2], [2, -2], [2, 2]]) {
      const nr = r + dr;
      const nc = c + dc;
      if (!inXBounds(nr, nc)) continue;
      // Cannot cross river
      if (p.side === 'r' && nr < 5) continue;
      if (p.side === 'b' && nr > 4) continue;
      // Eye block check
      if (board[r + dr / 2][c + dc / 2]) continue;
      push(nr, nc);
    }
  } else if (p.type === 'H') {
    const horseSteps = [
      { dr: -2, dc: -1, lr: -1, lc: 0 },
      { dr: -2, dc: 1, lr: -1, lc: 0 },
      { dr: 2, dc: -1, lr: 1, lc: 0 },
      { dr: 2, dc: 1, lr: 1, lc: 0 },
      { dr: -1, dc: -2, lr: 0, lc: -1 },
      { dr: 1, dc: -2, lr: 0, lc: -1 },
      { dr: -1, dc: 2, lr: 0, lc: 1 },
      { dr: 1, dc: 2, lr: 0, lc: 1 },
    ];
    for (const s of horseSteps) {
      const nr = r + s.dr;
      const nc = c + s.dc;
      if (!inXBounds(nr, nc)) continue;
      if (board[r + s.lr][c + s.lc]) continue; // Horse leg blocked
      push(nr, nc);
    }
  } else if (p.type === 'R') {
    for (const [dr, dc] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
      let nr = r + dr;
      let nc = c + dc;
      while (inXBounds(nr, nc)) {
        if (!board[nr][nc]) {
          moves.push({ from: [r, c], to: [nr, nc] });
        } else {
          if (board[nr][nc]!.side !== p.side) {
            moves.push({ from: [r, c], to: [nr, nc], captured: board[nr][nc] });
          }
          break;
        }
        nr += dr;
        nc += dc;
      }
    }
  } else if (p.type === 'C') {
    for (const [dr, dc] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
      let nr = r + dr;
      let nc = c + dc;
      let jumped = false;
      while (inXBounds(nr, nc)) {
        if (!jumped) {
          if (!board[nr][nc]) {
            moves.push({ from: [r, c], to: [nr, nc] });
          } else {
            jumped = true;
          }
        } else {
          if (board[nr][nc]) {
            if (board[nr][nc]!.side !== p.side) {
              moves.push({ from: [r, c], to: [nr, nc], captured: board[nr][nc] });
            }
            break;
          }
        }
        nr += dr;
        nc += dc;
      }
    }
  } else if (p.type === 'S') {
    const forward = p.side === 'r' ? -1 : 1;
    push(r + forward, c);
    const crossedRiver = p.side === 'r' ? r <= 4 : r >= 5;
    if (crossedRiver) {
      push(r, c - 1);
      push(r, c + 1);
    }
  }

  return moves;
}

function applyXMove(board: XBoard, m: XMove): XBoard {
  const next = cloneX(board);
  next[m.to[0]][m.to[1]] = next[m.from[0]][m.from[1]];
  next[m.from[0]][m.from[1]] = null;
  return next;
}

function isXInCheck(board: XBoard, side: Side): boolean {
  if (generalsFaceEachOther(board)) return true;
  const gen = findGeneral(board, side);
  if (!gen) return true;
  const enemy: Side = side === 'r' ? 'b' : 'r';
  for (let r = 0; r < 10; r++) {
    for (let c = 0; c < 9; c++) {
      const p = board[r][c];
      if (!p || p.side !== enemy) continue;
      const ms = getPiecePseudoMoves(board, r, c);
      if (ms.some((m) => m.to[0] === gen[0] && m.to[1] === gen[1])) return true;
    }
  }
  return false;
}

function getAllLegalXMoves(board: XBoard, side: Side): XMove[] {
  const all: XMove[] = [];
  for (let r = 0; r < 10; r++) {
    for (let c = 0; c < 9; c++) {
      const p = board[r][c];
      if (!p || p.side !== side) continue;
      for (const m of getPiecePseudoMoves(board, r, c)) {
        const next = applyXMove(board, m);
        if (!isXInCheck(next, side)) all.push(m);
      }
    }
  }
  return all;
}

function evaluateX(board: XBoard): number {
  let score = 0;
  for (let r = 0; r < 10; r++) {
    for (let c = 0; c < 9; c++) {
      const p = board[r][c];
      if (!p) continue;
      let val = X_VALUES[p.type];
      if (p.type === 'S') {
        const crossed = p.side === 'r' ? r <= 4 : r >= 5;
        if (crossed) val += 100;
      }
      score += p.side === 'r' ? val : -val;
    }
  }
  return score;
}

function chooseBestXAI(board: XBoard): XMove | null {
  const legal = getAllLegalXMoves(board, 'b');
  if (legal.length === 0) return null;

  // Order captures first & limit beam for snappy UX
  const scored = legal
    .map((m) => ({ m, cap: m.captured ? X_VALUES[m.captured.type] : 0 }))
    .sort((a, b) => b.cap - a.cap)
    .slice(0, 26);

  let bestScore = Infinity; // Black minimizes
  let bestMoves: XMove[] = [];

  for (const { m } of scored) {
    const b1 = applyXMove(board, m);
    const replies = getAllLegalXMoves(b1, 'r');
    let evalScore: number;
    if (replies.length === 0) {
      evalScore = -99999;
    } else {
      // Check strongest immediate reply
      let maxReply = -Infinity;
      const topReplies = replies
        .map((rm) => ({ rm, cap: rm.captured ? X_VALUES[rm.captured.type] : 0 }))
        .sort((a, b) => b.cap - a.cap)
        .slice(0, 14);
      for (const { rm } of topReplies) {
        const s = evaluateX(applyXMove(b1, rm));
        if (s > maxReply) maxReply = s;
      }
      evalScore = maxReply;
    }
    if (evalScore < bestScore) {
      bestScore = evalScore;
      bestMoves = [m];
    } else if (evalScore === bestScore) {
      bestMoves.push(m);
    }
  }

  return bestMoves[Math.floor(Math.random() * bestMoves.length)] || legal[0];
}

type GameMode = 'ai' | 'local' | 'online';

interface SerializedXMove {
  from: [number, number];
  to: [number, number];
}

function replayXiangqiMoves(rawMoves: unknown[]) {
  let b = initXiangqiBoard();
  let t: Side = 'r';
  const hist: Array<{ board: XBoard; turn: Side; capR: XPiece[]; capB: XPiece[] }> = [];
  const capR: XPiece[] = [];
  const capB: XPiece[] = [];
  let last: [number, number, number, number] | null = null;

  for (const item of rawMoves) {
    if (!item || typeof item !== 'object') continue;
    const m = item as SerializedXMove;
    if (!Array.isArray(m.from) || !Array.isArray(m.to)) continue;
    const [fr, fc] = m.from;
    const [tr, tc] = m.to;
    if (!inXBounds(fr, fc) || !inXBounds(tr, tc)) continue;
    if (!b[fr][fc]) continue;

    hist.push({ board: cloneX(b), turn: t, capR: [...capR], capB: [...capB] });
    const captured = b[tr][tc];
    if (captured) {
      if (t === 'r') capR.push(captured);
      else capB.push(captured);
    }
    b = applyXMove(b, { from: [fr, fc], to: [tr, tc] });
    last = [fr, fc, tr, tc];
    t = t === 'r' ? 'b' : 'r';
  }

  return { board: b, turn: t, history: hist, capR, capB, lastMove: last };
}

export const XiangqiGame: React.FC = () => {
  const [board, setBoard] = useState<XBoard>(initXiangqiBoard);
  const [turn, setTurn] = useState<Side>('r');
  const [selected, setSelected] = useState<[number, number] | null>(null);
  const [lastMove, setLastMove] = useState<[number, number, number, number] | null>(null);
  const [history, setHistory] = useState<Array<{ board: XBoard; turn: Side; capR: XPiece[]; capB: XPiece[] }>>([]);
  const [capR, setCapR] = useState<XPiece[]>([]);
  const [capB, setCapB] = useState<XPiece[]>([]);
  const [mode, setMode] = useState<GameMode>(() =>
    getInitialRoomCodeFromUrl() ? 'online' : 'ai'
  );
  const [thinking, setThinking] = useState(false);

  const appliedSeqRef = useRef<number>(-1);
  const commitMoveRef = useRef<(m: XMove) => void>(() => {});
  const roleRef = useRef<'p1' | 'p2' | 'spectator' | null>(null);

  const legalMoves = useMemo(() => getAllLegalXMoves(board, turn), [board, turn]);
  const inCheck = useMemo(() => isXInCheck(board, turn), [board, turn]);
  const gameOver = legalMoves.length === 0;

  const selectedTargets = useMemo(() => {
    const map = new Map<string, XMove>();
    if (!selected) return map;
    for (const m of legalMoves) {
      if (m.from[0] === selected[0] && m.from[1] === selected[1]) {
        map.set(`${m.to[0]},${m.to[1]}`, m);
      }
    }
    return map;
  }, [selected, legalMoves]);

  const commitMove = useCallback(
    (m: XMove) => {
      const captured = m.captured ?? board[m.to[0]][m.to[1]];
      setHistory((h) => [...h, { board: cloneX(board), turn, capR: [...capR], capB: [...capB] }]);
      setBoard(applyXMove(board, m));
      setLastMove([m.from[0], m.from[1], m.to[0], m.to[1]]);
      setSelected(null);
      if (captured) {
        if (turn === 'r') setCapR((p) => [...p, captured]);
        else setCapB((p) => [...p, captured]);
        playSound('node');
      } else {
        playSound('click');
      }
      setTurn(turn === 'r' ? 'b' : 'r');
    },
    [board, turn, capR, capB]
  );

  useEffect(() => {
    commitMoveRef.current = commitMove;
  }, [commitMove]);

  const handleSyncState = useCallback((room: OnlineRoomSnapshot, resetBy?: 'p1' | 'p2') => {
    if (!resetBy && room.seq === appliedSeqRef.current) return;
    appliedSeqRef.current = room.seq;
    const state = replayXiangqiMoves(room.moves);
    setBoard(state.board);
    setTurn(state.turn);
    setHistory(state.history);
    setCapR(state.capR);
    setCapB(state.capB);
    setLastMove(state.lastMove);
    setSelected(null);
    setThinking(false);
  }, []);

  const handleRemoteMove = useCallback(
    (raw: unknown, seq: number, _turn: 'p1' | 'p2', by: 'p1' | 'p2') => {
      if (seq <= appliedSeqRef.current) return;
      appliedSeqRef.current = seq;
      if (by === roleRef.current) return;
      const m = raw as SerializedXMove | null;
      if (!m || !Array.isArray(m.from) || !Array.isArray(m.to)) return;
      commitMoveRef.current({ from: [m.from[0], m.from[1]], to: [m.to[0], m.to[1]] });
    },
    []
  );

  const online = useOnlineGame({
    game: 'xiangqi',
    enabled: mode === 'online',
    onSyncState: handleSyncState,
    onRemoteMove: handleRemoteMove,
  });

  useEffect(() => {
    roleRef.current = online.role;
  }, [online.role]);

  useEffect(() => {
    if (mode !== 'ai' || turn !== 'b' || gameOver) return;
    setThinking(true);
    const timer = window.setTimeout(() => {
      const best = chooseBestXAI(board);
      if (best) commitMove(best);
      setThinking(false);
    }, 300);
    return () => window.clearTimeout(timer);
  }, [mode, turn, gameOver, board, commitMove]);

  const handleCellClick = (r: number, c: number) => {
    if (gameOver) return;
    if (mode === 'ai' && turn === 'b') return;
    if (mode === 'online') {
      const mySide: Side | null = online.role === 'p1' ? 'r' : online.role === 'p2' ? 'b' : null;
      if (!online.canMove || mySide !== turn) return;
    }
    const m = selectedTargets.get(`${r},${c}`);
    if (m) {
      commitMove(m);
      if (mode === 'online') {
        online.sendMove({ from: m.from, to: m.to });
      }
      return;
    }
    const p = board[r][c];
    if (p && p.side === turn) setSelected([r, c]);
    else setSelected(null);
  };

  const handleUndo = () => {
    if (mode === 'online' || history.length === 0 || thinking) return;
    const back = mode === 'ai' && turn === 'r' && history.length >= 2 ? 2 : 1;
    const idx = Math.max(0, history.length - back);
    const snap = history[idx];
    setBoard(snap.board);
    setTurn(snap.turn);
    setCapR(snap.capR);
    setCapB(snap.capB);
    setHistory(history.slice(0, idx));
    setSelected(null);
    setLastMove(null);
  };

  const handleLocalReset = () => {
    setBoard(initXiangqiBoard());
    setTurn('r');
    setSelected(null);
    setLastMove(null);
    setHistory([]);
    setCapR([]);
    setCapB([]);
    setThinking(false);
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

  const flipped = mode === 'online' && online.role === 'p2';
  const rowIndices = flipped ? [9, 8, 7, 6, 5, 4, 3, 2, 1, 0] : [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
  const colIndices = flipped ? [8, 7, 6, 5, 4, 3, 2, 1, 0] : [0, 1, 2, 3, 4, 5, 6, 7, 8];

  // SVG board line coordinates: cell center (c + 0.5, r + 0.5) in viewBox 0 0 9 10
  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
      <div className="xl:col-span-8 flex flex-col items-center">
        {/* Status Banner */}
        <div className="w-full max-w-[540px] mb-4 flex flex-wrap items-center justify-between gap-2 border-4 border-black dark:border-white bg-white dark:bg-[#1C1B1B] px-4 py-3 hard-shadow">
          <div className="flex items-center gap-2 font-black uppercase text-xs sm:text-sm text-black dark:text-white">
            <span
              className={`w-4 h-4 rounded-full border-2 border-black ${
                turn === 'r' ? 'bg-bauhaus-red' : 'bg-[#1C1B1B] dark:border-white'
              }`}
            />
            {gameOver ? (
              <span className="text-bauhaus-red flex items-center gap-1">
                <Crown size={16} /> CHIẾU BÍ! {turn === 'r' ? 'ĐEN' : 'ĐỎ'} THẮNG
              </span>
            ) : (
              <span>
                LƯỢT: {turn === 'r' ? 'ĐỎ (ĐI TRƯỚC)' : 'ĐEN'}
                {thinking ? ' (AI ĐANG NGHĨ...)' : ''}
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
          {inCheck && !gameOver && (
            <span className="bg-bauhaus-red text-white px-2 py-0.5 text-[10px] font-black uppercase border border-black">
              CHIẾU TƯỚNG!
            </span>
          )}
        </div>

        {/* 9x10 Xiangqi Board */}
        <div className="relative w-full max-w-[540px] aspect-[9/10] bg-[#F5DEB3] border-4 border-black dark:border-bauhaus-yellow hard-shadow-lg select-none p-1 sm:p-2">
          {/* SVG Lines */}
          <svg viewBox="0 0 9 10" className="w-full h-full pointer-events-none">
            {/* Horizontal lines */}
            {Array.from({ length: 10 }).map((_, r) => (
              <line key={`h-${r}`} x1={0.5} y1={r + 0.5} x2={8.5} y2={r + 0.5} stroke="#1C1B1B" strokeWidth={0.04} />
            ))}
            {/* Vertical lines (broken across river except edges) */}
            {Array.from({ length: 9 }).map((_, c) =>
              c === 0 || c === 8 ? (
                <line key={`v-${c}`} x1={c + 0.5} y1={0.5} x2={c + 0.5} y2={9.5} stroke="#1C1B1B" strokeWidth={0.045} />
              ) : (
                <g key={`v-${c}`}>
                  <line x1={c + 0.5} y1={0.5} x2={c + 0.5} y2={4.5} stroke="#1C1B1B" strokeWidth={0.035} />
                  <line x1={c + 0.5} y1={5.5} x2={c + 0.5} y2={9.5} stroke="#1C1B1B" strokeWidth={0.035} />
                </g>
              )
            )}
            {/* Palaces */}
            <line x1={3.5} y1={0.5} x2={5.5} y2={2.5} stroke="#1C1B1B" strokeWidth={0.035} />
            <line x1={5.5} y1={0.5} x2={3.5} y2={2.5} stroke="#1C1B1B" strokeWidth={0.035} />
            <line x1={3.5} y1={7.5} x2={5.5} y2={9.5} stroke="#1C1B1B" strokeWidth={0.035} />
            <line x1={5.5} y1={7.5} x2={3.5} y2={9.5} stroke="#1C1B1B" strokeWidth={0.035} />
            {/* River text */}
            <text x={2.5} y={5.15} textAnchor="middle" fontSize={0.42} fontWeight={900} fill="#1C1B1B">
              楚 河
            </text>
            <text x={6.5} y={5.15} textAnchor="middle" fontSize={0.42} fontWeight={900} fill="#1C1B1B">
              漢 界
            </text>
          </svg>

          {/* Interactive piece grid overlay */}
          <div className="absolute inset-1 sm:inset-2 grid grid-cols-9 grid-rows-10">
            {rowIndices.map((r) =>
              colIndices.map((c) => {
                const piece = board[r][c];
                const isSel = selected && selected[0] === r && selected[1] === c;
                const isTarget = selectedTargets.has(`${r},${c}`);
                const isLast =
                  lastMove &&
                  ((lastMove[0] === r && lastMove[1] === c) || (lastMove[2] === r && lastMove[3] === c));

                return (
                  <button
                    key={`${r}-${c}`}
                    type="button"
                    onClick={() => handleCellClick(r, c)}
                    className="relative flex items-center justify-center cursor-pointer focus:outline-none"
                  >
                    {isLast && !piece && (
                      <span className="w-3 h-3 rounded-full bg-bauhaus-yellow/80 border border-black" />
                    )}
                    {isTarget && !piece && (
                      <span className="w-3.5 h-3.5 sm:w-4 sm:h-4 rounded-full bg-bauhaus-blue/75 border-2 border-white" />
                    )}
                    {piece && (
                      <div
                        className={`w-[86%] h-[86%] rounded-full border-2 sm:border-[3px] flex items-center justify-center font-black text-base sm:text-2xl leading-none transition-transform shadow-[0_2px_0_rgba(0,0,0,0.45)] ${
                          piece.side === 'r'
                            ? 'bg-[#FFF8EB] text-bauhaus-red border-bauhaus-red'
                            : 'bg-[#FFF8EB] text-[#111111] border-[#111111]'
                        } ${isSel ? 'scale-110 ring-4 ring-bauhaus-yellow' : ''} ${
                          isTarget ? 'ring-4 ring-bauhaus-blue scale-105' : ''
                        }`}
                      >
                        {CHARS[piece.side][piece.type]}
                      </div>
                    )}
                  </button>
                );
              })
            )}
          </div>
        </div>
      </div>

      {/* Controls */}
      <div className="xl:col-span-4 space-y-4">
        <div className="border-4 border-black dark:border-white bg-white dark:bg-[#1C1B1B] p-5 hard-shadow space-y-4">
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
              disabled={mode === 'online' || history.length === 0 || thinking}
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
            p1Label="ĐỎ"
            p2Label="ĐEN"
            p1AccentClass="bg-bauhaus-red text-white"
            p2AccentClass="bg-black text-white"
          />
        )}

        <div className="border-4 border-black dark:border-white bg-white dark:bg-[#1C1B1B] p-4 hard-shadow space-y-2">
          <div className="text-[10px] font-black uppercase tracking-widest text-black dark:text-white opacity-70">
            Quân đã ăn
          </div>
          <div className="min-h-8 flex flex-wrap gap-1">
            {capR.map((p, i) => (
              <span key={i} className="w-7 h-7 rounded-full border-2 border-black bg-[#FFF8EB] text-black font-black text-xs flex items-center justify-center">
                {CHARS[p.side][p.type]}
              </span>
            ))}
          </div>
          <div className="border-t-2 border-black/10 dark:border-white/15 pt-2 min-h-8 flex flex-wrap gap-1">
            {capB.map((p, i) => (
              <span key={i} className="w-7 h-7 rounded-full border-2 border-bauhaus-red bg-[#FFF8EB] text-bauhaus-red font-black text-xs flex items-center justify-center">
                {CHARS[p.side][p.type]}
              </span>
            ))}
          </div>
        </div>

        <div className="border-4 border-black dark:border-white bg-bauhaus-yellow text-black p-4 hard-shadow text-xs font-bold leading-relaxed">
          Đầy đủ luật chuẩn: <strong>Tướng đối mặt</strong> (lộ mặt tướng), <strong>cản mã</strong>,{' '}
          <strong>tắc mắt tượng</strong>, <strong>pháo ăn qua ngòi</strong>, và <strong>tốt qua sông đi ngang</strong>.
        </div>
      </div>
    </div>
  );
};
