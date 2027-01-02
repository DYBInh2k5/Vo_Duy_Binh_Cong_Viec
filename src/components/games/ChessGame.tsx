import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { RotateCcw, Undo2, ArrowUpDown, Bot, Users, Crown, Wifi } from 'lucide-react';
import { playSound } from '../../lib/audio';
import {
  useOnlineGame,
  getInitialRoomCodeFromUrl,
  type OnlineRoomSnapshot,
} from '../../hooks/useOnlineGame';
import { OnlineRoomPanel } from './OnlineRoomPanel';

type Color = 'w' | 'b';
type PieceType = 'K' | 'Q' | 'R' | 'B' | 'N' | 'P';
interface Piece {
  type: PieceType;
  color: Color;
}
type Board = (Piece | null)[][];
interface Move {
  from: [number, number];
  to: [number, number];
  promotion?: PieceType;
  castle?: 'K' | 'Q';
  captured?: Piece | null;
}
interface CastlingRights {
  wK: boolean;
  wQ: boolean;
  bK: boolean;
  bQ: boolean;
}
interface HistorySnapshot {
  board: Board;
  turn: Color;
  castling: CastlingRights;
  moveLabel: string;
  capturedByW: Piece[];
  capturedByB: Piece[];
}

const UNICODE_PIECES: Record<Color, Record<PieceType, string>> = {
  w: { K: '♔', Q: '♕', R: '♖', B: '♗', N: '♘', P: '♙' },
  b: { K: '♚', Q: '♛', R: '♜', B: '♝', N: '♞', P: '♟' },
};

const PIECE_VALUES: Record<PieceType, number> = {
  P: 100,
  N: 320,
  B: 330,
  R: 500,
  Q: 900,
  K: 20000,
};

const FILES = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];

function createInitialBoard(): Board {
  const backRow: PieceType[] = ['R', 'N', 'B', 'Q', 'K', 'B', 'N', 'R'];
  const board: Board = Array.from({ length: 8 }, () => Array(8).fill(null));
  for (let c = 0; c < 8; c++) {
    board[0][c] = { type: backRow[c], color: 'b' };
    board[1][c] = { type: 'P', color: 'b' };
    board[6][c] = { type: 'P', color: 'w' };
    board[7][c] = { type: backRow[c], color: 'w' };
  }
  return board;
}

function cloneBoard(board: Board): Board {
  return board.map((row) => row.map((p) => (p ? { ...p } : null)));
}

function inBounds(r: number, c: number): boolean {
  return r >= 0 && r < 8 && c >= 0 && c < 8;
}

function findKing(board: Board, color: Color): [number, number] | null {
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const p = board[r][c];
      if (p && p.color === color && p.type === 'K') return [r, c];
    }
  }
  return null;
}

function isSquareAttacked(board: Board, targetR: number, targetC: number, byColor: Color): boolean {
  // Pawn attacks
  const pawnDir = byColor === 'w' ? 1 : -1;
  const pr = targetR + pawnDir;
  if (inBounds(pr, targetC - 1)) {
    const p = board[pr][targetC - 1];
    if (p && p.color === byColor && p.type === 'P') return true;
  }
  if (inBounds(pr, targetC + 1)) {
    const p = board[pr][targetC + 1];
    if (p && p.color === byColor && p.type === 'P') return true;
  }

  // Knight attacks
  const knightD = [
    [-2, -1], [-2, 1], [-1, -2], [-1, 2],
    [1, -2], [1, 2], [2, -1], [2, 1],
  ];
  for (const [dr, dc] of knightD) {
    const nr = targetR + dr;
    const nc = targetC + dc;
    if (inBounds(nr, nc)) {
      const p = board[nr][nc];
      if (p && p.color === byColor && p.type === 'N') return true;
    }
  }

  // King attacks
  for (let dr = -1; dr <= 1; dr++) {
    for (let dc = -1; dc <= 1; dc++) {
      if (dr === 0 && dc === 0) continue;
      const nr = targetR + dr;
      const nc = targetC + dc;
      if (inBounds(nr, nc)) {
        const p = board[nr][nc];
        if (p && p.color === byColor && p.type === 'K') return true;
      }
    }
  }

  // Orthogonal (R / Q)
  const ortho = [[-1, 0], [1, 0], [0, -1], [0, 1]];
  for (const [dr, dc] of ortho) {
    let nr = targetR + dr;
    let nc = targetC + dc;
    while (inBounds(nr, nc)) {
      const p = board[nr][nc];
      if (p) {
        if (p.color === byColor && (p.type === 'R' || p.type === 'Q')) return true;
        break;
      }
      nr += dr;
      nc += dc;
    }
  }

  // Diagonal (B / Q)
  const diag = [[-1, -1], [-1, 1], [1, -1], [1, 1]];
  for (const [dr, dc] of diag) {
    let nr = targetR + dr;
    let nc = targetC + dc;
    while (inBounds(nr, nc)) {
      const p = board[nr][nc];
      if (p) {
        if (p.color === byColor && (p.type === 'B' || p.type === 'Q')) return true;
        break;
      }
      nr += dr;
      nc += dc;
    }
  }

  return false;
}

