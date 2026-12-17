import React from 'react';
import SOURCE_COLORS from '../utils/sourceColors';

export default function SourceBadge({ sourceKey, className = '' }) {
  const color = SOURCE_COLORS[sourceKey] || '#666';

  return (
    <span
      className={`inline-flex items-center font-mono text-[10px] font-semibold tracking-wider px-1.5 py-0.5 rounded ${className}`}
      style={{
        backgroundColor: `${color}22`,
        color: color,
        border: `1px solid ${color}44`,
      }}
    >
      {sourceKey}
    </span>
  );
}
