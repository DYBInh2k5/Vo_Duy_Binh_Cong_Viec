import React, { useState } from 'react';
import {
  Copy,
  Check,
  Link2,
  LogOut,
  Plus,
  Send,
  Wifi,
  WifiOff,
  Users,
  Eye,
  AlertCircle,
} from 'lucide-react';
import type {
  ConnectionStatus,
  OnlineRoomSnapshot,
  PlayerRole,
} from '../../hooks/useOnlineGame';

interface OnlineRoomPanelProps {
  status: ConnectionStatus;
  room: OnlineRoomSnapshot | null;
  role: PlayerRole | null;
  error: string | null;
  playerName: string;
  onPlayerNameChange: (name: string) => void;
  onCreateRoom: () => void;
  onJoinRoom: (code: string) => void;
  onLeaveRoom: () => void;
  onSendChat: (text: string) => void;
  inviteUrl: string;
  p1Label: string;
  p2Label: string;
  p1AccentClass?: string;
  p2AccentClass?: string;
}

const QUICK_REACTS = ['👍', 'GG!', '🔥', '😅', 'Hay quá!'];

export const OnlineRoomPanel: React.FC<OnlineRoomPanelProps> = ({
  status,
  room,
  role,
  error,
  playerName,
  onPlayerNameChange,
  onCreateRoom,
  onJoinRoom,
  onLeaveRoom,
  onSendChat,
  inviteUrl,
  p1Label,
  p2Label,
  p1AccentClass = 'bg-white text-black',
  p2AccentClass = 'bg-black text-white',
}) => {
  const [joinCode, setJoinCode] = useState('');
  const [chatInput, setChatInput] = useState('');
  const [copiedMode, setCopiedMode] = useState<'code' | 'link' | null>(null);

  const copyText = async (value: string, mode: 'code' | 'link') => {
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      // Fallback for restricted WebViews
      const el = document.createElement('textarea');
      el.value = value;
      el.style.position = 'fixed';
      el.style.opacity = '0';
      document.body.appendChild(el);
      el.focus();
      el.select();
      try {
        document.execCommand('copy');
      } catch {
        // Ignore
      }
      document.body.removeChild(el);
    }
    setCopiedMode(mode);
    window.setTimeout(() => setCopiedMode(null), 1800);
  };

  const handleJoinSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onJoinRoom(joinCode);
  };

  const handleChatSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim()) return;
    onSendChat(chatInput);
    setChatInput('');
  };

  return (
    <div className="border-4 border-black dark:border-white bg-white dark:bg-[#1C1B1B] p-4 hard-shadow space-y-4 text-black dark:text-white">
      {/* Header status */}
      <div className="flex items-center justify-between gap-2 pb-3 border-b-2 border-black/15 dark:border-white/15">
        <div className="flex items-center gap-1.5 font-black uppercase text-xs tracking-wider">
          {status === 'connected' ? (
            <Wifi size={14} className="text-green-600 dark:text-green-400" />
          ) : (
            <WifiOff size={14} className="text-bauhaus-red" />
          )}
          <span>
            {status === 'connected'
              ? 'ĐÃ KẾT NỐI TRỰC TUYẾN'
              : status === 'reconnecting'
              ? 'ĐANG KẾT NỐI LẠI...'
              : status === 'connecting'
              ? 'ĐANG KẾT NỐI...'
              : 'OFFLINE'}
          </span>
        </div>
        {role && (
          <span className="px-2 py-0.5 border border-black dark:border-white bg-bauhaus-yellow text-black text-[10px] font-black uppercase">
            {role === 'p1' ? p1Label : role === 'p2' ? p2Label : 'KHÁN GIẢ'}
          </span>
        )}
      </div>

      {/* Error Banner */}
      {error && (
        <div className="border-2 border-black bg-bauhaus-red text-white px-3 py-2 text-xs font-bold flex items-start gap-2">
          <AlertCircle size={14} className="shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {!room ? (
        /* Lobby: Create or Join Room */
        <div className="space-y-3">
          <div>
            <label className="block text-[10px] font-black uppercase tracking-widest opacity-70 mb-1">
              Tên hiển thị
            </label>
            <input
              type="text"
              value={playerName}
              onChange={(e) => onPlayerNameChange(e.target.value)}
              maxLength={28}
              placeholder="Nhập tên của bạn..."
              className="w-full px-3 py-2 border-2 border-black dark:border-white bg-bauhaus-off-white dark:bg-stone-900 font-bold text-xs focus:outline-none focus:bg-bauhaus-yellow/20"
            />
          </div>

          <button
            type="button"
            onClick={onCreateRoom}
            disabled={status === 'connecting'}
            className="w-full py-2.5 px-4 border-2 border-black dark:border-white bg-bauhaus-red text-white font-black uppercase text-xs flex items-center justify-center gap-1.5 hover:bg-black hover:text-bauhaus-yellow disabled:opacity-50 cursor-pointer bauhaus-press"
          >
            <Plus size={15} /> Tạo phòng mới
          </button>

          <form onSubmit={handleJoinSubmit} className="pt-2 border-t-2 border-black/15 dark:border-white/15 space-y-2">
            <label className="block text-[10px] font-black uppercase tracking-widest opacity-70">
              Hoặc vào bằng mã phòng
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={joinCode}
                onChange={(e) => setJoinCode(e.target.value.toUpperCase().slice(0, 8))}
                placeholder="VD: AB12CD"
                className="flex-1 min-w-0 px-3 py-2 border-2 border-black dark:border-white bg-bauhaus-off-white dark:bg-stone-900 font-mono font-black uppercase text-xs tracking-widest focus:outline-none"
              />
              <button
                type="submit"
                disabled={joinCode.trim().length < 4}
                className="px-4 py-2 border-2 border-black dark:border-white bg-bauhaus-blue text-white font-black uppercase text-xs hover:bg-black hover:text-bauhaus-yellow disabled:opacity-40 cursor-pointer shrink-0"
              >
                Vào
              </button>
            </div>
          </form>
        </div>
      ) : (
        /* Active Room View */
        <div className="space-y-3">
          {/* Room Code + Share Controls */}
          <div className="border-2 border-black dark:border-white bg-bauhaus-yellow text-black p-3 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <div>
                <div className="text-[9px] font-black uppercase tracking-widest opacity-70">
                  MÃ PHÒNG
                </div>
                <div className="font-mono text-2xl font-black tracking-[0.18em] leading-none">
                  {room.id}
                </div>
              </div>
              <button
                type="button"
                onClick={onLeaveRoom}
                className="p-2 border-2 border-black bg-white text-black hover:bg-bauhaus-red hover:text-white cursor-pointer"
                title="Rời phòng"
              >
                <LogOut size={14} />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              <button
                type="button"
                onClick={() => copyText(room.id, 'code')}
                className="py-1.5 px-2 border-2 border-black bg-white text-black font-black uppercase text-[10px] flex items-center justify-center gap-1 hover:bg-black hover:text-white cursor-pointer"
              >
                {copiedMode === 'code' ? <Check size={12} /> : <Copy size={12} />}
                {copiedMode === 'code' ? 'Đã copy!' : 'Copy mã'}
              </button>
              <button
                type="button"
                onClick={() => copyText(inviteUrl, 'link')}
                className="py-1.5 px-2 border-2 border-black bg-bauhaus-blue text-white font-black uppercase text-[10px] flex items-center justify-center gap-1 hover:bg-black cursor-pointer"
              >
                {copiedMode === 'link' ? <Check size={12} /> : <Link2 size={12} />}
                {copiedMode === 'link' ? 'Đã copy!' : 'Link mời'}
              </button>
            </div>
          </div>

          {/* Player Seats */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-[10px] font-black uppercase tracking-widest opacity-70">
              <span className="flex items-center gap-1">
                <Users size={11} /> Người chơi
              </span>
              {room.spectatorCount > 0 && (
                <span className="flex items-center gap-1">
                  <Eye size={11} /> {room.spectatorCount} xem
                </span>
              )}
            </div>

            {[
              { seatKey: 'p1' as const, label: p1Label, seat: room.p1, accent: p1AccentClass },
              { seatKey: 'p2' as const, label: p2Label, seat: room.p2, accent: p2AccentClass },
            ].map(({ seatKey, label, seat, accent }) => {
              const isTurn = room.turn === seatKey && Boolean(room.p1 && room.p2);
              const isMe = role === seatKey;
              return (
                <div
                  key={seatKey}
                  className={`flex items-center justify-between gap-2 px-2.5 py-2 border-2 ${
                    isTurn
                      ? 'border-bauhaus-red bg-bauhaus-red/10'
                      : 'border-black/25 dark:border-white/25'
                  }`}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className={`px-1.5 py-0.5 border border-black text-[9px] font-black uppercase shrink-0 ${accent}`}
                    >
                      {label}
                    </span>
                    <span className="font-bold text-xs truncate">
                      {seat ? seat.name : 'Đang chờ đối thủ...'}
                      {isMe ? ' (Bạn)' : ''}
                    </span>
                  </div>
                  <span
                    className={`w-2.5 h-2.5 rounded-full border border-black shrink-0 ${
                      seat?.connected ? 'bg-green-500' : 'bg-stone-400'
                    }`}
                    title={seat?.connected ? 'Trực tuyến' : 'Ngoại tuyến'}
                  />
                </div>
              );
            })}
          </div>

          {!room.p2 && (
            <div className="border-2 border-dashed border-black/40 dark:border-white/40 px-3 py-2 text-[11px] font-bold text-center opacity-85">
              Gửi <strong>Link mời</strong> hoặc mã <strong>{room.id}</strong> cho bạn bè để bắt đầu!
            </div>
          )}

          {/* Quick Chat */}
          <div className="pt-2 border-t-2 border-black/15 dark:border-white/15 space-y-2">
            <div className="flex flex-wrap gap-1">
              {QUICK_REACTS.map((react) => (
                <button
                  key={react}
                  type="button"
                  onClick={() => onSendChat(react)}
                  className="px-2 py-0.5 border border-black dark:border-white/60 bg-bauhaus-off-white dark:bg-stone-800 text-[10px] font-black hover:bg-bauhaus-yellow hover:text-black cursor-pointer"
                >
                  {react}
                </button>
              ))}
            </div>

            {room.chat.length > 0 && (
              <div className="max-h-28 overflow-y-auto space-y-1 pr-1 text-[11px]">
                {room.chat.slice(-12).map((item) => (
                  <div key={item.id} className="leading-snug">
                    <span className="font-black uppercase text-[10px] text-bauhaus-blue dark:text-bauhaus-yellow mr-1">
                      {item.name}:
                    </span>
                    <span className="font-medium break-words">{item.text}</span>
                  </div>
                ))}
              </div>
            )}

            <form onSubmit={handleChatSubmit} className="flex gap-1.5">
              <input
                type="text"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value.slice(0, 140))}
                placeholder="Nhắn nhanh..."
                className="flex-1 min-w-0 px-2.5 py-1.5 border-2 border-black dark:border-white bg-bauhaus-off-white dark:bg-stone-900 text-xs font-medium focus:outline-none"
              />
              <button
                type="submit"
                disabled={!chatInput.trim()}
                className="px-2.5 py-1.5 border-2 border-black dark:border-white bg-black text-white hover:bg-bauhaus-red disabled:opacity-40 cursor-pointer shrink-0"
                title="Gửi"
              >
                <Send size={13} />
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
