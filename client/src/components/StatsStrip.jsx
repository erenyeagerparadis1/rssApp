import React from 'react';

const CATEGORIES = [
  { key: 'international', label: 'INTL', color: '#3b82f6' },
  { key: 'national', label: 'NAT', color: '#f97316' },
  { key: 'regional', label: 'REG', color: '#10b981' },
  { key: 'money', label: 'MON', color: '#eab308' },
  { key: 'cybersecurity', label: 'SEC', color: '#ef4444' },
];

export default function StatsStrip({ data, matchCounts = {}, activeCategory, onCategoryChange }) {
  return (
    <div className="flex items-stretch gap-1 px-1.5 sm:px-2 py-1 sm:py-1.5 themed-bg-dark border-b themed-border-subtle overflow-x-auto scrollbar-none">
      {CATEGORIES.map((cat) => {
        const catData = data?.categories?.[cat.key];
        const count = catData?.items?.length || 0;
        const mc = matchCounts[cat.key] || 0;
        const isActive = activeCategory === cat.key;

        return (
          <button
            key={cat.key}
            onClick={() => onCategoryChange(cat.key)}
            className={`flex items-center gap-1 sm:gap-1.5 px-2 sm:px-2.5 py-1.5 sm:py-1 rounded font-mono text-[11px] sm:text-[10px] min-w-fit flex-1 justify-center transition-all touch-manipulation ${
              isActive ? 'md:ring-0 ring-1' : 'md:opacity-100 opacity-70'
            }`}
            style={{
              backgroundColor: isActive ? `${cat.color}20` : `${cat.color}10`,
              border: `1px solid ${cat.color}${isActive ? '55' : '22'}`,
              ringColor: cat.color,
              '--tw-ring-color': cat.color,
            }}
          >
            <span style={{ color: cat.color }} className="font-bold tracking-wider">
              {cat.label}
            </span>
            <span className="themed-text-secondary hidden sm:inline">{count}</span>
            {mc > 0 && (
              <span style={{ color: cat.color }} className="hidden sm:inline">🔑{mc}</span>
            )}
          </button>
        );
      })}
    </div>
  );
}
