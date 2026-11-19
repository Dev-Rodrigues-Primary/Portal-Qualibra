import React, { createContext, useContext, useState, useEffect } from 'react';

const PortalContext = createContext();

const FAVORITES_KEY = 'qualibra_favorites_v1';
const RECENTS_KEY = 'qualibra_recent_tools_v1';

export function PortalProvider({ children }) {
  const [favorites, setFavorites] = useState(() => {
    try {
      const saved = localStorage.getItem(FAVORITES_KEY);
      return saved ? JSON.parse(saved) : ['reforma-tributaria', 'fator-r', 'calendario-fiscal'];
    } catch {
      return ['reforma-tributaria', 'fator-r', 'calendario-fiscal'];
    }
  });

  const [recentTools, setRecentTools] = useState(() => {
    try {
      const saved = localStorage.getItem(RECENTS_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isEstamosAquiOpen, setIsEstamosAquiOpen] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(FAVORITES_KEY, JSON.stringify(favorites));
    } catch (e) {
      console.error('Erro ao salvar favoritos', e);
    }
  }, [favorites]);

  useEffect(() => {
    try {
      localStorage.setItem(RECENTS_KEY, JSON.stringify(recentTools));
    } catch (e) {
      console.error('Erro ao salvar recentes', e);
    }
  }, [recentTools]);

  const isFavorite = (id) => Array.isArray(favorites) && favorites.includes(id);

  const toggleFavorite = (id) => {
    setFavorites((prev) => {
      const arr = Array.isArray(prev) ? prev : [];
      return arr.includes(id) ? arr.filter((item) => item !== id) : [...arr, id];
    });
  };

  const registerAccess = (tool) => {
    if (!tool || !tool.id) return;
    setRecentTools((prev) => {
      const arr = Array.isArray(prev) ? prev : [];
      const filtered = arr.filter((item) => item.id !== tool.id);
      return [tool, ...filtered].slice(0, 8);
    });
  };

  return (
    <PortalContext.Provider
      value={{
        favorites,
        isFavorite,
        toggleFavorite,
        recentTools,
        registerAccess,
        isSearchOpen,
        setIsSearchOpen,
        isEstamosAquiOpen,
        setIsEstamosAquiOpen
      }}
    >
      {children}
    </PortalContext.Provider>
  );
}

export function usePortal() {
  const context = useContext(PortalContext);
  if (!context) {
    throw new Error('usePortal deve ser usado dentro de um PortalProvider');
  }
  return context;
}