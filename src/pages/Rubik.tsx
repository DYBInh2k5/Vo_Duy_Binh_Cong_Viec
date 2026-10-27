import React, { useState, useCallback, useRef, useEffect } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, PerspectiveCamera } from '@react-three/drei';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import { RubikCube, RubikColors, DEFAULT_BAUHAUS_COLORS, COLOR_PALETTES } from '../components/Rubik/RubikCube';
import { useTranslation } from 'react-i18next';
import {
  RefreshCw,
  RotateCcw,
  Palette,
  Box,
  ArrowRight,
  ArrowLeft,
  Sparkles,
  Copy,
  Check,
  Eye,
  Sliders,
  Undo2
} from 'lucide-react';

const STORAGE_KEY = 'vdb_rubik_custom_palette';

const QUICK_SWATCHES = [
  { name: 'Red', hex: '#FF0000', bg: 'bg-[#FF0000]' },
  { name: 'Blue', hex: '#0000FF', bg: 'bg-[#0000FF]' },
  { name: 'Yellow', hex: '#FFFF00', bg: 'bg-[#FFFF00]' },
  { name: 'White', hex: '#FFFFFF', bg: 'bg-white' },
  { name: 'Black', hex: '#111111', bg: 'bg-[#111111]' },
  { name: 'Grey', hex: '#D4D4D8', bg: 'bg-[#D4D4D8]' },
  { name: 'Orange', hex: '#FF5800', bg: 'bg-[#FF5800]' },
  { name: 'Green', hex: '#009B48', bg: 'bg-[#009B48]' },
  { name: 'Cyan', hex: '#00F0FF', bg: 'bg-[#00F0FF]' },
  { name: 'Magenta', hex: '#FF0055', bg: 'bg-[#FF0055]' },
];