function isInCheck(board: Board, color: Color): boolean {
  const king = findKing(board, color);
  if (!king) return false;
  return isSquareAttacked(board, king[0], king[1], color === 'w' ? 'b' : 'w');
}

function applyMove(board: Board, move: Move, castling: CastlingRights): { board: Board; castling: CastlingRights } {
  const next = cloneBoard(board);
  const nextC: CastlingRights = { ...castling };
  const [fr, fc] = move.from;
  const [tr, tc] = move.to;
  const piece = next[fr][fc];
  if (!piece) return { board: next, castling: nextC };

  next[tr][tc] = move.promotion ? { type: move.promotion, color: piece.color } : piece;
  next[fr][fc] = null;

  if (move.castle === 'K') {
    next[tr][5] = next[tr][7];
    next[tr][7] = null;
  } else if (move.castle === 'Q') {
    next[tr][3] = next[tr][0];
    next[tr][0] = null;
  }

  // Update castling rights
  if (piece.type === 'K') {
    if (piece.color === 'w') {
      nextC.wK = false;
      nextC.wQ = false;
    } else {
      nextC.bK = false;
      nextC.bQ = false;
    }
  }
  if ((fr === 7 && fc === 0) || (tr === 7 && tc === 0)) nextC.wQ = false;
  if ((fr === 7 && fc === 7) || (tr === 7 && tc === 7)) nextC.wK = false;
  if ((fr === 0 && fc === 0) || (tr === 0 && tc === 0)) nextC.bQ = false;
  if ((fr === 0 && fc === 7) || (tr === 0 && tc === 7)) nextC.bK = false;

  return { board: next, castling: nextC };
}

