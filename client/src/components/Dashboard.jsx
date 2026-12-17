import React from 'react';
import TickerColumn from './TickerColumn';

const CATEGORIES = ['international', 'national', 'regional', 'money', 'cybersecurity'];

export default function Dashboard({ data, loading, error, activeCategory }) {
  return (
    <div className="flex-1 min-h-0 flex flex-col md:grid md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 md:gap-1.5 md:p-1.5 overflow-hidden">
      {CATEGORIES.map((cat) => (
        <div
          key={cat}
          className={`min-h-0 ${
            cat === activeCategory ? 'flex flex-col flex-1' : 'hidden md:flex md:flex-col'
          }`}
        >
          <TickerColumn
            category={cat}
            data={data?.categories?.[cat] || null}
            loading={loading}
            error={error}
          />
        </div>
      ))}
    </div>
  );
}