export const RubikPage = () => {
  const { t, i18n } = useTranslation();
  const isVi = i18n.language === 'vi';

  const [size, setSize] = useState<number>(3);
  const [rotationQueue, setRotationQueue] = useState<{ axis: 'x' | 'y' | 'z'; layer: number; direction: number }[]>([]);
  const [cubeResetKey, setCubeResetKey] = useState<number>(0);

  // Colors & Material Configuration
  const [colors, setColors] = useState<RubikColors>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.up && parsed.down && parsed.left && parsed.right && parsed.front && parsed.back) {
          // Heal cached broken black left or internal colors
          if (parsed.left === '#111111') {
            parsed.left = '#FF6600';
          }
          if (parsed.back === '#D4D4D8') {
            parsed.back = '#00A859';
          }
          return parsed;
        }
      }
    } catch {
      // Fallback
    }
    return DEFAULT_BAUHAUS_COLORS;
  });

  const [activePreset, setActivePreset] = useState<string>('bauhaus');
  const [activeTab, setActiveTab] = useState<'palette' | 'cube'>('palette');
  const [materialFinish, setMaterialFinish] = useState<'matte' | 'glossy' | 'metallic'>('matte');
  const [cubeStyle, setCubeStyle] = useState<'speedcube' | 'borderless'>('speedcube');
  const [copied, setCopied] = useState(false);

  const controlsRef = useRef<OrbitControlsImpl>(null);

  // Sync colors to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(colors));
    } catch {
      // Ignore
    }
  }, [colors]);

  const addRotation = (axis: 'x' | 'y' | 'z', layer: number, direction: number) => {
    setRotationQueue(prev => [...prev, { axis, layer, direction }]);
  };

  const onRotationEnd = useCallback(() => {
    setRotationQueue(prev => prev.slice(1));
  }, []);

  const shuffle = () => {
    const axes: ('x' | 'y' | 'z')[] = ['x', 'y', 'z'];
    const newMoves = Array.from({ length: 20 }, () => {
      const axis = axes[Math.floor(Math.random() * 3)];
      const offset = (size - 1) / 2;
      const layer = Math.floor(Math.random() * size) - offset;
      const direction = Math.random() > 0.5 ? 1 : -1;
      return { axis, layer, direction };
    });
    setRotationQueue(prev => [...prev, ...newMoves]);
  };

  // Reset cube positions without reloading page
  const resetCubeOrientation = () => {
    setRotationQueue([]);
    setCubeResetKey(prev => prev + 1);
  };

  // Hard Reset (Cube + Palette to default)
  const hardReset = () => {
    setRotationQueue([]);
    setColors(DEFAULT_BAUHAUS_COLORS);
    setActivePreset('bauhaus');
    setMaterialFinish('matte');
    setCubeStyle('speedcube');
    setCubeResetKey(prev => prev + 1);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore
    }
  };

  // Update a single face color
  const updateFaceColor = (face: keyof RubikColors, hex: string) => {
    setColors(prev => ({
      ...prev,
      [face]: hex,
    }));
    setActivePreset('custom');
  };

  // Select predefined palette
  const applyPreset = (presetId: string) => {
    const found = COLOR_PALETTES.find(p => p.id === presetId);
    if (found) {
      setColors({ ...found.colors });
      setActivePreset(presetId);
    }
  };

  // Randomize Face Colors
  const randomizeColors = () => {
    const energeticPalette = [
      '#FF0000', '#0000FF', '#FFFF00', '#FFFFFF', '#111111', '#00F0FF',
      '#FF0055', '#39FF14', '#FF5800', '#9D00FF', '#00E5FF', '#FACC15',
    ];
    const shuffled = [...energeticPalette].sort(() => 0.5 - Math.random());
    setColors({
      up: shuffled[0],
      down: shuffled[1],
      left: shuffled[2],
      right: shuffled[3],
      front: shuffled[4],
      back: shuffled[5],
      internal: '#050505',
    });
    setActivePreset('custom');
  };

  // Copy Palette JSON
  const copyPaletteJson = () => {
    navigator.clipboard.writeText(JSON.stringify(colors, null, 2));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Camera angles
  const setCameraAngle = (view: 'iso' | 'top' | 'front' | 'right' | 'bottom') => {
    if (!controlsRef.current) return;
    const controls = controlsRef.current;
    controls.reset();
    if (view === 'iso') {
      controls.object.position.set(5, 5, 5);
    } else if (view === 'top') {
      controls.object.position.set(0, 7.5, 0.01);
    } else if (view === 'front') {
      controls.object.position.set(0, 0, 7.5);
    } else if (view === 'right') {
      controls.object.position.set(7.5, 0, 0);
    } else if (view === 'bottom') {
      controls.object.position.set(0, -7.5, 0.01);
    }
    controls.update();
  };

  const layers = Array.from({ length: size }, (_, i) => i - (size - 1) / 2);

  // Material properties based on finish
  const getMaterialProps = () => {
    switch (materialFinish) {
      case 'glossy':
        return { roughness: 0.1, metalness: 0.15 };
      case 'metallic':
        return { roughness: 0.25, metalness: 0.75 };
      case 'matte':
      default:
        return { roughness: 0.35, metalness: 0.05 };
    }
  };

  const materialProps = getMaterialProps();

  const faceList: {
    key: keyof RubikColors;
    nameEn: string;
    nameVi: string;
    tag: string;
    axisTag: string;
  }[] = [
    { key: 'up', nameEn: 'Top Face', nameVi: 'Mặt Trên', tag: 'U', axisTag: '+Y' },
    { key: 'down', nameEn: 'Bottom Face', nameVi: 'Mặt Dưới', tag: 'D', axisTag: '-Y' },
    { key: 'front', nameEn: 'Front Face', nameVi: 'Mặt Trước', tag: 'F', axisTag: '+Z' },
    { key: 'back', nameEn: 'Back Face', nameVi: 'Mặt Sau', tag: 'B', axisTag: '-Z' },
    { key: 'right', nameEn: 'Right Face', nameVi: 'Mặt Phải', tag: 'R', axisTag: '+X' },
    { key: 'left', nameEn: 'Left Face', nameVi: 'Mặt Trái', tag: 'L', axisTag: '-X' },
    { key: 'internal', nameEn: 'Internal Core', nameVi: 'Lõi Khối', tag: 'CORE', axisTag: 'IN' },
  ];

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col pt-20">
      <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 py-6 flex flex-col lg:flex-row gap-6 min-h-[calc(100vh-80px)]">

        {/* Left Side: Modular Bauhaus Control Panel */}
        <div className="w-full lg:w-96 flex flex-col gap-5">
          {/* Header Title */}
          <header className="border-b-4 border-black pb-4">
            <div className="flex items-center justify-between">
              <h1 className="text-3xl font-black uppercase tracking-tighter">
                {t('rubik.title', 'Rubik Labs')}
              </h1>
              <span className="bg-black text-white px-2 py-0.5 font-mono text-[10px] uppercase font-bold tracking-widest">
                v2.0.0
              </span>
            </div>
            <p className="font-mono text-xs text-gray-600 mt-1 uppercase font-bold">
              {t('rubik.subtitle', 'BAUHAUS HUE & GEOMETRY PROTOCOL')}
            </p>
          </header>

          {/* Mode Switch Tabs (Tabs follows Bauhaus strict border grid) */}
          <div className="grid grid-cols-2 border-4 border-black bg-white hard-shadow">
            <button
              onClick={() => setActiveTab('palette')}
              className={`py-3 px-2 text-xs font-black uppercase tracking-wider flex items-center justify-center gap-2 border-r-2 border-black transition-colors ${
                activeTab === 'palette'
                  ? 'bg-bauhaus-yellow text-black'
                  : 'bg-white hover:bg-gray-100 text-gray-700'
              }`}
            >
              <Palette size={16} />
              {t('rubik.tabPalette', 'Bảng Màu Sắc')}
            </button>
            <button
              onClick={() => setActiveTab('cube')}
              className={`py-3 px-2 text-xs font-black uppercase tracking-wider flex items-center justify-center gap-2 transition-colors ${
                activeTab === 'cube'
                  ? 'bg-bauhaus-blue text-white'
                  : 'bg-white hover:bg-gray-100 text-gray-700'
              }`}
            >
              <Box size={16} />
              {t('rubik.tabCube', 'Cơ Chế Khối')}
            </button>
          </div>

          {/* TAB 1: COLOR PALETTE & SPECTRUM CUSTOMIZER */}
          {activeTab === 'palette' && (
            <div className="bg-white border-4 border-black p-5 hard-shadow flex flex-col gap-6 max-h-[calc(100vh-260px)] overflow-y-auto">
              {/* Preset Palettes */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-xs font-black uppercase tracking-widest flex items-center gap-1.5">
                    <Sparkles size={14} className="text-bauhaus-red" />
                    {t('rubik.presetThemes', 'Bộ Màu Sẵn Có')}
                  </label>
                  <span className="font-mono text-[10px] text-gray-500 uppercase">
                    {activePreset}
                  </span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {COLOR_PALETTES.map((preset) => {
                    const isSelected = activePreset === preset.id;
                    return (
                      <button
                        key={preset.id}
                        onClick={() => applyPreset(preset.id)}
                        className={`p-2 border-2 text-left flex flex-col gap-1.5 transition-all ${
                          isSelected
                            ? 'border-black bg-black text-white'
                            : 'border-black/30 hover:border-black bg-gray-50'
                        }`}
                      >
                        <span className="text-[11px] font-black uppercase truncate">
                          {isVi ? preset.nameVi : preset.nameEn}
                        </span>
                        {/* Swatch Preview Bar */}
                        <div className="flex h-3 border border-black/40 overflow-hidden">
                          <div className="flex-1" style={{ backgroundColor: preset.colors.up }} />
                          <div className="flex-1" style={{ backgroundColor: preset.colors.down }} />
                          <div className="flex-1" style={{ backgroundColor: preset.colors.front }} />
                          <div className="flex-1" style={{ backgroundColor: preset.colors.back }} />
                          <div className="flex-1" style={{ backgroundColor: preset.colors.right }} />
                          <div className="flex-1" style={{ backgroundColor: preset.colors.left }} />
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 6-Face Individual Color Customizer */}
              <div className="border-t-2 border-black/10 pt-4">
                <div className="flex items-center justify-between mb-3">
                  <label className="text-xs font-black uppercase tracking-widest flex items-center gap-1.5">
                    <Sliders size={14} />
                    {t('rubik.customFaces', 'Tùy Chỉnh 6 Mặt')}
                  </label>
                  <button
                    onClick={randomizeColors}
                    className="text-[10px] font-mono uppercase font-bold text-bauhaus-blue hover:underline flex items-center gap-1"
                  >
                    <Sparkles size={11} /> {t('rubik.randomizePalette', 'Ngẫu nhiên')}
                  </button>
                </div>

                <div className="space-y-2.5">
                  {faceList.map((face) => {
                    const currentColor = colors[face.key];
                    return (
                      <div
                        key={face.key}
                        className="p-2 border-2 border-black flex items-center justify-between gap-2 bg-gray-50 hover:bg-white transition-colors"
                      >
                        <div className="flex items-center gap-2">
                          {/* Color Input Swatch */}
                          <div className="relative w-7 h-7 border-2 border-black overflow-hidden flex-shrink-0 cursor-pointer shadow-sm">
                            <input
                              type="color"
                              value={currentColor}
                              onChange={(e) => updateFaceColor(face.key, e.target.value)}
                              className="absolute -top-3 -left-3 w-14 h-14 cursor-pointer opacity-0"
                            />
                            <div
                              className="w-full h-full"
                              style={{ backgroundColor: currentColor }}
                            />
                          </div>

                          <div className="flex flex-col">
                            <div className="flex items-center gap-1.5">
                              <span className="font-mono text-[10px] bg-black text-white px-1 font-bold">
                                {face.tag}
                              </span>
                              <span className="text-[11px] font-black uppercase tracking-tight">
                                {isVi ? face.nameVi : face.nameEn}
                              </span>
                            </div>
                            <span className="font-mono text-[9px] text-gray-500">
                              Axis: {face.axisTag}
                            </span>
                          </div>
                        </div>

                        {/* Hex Code Input */}
                        <div className="flex items-center gap-1">
                          <input
                            type="text"
                            value={currentColor}
                            onChange={(e) => updateFaceColor(face.key, e.target.value)}
                            maxLength={7}
                            className="w-20 font-mono text-[11px] uppercase border border-black px-1.5 py-0.5 text-center font-bold bg-white"
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Quick Bauhaus Color Swatches */}
                <div className="mt-4 pt-3 border-t border-black/10">
                  <span className="font-mono text-[10px] text-gray-500 uppercase block mb-1.5">
                    Quick Bauhaus Swatches:
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {QUICK_SWATCHES.map((swatch) => (
                      <button
                        key={swatch.hex}
                        onClick={() => {
                          // Quick apply to front face as a sample or top face
                          updateFaceColor('front', swatch.hex);
                        }}
                        title={`Apply ${swatch.name} to Front face`}
                        className={`w-5 h-5 border-2 border-black ${swatch.bg} hover:scale-110 transition-transform`}
                      />
                    ))}
                  </div>
                </div>
              </div>

              {/* Surface Finish & Bevel */}
              <div className="border-t-2 border-black/10 pt-4">
                <label className="text-xs font-black uppercase tracking-widest block mb-2">
                  {t('rubik.surfaceFinish', 'Độ Bóng Bề Mặt')}
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {(['matte', 'glossy', 'metallic'] as const).map((finish) => (
                    <button
                      key={finish}
                      onClick={() => setMaterialFinish(finish)}
                      className={`py-2 text-[11px] font-black uppercase border-2 border-black transition-all ${
                        materialFinish === finish
                          ? 'bg-black text-white'
                          : 'bg-gray-50 hover:bg-gray-100 text-gray-800'
                      }`}
                    >
                      {finish}
                    </button>
                  ))}
                </div>

                {/* Cube Frame & Tile Style */}
                <div className="mt-3 flex items-center justify-between text-xs font-mono">
                  <span className="font-bold uppercase">Tile Style:</span>
                  <div className="flex gap-1">
                    {(['speedcube', 'borderless'] as const).map((style) => (
                      <button
                        key={style}
                        onClick={() => setCubeStyle(style)}
                        className={`px-2 py-0.5 border border-black font-bold text-[10px] uppercase transition-colors ${
                          cubeStyle === style ? 'bg-black text-white' : 'bg-white hover:bg-gray-100'
                        }`}
                      >
                        {style === 'speedcube' ? 'Black Frame' : 'Borderless'}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Utility Actions */}
              <div className="border-t-2 border-black/10 pt-4 flex flex-col gap-2">
                <button
                  onClick={() => applyPreset('bauhaus')}
                  className="w-full border-2 border-black p-2.5 font-black uppercase text-xs flex items-center justify-center gap-2 hover:bg-bauhaus-yellow hover:text-black transition-colors"
                >
                  <RotateCcw size={14} />
                  {t('rubik.resetBauhaus', 'Chuẩn Bauhaus')}
                </button>
                <button
                  onClick={copyPaletteJson}
                  className="w-full border-2 border-black p-2.5 font-mono font-bold uppercase text-xs flex items-center justify-center gap-2 hover:bg-gray-100 transition-colors"
                >
                  {copied ? <Check size={14} className="text-green-600" /> : <Copy size={14} />}
                  {copied ? t('rubik.copied', 'Đã sao chép!') : 'Copy Palette JSON'}
                </button>
              </div>
            </div>
          )}

          {/* TAB 2: CUBE COMPLEXITY & SHUFFLE */}
          {activeTab === 'cube' && (
            <div className="bg-white border-4 border-black p-6 hard-shadow space-y-6">
              <div>
                <label className="block text-xs font-black uppercase tracking-widest mb-3">
                  Cube Complexity
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {[2, 3, 4].map((s) => (
                    <button
                      key={s}
                      onClick={() => {
                        setSize(s);
                        resetCubeOrientation();
                      }}
                      className={`p-3 font-black border-2 border-black transition-all ${
                        size === s ? 'bg-bauhaus-red text-white' : 'hover:bg-gray-100'
                      }`}
                    >
                      {s}x{s}
                    </button>
                  ))}
                </div>
              </div>

              <button
                onClick={shuffle}
                className="w-full bg-black text-white p-4 font-black uppercase tracking-widest flex items-center justify-center gap-3 hover:bg-bauhaus-blue transition-colors"
              >
                <RefreshCw size={20} className={rotationQueue.length > 0 ? 'animate-spin' : ''} />
                {t('rubik.shuffle', 'Shuffle Algorithm')}
              </button>

              <button
                onClick={resetCubeOrientation}
                className="w-full border-4 border-black p-4 font-black uppercase tracking-widest flex items-center justify-center gap-3 hover:bg-bauhaus-yellow transition-colors"
              >
                <Undo2 size={20} />
                {t('rubik.resetCube', 'Soft Reset (Angles)')}
              </button>

              <button
                onClick={hardReset}
                className="w-full border-2 border-black p-3 font-black uppercase text-xs text-red-600 hover:bg-red-50 flex items-center justify-center gap-2 transition-colors"
              >
                <RotateCcw size={16} />
                {t('rubik.resetAll', 'Hard Reset All Settings')}
              </button>

              <div className="bg-yellow-50 border-2 border-black p-4 text-xs italic font-medium">
                "Form follows function. The color is not merely ornament; it defines spatial orientation."
                <br />
                <span className="font-bold not-italic font-mono text-[10px]">— Bauhaus Theory</span>
              </div>
            </div>
          )}
        </div>

        {/* Center: 3D Viewport */}
        <div className="flex-1 bg-white border-4 border-black relative hard-shadow overflow-hidden flex flex-col min-h-[500px]">
          {/* Top Bar HUD inside Viewport */}
          <div className="absolute top-4 left-4 right-4 z-10 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
            {/* Active Palette Tag */}
            <div className="pointer-events-auto bg-black text-white px-3 py-1.5 font-mono text-xs uppercase font-bold flex items-center gap-2 border-2 border-black shadow">
              <span
                className="w-2.5 h-2.5 rounded-full inline-block border border-white"
                style={{ backgroundColor: colors.front }}
              />
              {activePreset === 'custom' ? 'Custom Hue' : activePreset} ({size}x{size})
            </div>

            {/* Quick Camera Views */}
            <div className="pointer-events-auto flex items-center gap-1 bg-white/95 backdrop-blur-sm border-2 border-black p-1 shadow">
              <span className="text-[10px] font-mono uppercase font-bold px-1.5 text-gray-500 hidden sm:inline">
                Camera:
              </span>
              <button
                onClick={() => setCameraAngle('iso')}
                className="px-2 py-1 text-[10px] font-black uppercase border border-black hover:bg-black hover:text-white transition-colors"
              >
                3D Iso
              </button>
              <button
                onClick={() => setCameraAngle('top')}
                className="px-2 py-1 text-[10px] font-black uppercase border border-black hover:bg-black hover:text-white transition-colors"
              >
                Top (U)
              </button>
              <button
                onClick={() => setCameraAngle('front')}
                className="px-2 py-1 text-[10px] font-black uppercase border border-black hover:bg-black hover:text-white transition-colors"
              >
                Front (F)
              </button>
              <button
                onClick={() => setCameraAngle('right')}
                className="px-2 py-1 text-[10px] font-black uppercase border border-black hover:bg-black hover:text-white transition-colors"
              >
                Right (R)
              </button>
            </div>

            {/* Queue Counter */}
            <div className="pointer-events-auto bg-black text-white px-3 py-1.5 font-mono text-[11px] uppercase font-bold border-2 border-black shadow">
              Queue: {rotationQueue.length} moves
            </div>
          </div>

          {/* 3D Canvas */}
          <div className="flex-1 w-full h-full min-h-[450px]">
            <Canvas shadows key={`${size}-${cubeResetKey}`}>
              <PerspectiveCamera makeDefault position={[5, 5, 5]} fov={50} />
              <ambientLight intensity={1.2} />
              <directionalLight position={[10, 15, 10]} intensity={1.8} castShadow />
              <directionalLight position={[-10, -10, -10]} intensity={0.6} />
              <React.Suspense fallback={null}>
                <RubikCube
                  size={size}
                  rotationQueue={rotationQueue}
                  onRotationEnd={onRotationEnd}
                  colors={colors}
                  roughness={materialProps.roughness}
                  metalness={materialProps.metalness}
                  cubeStyle={cubeStyle}
                />
              </React.Suspense>
              <OrbitControls
                ref={controlsRef}
                makeDefault
                enablePan={false}
                minDistance={4}
                maxDistance={16}
              />
            </Canvas>
          </div>

          {/* Bottom HUD: Live Face Color Legend */}
          <div className="absolute bottom-4 left-4 z-10 bg-white/95 backdrop-blur-sm border-2 border-black p-2 shadow flex items-center gap-3">
            <span className="text-[10px] font-mono uppercase font-bold text-gray-500">
              Face Colors:
            </span>
            <div className="flex items-center gap-1.5">
              {[
                { label: 'U', color: colors.up, name: 'Top' },
                { label: 'D', color: colors.down, name: 'Bottom' },
                { label: 'F', color: colors.front, name: 'Front' },
                { label: 'B', color: colors.back, name: 'Back' },
                { label: 'R', color: colors.right, name: 'Right' },
                { label: 'L', color: colors.left, name: 'Left' },
              ].map((f) => (
                <div
                  key={f.label}
                  title={`${f.name} face (${f.color})`}
                  className="flex items-center gap-1 border border-black px-1.5 py-0.5 text-[9px] font-mono font-bold bg-gray-50"
                >
                  <span
                    className="w-2.5 h-2.5 border border-black inline-block"
                    style={{ backgroundColor: f.color }}
                  />
                  <span>{f.label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Manual Controls */}
        <div className="w-full lg:w-52 flex flex-col gap-4 overflow-y-auto max-h-[calc(100vh-140px)] pr-1">
          <div className="border-b-4 border-black pb-2 text-center">
            <h3 className="font-black uppercase text-xs tracking-widest">
              Manual Axis Control
            </h3>
            <span className="font-mono text-[9px] text-gray-500 uppercase">
              Clockwise / Counter-CW
            </span>
          </div>

          <div className="space-y-6">
            {(['x', 'y', 'z'] as const).map((axis) => (
              <div key={axis} className="bg-white border-2 border-black p-3 hard-shadow space-y-2">
                <div className="flex items-center justify-between border-b border-black/20 pb-1">
                  <span className="font-mono text-[11px] font-black uppercase text-bauhaus-blue">
                    Axis {axis.toUpperCase()}
                  </span>
                  <span className="font-mono text-[9px] text-gray-400">
                    {axis === 'x' ? 'Pitch' : axis === 'y' ? 'Yaw' : 'Roll'}
                  </span>
                </div>
                {layers.map((layer) => (
                  <div key={`${axis}-${layer}`} className="flex items-center gap-1.5">
                    <span className="font-mono text-[10px] w-5 text-center font-bold text-gray-600">
                      {layer > 0 ? `+${layer}` : layer}
                    </span>
                    <button
                      onClick={() => addRotation(axis, layer, 1)}
                      className="flex-1 bg-white border-2 border-black p-2 hover:bg-black hover:text-white transition-all flex items-center justify-center font-bold text-xs"
                      title={`Rotate axis ${axis} layer ${layer} clockwise`}
                    >
                      <ArrowRight size={14} className={axis === 'y' ? '-rotate-90' : axis === 'z' ? 'rotate-90' : ''} />
                    </button>
                    <button
                      onClick={() => addRotation(axis, layer, -1)}
                      className="flex-1 bg-white border-2 border-black p-2 hover:bg-black hover:text-white transition-all flex items-center justify-center font-bold text-xs"
                      title={`Rotate axis ${axis} layer ${layer} counter-clockwise`}
                    >
                      <ArrowLeft size={14} className={axis === 'y' ? '-rotate-90' : axis === 'z' ? 'rotate-90' : ''} />
                    </button>
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
};

export default RubikPage;
