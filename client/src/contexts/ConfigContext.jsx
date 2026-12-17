import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { loadConfig, saveConfig } from '../utils/storage';

const ConfigContext = createContext(null);

export function ConfigProvider({ children }) {
  const [config, setConfigState] = useState(() => loadConfig());

  // Apply theme class to <html>
  useEffect(() => {
    const root = document.documentElement;
    if (config.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [config.theme]);

  const updateConfig = useCallback((updates) => {
    setConfigState((prev) => {
      const next = { ...prev, ...updates };
      saveConfig(next);
      return next;
    });
  }, []);

  // Per-category keyword operations
  const addKeyword = useCallback((category, word, color = '#ef4444', type = 'include') => {
    setConfigState((prev) => {
      const catKw = { ...prev.categoryKeywords };
      const catConf = { ...catKw[category] };
      const list = [...(catConf[type] || [])];
      const exists = list.some((k) => k.word.toLowerCase() === word.toLowerCase());
      if (exists) return prev;
      list.push({ word, color });
      catConf[type] = list;
      catKw[category] = catConf;
      const next = { ...prev, categoryKeywords: catKw };
      saveConfig(next);
      return next;
    });
  }, []);

  const removeKeyword = useCallback((category, word, type = 'include') => {
    setConfigState((prev) => {
      const catKw = { ...prev.categoryKeywords };
      const catConf = { ...catKw[category] };
      catConf[type] = (catConf[type] || []).filter(
        (k) => k.word.toLowerCase() !== word.toLowerCase()
      );
      catKw[category] = catConf;
      const next = { ...prev, categoryKeywords: catKw };
      saveConfig(next);
      return next;
    });
  }, []);

  const setKeywordFilterMode = useCallback((category, mode) => {
    setConfigState((prev) => {
      const catKw = { ...prev.categoryKeywords };
      catKw[category] = { ...catKw[category], filterMode: mode };
      const next = { ...prev, categoryKeywords: catKw };
      saveConfig(next);
      return next;
    });
  }, []);

  const toggleSource = useCallback((sourceKey) => {
    setConfigState((prev) => {
      const disabled = prev.disabledSources.includes(sourceKey)
        ? prev.disabledSources.filter((s) => s !== sourceKey)
        : [...prev.disabledSources, sourceKey];
      const next = { ...prev, disabledSources: disabled };
      saveConfig(next);
      return next;
    });
  }, []);

  const toggleTheme = useCallback(() => {
    setConfigState((prev) => {
      const next = { ...prev, theme: prev.theme === 'dark' ? 'light' : 'dark' };
      saveConfig(next);
      return next;
    });
  }, []);

  const replaceConfig = useCallback((newConfig) => {
    saveConfig(newConfig);
    setConfigState(newConfig);
  }, []);

  // Helper to get keywords for a category
  const getCategoryKeywords = useCallback(
    (category) => config.categoryKeywords?.[category] || { include: [], exclude: [], filterMode: 'all' },
    [config.categoryKeywords]
  );

  return (
    <ConfigContext.Provider
      value={{
        config,
        updateConfig,
        addKeyword,
        removeKeyword,
        toggleSource,
        toggleTheme,
        setKeywordFilterMode,
        replaceConfig,
        getCategoryKeywords,
      }}
    >
      {children}
    </ConfigContext.Provider>
  );
}

export function useConfig() {
  const ctx = useContext(ConfigContext);
  if (!ctx) throw new Error('useConfig must be used within ConfigProvider');
  return ctx;
}
