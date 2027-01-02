import React, { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowLeft, Gamepad2, Box, Sparkles } from 'lucide-react';
import { useSEO } from '../hooks/useSEO';
import { ChessGame } from '../components/games/ChessGame';
import { XiangqiGame } from '../components/games/XiangqiGame';
import { GomokuGame } from '../components/games/GomokuGame';
import { Game2048 } from '../components/games/Game2048';
import { MinesweeperGame } from '../components/games/MinesweeperGame';
import { SnakeGame } from '../components/games/SnakeGame';
import { TetrisGame } from '../components/games/TetrisGame';
import { MemoryGame } from '../components/games/MemoryGame';

type GameId = 'chess' | 'xiangqi' | 'caro' | '2048' | 'minesweeper' | 'snake' | 'tetris' | 'memory';
type Category = 'ALL' | 'BOARD' | 'ARCADE' | 'PUZZLE';

interface GameMeta {
  id: GameId;
  title: string;
  english: string;
  symbol: string;
  category: Exclude<Category, 'ALL'>;
  mode: string;
  desc: string;
  accent: string;
}

const GAMES: GameMeta[] = [
  {
    id: 'chess',
    title: 'Cờ Vua',
    english: 'Chess',
    symbol: '♔',
    category: 'BOARD',
    mode: 'ONLINE / AI',
    desc: 'Luật chuẩn quốc tế: nhập thành, phong hậu, chiếu hết, lịch sử nước đi, AI & đối đầu Online.',
    accent: 'bg-bauhaus-blue text-white',
  },
  {
    id: 'xiangqi',
    title: 'Cờ Tướng',
    english: 'Xiangqi',
    symbol: '帥',
    category: 'BOARD',
    mode: 'ONLINE / AI',
    desc: 'Bàn 9×10 đầy đủ cản mã, tắc mắt tượng, pháo qua ngòi, lộ mặt tướng, AI & đối đầu Online.',
    accent: 'bg-bauhaus-red text-white',
  },
  {
    id: 'caro',
    title: 'Cờ Caro 15×15',
    english: 'Gomoku',
    symbol: '✕○',
    category: 'BOARD',
    mode: 'ONLINE / AI',
    desc: 'Xếp đủ 5 quân liên tiếp để thắng. Hỗ trợ đánh với AI, 2 người cùng máy & phòng Online.',
    accent: 'bg-bauhaus-yellow text-black',
  },
  {
    id: 'tetris',
    title: 'Xếp Hình',
    english: 'Tetris',
    symbol: '▤',
    category: 'ARCADE',
    mode: 'SOLO',
    desc: '7 khối cổ điển, bóng rơi dự đoán (ghost piece), thả thẳng bằng Space & tăng cấp độ.',
    accent: 'bg-bauhaus-blue text-white',
  },
  {
    id: 'snake',
    title: 'Rắn Săn Mồi',
    english: 'Snake',
    symbol: '◈',
    category: 'ARCADE',
    mode: 'SOLO',
    desc: 'Lưới 18×18 tốc độ tăng dần theo điểm số, hỗ trợ phím mũi tên, WASD & D-pad cảm ứng.',
    accent: 'bg-bauhaus-red text-white',
  },
  {
    id: '2048',
    title: '2048 Bauhaus',
    english: 'Merge Puzzle',
    symbol: '2⁴',
    category: 'PUZZLE',
    mode: 'SOLO',
    desc: 'Trượt và ghép các ô số cùng màu lên 2048, hỗ trợ vuốt màn hình & hoàn tác 1 bước.',
    accent: 'bg-bauhaus-yellow text-black',
  },
  {
    id: 'minesweeper',
    title: 'Dò Mìn',
    english: 'Minesweeper',
    symbol: '✸',
    category: 'PUZZLE',
    mode: '3 CẤP ĐỘ',
    desc: 'An toàn lượt đầu, mở vùng trống tự động, chế độ cắm cờ cho điện thoại & lưu kỷ lục thời gian.',
    accent: 'bg-black text-bauhaus-yellow',
  },
  {
    id: 'memory',
    title: 'Lật Thẻ Trí Nhớ',
    english: 'Memory Match',
    symbol: '?',
    category: 'PUZZLE',
    mode: '4×4 / 6×4',
    desc: 'Tìm cặp biểu tượng Bauhaus giống nhau với số lượt lật ít nhất & lưu kỷ lục cá nhân.',
    accent: 'bg-bauhaus-blue text-white',
  },
];

