import React, { useState, useEffect } from 'react';
import {
  RotateCcw,
  Cpu,
  Flame,
  Zap,
  Anchor,
  Compass,
  Layers,
  Terminal,
  Sparkles,
  Rocket,
  Shield,
  Music,
  Code2,
  Trophy,
} from 'lucide-react';
import { playSound } from '../../lib/audio';
import { readGameStat, writeGameStat } from './storage';

const ICON_SET = [
  { id: 'cpu', Icon: Cpu, color: 'bg-bauhaus-red text-white' },
  { id: 'flame', Icon: Flame, color: 'bg-bauhaus-yellow text-black' },
  { id: 'zap', Icon: Zap, color: 'bg-bauhaus-blue text-white' },
  { id: 'anchor', Icon: Anchor, color: 'bg-black text-white' },
  { id: 'compass', Icon: Compass, color: 'bg-bauhaus-red text-white' },
  { id: 'layers', Icon: Layers, color: 'bg-bauhaus-blue text-white' },
  { id: 'terminal', Icon: Terminal, color: 'bg-bauhaus-yellow text-black' },
  { id: 'sparkles', Icon: Sparkles, color: 'bg-black text-bauhaus-yellow' },
  { id: 'rocket', Icon: Rocket, color: 'bg-bauhaus-red text-white' },
  { id: 'shield', Icon: Shield, color: 'bg-bauhaus-blue text-white' },
  { id: 'music', Icon: Music, color: 'bg-bauhaus-yellow text-black' },
  { id: 'code', Icon: Code2, color: 'bg-black text-white' },
];

interface Card {
  uid: number;
  pairId: string;
  Icon: React.ComponentType<{ size?: number }>;
  color: string;
  matched: boolean;
}

function buildDeck(pairCount: number): Card[] {
  const chosen = ICON_SET.slice(0, pairCount);
  const doubled = [...chosen, ...chosen].map((item, idx) => ({
    uid: idx,
    pairId: item.id,
    Icon: item.Icon,
    color: item.color,
    matched: false,
  }));
  for (let i = doubled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [doubled[i], doubled[j]] = [doubled[j], doubled[i]];
  }
  return doubled;
}

export const MemoryGame: React.FC = () => {
  const [pairs, setPairs] = useState<8 | 12>(8);
  const [cards, setCards] = useState<Card[]>(() => buildDeck(8));
  const [flipped, setFlipped] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);
  const [locked, setLocked] = useState(false);
  const [bestMoves, setBestMoves] = useState<Record<string, number>>(() =>
    readGameStat('memory_best', {})
  );

  const allMatched = cards.length > 0 && cards.every((c) => c.matched);

  useEffect(() => {
    if (allMatched && moves > 0) {
      const key = String(pairs);
      if (!bestMoves[key] || moves < bestMoves[key]) {
        const next = { ...bestMoves, [key]: moves };
        setBestMoves(next);
        writeGameStat('memory_best', next);
      }
      playSound('success');
    }
  }, [allMatched, moves, pairs, bestMoves]);

  const reset = (nextPairs: 8 | 12 = pairs) => {
    setPairs(nextPairs);
    setCards(buildDeck(nextPairs));
    setFlipped([]);
    setMoves(0);
    setLocked(false);
  };

  const handleFlip = (idx: number) => {
    if (locked || flipped.includes(idx) || cards[idx].matched) return;
    playSound('click');
    const nextFlip = [...flipped, idx];
    setFlipped(nextFlip);

    if (nextFlip.length === 2) {
      setMoves((m) => m + 1);
      const [a, b] = nextFlip;
      if (cards[a].pairId === cards[b].pairId) {
        setCards((prev) =>
          prev.map((c, i) => (i === a || i === b ? { ...c, matched: true } : c))
        );
        setFlipped([]);
        playSound('node');
      } else {
        setLocked(true);
        window.setTimeout(() => {
          setFlipped([]);
          setLocked(false);
        }, 650);
      }
    }
  };

  return (
    <div className="max-w-2xl mx-auto flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => reset(8)}
            className={`px-4 py-2 border-2 border-black dark:border-white font-black uppercase text-xs cursor-pointer ${
              pairs === 8 ? 'bg-bauhaus-blue text-white' : 'bg-white dark:bg-[#1C1B1B] text-black dark:text-white'
            }`}
          >
            4×4 (8 Cặp)
          </button>
          <button
            type="button"
            onClick={() => reset(12)}
            className={`px-4 py-2 border-2 border-black dark:border-white font-black uppercase text-xs cursor-pointer ${
              pairs === 12 ? 'bg-bauhaus-blue text-white' : 'bg-white dark:bg-[#1C1B1B] text-black dark:text-white'
            }`}
          >
            6×4 (12 Cặp)
          </button>
        </div>

        <div className="flex items-center gap-2">
          <div className="border-2 border-black dark:border-white bg-white dark:bg-[#1C1B1B] text-black dark:text-white px-3 py-2 font-mono text-xs font-black">
            LẬT: {moves}
          </div>
          <button
            type="button"
            onClick={() => reset(pairs)}
            className="border-2 border-black dark:border-white bg-bauhaus-yellow text-black px-3 py-2 font-black uppercase text-xs flex items-center gap-1 cursor-pointer"
          >
            <RotateCcw size={13} /> Mới
          </button>
        </div>
      </div>

      <div
        className={`grid gap-3 ${
          pairs === 8 ? 'grid-cols-4' : 'grid-cols-4 sm:grid-cols-6'
        }`}
      >
        {cards.map((card, idx) => {
          const isOpen = card.matched || flipped.includes(idx);
          const IconComp = card.Icon;
          return (
            <button
              key={card.uid}
              type="button"
              onClick={() => handleFlip(idx)}
              className={`aspect-square border-4 border-black dark:border-white hard-shadow flex items-center justify-center transition-transform cursor-pointer ${
                isOpen
                  ? `${card.color} scale-[0.98]`
                  : 'bg-white dark:bg-[#1C1B1B] text-black dark:text-white hover:bg-bauhaus-yellow hover:text-black'
              }`}
            >
              {isOpen ? (
                <IconComp size={28} />
              ) : (
                <span className="text-2xl font-black opacity-30">?</span>
              )}
            </button>
          );
        })}
      </div>

      {allMatched && (
        <div className="border-4 border-black dark:border-white bg-bauhaus-yellow text-black p-5 text-center hard-shadow flex flex-col items-center gap-2">
          <Trophy size={28} />
          <div className="text-2xl font-black uppercase">
            HOÀN THÀNH TRONG {moves} LƯỢT LẬT!
          </div>
          {bestMoves[String(pairs)] && (
            <div className="text-xs font-black uppercase">
              Kỷ lục: {bestMoves[String(pairs)]} lượt
            </div>
          )}
        </div>
      )}
    </div>
  );
};
