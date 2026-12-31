import React, { createContext, useContext, useState, useEffect } from 'react';
import { playSound } from '../lib/audio';

export type ThemeMode = 'bauhaus' | 'bauhaus-dark' | 'draft';

interface ThemeContextType {
  mode: ThemeMode;
  toggleMode: () => void;
  setThemeMode: (mode: ThemeMode) => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [mode, setMode] = useState<ThemeMode>(() => {
    try {
      const saved = localStorage.getItem('portfolio-theme');
      return (saved as ThemeMode) || 'bauhaus';
    } catch {
      return 'bauhaus';
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('portfolio-theme', mode);
    } catch {
      // Ignore storage errors in restricted WebViews
    }
    
    // Manage class lists for modes
    if (mode === 'draft') {
      document.body.classList.add('draft-mode');
      document.documentElement.classList.remove('dark');
    } else if (mode === 'bauhaus-dark') {
      document.body.classList.remove('draft-mode');
      document.documentElement.classList.add('dark');
    } else {
      document.body.classList.remove('draft-mode');
      document.documentElement.classList.remove('dark');
    }
  }, [mode]);

  const toggleMode = () => {
    playSound('switch');
    setMode(prev => {
      if (prev === 'bauhaus') return 'bauhaus-dark';
      if (prev === 'bauhaus-dark') return 'draft';
      return 'bauhaus';
    });
  };

  const setThemeMode = (newMode: ThemeMode) => {
    playSound('click');
    setMode(newMode);
  };

  return (
    <ThemeContext.Provider value={{ mode, toggleMode, setThemeMode }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};
