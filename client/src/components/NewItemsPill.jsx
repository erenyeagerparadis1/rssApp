import React from 'react';

export default function NewItemsPill({ count, onClick }) {
  if (!count || count <= 0) return null;

  return (
    <button
      onClick={onClick}
      className="w-full py-1.5 text-center font-mono text-xs bg-blue-500/20 text-blue-400 hover:bg-blue-500/30 transition-colors rounded-md cursor-pointer border border-blue-500/30"
    >
      ▲ {count} new {count === 1 ? 'item' : 'items'}
    </button>
  );
}
