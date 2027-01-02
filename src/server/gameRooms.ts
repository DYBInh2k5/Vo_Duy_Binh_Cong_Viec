import crypto from 'crypto';
import type { WebSocket, WebSocketServer } from 'ws';

export type OnlineGameType = 'chess' | 'xiangqi' | 'caro';
export type PlayerRole = 'p1' | 'p2' | 'spectator';

interface PlayerSeat {
  token: string;
  name: string;
  connected: boolean;
  ws: WebSocket | null;
}

interface ChatItem {
  id: string;
  role: PlayerRole;
  name: string;
  text: string;
  at: number;
}

interface GameRoom {
  id: string;
  game: OnlineGameType;
  moves: unknown[];
  turn: 'p1' | 'p2';
  seq: number;
  p1: PlayerSeat | null;
  p2: PlayerSeat | null;
  spectators: Map<string, { ws: WebSocket; name: string }>;
  chat: ChatItem[];
  updatedAt: number;
}

interface ClientMeta {
  clientId: string;
  token: string;
  name: string;
  roomId: string | null;
  role: PlayerRole | null;
}

const VALID_GAMES = new Set<OnlineGameType>(['chess', 'xiangqi', 'caro']);
const ROOM_TTL_MS = 2 * 60 * 60 * 1000;
const rooms = new Map<string, GameRoom>();

function makeRoomCode(): string {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 6; i++) {
    code += alphabet[Math.floor(Math.random() * alphabet.length)];
  }
  return rooms.has(code) ? makeRoomCode() : code;
}

function sanitizeName(raw: unknown): string {
  if (typeof raw !== 'string') return 'Player';
  const cleaned = raw.trim().slice(0, 28);
  return cleaned || 'Player';
}

function sanitizeText(raw: unknown): string {
  if (typeof raw !== 'string') return '';
  return raw.trim().slice(0, 140);
}

function serializeRoom(room: GameRoom) {
  return {
    id: room.id,
    game: room.game,
    moves: room.moves,
    turn: room.turn,
    seq: room.seq,
    p1: room.p1 ? { name: room.p1.name, connected: room.p1.connected } : null,
    p2: room.p2 ? { name: room.p2.name, connected: room.p2.connected } : null,
    spectatorCount: room.spectators.size,
    chat: room.chat.slice(-20),
  };
}

function safeSend(ws: WebSocket | null, payload: unknown) {
  if (!ws || ws.readyState !== 1) return;
  try {
    ws.send(JSON.stringify(payload));
  } catch {
    // Ignore closed socket write errors
  }
}

function broadcastRoom(room: GameRoom, payload: unknown) {
  safeSend(room.p1?.ws || null, payload);
  safeSend(room.p2?.ws || null, payload);
  room.spectators.forEach((s) => safeSend(s.ws, payload));
}

function cleanupStaleRooms() {
  const now = Date.now();
  rooms.forEach((room, id) => {
    const active =
      Boolean(room.p1?.connected) || Boolean(room.p2?.connected) || room.spectators.size > 0;
    if (!active && now - room.updatedAt > ROOM_TTL_MS) {
      rooms.delete(id);
    }
  });
}

function detachClient(meta: ClientMeta, ws: WebSocket) {
  if (!meta.roomId) return;
  const room = rooms.get(meta.roomId);
  if (!room) {
    meta.roomId = null;
    meta.role = null;
    return;
  }

  if (meta.role === 'p1' && room.p1?.ws === ws) {
    room.p1.connected = false;
    room.p1.ws = null;
  } else if (meta.role === 'p2' && room.p2?.ws === ws) {
    room.p2.connected = false;
    room.p2.ws = null;
  } else if (meta.role === 'spectator') {
    room.spectators.delete(meta.clientId);
  }

  room.updatedAt = Date.now();
  broadcastRoom(room, { type: 'room:state', room: serializeRoom(room) });
  meta.roomId = null;
  meta.role = null;
}

