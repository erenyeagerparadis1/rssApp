import React from 'react';
import { sanitizeText } from './sanitize';

/**
 * Escape a string for safe use in a RegExp.
 */
function escapeRegExp(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Check if any keywords match the given text.
 * Returns array of matched keyword objects.
 */
export function getMatchingKeywords(text, keywords) {
  if (!text || !keywords || keywords.length === 0) return [];
  const clean = sanitizeText(text).toLowerCase();
  return keywords.filter((kw) => clean.includes(kw.word.toLowerCase()));
}

/**
 * Check if text matches any exclude keywords.
 */
export function matchesExclude(text, excludeKeywords) {
  if (!text || !excludeKeywords || excludeKeywords.length === 0) return false;
  const clean = sanitizeText(text).toLowerCase();
  return excludeKeywords.some((kw) => clean.includes(kw.word.toLowerCase()));
}

/**
 * Highlight keywords in text. Returns array of React elements.
 * Text is sanitized before processing.
 */
export function highlightKeywords(text, keywords) {
  if (!text) return [text];
  const clean = sanitizeText(text);
  if (!keywords || keywords.length === 0) return [clean];

  // Build a combined pattern: word1|word2|word3
  const escapedWords = keywords.map((kw) => escapeRegExp(kw.word));
  const pattern = new RegExp(`(${escapedWords.join('|')})`, 'gi');

  const parts = clean.split(pattern);
  if (parts.length === 1) return [clean];

  // Build a lookup for keyword colors
  const colorMap = {};
  for (const kw of keywords) {
    colorMap[kw.word.toLowerCase()] = kw.color || '#ef4444';
  }

  return parts.map((part, i) => {
    const lower = part.toLowerCase();
    if (colorMap[lower]) {
      return (
        <mark
          key={i}
          className="keyword-highlight"
          style={{ backgroundColor: `${colorMap[lower]}33`, color: colorMap[lower] }}
        >
          {part}
        </mark>
      );
    }
    return part;
  });
}
