import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'motion/react';
import { Cpu, Radio, Network, HelpCircle, Activity } from 'lucide-react';
import { playSound } from '../lib/audio';

export const TelemetryPanel = () => {
  const [coords, setCoords] = useState({ x: 0, y: 0 });
  const [cpuUsage, setCpuUsage] = useState(14);
  const [ramUsage, setRamUsage] = useState(42.3);
  const [latency, setLatency] = useState(82);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Simulated live metrics updates
    const interval = setInterval(() => {
      setCpuUsage(prev => {
        const delta = Math.floor(Math.random() * 9) - 4;
        return Math.max(5, Math.min(95, prev + delta));
      });
      setLatency(prev => {
        const delta = Math.floor(Math.random() * 11) - 5;
        return Math.max(30, Math.min(220, prev + delta));
      });
    }, 1500);

    return () => clearInterval(interval);
  }, []);

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    setCoords({
      x: Math.round(e.clientX - rect.left),
      y: Math.round(e.clientY - rect.top)
    });
  };

  const playSynthesizedTone = (freq: 'click' | 'switch' | 'node' | 'success') => {
    playSound(freq);
  };

  return (
    <div 
      ref={containerRef}
      onMouseMove={handleMouseMove}
      className="border-4 border-black dark:border-white bg-white dark:bg-stone-900 p-6 hard-shadow hover:hard-shadow-lg transition-all"
    >
      <div className="flex items-center justify-between border-b-2 border-black dark:border-white pb-3 mb-4">
        <div className="flex items-center gap-2">
          <Activity size={18} className="text-bauhaus-red animate-pulse" />
          <h4 className="font-black text-xs uppercase tracking-widest text-black dark:text-white">
            GRID TELEMETRY Protokoll [v4.1]
          </h4>
        </div>
        <span className="text-[10px] font-mono bg-black text-white px-2 py-0.5 font-bold uppercase tracking-widest">
          LIVE
        </span>
      </div>

      {/* Grid Coordinates display */}
      <div className="grid grid-cols-2 gap-4 mb-4">
        <div className="border-2 border-black dark:border-white p-3 bg-bauhaus-off-white dark:bg-stone-800">
          <p className="text-[9px] font-mono font-black text-bauhaus-blue dark:text-bauhaus-yellow uppercase">
            CURSOR_X
          </p>
          <p className="text-3xl font-black font-mono tracking-tighter text-black dark:text-white">
            {coords.x}px
          </p>
        </div>
        <div className="border-2 border-black dark:border-white p-3 bg-bauhaus-off-white dark:bg-stone-800">
          <p className="text-[9px] font-mono font-black text-bauhaus-red dark:text-bauhaus-blue uppercase">
            CURSOR_Y
          </p>
          <p className="text-3xl font-black font-mono tracking-tighter text-black dark:text-white">
            {coords.y}px
          </p>
        </div>
      </div>

      {/* Infrastructure Telemetry Stats */}
      <div className="space-y-3 font-mono text-[11px] mb-6">
        <div className="flex justify-between items-center text-black dark:text-white">
          <span className="flex items-center gap-1 font-bold uppercase">
            <Cpu size={12} /> COMPUTE LOAD
          </span>
          <span className="font-bold">{cpuUsage}%</span>
        </div>
        <div className="w-full h-3 bg-gray-200 dark:bg-stone-700 border-2 border-black dark:border-white overflow-hidden">
          <motion.div 
            className="h-full bg-bauhaus-red" 
            animate={{ width: `${cpuUsage}%` }} 
            transition={{ ease: 'easeOut', duration: 0.3 }}
          />
        </div>

        <div className="flex justify-between items-center text-black dark:text-white">
          <span className="flex items-center gap-1 font-bold uppercase">
            <Radio size={12} /> INGRESS LATENCY
          </span>
          <span className="font-bold">{latency} ms</span>
        </div>
        <div className="w-full h-3 bg-gray-200 dark:bg-stone-700 border-2 border-black dark:border-white overflow-hidden">
          <motion.div 
            className="h-full bg-bauhaus-blue" 
            animate={{ width: `${(latency / 220) * 100}%` }} 
            transition={{ ease: 'easeOut', duration: 0.3 }}
          />
        </div>
      </div>

      {/* Interactive Web Audio Soundboard */}
      <div className="border-t-2 border-dashed border-black dark:border-stone-700 pt-4">
        <p className="text-[10px] font-black uppercase text-black dark:text-white mb-3 tracking-widest">
          ACOUSTIC PROTOCOL SYNTHESIZER
        </p>
        <div className="grid grid-cols-4 gap-2">
          {[
            { label: 'Beep', sound: 'click' as const, color: 'bg-bauhaus-yellow' },
            { label: 'Gate', sound: 'switch' as const, color: 'bg-bauhaus-blue text-white' },
            { label: 'Pulse', sound: 'node' as const, color: 'bg-bauhaus-red text-white' },
            { label: 'Chord', sound: 'success' as const, color: 'bg-black text-white dark:bg-white dark:text-black' }
          ].map((btn, i) => (
            <button
              key={i}
              onClick={() => playSynthesizedTone(btn.sound)}
              className={`border-2 border-black dark:border-white py-2 px-1 font-black uppercase text-[10px] text-center tracking-tighter transition-all hover:translate-y-[-2px] active:translate-y-[1px] ${btn.color}`}
            >
              {btn.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