const CATS: Array<{ id: Category; label: string }> = [
  { id: 'ALL', label: 'Tất cả (8)' },
  { id: 'BOARD', label: 'Cờ bàn' },
  { id: 'ARCADE', label: 'Arcade' },
  { id: 'PUZZLE', label: 'Giải đố' },
];

const GamesLab: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialPlay = searchParams.get('play') as GameId | null;
  const isValid = (id: string | null): id is GameId =>
    Boolean(id && GAMES.some((g) => g.id === id));

  const [activeGame, setActiveGame] = useState<GameId | null>(isValid(initialPlay) ? initialPlay : null);
  const [category, setCategory] = useState<Category>('ALL');

  useEffect(() => {
    const param = searchParams.get('play');
    if (isValid(param)) {
      setActiveGame(param);
    } else if (!param) {
      setActiveGame(null);
    }
  }, [searchParams]);

  useSEO({
    title: 'Bauhaus Games Lab — Chess, Xiangqi & Arcade',
    description:
      'Play Bauhaus-styled Chess (Cờ Vua), Xiangqi (Cờ Tướng), Caro 15x15, 2048, Minesweeper, Snake, Tetris, and Memory Match directly in the browser.',
  });

  const openGame = (id: GameId) => {
    setActiveGame(id);
    setSearchParams({ play: id });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const closeGame = () => {
    setActiveGame(null);
    setSearchParams({});
  };

  const filtered = category === 'ALL' ? GAMES : GAMES.filter((g) => g.category === category);
  const currentMeta = activeGame ? GAMES.find((g) => g.id === activeGame) : null;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 sm:pt-14 pb-24">
      {activeGame && currentMeta ? (
        /* Active Game Stage */
        <div>
          <div className="flex flex-wrap items-center justify-between gap-4 mb-6 pb-5 border-b-4 border-black dark:border-white">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={closeGame}
                className="border-4 border-black dark:border-white bg-white dark:bg-[#1C1B1B] text-black dark:text-white px-4 py-2 font-black uppercase text-xs flex items-center gap-1.5 hard-shadow bauhaus-press cursor-pointer"
              >
                <ArrowLeft size={15} /> Quay lại Hub
              </button>
              <div>
                <h1 className="text-3xl sm:text-4xl font-black uppercase tracking-tighter text-black dark:text-white leading-none">
                  {currentMeta.title}
                </h1>
                <p className="text-[11px] font-bold uppercase tracking-widest text-bauhaus-blue dark:text-bauhaus-yellow mt-0.5">
                  {currentMeta.english} · {currentMeta.mode}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {GAMES.map((g) => (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => openGame(g.id)}
                  className={`px-2.5 py-1.5 border-2 border-black dark:border-white font-black uppercase text-[10px] cursor-pointer transition-colors ${
                    activeGame === g.id
                      ? 'bg-bauhaus-red text-white'
                      : 'bg-white dark:bg-[#1C1B1B] text-black dark:text-white hover:bg-bauhaus-yellow hover:text-black'
                  }`}
                >
                  {g.title}
                </button>
              ))}
            </div>
          </div>

          <div className="py-2">
            {activeGame === 'chess' && <ChessGame />}
            {activeGame === 'xiangqi' && <XiangqiGame />}
            {activeGame === 'caro' && <GomokuGame />}
            {activeGame === '2048' && <Game2048 />}
            {activeGame === 'minesweeper' && <MinesweeperGame />}
            {activeGame === 'snake' && <SnakeGame />}
            {activeGame === 'tetris' && <TetrisGame />}
            {activeGame === 'memory' && <MemoryGame />}
          </div>
        </div>
      ) : (
        /* Arcade Hub Directory */
        <div>
          <header className="mb-10">
            <div className="inline-flex items-center gap-2 border-2 border-black dark:border-white bg-bauhaus-yellow text-black px-3 py-1 font-black uppercase text-xs tracking-widest mb-4 hard-shadow">
              <Gamepad2 size={14} /> INTERACTIVE ARCADE LABS
            </div>
            <h1 className="text-5xl sm:text-7xl md:text-8xl font-black uppercase tracking-[-0.04em] leading-[0.88] text-black dark:text-white mb-4">
              BAUHAUS <span className="text-bauhaus-red">GAMES</span>
            </h1>
            <p className="text-base sm:text-lg font-medium max-w-2xl text-black/75 dark:text-white/75">
              Bộ sưu tập trò chơi tương tác chạy trực tiếp trên trình duyệt — gồm Cờ Vua, Cờ Tướng,
              Caro 15×15 (hỗ trợ đối đầu Online trực tuyến qua mã phòng, AI hoặc 2 người cùng máy),
              2048, Dò Mìn, Rắn Săn Mồi, Xếp Hình &amp; Lật Thẻ.
            </p>
          </header>

          {/* Filter Pills */}
          <div className="flex flex-wrap gap-2 mb-8">
            {CATS.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setCategory(cat.id)}
                className={`px-5 py-2.5 border-2 sm:border-4 border-black dark:border-white font-black uppercase text-xs sm:text-sm hard-shadow bauhaus-press cursor-pointer ${
                  category === cat.id
                    ? 'bg-bauhaus-red text-white'
                    : 'bg-white dark:bg-[#1C1B1B] text-black dark:text-white hover:bg-bauhaus-yellow hover:text-black'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          {/* Games Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-14">
            {filtered.map((game) => (
              <button
                key={game.id}
                type="button"
                onClick={() => openGame(game.id)}
                className="text-left border-4 border-black dark:border-white bg-white dark:bg-[#1C1B1B] hard-shadow bauhaus-press flex flex-col overflow-hidden group cursor-pointer"
              >
                <div
                  className={`h-32 border-b-4 border-black dark:border-white flex items-center justify-between px-5 ${game.accent}`}
                >
                  <span className="text-6xl font-black leading-none select-none">
                    {game.symbol}
                  </span>
                  <span className="text-[10px] font-black uppercase px-2 py-0.5 bg-white text-black border-2 border-black self-start mt-4">
                    {game.mode}
                  </span>
                </div>
                <div className="p-5 flex flex-col flex-grow">
                  <div className="text-[10px] font-black uppercase tracking-widest text-black/50 dark:text-white/50">
                    {game.english}
                  </div>
                  <h2 className="text-2xl font-black uppercase tracking-tight text-black dark:text-white group-hover:text-bauhaus-red dark:group-hover:text-bauhaus-yellow transition-colors mt-0.5">
                    {game.title}
                  </h2>
                  <p className="text-xs font-medium text-black/75 dark:text-white/75 leading-relaxed mt-2 flex-grow">
                    {game.desc}
                  </p>
                  <div className="mt-4 pt-3 border-t-2 border-black/15 dark:border-white/15 font-black uppercase text-xs text-bauhaus-blue dark:text-bauhaus-yellow">
                    Chơi ngay →
                  </div>
                </div>
              </button>
            ))}
          </div>

          {/* Related 3D & Creative Labs */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Link
              to="/rubik"
              className="border-4 border-black dark:border-white bg-bauhaus-yellow text-black p-6 hard-shadow bauhaus-press flex items-center justify-between gap-4"
            >
              <div>
                <div className="text-[10px] font-black uppercase tracking-widest opacity-70">3D LAB</div>
                <h3 className="text-3xl font-black uppercase tracking-tighter">Khối Rubik 3D</h3>
                <p className="text-xs font-bold mt-1">Xoay khối tương tác WebGL &amp; tùy chỉnh 6 mặt màu.</p>
              </div>
              <Box size={48} className="shrink-0" />
            </Link>
            <Link
              to="/playground"
              className="border-4 border-black dark:border-white bg-bauhaus-blue text-white p-6 hard-shadow bauhaus-press flex items-center justify-between gap-4"
            >
              <div>
                <div className="text-[10px] font-black uppercase tracking-widest text-bauhaus-yellow">CREATIVE LAB</div>
                <h3 className="text-3xl font-black uppercase tracking-tighter">Bauhaus Playground</h3>
                <p className="text-xs font-bold mt-1 opacity-90">Ghép hình khối nghệ thuật &amp; thử nghiệm sáng tạo AI.</p>
              </div>
              <Sparkles size={48} className="shrink-0 text-bauhaus-yellow" />
            </Link>
          </div>
        </div>
      )}
    </div>
  );
};

export default GamesLab;
