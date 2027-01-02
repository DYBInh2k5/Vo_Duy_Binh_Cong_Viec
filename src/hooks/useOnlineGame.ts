import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  doc,
  getDoc,
  onSnapshot,
  runTransaction,
  setDoc,
  updateDoc,
  type Unsubscribe,
} from 'firebase/firestore';
import { db } from '../lib/firebase';
import { useAuth } from '../context/AuthContext';

export type OnlineGameType = 'chess' | 'xiangqi' | 'caro';
export type PlayerRole = 'p1' | 'p2' | 'spectator';
export type ConnectionStatus = 'idle' | 'connecting' | 'connected' | 'reconnecting' | 'error';

export interface OnlineChatItem {
  id: string;
  role: PlayerRole;
  name: string;
  text: string;
  at: number;
}

export interface OnlineSeat {
  name: string;
  connected: boolean;
}

export interface OnlineRoomSnapshot {
  id: string;
  game: OnlineGameType;
  moves: unknown[];
  turn: 'p1' | 'p2';
  seq: number;
  p1: OnlineSeat | null;
  p2: OnlineSeat | null;
  spectatorCount: number;
  chat: OnlineChatItem[];
}

interface FirestoreRoomDoc {
  id: string;
  game: OnlineGameType;
  turn: 'p1' | 'p2';
  seq: number;
  movesJson: string;
  chatJson: string;
  p1Token?: string | null;
  p1Name?: string | null;
  p1ActiveAt?: number | null;
  p2Token?: string | null;
  p2Name?: string | null;
  p2ActiveAt?: number | null;
  resetBy?: 'p1' | 'p2' | null;
  updatedAt: number;
}

interface UseOnlineGameOptions {
  game: OnlineGameType;
  enabled: boolean;
  onSyncState: (room: OnlineRoomSnapshot, resetBy?: 'p1' | 'p2') => void;
  onRemoteMove: (move: unknown, seq: number, turn: 'p1' | 'p2', by: 'p1' | 'p2') => void;
}

const TOKEN_STORAGE_KEY = 'bauhaus_game_player_token';
const NAME_STORAGE_KEY = 'bauhaus_game_player_name';
const ROOM_COLLECTION = 'game_rooms';
const PRESENCE_STALE_MS = 65 * 1000;

function makeFallbackToken(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `tok_${Date.now()}_${Math.random().toString(36).slice(2, 12)}`;
}

function makeRoomCode(): string {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 6; i++) {
    code += alphabet[Math.floor(Math.random() * alphabet.length)];
  }
  return code;
}

function getOrCreatePlayerToken(): string {
  try {
    const existing = window.sessionStorage.getItem(TOKEN_STORAGE_KEY);
    if (existing && existing.length >= 8) return existing;
    const next = makeFallbackToken();
    window.sessionStorage.setItem(TOKEN_STORAGE_KEY, next);
    return next;
  } catch {
    return makeFallbackToken();
  }
}

function readStoredName(fallback: string): string {
  try {
    const saved = window.localStorage.getItem(NAME_STORAGE_KEY);
    if (saved && saved.trim()) return saved.trim().slice(0, 28);
  } catch {
    // Ignore storage access errors in restricted WebViews
  }
  return fallback;
}

export function getInitialRoomCodeFromUrl(): string | null {
  try {
    const params = new URLSearchParams(window.location.search);
    const code = params.get('room');
    if (code && /^[A-Za-z0-9]{4,10}$/.test(code.trim())) {
      return code.trim().toUpperCase();
    }
  } catch {
    // Ignore
  }
  return null;
}

function safeParseArray<T>(json: string | undefined): T[] {
  if (!json) return [];
  try {
    const parsed = JSON.parse(json);
    return Array.isArray(parsed) ? (parsed as T[]) : [];
  } catch {
    return [];
  }
}

