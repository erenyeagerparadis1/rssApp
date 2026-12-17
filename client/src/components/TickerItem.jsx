import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import SourceBadge from './SourceBadge';
import { timeAgo, formatDate } from '../utils/time';
import { sanitizeText } from '../utils/sanitize';
import { highlightKeywords, getMatchingKeywords } from '../utils/highlighter.jsx';

export default function TickerItem({ item, isExpanded, onToggle, accentColor, includeKeywords = [] }) {
  const title = sanitizeText(item.title);
  const snippet = sanitizeText(item.snippet);
  const relTime = timeAgo(item.pubDate);

  const hasKeywords = includeKeywords.length > 0;
  const matches = hasKeywords ? getMatchingKeywords(`${title} ${snippet}`, includeKeywords) : [];
  const hasMatch = matches.length > 0;

  return (
    <div
      className="group border-b themed-border-subtle last:border-b-0"
      role="article"
      aria-expanded={isExpanded}
    >
      {/* Collapsed row */}
      <button
        onClick={onToggle}
        className="w-full text-left px-3 py-3 sm:py-2.5 themed-bg-muted-hover transition-all duration-150 focus:outline-none focus:ring-1 focus:ring-inset touch-manipulation"
        style={{
          borderLeft: isExpanded
            ? `3px solid ${accentColor}`
            : hasMatch
              ? `3px solid ${matches[0].color || accentColor}`
              : '3px solid transparent',
        }}
        onKeyDown={(e) => {
          if (e.key === 'Escape' && isExpanded) {
            e.preventDefault();
            onToggle();
          }
        }}
      >
        {/* Line 1: Source badge + keyword dot + time */}
        <div className="flex items-center gap-2 mb-0.5">
          <SourceBadge sourceKey={item.sourceKey} />
          {hasMatch && (
            <span
              className="w-2 h-2 rounded-full flex-shrink-0"
              style={{ backgroundColor: matches[0].color || accentColor }}
              title={`Matches: ${matches.map((m) => m.word).join(', ')}`}
            />
          )}
          <span className="ml-auto font-mono text-[10px] themed-text-muted whitespace-nowrap">
            {relTime}
          </span>
        </div>
        {/* Line 2: Title */}
        <div
          className={`text-sm leading-snug ${
            isExpanded
              ? 'themed-text font-medium'
              : 'themed-text-secondary truncate'
          }`}
        >
          {isExpanded && hasKeywords ? highlightKeywords(title, includeKeywords) : title}
        </div>
      </button>

      {/* Expanded content */}
      <AnimatePresence initial={false}>
        {isExpanded && (
          <motion.div
            key="expanded"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.15, ease: 'easeOut' }}
            className="overflow-hidden"
          >
            <div
              className="px-3 pb-3 pt-1"
              style={{ borderLeft: `3px solid ${accentColor}` }}
            >
              {/* Keyword match badges */}
              {hasMatch && (
                <div className="flex flex-wrap gap-1 mb-2">
                  {matches.map((m) => (
                    <span
                      key={m.word}
                      className="font-mono text-[9px] px-1.5 py-0.5 rounded"
                      style={{
                        backgroundColor: `${m.color}22`,
                        color: m.color,
                        border: `1px solid ${m.color}44`,
                      }}
                    >
                      {m.word}
                    </span>
                  ))}
                </div>
              )}
              {snippet && (
                <p className="text-xs themed-text-secondary leading-relaxed mb-2">
                  {hasKeywords ? highlightKeywords(snippet, includeKeywords) : snippet}
                </p>
              )}
              <div className="flex items-center gap-3 text-[10px] font-mono themed-text-muted">
                <span>{item.source}</span>
                <span>·</span>
                <span>{formatDate(item.pubDate)}</span>
                <a
                  href={item.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="ml-auto text-blue-400 hover:text-blue-300 transition-colors"
                  onClick={(e) => e.stopPropagation()}
                >
                  Read →
                </a>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
