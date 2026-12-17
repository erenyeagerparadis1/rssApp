import React, { useState } from 'react';
import { useConfig } from '../contexts/ConfigContext';

const ACCENT = {
  international: '#3b82f6',
  national: '#f97316',
  regional: '#10b981',
  money: '#eab308',
  cybersecurity: '#ef4444',
};

const LABELS = {
  international: 'International',
  national: 'National',
  regional: 'Regional',
  money: 'Money',
  cybersecurity: 'Cybersecurity',
};

const ALL_CATEGORIES = Object.keys(LABELS);

export default function KeywordManager() {
  const { config, addKeyword, removeKeyword, getCategoryKeywords } = useConfig();
  const [openCat, setOpenCat] = useState(null);
  const [input, setInput] = useState('');
  const [color, setColor] = useState('#ef4444');
  const [type, setType] = useState('include');

  const handleAdd = (e, category) => {
    e.preventDefault();
    const word = input.trim();
    if (word) {
      addKeyword(category, word, color, type);
      setInput('');
    }
  };

  return (
    <div className="space-y-2">
      <h3 className="font-mono text-xs font-bold themed-text-secondary tracking-wider">
        🔑 HOT KEYWORDS
      </h3>
      {ALL_CATEGORIES.map((cat) => {
        const catKw = getCategoryKeywords(cat);
        const accent = ACCENT[cat];
        const isOpen = openCat === cat;
        const totalCount = catKw.include.length + catKw.exclude.length;

        return (
          <div key={cat} className="rounded border themed-border-subtle overflow-hidden">
            {/* Category header toggle */}
            <button
              onClick={() => setOpenCat(isOpen ? null : cat)}
              className="flex items-center gap-2 w-full px-3 py-2 text-left themed-bg-muted-hover transition-colors"
            >
              <span
                className="w-2 h-2 rounded-full flex-shrink-0"
                style={{ backgroundColor: accent }}
              />
              <span className="font-mono text-[11px] font-bold tracking-wider" style={{ color: accent }}>
                {LABELS[cat]}
              </span>
              {totalCount > 0 && (
                <span className="font-mono text-[10px] themed-text-muted">
                  {catKw.include.length}↑ {catKw.exclude.length}↓
                </span>
              )}
              <span className="ml-auto themed-text-muted text-[10px]">{isOpen ? '▾' : '▸'}</span>
            </button>

            {isOpen && (
              <div className="px-3 pb-3 space-y-2">
                {/* Include chips */}
                {catKw.include.length > 0 && (
                  <div>
                    <p className="font-mono text-[9px] themed-text-muted mb-1">INCLUDE</p>
                    <div className="flex flex-wrap gap-1">
                      {catKw.include.map((kw) => (
                        <span
                          key={kw.word}
                          className="inline-flex items-center gap-1 font-mono text-[10px] px-2 py-0.5 rounded cursor-pointer hover:opacity-80 transition-opacity"
                          style={{ backgroundColor: `${kw.color}22`, color: kw.color, border: `1px solid ${kw.color}44` }}
                          onClick={() => removeKeyword(cat, kw.word, 'include')}
                          title={`Remove "${kw.word}"`}
                        >
                          ✓ {kw.word} <span className="opacity-60">×</span>
                        </span>
                      ))}
                    </div>
                  </div>
                )}
                {/* Exclude chips */}
                {catKw.exclude.length > 0 && (
                  <div>
                    <p className="font-mono text-[9px] themed-text-muted mb-1">EXCLUDE</p>
                    <div className="flex flex-wrap gap-1">
                      {catKw.exclude.map((kw) => (
                        <span
                          key={kw.word}
                          className="inline-flex items-center gap-1 font-mono text-[10px] px-2 py-0.5 rounded cursor-pointer hover:opacity-80 transition-opacity bg-red-500/15 text-red-400 border border-red-500/30 line-through"
                          onClick={() => removeKeyword(cat, kw.word, 'exclude')}
                          title={`Remove exclude "${kw.word}"`}
                        >
                          ✕ {kw.word} <span className="opacity-60">×</span>
                        </span>
                      ))}
                    </div>
                  </div>
                )}
                {/* Add form */}
                <form onSubmit={(e) => handleAdd(e, cat)} className="flex items-center gap-1.5 pt-1">
                  <select
                    value={type}
                    onChange={(e) => setType(e.target.value)}
                    className="themed-bg-muted border themed-border rounded px-1.5 py-1 text-[10px] themed-text-secondary font-mono focus:outline-none"
                  >
                    <option value="include">Include</option>
                    <option value="exclude">Exclude</option>
                  </select>
                  <input
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder="keyword..."
                    maxLength={50}
                    className="flex-1 themed-bg-muted border themed-border rounded px-2 py-1 text-[10px] themed-text placeholder:themed-text-faint font-mono focus:outline-none"
                  />
                  <input
                    type="color"
                    value={color}
                    onChange={(e) => setColor(e.target.value)}
                    className="w-5 h-5 rounded cursor-pointer border-0 bg-transparent"
                    title="Color"
                  />
                  <button
                    type="submit"
                    disabled={!input.trim()}
                    className="px-2 py-1 themed-bg-muted themed-bg-muted-hover border themed-border rounded text-[10px] font-mono themed-text-secondary disabled:opacity-30 transition-colors"
                  >
                    ADD
                  </button>
                </form>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
