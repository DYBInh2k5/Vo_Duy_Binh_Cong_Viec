import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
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

interface UseOnlineGameOptions {
  game: OnlineGameType;
  enabled: boolean;
  onSyncState: (room: OnlineRoomSnapshot, resetBy?: 'p1' | 'p2') => void;
  onRemoteMove: (move: unknown, seq: number, turn: 'p1' | 'p2', by: 'p1' | 'p2') => void;
}

const TOKEN_STORAGE_KEY = 'bauhaus_game_player_token';
const NAME_STORAGE_KEY = 'bauhaus_game_player_name';

function makeFallbackToken(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `tok_${Date.now()}_${Math.random().toString(36).slice(2, 12)}`;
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

function getWsUrl(): string {
  const proto = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
  return `${proto}//${window.location.host}/ws/games`;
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

  const wsRef = useRef<WebSocket | null>(null);
  const tokenRef = useRef<string>(getOrCreatePlayerToken());
  const seqRef = useRef<number>(0);
  const activeRoomIdRef = useRef<string | null>(null);
  const pendingActionRef = useRef<Record<string, unknown> | null>(null);
  const autoJoinHandledRef = useRef<boolean>(false);
  const reconnectAttemptRef = useRef<number>(0);
  const reconnectTimerRef = useRef<number | null>(null);
  const pingTimerRef = useRef<number | null>(null);
  const intentionalCloseRef = useRef<boolean>(false);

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

  // Update default name if auth profile loads and user hasn't customized it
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

  const rawSend = useCallback((payload: Record<string, unknown>) => {
    const ws = wsRef.current;
    if (ws && ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify(payload));
      return true;
    }
    return false;
  }, []);

  // Connect & maintain WebSocket lifecycle when `enabled` is true
  useEffect(() => {
    if (!enabled) {
      intentionalCloseRef.current = true;
      if (reconnectTimerRef.current) {
        window.clearTimeout(reconnectTimerRef.current);
        reconnectTimerRef.current = null;
      }
      if (pingTimerRef.current) {
        window.clearInterval(pingTimerRef.current);
        pingTimerRef.current = null;
      }
      if (wsRef.current) {
        if (activeRoomIdRef.current && wsRef.current.readyState === WebSocket.OPEN) {
          try {
            wsRef.current.send(JSON.stringify({ type: 'room:leave' }));
          } catch {
            // Ignore
          }
        }
        wsRef.current.close();
        wsRef.current = null;
      }
      activeRoomIdRef.current = null;
      seqRef.current = 0;
      setRoom(null);
      setRole(null);
      setError(null);
      setStatus('idle');
      return;
    }

    intentionalCloseRef.current = false;

    const connect = (isRetry = false) => {
      if (intentionalCloseRef.current) return;
      setStatus(isRetry ? 'reconnecting' : 'connecting');

      let ws: WebSocket;
      try {
        ws = new WebSocket(getWsUrl());
      } catch {
        setStatus('error');
        setError('Không thể khởi tạo kết nối WebSocket.');
        return;
      }

      wsRef.current = ws;

      ws.onopen = () => {
        if (intentionalCloseRef.current) {
          ws.close();
          return;
        }
        reconnectAttemptRef.current = 0;
        setStatus('connected');
        setError(null);

        // Start heartbeat ping every 25s
        if (pingTimerRef.current) window.clearInterval(pingTimerRef.current);
        pingTimerRef.current = window.setInterval(() => {
          if (ws.readyState === WebSocket.OPEN) {
            ws.send(JSON.stringify({ type: 'ping' }));
          }
        }, 25000);

        // Rejoin active room after reconnect
        if (activeRoomIdRef.current) {
          ws.send(
            JSON.stringify({
              type: 'room:join',
              roomId: activeRoomIdRef.current,
              game,
              name: playerNameRef.current.trim() || 'Khách',
              token: tokenRef.current,
            })
          );
          return;
        }

        // Flush any queued create/join action
        if (pendingActionRef.current) {
          ws.send(JSON.stringify(pendingActionRef.current));
          pendingActionRef.current = null;
          return;
        }

        // Auto-join from URL ?room=CODE once
        if (!autoJoinHandledRef.current) {
          const urlRoom = getInitialRoomCodeFromUrl();
          if (urlRoom) {
            autoJoinHandledRef.current = true;
            ws.send(
              JSON.stringify({
                type: 'room:join',
                roomId: urlRoom,
                game,
                name: playerNameRef.current.trim() || 'Khách',
                token: tokenRef.current,
              })
            );
          }
        }
      };

      ws.onmessage = (event) => {
        let msg: Record<string, unknown>;
        try {
          msg = JSON.parse(String(event.data));
        } catch {
          return;
        }

        const type = String(msg.type || '');
        if (type === 'pong') return;

        if (type === 'room:error') {
          setError(String(msg.message || 'Có lỗi xảy ra với phòng chơi.'));
          return;
        }

        if (type === 'room:joined') {
          const nextRoom = msg.room as OnlineRoomSnapshot;
          const nextRole = msg.role as PlayerRole;
          const nextToken = typeof msg.token === 'string' ? msg.token : tokenRef.current;

          tokenRef.current = nextToken;
          try {
            window.sessionStorage.setItem(TOKEN_STORAGE_KEY, nextToken);
          } catch {
            // Ignore
          }

          activeRoomIdRef.current = nextRoom.id;
          seqRef.current = nextRoom.seq;
          setRoom(nextRoom);
          setRole(nextRole);
          setError(null);
          onSyncStateRef.current(nextRoom);

          // Update URL quietly so refresh keeps player in same room
          try {
            const url = new URL(window.location.href);
            url.searchParams.set('play', game);
            url.searchParams.set('room', nextRoom.id);
            window.history.replaceState({}, '', url.toString());
          } catch {
            // Ignore
          }
          return;
        }

        if (type === 'room:state') {
          const nextRoom = msg.room as OnlineRoomSnapshot;
          const resetBy = msg.resetBy as 'p1' | 'p2' | undefined;
          seqRef.current = nextRoom.seq;
          setRoom(nextRoom);
          // Only trigger full board sync when reset or seq/moves diverged
          onSyncStateRef.current(nextRoom, resetBy);
          return;
        }

        if (type === 'game:moved') {
          const seq = Number(msg.seq);
          const turn = msg.turn as 'p1' | 'p2';
          const by = msg.by as 'p1' | 'p2';
          const move = msg.move;
          if (Number.isFinite(seq)) seqRef.current = seq;
          setRoom((prev) =>
            prev
              ? {
                  ...prev,
                  seq: Number.isFinite(seq) ? seq : prev.seq + 1,
                  turn,
                  moves: [...prev.moves, move],
                }
              : prev
          );
          onRemoteMoveRef.current(move, seq, turn, by);
          return;
        }

        if (type === 'game:chat') {
          const item = msg.item as OnlineChatItem;
          setRoom((prev) =>
            prev ? { ...prev, chat: [...prev.chat.slice(-19), item] } : prev
          );
        }
      };

      ws.onerror = () => {
        setError('Mất kết nối máy chủ trò chơi.');
      };

      ws.onclose = () => {
        if (pingTimerRef.current) {
          window.clearInterval(pingTimerRef.current);
          pingTimerRef.current = null;
        }
        if (intentionalCloseRef.current) return;
        const attempt = Math.min(reconnectAttemptRef.current + 1, 5);
        reconnectAttemptRef.current = attempt;
        const delay = Math.min(1000 * Math.pow(1.6, attempt - 1), 6000);
        setStatus('reconnecting');
        reconnectTimerRef.current = window.setTimeout(() => connect(true), delay);
      };
    };

    connect(false);

    return () => {
      intentionalCloseRef.current = true;
      if (reconnectTimerRef.current) {
        window.clearTimeout(reconnectTimerRef.current);
        reconnectTimerRef.current = null;
      }
      if (pingTimerRef.current) {
        window.clearInterval(pingTimerRef.current);
        pingTimerRef.current = null;
      }
      if (wsRef.current) {
        wsRef.current.close();
        wsRef.current = null;
      }
    };
  }, [enabled, game]);

  const createRoom = useCallback(() => {
    setError(null);
    const payload = {
      type: 'room:create',
      game,
      name: playerNameRef.current.trim() || 'Khách',
      token: tokenRef.current,
    };
    if (!rawSend(payload)) {
      pendingActionRef.current = payload;
    }
  }, [game, rawSend]);

  const joinRoom = useCallback(
    (code: string) => {
      const cleaned = code.trim().toUpperCase();
      if (!cleaned) {
        setError('Vui lòng nhập mã phòng.');
        return;
      }
      setError(null);
      const payload = {
        type: 'room:join',
        roomId: cleaned,
        game,
        name: playerNameRef.current.trim() || 'Khách',
        token: tokenRef.current,
      };
      if (!rawSend(payload)) {
        pendingActionRef.current = payload;
      }
    },
    [game, rawSend]
  );

  const leaveRoom = useCallback(() => {
    rawSend({ type: 'room:leave' });
    activeRoomIdRef.current = null;
    seqRef.current = 0;
    setRoom(null);
    setRole(null);
    setError(null);
    try {
      const url = new URL(window.location.href);
      url.searchParams.delete('room');
      window.history.replaceState({}, '', url.toString());
    } catch {
      // Ignore
    }
  }, [rawSend]);

  const sendMove = useCallback(
    (move: unknown) => {
      if (!activeRoomIdRef.current) return false;
      return rawSend({
        type: 'game:move',
        move,
        seq: seqRef.current,
      });
    },
    [rawSend]
  );

  const sendReset = useCallback(() => {
    if (!activeRoomIdRef.current) return false;
    return rawSend({ type: 'game:reset' });
  }, [rawSend]);

  const sendChat = useCallback(
    (text: string) => {
      const cleaned = text.trim();
      if (!activeRoomIdRef.current || !cleaned) return false;
      return rawSend({ type: 'game:chat', text: cleaned });
    },
    [rawSend]
  );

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