function toSnapshot(data: FirestoreRoomDoc): OnlineRoomSnapshot {
  const now = Date.now();
  const moves = safeParseArray<unknown>(data.movesJson);
  const chat = safeParseArray<OnlineChatItem>(data.chatJson);
  return {
    id: data.id,
    game: data.game,
    moves,
    turn: data.turn,
    seq: data.seq,
    p1: data.p1Token
      ? {
          name: data.p1Name || 'Player 1',
          connected: Boolean(data.p1ActiveAt && now - data.p1ActiveAt < PRESENCE_STALE_MS),
        }
      : null,
    p2: data.p2Token
      ? {
          name: data.p2Name || 'Player 2',
          connected: Boolean(data.p2ActiveAt && now - data.p2ActiveAt < PRESENCE_STALE_MS),
        }
      : null,
    spectatorCount: 0,
    chat: chat.slice(-20),
  };
}

function resolveRole(data: FirestoreRoomDoc, token: string): PlayerRole {
  if (data.p1Token === token) return 'p1';
  if (data.p2Token === token) return 'p2';
  return 'spectator';
}

function updateRoomUrl(game: OnlineGameType, roomId: string | null) {
  try {
    const url = new URL(window.location.href);
    url.searchParams.set('play', game);
    if (roomId) url.searchParams.set('room', roomId);
    else url.searchParams.delete('room');
    window.history.replaceState({}, '', url.toString());
  } catch {
    // Ignore
  }
}

function formatFirestoreError(err: unknown, fallback: string): string {
  const msg = err instanceof Error ? err.message : String(err || '');
  if (msg.toLowerCase().includes('permission') || msg.toLowerCase().includes('missing or insufficient')) {
    return 'Không có quyền truy cập phòng trên Firestore. Vui lòng thử lại sau ít giây.';
  }
  if (msg.toLowerCase().includes('offline') || msg.toLowerCase().includes('network')) {
    return 'Mất kết nối mạng. Vui lòng kiểm tra đường truyền internet.';
  }
  return fallback;
}

