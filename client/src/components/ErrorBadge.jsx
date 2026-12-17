import React from 'react';

export default function ErrorBadge({ errors, totalSources }) {
  if (!errors || errors.length === 0) return null;

  const ratio = errors.length / totalSources;
  const bgColor = ratio > 0.5 ? 'bg-red-500/20 text-red-400' : 'bg-amber-500/20 text-amber-400';

  return (
    <span
      className={`inline-flex items-center font-mono text-[10px] px-1.5 py-0.5 rounded ${bgColor}`}
      title={errors.map((e) => `${e.source}: ${e.message}`).join('\n')}
    >
      {errors.length} err
    </span>
  );
}
