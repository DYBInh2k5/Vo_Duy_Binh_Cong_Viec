import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useTranslation } from 'react-i18next';
import { GALLERY_ITEMS, GalleryItem } from '../data/mediaGallery';
import { playSound } from '../lib/audio';
import { Camera, Eye, X, Tag, Settings2, Sparkles, Filter, ChevronRight, Play } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

export const MediaGallery = () => {
  const { t, i18n } = useTranslation();
  const { mode } = useTheme();
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [activeItem, setActiveItem] = useState<GalleryItem | null>(null);

  const categories = ['ALL', 'CINEMA', 'AI_PROD', 'SOUND', 'GEOMETRY'];

  const filteredItems = selectedCategory === 'ALL'
    ? GALLERY_ITEMS
    : GALLERY_ITEMS.filter(item => item.category === selectedCategory);

  const handleCategorySelect = (cat: string) => {
    playSound('switch');
    setSelectedCategory(cat);
  };

  const handleOpenLightbox = (item: GalleryItem) => {
    playSound('success');
    setActiveItem(item);
  };

  const handleCloseLightbox = () => {
    playSound('click');
    setActiveItem(null);
  };

  const isVi = i18n.language === 'vi';

  return (
    <div className="w-full">
      {/* Header Grid */}
      <div className="border-4 border-black dark:border-white bg-bauhaus-yellow p-6 mb-8 hard-shadow flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="text-[10px] font-black uppercase tracking-widest text-black bg-white border border-black px-2 py-0.5 inline-block font-mono mb-2">
            EXHIBITION PROTOCOL
          </span>
          <h2 className="text-3xl md:text-5xl font-black uppercase text-black tracking-tighter leading-none">
            {isVi ? "THƯ VIỆN ĐỒ HỌA & MULTIMEDIA" : "AESTHETIC MEDIA & ART GALLERY"}
          </h2>
          <p className="text-xs md:text-sm font-black uppercase tracking-wider text-black/70 mt-1">
            {isVi 
              ? "Tuyển tập tác phẩm hình ảnh, cấu trúc kỹ thuật và thiết kế ý niệm" 
              : "A curated index of photographic assets, technical layouts, and structural blueprints"}
          </p>
        </div>
        <div className="flex items-center gap-2 font-mono text-xs font-black bg-black text-white px-3 py-2 border border-black shrink-0">
          <Sparkles size={14} className="text-bauhaus-yellow animate-spin-slow" />
          <span>ACTIVE IMAGERY NODE</span>
        </div>
      </div>

      {/* Segmented Filter Control */}
      <div className="flex flex-wrap border-2 border-black dark:border-white bg-white dark:bg-stone-900 overflow-hidden mb-12 hard-shadow-sm">
        <div className="bg-black dark:bg-stone-800 text-white dark:text-white px-4 py-3 font-mono text-xs font-black flex items-center gap-2 border-r-2 border-black dark:border-stone-700">
          <Filter size={14} className="text-bauhaus-yellow" />
          <span>FILTER_INDEX:</span>
        </div>
        {categories.map((cat) => {
          const isActive = selectedCategory === cat;
          return (
            <button
              key={cat}
              onClick={() => handleCategorySelect(cat)}
              className={`flex-1 min-w-[100px] py-3 px-4 font-mono font-black text-xs uppercase tracking-tighter transition-all border-r-2 border-black dark:border-stone-700 last:border-r-0 ${
                isActive
                  ? 'bg-bauhaus-red text-white'
                  : 'bg-white text-black hover:bg-bauhaus-off-white dark:bg-stone-900 dark:text-white dark:hover:bg-stone-800'
              }`}
            >
              {cat === 'ALL' ? (isVi ? 'Tất Cả' : 'All') : cat}
            </button>
          );
        })}
      </div>

      {/* Grid Layout of Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        <AnimatePresence mode="popLayout">
          {filteredItems.map((item, index) => {
            const displayTitle = isVi ? item.titleVi : item.titleEn;
            const displayDesc = isVi ? item.descriptionVi : item.descriptionEn;
            
            // Determine background patterns for borders or accents
            const accentClass = 
              item.accentColor === 'bauhaus-red' ? 'bg-bauhaus-red' :
              item.accentColor === 'bauhaus-blue' ? 'bg-bauhaus-blue' :
              item.accentColor === 'bauhaus-yellow' ? 'bg-bauhaus-yellow' : 'bg-black';

            return (
              <motion.div
                key={item.id}
                layout
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ duration: 0.5, ease: 'easeOut', delay: index * 0.05 }}
                className="group border-4 border-black dark:border-white bg-white dark:bg-stone-900 p-0 flex flex-col justify-between hard-shadow hover:hard-shadow-lg hover:-translate-y-1.5 transition-all duration-300"
              >
                {/* Media frame with exact sizing & no-referrer to protect against broken images */}
                <div className="relative overflow-hidden aspect-[4/3] bg-black border-b-4 border-black dark:border-white">
                  <img
                    src={item.imageUrl}
                    alt={displayTitle}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover grayscale group-hover:grayscale-0 group-hover:scale-105 transition-all duration-700"
                  />
                  {/* Category Pill Overlays */}
                  <div className="absolute top-4 left-4 z-10 flex gap-2">
                    <span className="text-[9px] font-mono font-black uppercase px-2 py-1 bg-black text-white border border-white tracking-widest">
                      {item.category}
                    </span>
                    <span className="text-[9px] font-mono font-black uppercase px-2 py-1 bg-white text-black border border-black tracking-tight">
                      {item.techTag.split(' ')[0]}
                    </span>
                  </div>

                  {/* Aesthetic grid overlay */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none flex items-end p-4">
                    <p className="text-white font-mono text-[10px] font-bold uppercase tracking-wider flex items-center gap-1">
                      <Camera size={11} className="text-bauhaus-yellow" /> {item.cameraSpecs}
                    </p>
                  </div>
                </div>

                {/* Content Panel */}
                <div className="p-6 flex-grow flex flex-col justify-between">
                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <div className={`w-3 h-3 border border-black ${accentClass}`}></div>
                      <span className="text-[10px] font-mono font-black text-stone-500 dark:text-stone-400">
                        NODE_INDEX: 00{index + 1}
                      </span>
                    </div>
                    <h3 className="text-xl font-black uppercase text-black dark:text-white tracking-tighter leading-tight group-hover:text-bauhaus-red transition-colors mb-3">
                      {displayTitle}
                    </h3>
                    <p className="text-xs font-bold leading-relaxed text-stone-600 dark:text-stone-300 mb-6 uppercase">
                      {displayDesc}
                    </p>
                  </div>

                  {/* Footer Stats inside Card */}
                  <div className="border-t-2 border-dashed border-black dark:border-stone-700 pt-4 mt-auto flex items-center justify-between">
                    <div className="font-mono text-[9px] text-stone-500 dark:text-stone-400">
                      <p className="font-black">SPECS: {item.cameraSpecs.substring(0, 24)}...</p>
                      <p className="tracking-widest mt-0.5">{item.techTag}</p>
                    </div>
                    <button
                      onClick={() => handleOpenLightbox(item)}
                      className="bg-black text-white dark:bg-white dark:text-black hover:bg-bauhaus-blue dark:hover:bg-bauhaus-yellow dark:hover:text-black text-[10px] font-black uppercase tracking-wider px-3 py-2 border border-black dark:border-white hover:-translate-y-0.5 transition-all flex items-center gap-1.5"
                    >
                      <Eye size={12} />
                      <span>{isVi ? 'XEM ẢNH' : 'EXPAND'}</span>
                    </button>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>

      {/* Fully-interactive Bauhaus Lightbox */}
      <AnimatePresence>
        {activeItem && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/95 z-[999] flex items-center justify-center p-4 md:p-8 overflow-y-auto no-print"
          >
            {/* Background Blueprint matrix */}
            <div className="absolute inset-0 grid grid-cols-6 grid-rows-6 pointer-events-none opacity-10">
              {Array.from({ length: 36 }).map((_, i) => (
                <div key={i} className="border-r border-b border-white/30 font-mono text-[8px] text-white/40 p-1">
                  SYS_COOR_0{i}
                </div>
              ))}
            </div>

            {/* Lightbox Canvas Frame */}
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              transition={{ type: 'spring', damping: 25, stiffness: 180 }}
              className="relative w-full max-w-6xl bg-stone-950 border-4 border-white overflow-hidden text-white hard-shadow-lg flex flex-col lg:flex-row"
            >
              {/* Media Section */}
              <div className="relative flex-grow flex items-center justify-center bg-black border-b-4 lg:border-b-0 lg:border-r-4 border-white aspect-video lg:aspect-auto">
                <img
                  src={activeItem.imageUrl}
                  alt={isVi ? activeItem.titleVi : activeItem.titleEn}
                  referrerPolicy="no-referrer"
                  className="max-h-[70vh] w-full object-contain block"
                />

                {/* Simulated Camera Viewfinder Grid */}
                <div className="absolute inset-0 pointer-events-none border-2 border-white/20 m-6">
                  {/* Center reticle */}
                  <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-8 h-8 border-t-2 border-l-2 border-white/40"></div>
                  <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-8 h-8 rotate-180 border-t-2 border-l-2 border-white/40"></div>
                  
                  {/* Viewfinder brackets */}
                  <div className="absolute top-0 left-0 w-4 h-4 border-t-2 border-l-2 border-white"></div>
                  <div className="absolute top-0 right-0 w-4 h-4 border-t-2 border-r-2 border-white"></div>
                  <div className="absolute bottom-0 left-0 w-4 h-4 border-b-2 border-l-2 border-white"></div>
                  <div className="absolute bottom-0 right-0 w-4 h-4 border-b-2 border-r-2 border-white"></div>
                  
                  {/* REC indicator */}
                  <div className="absolute top-4 left-4 flex items-center gap-2">
                    <span className="w-3.5 h-3.5 bg-bauhaus-red rounded-full animate-ping"></span>
                    <span className="font-mono text-xs font-black tracking-wider text-white">REC_EXHB</span>
                  </div>

                  {/* Simulated HUD specs */}
                  <div className="absolute bottom-4 left-4 font-mono text-[10px] text-white/80 space-y-0.5">
                    <p className="font-bold">FOCAL: {activeItem.cameraSpecs.includes('/') ? activeItem.cameraSpecs.split('/')[1]?.trim() : 'AUTO'}</p>
                    <p className="tracking-widest">LUT: CO_DY_BAUHAUS_v4</p>
                  </div>
                </div>
              </div>

              {/* Blueprint Control Panel */}
              <div className="w-full lg:w-96 bg-stone-900 p-6 md:p-8 flex flex-col justify-between border-t-4 lg:border-t-0 border-white">
                <div>
                  <div className="flex justify-between items-center border-b-2 border-white pb-4 mb-6">
                    <div className="flex items-center gap-2">
                      <Camera size={18} className="text-bauhaus-yellow" />
                      <span className="font-mono text-xs font-black uppercase tracking-widest text-bauhaus-yellow">
                        HUD INFRASTRUCTURE
                      </span>
                    </div>
                    <button
                      onClick={handleCloseLightbox}
                      className="p-1 border border-white hover:bg-bauhaus-red hover:text-white transition-colors"
                      title="Close Exhibition"
                    >
                      <X size={16} />
                    </button>
                  </div>

                  <div className="mb-6">
                    <span className="text-[9px] font-mono font-bold bg-white text-black px-2 py-0.5 uppercase tracking-widest mb-2 inline-block">
                      {activeItem.category}
                    </span>
                    <h4 className="text-2xl md:text-3xl font-black uppercase tracking-tighter mb-4 leading-none">
                      {isVi ? activeItem.titleVi : activeItem.titleEn}
                    </h4>
                    <p className="text-xs text-stone-300 font-bold leading-relaxed uppercase">
                      {isVi ? activeItem.descriptionVi : activeItem.descriptionEn}
                    </p>
                  </div>

                  {/* TECHNICAL METRICS */}
                  <div className="border-t-2 border-dashed border-stone-700 pt-4 mb-8 space-y-3 font-mono text-[11px]">
                    <div className="flex justify-between border-b border-stone-800 pb-1.5">
                      <span className="text-stone-400 uppercase">CAMERA BODY:</span>
                      <span className="font-bold text-white text-right">{activeItem.cameraSpecs.split('/')[0]?.trim() || activeItem.cameraSpecs}</span>
                    </div>
                    <div className="flex justify-between border-b border-stone-800 pb-1.5">
                      <span className="text-stone-400 uppercase">EXPOSURE STATS:</span>
                      <span className="font-bold text-bauhaus-yellow">{activeItem.techTag}</span>
                    </div>
                    <div className="flex justify-between border-b border-stone-800 pb-1.5">
                      <span className="text-stone-400 uppercase">AESTHETIC KEY:</span>
                      <span className={`font-bold uppercase tracking-tighter ${
                        activeItem.accentColor === 'bauhaus-red' ? 'text-bauhaus-red' :
                        activeItem.accentColor === 'bauhaus-blue' ? 'text-bauhaus-blue' :
                        activeItem.accentColor === 'bauhaus-yellow' ? 'text-bauhaus-yellow' : 'text-white'
                      }`}>
                        {activeItem.accentColor}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-stone-400 uppercase">GRID COMPRESSION:</span>
                      <span className="font-bold text-white uppercase">VERIFIED</span>
                    </div>
                  </div>
                </div>

                {/* CTA Action inside Lightbox */}
                <div className="space-y-3">
                  <button
                    onClick={handleCloseLightbox}
                    className="w-full bg-white text-black font-black uppercase tracking-wider text-xs py-3 border border-white hover:bg-bauhaus-yellow hover:text-black transition-colors"
                  >
                    {isVi ? "ĐÓNG KHUNG PHƯƠNG TIỆN" : "CLOSE EXH PROTOCOL"}
                  </button>
                  <p className="text-center text-[9px] font-mono text-stone-500 tracking-wider">
                    SYSTEM SECURE INTERACTION v4.1
                  </p>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