function getPseudoMoves(board: Board, color: Color, castling: CastlingRights): Move[] {
  const moves: Move[] = [];
  const enemy: Color = color === 'w' ? 'b' : 'w';

  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const p = board[r][c];
      if (!p || p.color !== color) continue;

      if (p.type === 'P') {
        const dir = color === 'w' ? -1 : 1;
        const startRow = color === 'w' ? 6 : 1;
        const promoRow = color === 'w' ? 0 : 7;

        const r1 = r + dir;
        if (inBounds(r1, c) && !board[r1][c]) {
          moves.push({
            from: [r, c],
            to: [r1, c],
            promotion: r1 === promoRow ? 'Q' : undefined,
          });
          const r2 = r + dir * 2;
          if (r === startRow && !board[r2][c]) {
            moves.push({ from: [r, c], to: [r2, c] });
          }
        }
        for (const dc of [-1, 1]) {
          const nc = c + dc;
          if (inBounds(r1, nc) && board[r1][nc] && board[r1][nc]!.color === enemy) {
            moves.push({
              from: [r, c],
              to: [r1, nc],
              captured: board[r1][nc],
              promotion: r1 === promoRow ? 'Q' : undefined,
            });
          }
        }
      } else if (p.type === 'N') {
        const deltas = [
          [-2, -1], [-2, 1], [-1, -2], [-1, 2],
          [1, -2], [1, 2], [2, -1], [2, 1],
        ];
        for (const [dr, dc] of deltas) {
          const nr = r + dr;
          const nc = c + dc;
          if (inBounds(nr, nc) && (!board[nr][nc] || board[nr][nc]!.color === enemy)) {
            moves.push({ from: [r, c], to: [nr, nc], captured: board[nr][nc] });
          }
        }
      } else if (p.type === 'B' || p.type === 'R' || p.type === 'Q') {
        const dirs: number[][] = [];
        if (p.type === 'B' || p.type === 'Q') dirs.push([-1, -1], [-1, 1], [1, -1], [1, 1]);
        if (p.type === 'R' || p.type === 'Q') dirs.push([-1, 0], [1, 0], [0, -1], [0, 1]);
        for (const [dr, dc] of dirs) {
          let nr = r + dr;
          let nc = c + dc;
          while (inBounds(nr, nc)) {
            if (!board[nr][nc]) {
              moves.push({ from: [r, c], to: [nr, nc] });
            } else {
              if (board[nr][nc]!.color === enemy) {
                moves.push({ from: [r, c], to: [nr, nc], captured: board[nr][nc] });
              }
              break;
            }
            nr += dr;
            nc += dc;
          }
        }
      } else if (p.type === 'K') {
        for (let dr = -1; dr <= 1; dr++) {
          for (let dc = -1; dc <= 1; dc++) {
            if (dr === 0 && dc === 0) continue;
            const nr = r + dr;
            const nc = c + dc;
            if (inBounds(nr, nc) && (!board[nr][nc] || board[nr][nc]!.color === enemy)) {
              moves.push({ from: [r, c], to: [nr, nc], captured: board[nr][nc] });
            }
          }
        }
        // Castling
        const homeRow = color === 'w' ? 7 : 0;
        if (r === homeRow && c === 4 && !isSquareAttacked(board, homeRow, 4, enemy)) {
          const canK = color === 'w' ? castling.wK : castling.bK;
          const canQ = color === 'w' ? castling.wQ : castling.bQ;
          if (
            canK &&
            !board[homeRow][5] &&
            !board[homeRow][6] &&
            board[homeRow][7]?.type === 'R' &&
            !isSquareAttacked(board, homeRow, 5, enemy) &&
            !isSquareAttacked(board, homeRow, 6, enemy)
          ) {
            moves.push({ from: [homeRow, 4], to: [homeRow, 6], castle: 'K' });
          }
          if (
            canQ &&
            !board[homeRow][1] &&
            !board[homeRow][2] &&
            !board[homeRow][3] &&
            board[homeRow][0]?.type === 'R' &&
            !isSquareAttacked(board, homeRow, 3, enemy) &&
            !isSquareAttacked(board, homeRow, 2, enemy)
          ) {
            moves.push({ from: [homeRow, 4], to: [homeRow, 2], castle: 'Q' });
          }
        }
      }
    }
  }

  return moves;
}

function getLegalMoves(board: Board, color: Color, castling: CastlingRights): Move[] {
  return getPseudoMoves(board, color, castling).filter((m) => {
    const { board: next } = applyMove(board, m, castling);
    return !isInCheck(next, color);
  });
}

function evaluateBoard(board: Board): number {
  let score = 0;
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const p = board[r][c];
      if (!p) continue;
      const centerBonus = (3.5 - Math.abs(c - 3.5)) * 4 + (3.5 - Math.abs(r - 3.5)) * 4;
      const pawnAdvance = p.type === 'P' ? (p.color === 'w' ? (6 - r) * 8 : (r - 1) * 8) : 0;
      const val = PIECE_VALUES[p.type] + (p.type === 'P' ? pawnAdvance : p.type === 'K' ? 0 : centerBonus);
      score += p.color === 'w' ? val : -val;
    }
  }
  return score;
}

function chooseBestAIMove(board: Board, castling: CastlingRights, aiColor: Color): Move | null {
  const legal = getLegalMoves(board, aiColor, castling);
  if (legal.length === 0) return null;

  const isMax = aiColor === 'w';
  let bestScore = isMax ? -Infinity : Infinity;
  let bestMoves: Move[] = [];

  for (const m of legal) {
    const { board: b1, castling: c1 } = applyMove(board, m, castling);
    const enemy: Color = aiColor === 'w' ? 'b' : 'w';
    const replies = getLegalMoves(b1, enemy, c1);

    let evalScore: number;
    if (replies.length === 0) {
      evalScore = isInCheck(b1, enemy) ? (isMax ? 99999 : -99999) : 0;
    } else {
      // Depth-2 minimax with capture ordering
      evalScore = isMax ? Infinity : -Infinity;
      for (const rMove of replies) {
        const { board: b2 } = applyMove(b1, rMove, c1);
        const s = evaluateBoard(b2);
        if (isMax ? s < evalScore : s > evalScore) {
          evalScore = s;
        }
      }
    }

    if (isMax ? evalScore > bestScore : evalScore < bestScore) {
      bestScore = evalScore;
      bestMoves = [m];
    } else if (evalScore === bestScore) {
      bestMoves.push(m);
    }
  }

  return bestMoves[Math.floor(Math.random() * bestMoves.length)] || legal[0];
}

