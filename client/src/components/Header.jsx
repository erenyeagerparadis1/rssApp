import React, { useState } from 'react';
import { useConfig } from '../contexts/ConfigContext';

export default function Header({ onRefresh, loading, onOpenSettings }) {
  const { config, toggleTheme } = useConfig();

  return (
    <header className="flex items-center gap-2 sm:gap-3 px-3 sm:px-4 py-2 sm:py-2.5 themed-bg-dark border-b themed-border-subtle flex-shrink-0">
      {/* App title */}
      <div className="flex items-center gap-1.5 sm:gap-2">
        <span className="text-emerald-500 text-base sm:text-lg">■</span>
        <h1 className="font-mono text-xs sm:text-sm font-bold tracking-[0.2em] themed-text">
          NEWSWATCH
        </h1>
      </div>

      <div className="flex items-center gap-1.5 sm:gap-2 ml-auto">
        {/* Sweep button */}
        <button
          onClick={onRefresh}
          disabled={loading}
          className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 themed-bg-muted themed-bg-muted-hover border themed-border rounded text-xs font-mono themed-text-secondary hover:themed-text transition-colors disabled:opacity-30 disabled:cursor-not-allowed touch-manipulation"
        >
          <span className={loading ? 'animate-spin' : ''}>↻</span>
          <span className="hidden sm:inline">SWEEP</span>
        </button>

        {/* Settings */}
        <button
          onClick={onOpenSettings}
          className="w-9 h-9 sm:w-8 sm:h-8 flex items-center justify-center rounded themed-bg-muted themed-bg-muted-hover border themed-border themed-text-muted hover:themed-text transition-colors touch-manipulation"
          title="Settings"
        >
          ⚙
        </button>

        {/* Theme toggle */}
        <button
          onClick={toggleTheme}
          className="w-9 h-9 sm:w-8 sm:h-8 flex items-center justify-center rounded themed-bg-muted themed-bg-muted-hover border themed-border themed-text-muted hover:themed-text transition-colors touch-manipulation"
          title="Toggle theme"
        >
          {config.theme === 'dark' ? '☀️' : '🌙'}
        </button>
      </div>
    </header>
  );
}