export function setupGameWebSocketServer(wss: WebSocketServer) {
  const cleanupTimer = setInterval(cleanupStaleRooms, 10 * 60 * 1000);
  if (typeof cleanupTimer.unref === 'function') cleanupTimer.unref();

  wss.on('connection', (ws: WebSocket) => {
    const meta: ClientMeta = {
      clientId: crypto.randomUUID(),
      token: '',
      name: 'Player',
      roomId: null,
      role: null,
    };

    ws.on('message', (raw) => {
      let msg: Record<string, unknown>;
      try {
        msg = JSON.parse(raw.toString());
      } catch {
        safeSend(ws, { type: 'room:error', message: 'Invalid JSON payload' });
        return;
      }

      const type = String(msg.type || '');

      if (type === 'ping') {
        safeSend(ws, { type: 'pong' });
        return;
      }

      if (type === 'room:create') {
        const game = String(msg.game || '') as OnlineGameType;
        if (!VALID_GAMES.has(game)) {
          safeSend(ws, { type: 'room:error', message: 'Trò chơi không hỗ trợ trực tuyến.' });
          return;
        }
        detachClient(meta, ws);

        const token = typeof msg.token === 'string' && msg.token.length >= 8 ? msg.token.slice(0, 64) : crypto.randomUUID();
        const name = sanitizeName(msg.name);
        const roomId = makeRoomCode();

        const room: GameRoom = {
          id: roomId,
          game,
          moves: [],
          turn: 'p1',
          seq: 0,
          p1: { token, name, connected: true, ws },
          p2: null,
          spectators: new Map(),
          chat: [],
          updatedAt: Date.now(),
        };
        rooms.set(roomId, room);

        meta.token = token;
        meta.name = name;
        meta.roomId = roomId;
        meta.role = 'p1';

        safeSend(ws, {
          type: 'room:joined',
          roomId,
          role: 'p1',
          token,
          room: serializeRoom(room),
        });
        return;
      }

      if (type === 'room:join') {
        const roomId = String(msg.roomId || '').trim().toUpperCase();
        const game = String(msg.game || '') as OnlineGameType;
        const room = rooms.get(roomId);
        if (!room) {
          safeSend(ws, { type: 'room:error', message: `Không tìm thấy phòng "${roomId}".` });
          return;
        }
        if (VALID_GAMES.has(game) && room.game !== game) {
          safeSend(ws, { type: 'room:error', message: `Mã phòng này thuộc game ${room.game.toUpperCase()}.` });
          return;
        }

        detachClient(meta, ws);

        const token = typeof msg.token === 'string' && msg.token.length >= 8 ? msg.token.slice(0, 64) : crypto.randomUUID();
        const name = sanitizeName(msg.name);
        let role: PlayerRole = 'spectator';

        if (room.p1 && room.p1.token === token) {
          room.p1.connected = true;
          room.p1.ws = ws;
          room.p1.name = name;
          role = 'p1';
        } else if (room.p2 && room.p2.token === token) {
          room.p2.connected = true;
          room.p2.ws = ws;
          room.p2.name = name;
          role = 'p2';
        } else if (!room.p1) {
          room.p1 = { token, name, connected: true, ws };
          role = 'p1';
        } else if (!room.p2) {
          room.p2 = { token, name, connected: true, ws };
          role = 'p2';
        } else {
          room.spectators.set(meta.clientId, { ws, name });
          role = 'spectator';
        }

        room.updatedAt = Date.now();
        meta.token = token;
        meta.name = name;
        meta.roomId = roomId;
        meta.role = role;

        safeSend(ws, {
          type: 'room:joined',
          roomId,
          role,
          token,
          room: serializeRoom(room),
        });
        broadcastRoom(room, { type: 'room:state', room: serializeRoom(room) });
        return;
      }

      if (type === 'room:leave') {
        detachClient(meta, ws);
        return;
      }

      if (type === 'game:move') {
        if (!meta.roomId) return;
        const room = rooms.get(meta.roomId);
        if (!room) return;
        if (meta.role !== 'p1' && meta.role !== 'p2') {
          safeSend(ws, { type: 'room:error', message: 'Bạn đang ở chế độ khán giả.' });
          return;
        }
        if (room.turn !== meta.role) {
          safeSend(ws, { type: 'room:error', message: 'Chưa đến lượt của bạn!' });
          return;
        }
        if (!room.p1 || !room.p2) {
          safeSend(ws, { type: 'room:error', message: 'Đang chờ đối thủ vào phòng...' });
          return;
        }

        const expectedSeq = Number(msg.seq);
        if (Number.isFinite(expectedSeq) && expectedSeq !== room.seq) {
          // Idempotent resync on race/retry
          safeSend(ws, { type: 'room:state', room: serializeRoom(room) });
          return;
        }

        room.moves.push(msg.move);
        room.seq += 1;
        room.turn = room.turn === 'p1' ? 'p2' : 'p1';
        room.updatedAt = Date.now();

        broadcastRoom(room, {
          type: 'game:moved',
          seq: room.seq,
          move: msg.move,
          turn: room.turn,
          by: meta.role,
        });
        return;
      }

      if (type === 'game:reset') {
        if (!meta.roomId) return;
        const room = rooms.get(meta.roomId);
        if (!room || (meta.role !== 'p1' && meta.role !== 'p2')) return;

        room.moves = [];
        room.turn = 'p1';
        room.seq += 1;
        room.updatedAt = Date.now();

        broadcastRoom(room, {
          type: 'room:state',
          room: serializeRoom(room),
          resetBy: meta.role,
        });
        return;
      }

      if (type === 'game:chat') {
        if (!meta.roomId) return;
        const room = rooms.get(meta.roomId);
        if (!room) return;
        const text = sanitizeText(msg.text);
        if (!text) return;

        const item: ChatItem = {
          id: crypto.randomUUID(),
          role: meta.role || 'spectator',
          name: meta.name,
          text,
          at: Date.now(),
        };
        room.chat = [...room.chat.slice(-19), item];
        room.updatedAt = Date.now();
        broadcastRoom(room, { type: 'game:chat', item });
      }
    });

    ws.on('close', () => {
      detachClient(meta, ws);
    });
  });
}
