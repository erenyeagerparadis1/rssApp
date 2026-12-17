import React, { useState } from 'react';
import { useConfig } from '../contexts/ConfigContext';

export default function KeywordFilterBar({ category, accentColor }) {
  const { getCategoryKeywords, addKeyword, removeKeyword } = useConfig();
  const catKw = getCategoryKeywords(category);
  const { include, exclude } = catKw;
  const [showAdd, setShowAdd] = useState(false);
  const [input, setInput] = useState('');
  const [addType, setAddType] = useState('include');

  const hasAny = include.length > 0 || exclude.length > 0;

  const handleAdd = (e) => {
    e.preventDefault();
    const word = input.trim();
    if (word) {
      addKeyword(category, word, addType === 'include' ? accentColor : '#ef4444', addType);
      setInput('');
    }
  };

  if (!hasAny && !showAdd) {
    return (
      <div className="px-2 py-1 border-b themed-border-subtle">
        <button
          onClick={() => setShowAdd(true)}
          className="font-mono text-[9px] themed-text-faint hover:themed-text-muted transition-colors"
        >
          + ADD KEYWORDS
        </button>
      </div>
    );
  }

  return (
    <div className="px-2 py-1.5 border-b themed-border-subtle space-y-1">
      {/* Top row: add button */}
      <div className="flex items-center gap-1.5">
        <span className="font-mono text-[9px] themed-text-muted">
          {include.length > 0 && <span className="text-emerald-500">{include.length}↑</span>}
          {include.length > 0 && exclude.length > 0 && ' '}
          {exclude.length > 0 && <span className="text-red-400">{exclude.length}↓</span>}
        </span>
        <button
          onClick={() => setShowAdd(!showAdd)}
          className="ml-auto font-mono text-[9px] themed-text-faint hover:themed-text-muted transition-colors px-1"
        >
          {showAdd ? '✕' : '+'}
        </button>
      </div>

      {/* Include chips */}
      {include.length > 0 && (
        <div className="flex items-center gap-1 flex-wrap">
          <span className="font-mono text-[8px] text-emerald-600 w-4 flex-shrink-0">✓</span>
          {include.map((kw) => (
            <span
              key={kw.word}
              onClick={() => removeKeyword(category, kw.word, 'include')}
              className="font-mono text-[9px] px-1.5 py-0.5 rounded cursor-pointer hover:opacity-70 transition-opacity"
              style={{
                backgroundColor: `${kw.color}18`,
                color: kw.color,
                border: `1px solid ${kw.color}33`,
              }}
              title={`Click to remove "${kw.word}"`}
            >
              {kw.word}
            </span>
          ))}
        </div>
      )}

      {/* Exclude chips */}
      {exclude.length > 0 && (
        <div className="flex items-center gap-1 flex-wrap">
          <span className="font-mono text-[8px] text-red-600 w-4 flex-shrink-0">✕</span>
          {exclude.map((kw) => (
            <span
              key={kw.word}
              onClick={() => removeKeyword(category, kw.word, 'exclude')}
              className="font-mono text-[9px] px-1.5 py-0.5 rounded cursor-pointer hover:opacity-70 transition-opacity bg-red-500/10 text-red-400 border border-red-500/20 line-through"
              title={`Click to remove "${kw.word}"`}
            >
              {kw.word}
            </span>
          ))}
        </div>
      )}

      {/* Inline add form */}
      {showAdd && (
        <form onSubmit={handleAdd} className="flex items-center gap-1 pt-0.5">
          <select
            value={addType}
            onChange={(e) => setAddType(e.target.value)}
            className="themed-bg-muted border themed-border rounded px-1 py-0.5 text-[9px] font-mono themed-text-muted focus:outline-none"
          >
            <option value="include">✓ INCLUDE</option>
            <option value="exclude">✕ EXCLUDE</option>
          </select>
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="keyword..."
            maxLength={50}
            className="flex-1 min-w-0 themed-bg-muted border themed-border rounded px-1.5 py-0.5 text-[10px] themed-text placeholder:themed-text-faint font-mono focus:outline-none"
            autoFocus
          />
          <button
            type="submit"
            disabled={!input.trim()}
            className="px-1.5 py-0.5 themed-bg-muted themed-bg-muted-hover border themed-border rounded text-[9px] font-mono themed-text-muted disabled:opacity-30 transition-colors"
          >
            ADD
          </button>
        </form>
      )}
    </div>
  );
}