type GameMode = 'ai' | 'local' | 'online';

interface SerializedChessMove {
  from: [number, number];
  to: [number, number];
  promotion?: PieceType;
  castle?: 'K' | 'Q';
}

function replayChessMoves(rawMoves: unknown[]) {
  let b = createInitialBoard();
  let t: Color = 'w';
  let c: CastlingRights = { wK: true, wQ: true, bK: true, bQ: true };
  const hist: HistorySnapshot[] = [];
  const capW: Piece[] = [];
  const capB: Piece[] = [];
  let last: [number, number, number, number] | null = null;

  for (const item of rawMoves) {
    if (!item || typeof item !== 'object') continue;
    const m = item as SerializedChessMove;
    if (!Array.isArray(m.from) || !Array.isArray(m.to)) continue;
    const [fr, fc] = m.from;
    const [tr, tc] = m.to;
    if (!inBounds(fr, fc) || !inBounds(tr, tc)) continue;
    const moving = b[fr][fc];
    if (!moving) continue;
    const captured = b[tr][tc];
    const label = m.castle
      ? m.castle === 'K'
        ? 'O-O'
        : 'O-O-O'
      : `${moving.type === 'P' ? '' : moving.type}${captured ? 'x' : ''}${FILES[tc]}${8 - tr}`;

    hist.push({
      board: cloneBoard(b),
      turn: t,
      castling: { ...c },
      moveLabel: label,
      capturedByW: [...capW],
      capturedByB: [...capB],
    });

    if (captured) {
      if (t === 'w') capW.push(captured);
      else capB.push(captured);
    }

    const res = applyMove(b, { from: [fr, fc], to: [tr, tc], promotion: m.promotion, castle: m.castle }, c);
    b = res.board;
    c = res.castling;
    last = [fr, fc, tr, tc];
    t = t === 'w' ? 'b' : 'w';
  }

  return { board: b, turn: t, castling: c, history: hist, capturedByW: capW, capturedByB: capB, lastMove: last };
}

