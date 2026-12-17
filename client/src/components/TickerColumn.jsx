import React, { useState, useMemo, useRef, useCallback } from 'react';
import TickerItem from './TickerItem';
import KeywordFilterBar from './KeywordFilterBar';
import ErrorBadge from './ErrorBadge';
import { useConfig } from '../contexts/ConfigContext';
import { getMatchingKeywords, matchesExclude } from '../utils/highlighter.jsx';

const ACCENT_MAP = {
  international: { color: '#3b82f6', glow: 'glow-blue', label: 'INTERNATIONAL' },
  national: { color: '#f97316', glow: 'glow-orange', label: 'NATIONAL' },
  regional: { color: '#10b981', glow: 'glow-emerald', label: 'REGIONAL' },
  money: { color: '#eab308', glow: 'glow-gold', label: 'MONEY' },
  cybersecurity: { color: '#ef4444', glow: 'glow-red', label: 'CYBERSECURITY' },
};

export default function TickerColumn({ category, data, loading, error }) {
  const [expandedId, setExpandedId] = useState(null);
  const scrollRef = useRef(null);
  const { config, getCategoryKeywords } = useConfig();

  const accent = ACCENT_MAP[category] || ACCENT_MAP.international;
  const catKw = getCategoryKeywords(category);

  // Filter: include first, then exclude. If 0 hits, fallback to all.
  const { filteredItems, zeroHits } = useMemo(() => {
    if (!data?.items) return { filteredItems: [], zeroHits: false };
    let items = data.items.filter((item) => !config.disabledSources.includes(item.sourceKey));
    const allItems = items;

    // Step 1: Include — if include keywords exist, keep only matching items
    if (catKw.include.length > 0) {
      items = items.filter((item) => {
        const text = `${item.title} ${item.snippet}`;
        return getMatchingKeywords(text, catKw.include).length > 0;
      });
    }

    // Step 2: Exclude — remove items matching exclude keywords
    if (catKw.exclude.length > 0) {
      items = items.filter((item) => {
        const text = `${item.title} ${item.snippet}`;
        return !matchesExclude(text, catKw.exclude);
      });
    }

    // If filtering produced 0 results but we have keywords, show 0 hits and fallback to all
    const hasFilters = catKw.include.length > 0 || catKw.exclude.length > 0;
    if (hasFilters && items.length === 0 && allItems.length > 0) {
      return { filteredItems: allItems, zeroHits: true };
    }

    return { filteredItems: items, zeroHits: false };
  }, [data?.items, config.disabledSources, catKw]);

  const handleToggle = useCallback((id) => {
    setExpandedId((prev) => (prev === id ? null : id));
  }, []);

  // Count include keyword matches for header badge
  const matchCount = useMemo(() => {
    if (catKw.include.length === 0 || !data?.items) return 0;
    return data.items.filter((item) => {
      const text = `${item.title} ${item.snippet}`;
      return getMatchingKeywords(text, catKw.include).length > 0;
    }).length;
  }, [data?.items, catKw.include]);

  // Count excluded items
  const excludeCount = useMemo(() => {
    if (catKw.exclude.length === 0 || !data?.items) return 0;
    return data.items.filter((item) => {
      const text = `${item.title} ${item.snippet}`;
      return matchesExclude(text, catKw.exclude);
    }).length;
  }, [data?.items, catKw.exclude]);

  return (
    <div className="flex flex-col h-full themed-bg rounded-lg border themed-border-subtle overflow-hidden">
      {/* Column header */}
      <div
        className="flex items-center gap-2 px-3 py-2 border-b themed-border-subtle flex-shrink-0"
        style={{ borderLeft: `3px solid ${accent.color}` }}
      >
        <h2
          className={`font-mono text-xs font-bold tracking-wider ${accent.glow}`}
          style={{ color: accent.color }}
        >
          {accent.label}
        </h2>
        {data && (
          <span className="font-mono text-[10px] themed-text-muted ml-1">
            {filteredItems.length}
          </span>
        )}
        {matchCount > 0 && (
          <span
            className="font-mono text-[10px] px-1.5 py-0.5 rounded"
            style={{ backgroundColor: `${accent.color}20`, color: accent.color }}
          >
            🔑{matchCount}
          </span>
        )}
        {excludeCount > 0 && (
          <span className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-red-500/15 text-red-400">
            −{excludeCount}
          </span>
        )}
        {data && <ErrorBadge errors={data.errors} totalSources={data.totalSources} />}
        {data?.activeSources != null && (
          <span className="ml-auto font-mono text-[9px] themed-text-faint">
            {data.activeSources}/{data.totalSources}
          </span>
        )}
      </div>

      {/* Keyword filter bar (all columns) */}
      <KeywordFilterBar category={category} accentColor={accent.color} />

      {/* Items list */}
      <div
        ref={scrollRef}
        className="flex-1 overflow-y-auto min-h-0"
        role="feed"
        aria-label={`${accent.label} news feed`}
      >
        {loading && !data && (
          <div className="p-3 space-y-3">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="animate-pulse space-y-1.5">
                <div className="flex gap-2">
                  <div
                    className="h-4 w-10 rounded"
                    style={{ backgroundColor: `${accent.color}15` }}
                  />
                  <div className="h-4 w-8 rounded themed-bg-muted ml-auto" />
                </div>
                <div className="h-4 w-full rounded themed-bg-muted" />
              </div>
            ))}
          </div>
        )}

        {error && !data && (
          <div className="p-4 text-center">
            <p className="text-xs text-red-400 font-mono">FEED ERROR</p>
            <p className="text-[10px] themed-text-muted mt-1">{error}</p>
          </div>
        )}

        {zeroHits && (
          <div className="px-3 py-1.5 border-b themed-border-subtle">
            <p className="font-mono text-[10px] text-amber-400">
              0 keyword hits — showing all news
            </p>
          </div>
        )}

        {filteredItems.length === 0 && !loading && data && (
          <div className="p-4 text-center">
            <p className="text-xs themed-text-muted font-mono">NO ITEMS</p>
          </div>
        )}

        {filteredItems.map((item) => (
          <TickerItem
            key={item.id}
            item={item}
            isExpanded={expandedId === item.id}
            onToggle={() => handleToggle(item.id)}
            accentColor={accent.color}
            includeKeywords={catKw.include}
          />
        ))}
      </div>
    </div>
  );
}