export function useOnlineGame({
  game,
  enabled,
  onSyncState,
  onRemoteMove,
}: UseOnlineGameOptions) {
  const { user, userProfile } = useAuth();
  const defaultName = useMemo(() => {
    const authName = userProfile?.displayName || user?.displayName;
    if (authName && authName.trim()) return authName.trim().slice(0, 28);
    return 'Khách';
  }, [user, userProfile]);

  const [playerName, setPlayerNameState] = useState<string>(() => readStoredName(defaultName));
  const [status, setStatus] = useState<ConnectionStatus>('idle');
  const [room, setRoom] = useState<OnlineRoomSnapshot | null>(null);
  const [role, setRole] = useState<PlayerRole | null>(null);
  const [error, setError] = useState<string | null>(null);

  const tokenRef = useRef<string>(getOrCreatePlayerToken());
  const seqRef = useRef<number>(0);
  const activeRoomIdRef = useRef<string | null>(null);
  const roleRef = useRef<PlayerRole | null>(null);
  const unsubRef = useRef<Unsubscribe | null>(null);
  const heartbeatRef = useRef<number | null>(null);
  const autoJoinHandledRef = useRef<boolean>(false);

  const onSyncStateRef = useRef(onSyncState);
  const onRemoteMoveRef = useRef(onRemoteMove);
  const playerNameRef = useRef(playerName);

  useEffect(() => {
    onSyncStateRef.current = onSyncState;
  }, [onSyncState]);

  useEffect(() => {
    onRemoteMoveRef.current = onRemoteMove;
  }, [onRemoteMove]);

  useEffect(() => {
    playerNameRef.current = playerName;
  }, [playerName]);

  useEffect(() => {
    roleRef.current = role;
  }, [role]);

  useEffect(() => {
    if (defaultName !== 'Khách' && playerNameRef.current === 'Khách') {
      setPlayerNameState(defaultName);
    }
  }, [defaultName]);

  const setPlayerName = useCallback((name: string) => {
    const cleaned = name.slice(0, 28);
    setPlayerNameState(cleaned);
    try {
      window.localStorage.setItem(NAME_STORAGE_KEY, cleaned.trim() || 'Khách');
    } catch {
      // Ignore
    }
  }, []);

  const stopRoomListeners = useCallback(() => {
    if (unsubRef.current) {
      unsubRef.current();
      unsubRef.current = null;
    }
    if (heartbeatRef.current) {
      window.clearInterval(heartbeatRef.current);
      heartbeatRef.current = null;
    }
  }, []);

  const subscribeToRoom = useCallback(
    (roomId: string) => {
      stopRoomListeners();
      activeRoomIdRef.current = roomId;
      updateRoomUrl(game, roomId);

      const roomRef = doc(db, ROOM_COLLECTION, roomId);
      unsubRef.current = onSnapshot(
        roomRef,
        (snap) => {
          if (!snap.exists()) {
            setError(`Phòng "${roomId}" không còn tồn tại.`);
            setRoom(null);
            setRole(null);
            activeRoomIdRef.current = null;
            stopRoomListeners();
            return;
          }
          const data = snap.data() as FirestoreRoomDoc;
          const nextRole = resolveRole(data, tokenRef.current);
          const nextRoom = toSnapshot(data);
          const prevSeq = seqRef.current;

          setRole(nextRole);
          setRoom(nextRoom);
          setStatus('connected');
          setError(null);

          if (data.seq === prevSeq + 1 && !data.resetBy && nextRoom.moves.length > 0) {
            const latestMove = nextRoom.moves[nextRoom.moves.length - 1];
            const by: 'p1' | 'p2' = data.turn === 'p1' ? 'p2' : 'p1';
            seqRef.current = data.seq;
            onRemoteMoveRef.current(latestMove, data.seq, data.turn, by);
          } else {
            seqRef.current = data.seq;
            onSyncStateRef.current(nextRoom, data.resetBy || undefined);
          }
        },
        (err) => {
          setStatus('error');
          setError(formatFirestoreError(err, 'Không thể đồng bộ trạng thái phòng.'));
        }
      );

      // Gentle presence heartbeat only while tab is visible (every 30s)
      heartbeatRef.current = window.setInterval(() => {
        if (document.visibilityState !== 'visible') return;
        const r = roleRef.current;
        if (!activeRoomIdRef.current || (r !== 'p1' && r !== 'p2')) return;
        const now = Date.now();
        const ref = doc(db, ROOM_COLLECTION, activeRoomIdRef.current);
        updateDoc(
          ref,
          r === 'p1'
            ? { p1ActiveAt: now, updatedAt: now }
            : { p2ActiveAt: now, updatedAt: now }
        ).catch(() => {
          // Non-critical heartbeat write
        });
      }, 30000);
    },
    [game, stopRoomListeners]
  );

  const createRoom = useCallback(async () => {
    setError(null);
    setStatus('connecting');
    const name = (playerNameRef.current.trim() || 'Khách').slice(0, 28);
    const token = tokenRef.current;
    const now = Date.now();

    try {
      let roomId = makeRoomCode();
      for (let attempt = 0; attempt < 4; attempt++) {
        const ref = doc(db, ROOM_COLLECTION, roomId);
        const existing = await getDoc(ref);
        if (!existing.exists()) break;
        roomId = makeRoomCode();
      }

      const payload: FirestoreRoomDoc = {
        id: roomId,
        game,
        turn: 'p1',
        seq: 0,
        movesJson: '[]',
        chatJson: '[]',
        p1Token: token,
        p1Name: name,
        p1ActiveAt: now,
        p2Token: null,
        p2Name: null,
        p2ActiveAt: null,
        resetBy: null,
        updatedAt: now,
      };

      await setDoc(doc(db, ROOM_COLLECTION, roomId), payload);
      seqRef.current = -1; // Force full sync on first snapshot
      subscribeToRoom(roomId);
    } catch (err) {
      setStatus('error');
      setError(formatFirestoreError(err, 'Không thể tạo phòng mới. Vui lòng thử lại.'));
    }
  }, [game, subscribeToRoom]);

  const joinRoom = useCallback(
    async (code: string) => {
      const roomId = code.trim().toUpperCase();
      if (!/^[A-Z0-9]{4,10}$/.test(roomId)) {
        setError('Mã phòng không hợp lệ (chỉ gồm chữ và số, 4–10 ký tự).');
        return;
      }

      setError(null);
      setStatus('connecting');
      const name = (playerNameRef.current.trim() || 'Khách').slice(0, 28);
      const token = tokenRef.current;
      const now = Date.now();
      const roomRef = doc(db, ROOM_COLLECTION, roomId);

      try {
        await runTransaction(db, async (tx) => {
          const snap = await tx.get(roomRef);
          if (!snap.exists()) {
            throw new Error(`NOT_FOUND:${roomId}`);
          }
          const data = snap.data() as FirestoreRoomDoc;
          if (data.game !== game) {
            throw new Error(`WRONG_GAME:${data.game}`);
          }

          if (data.p1Token === token) {
            tx.update(roomRef, { p1Name: name, p1ActiveAt: now, updatedAt: now });
          } else if (data.p2Token === token) {
            tx.update(roomRef, { p2Name: name, p2ActiveAt: now, updatedAt: now });
          } else if (!data.p1Token) {
            tx.update(roomRef, { p1Token: token, p1Name: name, p1ActiveAt: now, updatedAt: now });
          } else if (!data.p2Token) {
            tx.update(roomRef, { p2Token: token, p2Name: name, p2ActiveAt: now, updatedAt: now });
          }
          // Otherwise join as spectator (no write needed)
        });

        seqRef.current = -1; // Force full sync on first snapshot
        subscribeToRoom(roomId);
      } catch (err) {
        const msg = err instanceof Error ? err.message : '';
        if (msg.startsWith('NOT_FOUND:')) {
          setStatus('connected');
          setError(`Không tìm thấy phòng "${roomId}".`);
          return;
        }
        if (msg.startsWith('WRONG_GAME:')) {
          const target = msg.split(':')[1]?.toUpperCase() || '';
          setStatus('connected');
          setError(`Mã phòng này thuộc game ${target}.`);
          return;
        }
        setStatus('error');
        setError(formatFirestoreError(err, 'Không thể vào phòng. Vui lòng thử lại.'));
      }
    },
    [game, subscribeToRoom]
  );

  // Lifecycle when online mode is toggled on/off
  useEffect(() => {
    if (!enabled) {
      stopRoomListeners();
      activeRoomIdRef.current = null;
      seqRef.current = 0;
      setRoom(null);
      setRole(null);
      setError(null);
      setStatus('idle');
      return;
    }

    setStatus('connected');
    if (!autoJoinHandledRef.current) {
      const urlRoom = getInitialRoomCodeFromUrl();
      if (urlRoom) {
        autoJoinHandledRef.current = true;
        void joinRoom(urlRoom);
      }
    }

    return () => {
      stopRoomListeners();
    };
  }, [enabled, joinRoom, stopRoomListeners]);

  const leaveRoom = useCallback(() => {
    const currentId = activeRoomIdRef.current;
    const currentRole = roleRef.current;
    stopRoomListeners();
    activeRoomIdRef.current = null;
    seqRef.current = 0;
    setRoom(null);
    setRole(null);
    setError(null);
    setStatus(enabled ? 'connected' : 'idle');
    updateRoomUrl(game, null);

    if (currentId && (currentRole === 'p1' || currentRole === 'p2')) {
      const now = Date.now();
      const ref = doc(db, ROOM_COLLECTION, currentId);
      updateDoc(
        ref,
        currentRole === 'p1'
          ? { p1ActiveAt: 0, updatedAt: now }
          : { p2ActiveAt: 0, updatedAt: now }
      ).catch(() => {
        // Ignore cleanup error
      });
    }
  }, [enabled, game, stopRoomListeners]);

  const sendMove = useCallback(async (move: unknown) => {
    const roomId = activeRoomIdRef.current;
    const token = tokenRef.current;
    if (!roomId) return false;
    const roomRef = doc(db, ROOM_COLLECTION, roomId);
    const now = Date.now();

    try {
      await runTransaction(db, async (tx) => {
        const snap = await tx.get(roomRef);
        if (!snap.exists()) return;
        const data = snap.data() as FirestoreRoomDoc;
        const myRole = resolveRole(data, token);
        if (myRole !== 'p1' && myRole !== 'p2') {
          throw new Error('SPECTATOR');
        }
        if (data.turn !== myRole) {
          throw new Error('NOT_YOUR_TURN');
        }
        if (!data.p1Token || !data.p2Token) {
          throw new Error('WAITING_OPPONENT');
        }

        const moves = safeParseArray<unknown>(data.movesJson);
        moves.push(move);
        const movesJson = JSON.stringify(moves);
        if (movesJson.length > 59000) {
          throw new Error('ROOM_FULL');
        }

        tx.update(roomRef, {
          movesJson,
          seq: data.seq + 1,
          turn: data.turn === 'p1' ? 'p2' : 'p1',
          resetBy: null,
          updatedAt: now,
          ...(myRole === 'p1' ? { p1ActiveAt: now } : { p2ActiveAt: now }),
        });
      });
      return true;
    } catch (err) {
      const msg = err instanceof Error ? err.message : '';
      if (msg === 'NOT_YOUR_TURN') setError('Chưa đến lượt của bạn!');
      else if (msg === 'WAITING_OPPONENT') setError('Đang chờ đối thủ vào phòng...');
      else if (msg === 'SPECTATOR') setError('Bạn đang ở chế độ khán giả.');
      else if (msg === 'ROOM_FULL') setError('Ván đấu đã quá dài, hãy bấm Ván mới.');
      else setError(formatFirestoreError(err, 'Không thể gửi nước đi. Vui lòng thử lại.'));
      return false;
    }
  }, []);

  const sendReset = useCallback(async () => {
    const roomId = activeRoomIdRef.current;
    const token = tokenRef.current;
    if (!roomId) return false;
    const roomRef = doc(db, ROOM_COLLECTION, roomId);
    const now = Date.now();

    try {
      await runTransaction(db, async (tx) => {
        const snap = await tx.get(roomRef);
        if (!snap.exists()) return;
        const data = snap.data() as FirestoreRoomDoc;
        const myRole = resolveRole(data, token);
        if (myRole !== 'p1' && myRole !== 'p2') return;
        tx.update(roomRef, {
          movesJson: '[]',
          turn: 'p1',
          seq: data.seq + 1,
          resetBy: myRole,
          updatedAt: now,
        });
      });
      return true;
    } catch (err) {
      setError(formatFirestoreError(err, 'Không thể tạo ván mới.'));
      return false;
    }
  }, []);

  const sendChat = useCallback(async (text: string) => {
    const roomId = activeRoomIdRef.current;
    const cleaned = text.trim().slice(0, 140);
    if (!roomId || !cleaned) return false;
    const roomRef = doc(db, ROOM_COLLECTION, roomId);
    const now = Date.now();
    const token = tokenRef.current;
    const senderName = (playerNameRef.current.trim() || 'Khách').slice(0, 28);

    try {
      await runTransaction(db, async (tx) => {
        const snap = await tx.get(roomRef);
        if (!snap.exists()) return;
        const data = snap.data() as FirestoreRoomDoc;
        const chat = safeParseArray<OnlineChatItem>(data.chatJson);
        const item: OnlineChatItem = {
          id: makeFallbackToken(),
          role: resolveRole(data, token),
          name: senderName,
          text: cleaned,
          at: now,
        };
        const nextChat = [...chat.slice(-19), item];
        tx.update(roomRef, {
          chatJson: JSON.stringify(nextChat),
          updatedAt: now,
        });
      });
      return true;
    } catch (err) {
      setError(formatFirestoreError(err, 'Không thể gửi tin nhắn.'));
      return false;
    }
  }, []);

  const inviteUrl = useMemo(() => {
    if (!room) return '';
    try {
      return `${window.location.origin}/games?play=${game}&room=${room.id}`;
    } catch {
      return `/games?play=${game}&room=${room.id}`;
    }
  }, [room, game]);

  const isBothConnected = Boolean(room?.p1 && room?.p2);
  const canMove =
    Boolean(room) &&
    isBothConnected &&
    (role === 'p1' || role === 'p2') &&
    room?.turn === role &&
    status === 'connected';

  return {
    status,
    room,
    roomId: room?.id ?? null,
    role,
    error,
    clearError: () => setError(null),
    playerName,
    setPlayerName,
    createRoom,
    joinRoom,
    leaveRoom,
    sendMove,
    sendReset,
    sendChat,
    inviteUrl,
    isBothConnected,
    canMove,
  };
}