export const ChessGame: React.FC = () => {
  const [board, setBoard] = useState<Board>(createInitialBoard);
  const [turn, setTurn] = useState<Color>('w');
  const [castling, setCastling] = useState<CastlingRights>({ wK: true, wQ: true, bK: true, bQ: true });
  const [selected, setSelected] = useState<[number, number] | null>(null);
  const [lastMove, setLastMove] = useState<[number, number, number, number] | null>(null);
  const [history, setHistory] = useState<HistorySnapshot[]>([]);
  const [capturedByW, setCapturedByW] = useState<Piece[]>([]);
  const [capturedByB, setCapturedByB] = useState<Piece[]>([]);
  const [mode, setMode] = useState<GameMode>(() =>
    getInitialRoomCodeFromUrl() ? 'online' : 'ai'
  );
  const [flipped, setFlipped] = useState(false);
  const [thinking, setThinking] = useState(false);

  const appliedSeqRef = useRef<number>(-1);
  const commitMoveRef = useRef<(move: Move) => void>(() => {});
  const roleRef = useRef<'p1' | 'p2' | 'spectator' | null>(null);

  const legalMoves = useMemo(() => getLegalMoves(board, turn, castling), [board, turn, castling]);
  const inCheck = useMemo(() => isInCheck(board, turn), [board, turn]);

  const gameState: 'playing' | 'checkmate' | 'stalemate' = useMemo(() => {
    if (legalMoves.length > 0) return 'playing';
    return inCheck ? 'checkmate' : 'stalemate';
  }, [legalMoves, inCheck]);

  const selectedLegalTargets = useMemo(() => {
    if (!selected) return new Map<string, Move>();
    const map = new Map<string, Move>();
    for (const m of legalMoves) {
      if (m.from[0] === selected[0] && m.from[1] === selected[1]) {
        map.set(`${m.to[0]},${m.to[1]}`, m);
      }
    }
    return map;
  }, [selected, legalMoves]);

  const commitMove = useCallback(
    (move: Move) => {
      const movingPiece = board[move.from[0]][move.from[1]];
      if (!movingPiece) return;
      const capturedPiece = move.captured ?? board[move.to[0]][move.to[1]];

      const label = move.castle
        ? move.castle === 'K'
          ? 'O-O'
          : 'O-O-O'
        : `${movingPiece.type === 'P' ? '' : movingPiece.type}${capturedPiece ? 'x' : ''}${FILES[move.to[1]]}${8 - move.to[0]}`;

      setHistory((prev) => [
        ...prev,
        {
          board: cloneBoard(board),
          turn,
          castling: { ...castling },
          moveLabel: label,
          capturedByW: [...capturedByW],
          capturedByB: [...capturedByB],
        },
      ]);

      const { board: nextBoard, castling: nextCastling } = applyMove(board, move, castling);
      setBoard(nextBoard);
      setCastling(nextCastling);
      setLastMove([move.from[0], move.from[1], move.to[0], move.to[1]]);
      setSelected(null);

      if (capturedPiece) {
        if (turn === 'w') setCapturedByW((p) => [...p, capturedPiece]);
        else setCapturedByB((p) => [...p, capturedPiece]);
        playSound('node');
      } else {
        playSound('click');
      }

      setTurn(turn === 'w' ? 'b' : 'w');
    },
    [board, turn, castling, capturedByW, capturedByB]
  );

  useEffect(() => {
    commitMoveRef.current = commitMove;
  }, [commitMove]);

  const handleSyncState = useCallback((room: OnlineRoomSnapshot, resetBy?: 'p1' | 'p2') => {
    if (!resetBy && room.seq === appliedSeqRef.current) return;
    appliedSeqRef.current = room.seq;
    const state = replayChessMoves(room.moves);
    setBoard(state.board);
    setTurn(state.turn);
    setCastling(state.castling);
    setHistory(state.history);
    setCapturedByW(state.capturedByW);
    setCapturedByB(state.capturedByB);
    setLastMove(state.lastMove);
    setSelected(null);
    setThinking(false);
  }, []);

  const handleRemoteMove = useCallback(
    (raw: unknown, seq: number, _turn: 'p1' | 'p2', by: 'p1' | 'p2') => {
      if (seq <= appliedSeqRef.current) return;
      appliedSeqRef.current = seq;
      if (by === roleRef.current) return;
      const m = raw as SerializedChessMove | null;
      if (!m || !Array.isArray(m.from) || !Array.isArray(m.to)) return;
      commitMoveRef.current({
        from: [m.from[0], m.from[1]],
        to: [m.to[0], m.to[1]],
        promotion: m.promotion,
        castle: m.castle,
      });
    },
    []
  );

  const online = useOnlineGame({
    game: 'chess',
    enabled: mode === 'online',
    onSyncState: handleSyncState,
    onRemoteMove: handleRemoteMove,
  });

  useEffect(() => {
    roleRef.current = online.role;
  }, [online.role]);

  // AI turn (Black)
  useEffect(() => {
    if (mode !== 'ai' || turn !== 'b' || gameState !== 'playing') return;
    setThinking(true);
    const timer = window.setTimeout(() => {
      const best = chooseBestAIMove(board, castling, 'b');
      if (best) commitMove(best);
      setThinking(false);
    }, 280);
    return () => window.clearTimeout(timer);
  }, [mode, turn, gameState, board, castling, commitMove]);

  const handleSquareClick = (r: number, c: number) => {
    if (gameState !== 'playing') return;
    if (mode === 'ai' && turn === 'b') return;
    if (mode === 'online') {
      const myColor: Color | null = online.role === 'p1' ? 'w' : online.role === 'p2' ? 'b' : null;
      if (!online.canMove || myColor !== turn) return;
    }

    const key = `${r},${c}`;
    const move = selectedLegalTargets.get(key);
    if (move) {
      commitMove(move);
      if (mode === 'online') {
        online.sendMove({
          from: move.from,
          to: move.to,
          promotion: move.promotion,
          castle: move.castle,
        });
      }
      return;
    }
    const piece = board[r][c];
    if (piece && piece.color === turn) {
      setSelected([r, c]);
    } else {
      setSelected(null);
    }
  };

  const handleUndo = () => {
    if (mode === 'online' || history.length === 0 || thinking) return;
    const stepsBack = mode === 'ai' && turn === 'w' && history.length >= 2 ? 2 : 1;
    const idx = Math.max(0, history.length - stepsBack);
    const snap = history[idx];
    setBoard(snap.board);
    setTurn(snap.turn);
    setCastling(snap.castling);
    setCapturedByW(snap.capturedByW);
    setCapturedByB(snap.capturedByB);
    setHistory(history.slice(0, idx));
    setSelected(null);
    setLastMove(null);
  };

  const handleLocalReset = () => {
    setBoard(createInitialBoard());
    setTurn('w');
    setCastling({ wK: true, wQ: true, bK: true, bQ: true });
    setSelected(null);
    setLastMove(null);
    setHistory([]);
    setCapturedByW([]);
    setCapturedByB([]);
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

  const effectiveFlipped = mode === 'online' && online.role === 'p2' ? !flipped : flipped;
  const displayRows = effectiveFlipped ? [7, 6, 5, 4, 3, 2, 1, 0] : [0, 1, 2, 3, 4, 5, 6, 7];
  const displayCols = effectiveFlipped ? [7, 6, 5, 4, 3, 2, 1, 0] : [0, 1, 2, 3, 4, 5, 6, 7];

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
      {/* Board */}
      <div className="xl:col-span-8 flex flex-col items-center">
        {/* Status Banner */}
        <div className="w-full max-w-[560px] mb-4 flex flex-wrap items-center justify-between gap-2 border-4 border-black dark:border-white bg-white dark:bg-[#1C1B1B] px-4 py-3 hard-shadow">
          <div className="flex items-center gap-2 font-black uppercase text-xs sm:text-sm text-black dark:text-white">
            <span
              className={`w-4 h-4 border-2 border-black ${
                turn === 'w' ? 'bg-white' : 'bg-black dark:bg-stone-800 dark:border-white'
              }`}
            />
            {gameState === 'checkmate' ? (
              <span className="text-bauhaus-red flex items-center gap-1">
                <Crown size={16} /> CHIẾU HẾT! {turn === 'w' ? 'ĐEN' : 'TRẮNG'} THẮNG
              </span>
            ) : gameState === 'stalemate' ? (
              <span className="text-bauhaus-blue">HÒA CỜ (STALEMATE)</span>
            ) : (
              <span>
                LƯỢT: {turn === 'w' ? 'TRẮNG' : 'ĐEN'}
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
          {inCheck && gameState === 'playing' && (
            <span className="bg-bauhaus-red text-white px-2 py-0.5 text-[10px] font-black uppercase border border-black">
              CHIẾU!
            </span>
          )}
        </div>

        {/* 8x8 Grid */}
        <div className="w-full max-w-[560px] aspect-square border-4 border-black dark:border-white hard-shadow-lg grid grid-cols-8 grid-rows-8 select-none overflow-hidden bg-white">
          {displayRows.map((r) =>
            displayCols.map((c) => {
              const piece = board[r][c];
              const isLight = (r + c) % 2 === 0;
              const isSelected = selected && selected[0] === r && selected[1] === c;
              const isLegal = selectedLegalTargets.has(`${r},${c}`);
              const isLast =
                lastMove &&
                ((lastMove[0] === r && lastMove[1] === c) || (lastMove[2] === r && lastMove[3] === c));
              const isKingInCheck =
                piece && piece.type === 'K' && piece.color === turn && inCheck;

              let bgClass = isLight ? 'bg-[#FCF9F8]' : 'bg-[#2850CE]/85';
              if (isLast) bgClass = isLight ? 'bg-[#FFE566]' : 'bg-[#D9B600]';
              if (isSelected) bgClass = 'bg-bauhaus-yellow';
              if (isKingInCheck) bgClass = 'bg-bauhaus-red';

              return (
                <button
                  key={`${r}-${c}`}
                  type="button"
                  onClick={() => handleSquareClick(r, c)}
                  className={`relative flex items-center justify-center ${bgClass} transition-colors cursor-pointer focus:outline-none`}
                >
                  {/* Rank / File coordinates */}
                  {c === displayCols[0] && (
                    <span
                      className={`absolute top-0.5 left-1 text-[8px] sm:text-[9px] font-black ${
                        isLight ? 'text-black/50' : 'text-white/70'
                      }`}
                    >
                      {8 - r}
                    </span>
                  )}
                  {r === displayRows[7] && (
                    <span
                      className={`absolute bottom-0.5 right-1 text-[8px] sm:text-[9px] font-black ${
                        isLight ? 'text-black/50' : 'text-white/70'
                      }`}
                    >
                      {FILES[c]}
                    </span>
                  )}

                  {/* Legal target dot or capture ring */}
                  {isLegal && !piece && (
                    <span className="w-3 h-3 sm:w-4 sm:h-4 rounded-full bg-black/35 border border-black/40" />
                  )}
                  {isLegal && piece && (
                    <span className="absolute inset-0.5 sm:inset-1 rounded-full border-4 border-bauhaus-red pointer-events-none" />
                  )}

                  {/* Piece */}
                  {piece && (
                    <span
                      className={`text-3xl sm:text-5xl leading-none drop-shadow-[0_1px_1px_rgba(0,0,0,0.45)] ${
                        piece.color === 'w' ? 'text-white [text-shadow:_-1px_-1px_0_#000,1px_-1px_0_#000,-1px_1px_0_#000,1px_1px_0_#000]' : 'text-[#111111]'
                      }`}
                    >
                      {UNICODE_PIECES[piece.color][piece.type]}
                    </span>
                  )}
                </button>
              );
            })
          )}
        </div>
      </div>

      {/* Controls & History */}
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

          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={handleUndo}
              disabled={mode === 'online' || history.length === 0 || thinking}
              className="py-2 border-2 border-black dark:border-white bg-white dark:bg-stone-800 text-black dark:text-white font-black uppercase text-[10px] flex items-center justify-center gap-1 hover:bg-bauhaus-yellow hover:text-black disabled:opacity-40 cursor-pointer"
            >
              <Undo2 size={13} /> Đi lại
            </button>
            <button
              type="button"
              onClick={() => setFlipped((f) => !f)}
              className="py-2 border-2 border-black dark:border-white bg-white dark:bg-stone-800 text-black dark:text-white font-black uppercase text-[10px] flex items-center justify-center gap-1 hover:bg-bauhaus-yellow hover:text-black cursor-pointer"
            >
              <ArrowUpDown size={13} /> Xoay bàn
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="py-2 border-2 border-black dark:border-white bg-bauhaus-yellow text-black font-black uppercase text-[10px] flex items-center justify-center gap-1 hover:bg-black hover:text-white cursor-pointer"
            >
              <RotateCcw size={13} /> Ván mới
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
            p1Label="TRẮNG"
            p2Label="ĐEN"
            p1AccentClass="bg-white text-black"
            p2AccentClass="bg-black text-white"
          />
        )}

        {/* Captured Pieces */}
        <div className="border-4 border-black dark:border-white bg-white dark:bg-[#1C1B1B] p-4 hard-shadow space-y-2 text-black dark:text-white">
          <div className="text-[10px] font-black uppercase tracking-widest opacity-70">Quân đã ăn</div>
          <div className="min-h-7 text-xl leading-none flex flex-wrap gap-0.5">
            {capturedByW.map((p, i) => (
              <span key={i} className="text-[#111] dark:text-stone-300">{UNICODE_PIECES[p.color][p.type]}</span>
            ))}
          </div>
          <div className="border-t-2 border-black/10 dark:border-white/15 pt-2 min-h-7 text-xl leading-none flex flex-wrap gap-0.5">
            {capturedByB.map((p, i) => (
              <span key={i} className="text-white [text-shadow:_-1px_-1px_0_#000,1px_-1px_0_#000,-1px_1px_0_#000,1px_1px_0_#000]">{UNICODE_PIECES[p.color][p.type]}</span>
            ))}
          </div>
        </div>

        {/* Move History */}
        <div className="border-4 border-black dark:border-white bg-white dark:bg-[#1C1B1B] p-4 hard-shadow">
          <div className="text-[10px] font-black uppercase tracking-widest text-black dark:text-white opacity-70 mb-2">
            Lịch sử nước đi ({history.length})
          </div>
          <div className="max-h-48 overflow-y-auto font-mono text-xs flex flex-wrap gap-1.5 text-black dark:text-white">
            {history.length === 0 ? (
              <span className="opacity-50">Chưa có nước đi nào...</span>
            ) : (
              history.map((h, i) => (
                <span
                  key={i}
                  className={`px-1.5 py-0.5 border border-black dark:border-white/50 ${
                    i % 2 === 0 ? 'bg-bauhaus-off-white dark:bg-stone-800' : 'bg-bauhaus-yellow/40 dark:bg-stone-700'
                  }`}
                >
                  {i % 2 === 0 ? `${Math.floor(i / 2) + 1}. ` : ''}
                  {h.moveLabel}
                </span>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
