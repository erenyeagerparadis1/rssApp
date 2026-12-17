import React from 'react';
import { timeAgo } from '../utils/time';

export default function StatusBar({ data, loading, onRefresh }) {
  const fetchedAt = data?.fetchedAt;
  const totalSources = data?.totalSources || 0;
  const activeSources = data?.activeSources || 0;

  const healthColor =
    totalSources === 0
      ? 'text-gray-600'
      : activeSources === totalSources
        ? 'text-emerald-500'
        : activeSources > totalSources / 2
          ? 'text-amber-500'
          : 'text-red-500';

  return (
    <div className="flex items-center gap-2 sm:gap-3 px-3 sm:px-4 py-1.5 themed-bg-dark border-t themed-border-subtle font-mono text-[11px] sm:text-[10px] themed-text-muted flex-shrink-0 safe-bottom">
      <span>
        <span className="themed-text-secondary">{fetchedAt ? timeAgo(fetchedAt) : '—'}</span>
      </span>
      <span className="themed-text-faint hidden sm:inline">│</span>
      <span className="hidden sm:inline">
        SOURCES{' '}
        <span className={healthColor}>
          {activeSources}/{totalSources}
        </span>
      </span>
      <span className="themed-text-faint hidden sm:inline">│</span>
      <span className="hidden sm:inline">
        NEXT <span className="themed-text-secondary">30m</span>
      </span>
      {/* Mobile: compact source health dot */}
      <span className={`sm:hidden w-2 h-2 rounded-full ${healthColor.replace('text-', 'bg-')}`} title={`${activeSources}/${totalSources} sources`} />
      <button
        onClick={onRefresh}
        disabled={loading}
        className="ml-auto px-2 py-1 sm:py-0.5 rounded themed-bg-muted themed-bg-muted-hover themed-text-muted transition-colors disabled:opacity-30 disabled:cursor-not-allowed touch-manipulation"
      >
        {loading ? '⟳' : '↻'}
        <span className="hidden sm:inline"> {loading ? 'SWEEPING...' : 'MANUAL SWEEP'}</span>
      </button>
    </div>
  );
}
