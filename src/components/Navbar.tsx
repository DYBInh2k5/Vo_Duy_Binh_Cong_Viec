import React, { useState, useRef, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence, useScroll, useSpring } from 'motion/react';
import { 
  Menu, 
  X, 
  Languages, 
  DraftingCompass, 
  Palette, 
  Bot, 
  LogIn, 
  ChevronDown,
  Search
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import { UserProfileModal } from './UserProfileModal';
import { VDBLogo } from './VDBLogo';
import { playSound } from '../lib/audio';

const Navbar: React.FC = () => {
  const { t, i18n } = useTranslation();
  const { mode, toggleMode } = useTheme();
  const { user, loginWithGoogle } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);
  const location = useLocation();
  const navRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, { stiffness: 260, damping: 32, restDelta: 0.001 });

  // Close dropdowns on outside click or navigation
  useEffect(() => {
    setActiveDropdown(null);
    setIsOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setActiveDropdown(null);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const toggleLanguage = () => {
    const newLang = i18n.language === 'en' ? 'vi' : 'en';
    i18n.changeLanguage(newLang);
  };

  interface NavLinkItem {
    name: string;
    path: string;
    desc?: string;
    badge?: string;
  }

  interface NavColumn {
    heading: string;
    links: NavLinkItem[];
  }

  interface NavGroup {
    id: string;
    label: string;
    isGrid?: boolean;
    links?: NavLinkItem[];
    columns?: NavColumn[];
  }

  const navGroups: NavGroup[] = [
    { 
      id: 'works',
      label: t('nav.works'), 
      links: [
        { name: t('nav.projects'), path: '/projects', desc: 'Case studies & prototypes' },
        { name: t('nav.blog'), path: '/blog', desc: 'Engineering logs & thoughts' }
      ]
    },
    { 
      id: 'profile',
      label: t('nav.profile'), 
      links: [
        { name: t('nav.about'), path: '/about', desc: 'Biography & identity' },
        { name: t('nav.experience'), path: '/experience', desc: 'Career & milestones' },
        { name: t('nav.capabilities'), path: '/capabilities', desc: 'Technical matrix' },
        { name: t('nav.cv'), path: '/cv', desc: 'Print-ready A4 Bauhaus resume', badge: 'PDF' }
      ]
    },
    { 
      id: 'labs',
      label: t('nav.labs'), 
      isGrid: true,
      columns: [
        {
          heading: 'WORKSPACE / AI',
          links: [
            { name: t('nav.neuralLab'), path: '/neurallab', badge: 'AI' },
            { name: t('nav.drive') || 'Google Drive', path: '/drive', badge: 'DRIVE' },
            { name: t('nav.docs') || 'Google Docs', path: '/docs', badge: 'DOCS' },
            { name: t('nav.sheets') || 'Google Sheets', path: '/sheets', badge: 'SHEET' },
            { name: t('nav.gmail') || 'Gmail Dispatch', path: '/gmail', badge: 'MAIL' },
            { name: t('nav.calendar') || 'Google Calendar', path: '/calendar', badge: 'CAL' },
            { name: t('nav.chat') || 'Google Chat', path: '/chat', badge: 'CHAT' },
            { name: t('nav.tasks') || 'Google Tasks', path: '/tasks', badge: 'TASK' }
          ]
        },
        {
          heading: 'INTERACTIVE',
          links: [
            { name: t('nav.games') || 'Games Arcade', path: '/games', badge: '8' },
            { name: t('nav.chess') || 'Chess', path: '/games?play=chess', badge: 'PVP' },
            { name: t('nav.xiangqi') || 'Xiangqi', path: '/games?play=xiangqi', badge: 'PVP' },
            { name: t('nav.rubik'), path: '/rubik', badge: '3D' },
            { name: t('nav.dashboard'), path: '/dashboard', badge: 'STAT' },
            { name: t('nav.guestbook'), path: '/guestbook' },
            { name: t('nav.playground'), path: '/playground' }
          ]
        }
      ]
    },
  ];

  return (
    <nav 
      ref={navRef}
      className="sticky top-0 z-50 w-full h-[72px] lg:h-20 bg-white dark:bg-[#1C1B1B] border-b-4 border-black dark:border-bauhaus-yellow shadow-[0_4px_0_0_#000000] dark:shadow-[0_4px_0_0_rgba(255,215,0,0.45)] transition-colors"
    >
      <div className="max-w-7xl mx-auto h-full px-4 lg:px-6 flex items-center justify-between gap-3">
        
        {/* ================= LEFT: BRAND IDENTITY ================= */}
        <div className="flex items-center gap-6">
          <Link 
            to="/" 
            onClick={() => playSound('click')}
            className="flex items-center gap-3 group focus:outline-none"
          >
            <div className="transition-transform group-hover:scale-105">
              <VDBLogo size="sm" />
            </div>
            <div className="flex flex-col">
              <span className="text-2xl lg:text-3xl font-black uppercase tracking-tighter text-black dark:text-white group-hover:text-bauhaus-red transition-colors leading-none">
                coDY
              </span>
              <span className="text-[9px] font-black tracking-widest text-stone-500 uppercase leading-none mt-1 hidden sm:block">
                NEURAL ARCHITECT
              </span>
            </div>
          </Link>
        </div>

        {/* ================= CENTER: MAIN NAVIGATION (DESKTOP) ================= */}
        <div className="hidden lg:flex items-center gap-1 xl:gap-2">
          {/* Home Link */}
          <Link
            to="/"
            onClick={() => playSound('click')}
            className={`px-3.5 py-1.5 uppercase font-black text-xs xl:text-sm tracking-tight border-2 transition-all ${
              location.pathname === '/'
                ? 'bg-bauhaus-red text-white border-black shadow-[2px_2px_0px_black]'
                : 'border-transparent text-black dark:text-white hover:border-black hover:bg-bauhaus-yellow hover:text-black dark:hover:border-white'
            }`}
          >
            {t('nav.home')}
          </Link>

          {/* Navigation Dropdown Groups */}
          {navGroups.map((group) => {
            const isGroupActive = group.isGrid 
              ? group.columns?.some(c => c.links.some(l => location.pathname === l.path))
              : group.links?.some(l => location.pathname === l.path);
            const isOpen = activeDropdown === group.id;

            return (
              <div 
                key={group.id} 
                className="relative"
                onMouseEnter={() => setActiveDropdown(group.id)}
                onMouseLeave={() => setActiveDropdown(null)}
              >
                <button
                  onClick={() => {
                    playSound('click');
                    setActiveDropdown(isOpen ? null : group.id);
                  }}
                  className={`flex items-center gap-1.5 px-3.5 py-1.5 uppercase font-black text-xs xl:text-sm tracking-tight border-2 transition-all cursor-pointer ${
                    isGroupActive
                      ? 'bg-bauhaus-blue text-white border-black shadow-[2px_2px_0px_black]'
                      : isOpen
                      ? 'bg-bauhaus-yellow text-black border-black shadow-[2px_2px_0px_black]'
                      : 'border-transparent text-black dark:text-white hover:border-black hover:bg-bauhaus-yellow hover:text-black dark:hover:border-white'
                  }`}
                >
                  <span>{group.label}</span>
                  <ChevronDown 
                    size={13} 
                    className={`transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} 
                  />
                </button>

                {/* Dropdown Overlay Panel */}
                <AnimatePresence>
                  {isOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 4 }}
                      transition={{ duration: 0.15 }}
                      className={`absolute top-full left-0 mt-1 bg-white dark:bg-stone-900 border-4 border-black dark:border-white shadow-[6px_6px_0px_black] dark:shadow-[6px_6px_0px_white] z-50 ${
                        group.isGrid ? 'w-[380px]' : 'min-w-[220px]'
                      }`}
                    >
                      {/* Grid Layout for Labs */}
                      {group.isGrid && group.columns ? (
                        <div className="grid grid-cols-2 divide-x-2 divide-black dark:divide-white">
                          {group.columns.map((col, idx) => (
                            <div key={idx} className="flex flex-col">
                              <div className="px-3 py-1.5 bg-black text-white dark:bg-white dark:text-black font-black text-[10px] tracking-wider uppercase border-b-2 border-black dark:border-white">
                                {col.heading}
                              </div>
                              <div className="flex flex-col divide-y-2 divide-black/10 dark:divide-white/10">
                                {col.links.map((link) => {
                                  const isSelected = location.pathname === link.path;
                                  return (
                                    <Link
                                      key={link.path}
                                      to={link.path}
                                      onClick={() => {
                                        playSound('click');
                                        setActiveDropdown(null);
                                      }}
                                      className={`px-3 py-2 flex items-center justify-between text-xs font-black uppercase tracking-tight transition-colors ${
                                        isSelected
                                          ? 'bg-bauhaus-yellow text-black font-black'
                                          : 'text-black dark:text-white hover:bg-bauhaus-red hover:text-white'
                                      }`}
                                    >
                                      <span className="truncate">{link.name}</span>
                                      {link.badge && (
                                        <span className={`text-[8px] px-1 py-0.2 border border-black font-black uppercase ${
                                          isSelected ? 'bg-black text-white' : 'bg-bauhaus-yellow text-black'
                                        }`}>
                                          {link.badge}
                                        </span>
                                      )}
                                    </Link>
                                  );
                                })}
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : (
                        /* Standard Dropdown List */
                        <div className="flex flex-col divide-y-2 divide-black dark:divide-white">
                          {group.links?.map((link) => {
                            const isSelected = location.pathname === link.path;
                            return (
                              <Link
                                key={link.path}
                                to={link.path}
                                onClick={() => {
                                  playSound('click');
                                  setActiveDropdown(null);
                                }}
                                className={`px-4 py-2.5 flex items-center justify-between gap-2 transition-colors ${
                                  isSelected
                                    ? 'bg-bauhaus-yellow text-black'
                                    : 'text-black dark:text-white hover:bg-bauhaus-red hover:text-white'
                                }`}
                              >
                                <div className="flex flex-col min-w-0">
                                  <span className="font-black uppercase text-xs tracking-tight truncate">
                                    {link.name}
                                  </span>
                                  {link.desc && (
                                    <span className={`text-[10px] opacity-75 font-mono truncate ${isSelected ? 'text-black' : ''}`}>
                                      {link.desc}
                                    </span>
                                  )}
                                </div>
                                {link.badge && (
                                  <span className={`shrink-0 text-[9px] px-1.5 py-0.5 border border-black font-black uppercase ${
                                    isSelected ? 'bg-black text-white' : 'bg-bauhaus-yellow text-black'
                                  }`}>
                                    {link.badge}
                                  </span>
                                )}
                              </Link>
                            );
                          })}
                        </div>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>

        {/* ================= RIGHT: CONSOLIDATED UTILITIES & ACTIONS ================= */}
        <div className="flex items-center gap-2 sm:gap-2.5">
          {/* Command Palette (⌘K) Trigger */}
          <button
            onClick={() => {
              playSound('click');
              window.dispatchEvent(new CustomEvent('open-command-palette'));
            }}
            className="hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 bg-white dark:bg-stone-800 hover:bg-bauhaus-yellow hover:text-black border-2 border-black dark:border-white text-black dark:text-white font-black text-xs uppercase tracking-tight shadow-[2px_2px_0px_black] dark:shadow-[2px_2px_0px_rgba(255,215,0,0.85)] active:translate-x-0.5 active:translate-y-0.5 active:shadow-none transition-all cursor-pointer"
            title="Command Palette (Ctrl/Cmd + K)"
          >
            <Search size={13} className="shrink-0" />
            <span className="hidden xl:inline text-[10px] font-mono bg-black text-white dark:bg-bauhaus-yellow dark:text-black px-1 py-0.2">
              ⌘K
            </span>
          </button>

          {/* AI CHAT Trigger Button */}
          <button
            onClick={() => {
              playSound('click');
              window.dispatchEvent(new CustomEvent('open-ai-assistant'));
            }}
            className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 bg-bauhaus-yellow hover:bg-black hover:text-white border-2 border-black dark:border-white text-black font-black text-xs uppercase tracking-tight shadow-[2px_2px_0px_black] dark:shadow-[2px_2px_0px_white] active:translate-x-0.5 active:translate-y-0.5 active:shadow-none transition-all cursor-pointer"
            title="Open Gemini AI Assistant"
          >
            <Bot size={14} className="flex-shrink-0" />
            <span className="hidden md:inline font-black">AI CHAT</span>
          </button>

          {/* Unified System Controls (Language + Theme Segmented Box) */}
          <div className="flex items-center border-2 border-black dark:border-white bg-white dark:bg-stone-800 divide-x-2 divide-black dark:divide-white shadow-[2px_2px_0px_black] dark:shadow-[2px_2px_0px_white]">
            {/* Language Switcher */}
            <button
              onClick={() => {
                playSound('click');
                toggleLanguage();
              }}
              className="flex items-center gap-1 px-2.5 py-1 text-black dark:text-white hover:bg-bauhaus-blue hover:text-white dark:hover:bg-bauhaus-blue transition-colors font-black text-xs uppercase cursor-pointer"
              title={`Switch Language (Current: ${i18n.language.toUpperCase()})`}
            >
              <Languages size={13} />
              <span>{i18n.language.toUpperCase()}</span>
            </button>

            {/* Theme Cycler */}
            <button
              onClick={() => {
                playSound('switch');
                toggleMode();
              }}
              className="flex items-center gap-1 px-2.5 py-1 text-black dark:text-white hover:bg-bauhaus-yellow hover:text-black dark:hover:bg-bauhaus-yellow dark:hover:text-black transition-colors font-black text-xs uppercase cursor-pointer"
              title={`Cycle Theme (Current: ${mode.toUpperCase()})`}
            >
              {mode === 'draft' ? (
                <>
                  <DraftingCompass size={13} className="text-bauhaus-blue" />
                  <span className="hidden sm:inline">DRAFT</span>
                </>
              ) : mode === 'bauhaus-dark' ? (
                <>
                  <Palette size={13} className="text-bauhaus-yellow" />
                  <span className="hidden sm:inline">DARK</span>
                </>
              ) : (
                <>
                  <Palette size={13} className="text-bauhaus-red" />
                  <span className="hidden sm:inline">LIGHT</span>
                </>
              )}
            </button>
          </div>

          {/* User Auth Identity Button */}
          {user ? (
            <button
              onClick={() => {
                playSound('click');
                setIsProfileOpen(true);
              }}
              className="flex items-center gap-1.5 p-1 border-2 border-black dark:border-white bg-white dark:bg-stone-800 shadow-[2px_2px_0px_black] dark:shadow-[2px_2px_0px_white] hover:bg-bauhaus-yellow hover:text-black transition-all cursor-pointer"
              title="Open User Profile"
            >
              {user.photoURL ? (
                <img 
                  src={user.photoURL} 
                  alt={user.displayName || "User"} 
                  className="w-5 h-5 border border-black object-cover" 
                />
              ) : (
                <div className="w-5 h-5 bg-bauhaus-blue text-white flex items-center justify-center font-black text-[10px]">
                  {user.displayName?.charAt(0) || "U"}
                </div>
              )}
              <span className="hidden xl:inline text-xs font-black uppercase text-black dark:text-white truncate max-w-[80px]">
                {user.displayName?.split(' ')[0] || 'User'}
              </span>
            </button>
          ) : (
            <button
              onClick={() => {
                playSound('click');
                loginWithGoogle();
              }}
              className="flex items-center gap-1 px-2.5 py-1.5 border-2 border-black dark:border-white bg-white dark:bg-stone-800 text-black dark:text-white hover:bg-bauhaus-blue hover:text-white font-black text-xs uppercase tracking-tight shadow-[2px_2px_0px_black] dark:shadow-[2px_2px_0px_white] active:translate-x-0.5 active:translate-y-0.5 active:shadow-none transition-all cursor-pointer"
              title="Google Sign-In"
            >
              <LogIn size={13} className="text-bauhaus-red" />
              <span className="hidden sm:inline">LOGIN</span>
            </button>
          )}

          {/* Contact CTA Button */}
          <Link 
            to="/contact" 
            onClick={() => playSound('click')}
            className="hidden md:inline-flex items-center px-3.5 py-1.5 bg-bauhaus-red hover:bg-black hover:text-white text-white border-2 border-black uppercase font-black text-xs tracking-tight shadow-[2px_2px_0px_black] active:translate-x-0.5 active:translate-y-0.5 active:shadow-none transition-all"
          >
            {t('common.contactMe')}
          </Link>
          
          {/* Mobile Menu Button */}
          <button
            onClick={() => {
              playSound('click');
              setIsOpen(!isOpen);
            }}
            className="lg:hidden p-1.5 border-2 border-black dark:border-white bg-bauhaus-yellow text-black shadow-[2px_2px_0px_black] dark:shadow-[2px_2px_0px_white] active:shadow-none active:translate-x-0.5 active:translate-y-0.5 cursor-pointer flex items-center justify-center"
            aria-label="Toggle Navigation Menu"
          >
            {isOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {/* Cloud User Profile Modal */}
      <UserProfileModal isOpen={isProfileOpen} onClose={() => setIsProfileOpen(false)} />

      {/* ================= MOBILE NAVIGATION DRAWER ================= */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-x-0 top-18 bottom-0 bg-white dark:bg-stone-900 border-b-4 border-black dark:border-white z-40 overflow-y-auto p-6 flex flex-col gap-6 lg:hidden"
          >
            {/* Mobile Header Bar */}
            <div className="flex items-center justify-between pb-4 border-b-2 border-black dark:border-white">
              <span className="font-black uppercase text-sm tracking-widest text-stone-500">
                NAVIGATION MATRIX
              </span>
              <button
                onClick={() => setIsOpen(false)}
                className="p-1 border-2 border-black bg-bauhaus-red text-white"
              >
                <X size={16} />
              </button>
            </div>

            {/* Quick Home Link */}
            <Link
              to="/"
              onClick={() => setIsOpen(false)}
              className={`p-3 border-2 border-black font-black uppercase text-base flex items-center justify-between shadow-[2px_2px_0px_black] ${
                location.pathname === '/' ? 'bg-bauhaus-red text-white' : 'bg-white text-black'
              }`}
            >
              <span>{t('nav.home')}</span>
              <span className="text-xs font-mono">/</span>
            </Link>

            {/* Categorized Navigation Groups */}
            {navGroups.map((group) => (
              <div key={group.id} className="flex flex-col gap-2">
                <div className="text-[11px] font-black uppercase tracking-wider text-stone-500 flex items-center gap-2">
                  <span className="w-2 h-2 bg-bauhaus-blue inline-block"></span>
                  {group.label}
                </div>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {group.isGrid && group.columns
                    ? group.columns.flatMap(c => c.links).map((link) => {
                        const isSelected = location.pathname === link.path;
                        return (
                          <Link
                            key={link.path}
                            to={link.path}
                            onClick={() => setIsOpen(false)}
                            className={`p-2.5 border-2 border-black font-black uppercase text-xs flex items-center justify-between shadow-[2px_2px_0px_black] ${
                              isSelected ? 'bg-bauhaus-yellow text-black' : 'bg-stone-50 dark:bg-stone-800 text-black dark:text-white'
                            }`}
                          >
                            <span>{link.name}</span>
                            {link.badge && (
                              <span className="text-[9px] px-1 bg-black text-white">
                                {link.badge}
                              </span>
                            )}
                          </Link>
                        );
                      })
                    : group.links?.map((link) => {
                        const isSelected = location.pathname === link.path;
                        return (
                          <Link
                            key={link.path}
                            to={link.path}
                            onClick={() => setIsOpen(false)}
                            className={`p-2.5 border-2 border-black font-black uppercase text-xs flex items-center justify-between shadow-[2px_2px_0px_black] ${
                              isSelected ? 'bg-bauhaus-yellow text-black' : 'bg-stone-50 dark:bg-stone-800 text-black dark:text-white'
                            }`}
                          >
                            <span>{link.name}</span>
                            <span className="text-[10px] text-stone-400 font-mono">→</span>
                          </Link>
                        );
                      })}
                </div>
              </div>
            ))}

            {/* Mobile Contact Link */}
            <Link
              to="/contact"
              onClick={() => setIsOpen(false)}
              className="mt-2 p-3 bg-bauhaus-red text-white border-2 border-black font-black uppercase text-center text-sm shadow-[4px_4px_0px_black]"
            >
              {t('common.contactMe')}
            </Link>
          </motion.div>
        )}
      </AnimatePresence>
      {/* 3-Color Bauhaus Scroll Progress Bar */}
      <motion.div
        style={{ scaleX: smoothProgress, transformOrigin: '0% 50%' }}
        className="absolute bottom-[-4px] left-0 right-0 h-1 bg-gradient-to-r from-bauhaus-red via-bauhaus-blue to-bauhaus-yellow pointer-events-none"
      />
    </nav>
  );
};

export default Navbar;
