import React, { useState, useMemo } from 'react';
import { ConfigProvider, useConfig } from './contexts/ConfigContext';
import { useFeedsAll } from './hooks/useFeedsAll';
import Header from './components/Header';
import StatsStrip from './components/StatsStrip';
import Dashboard from './components/Dashboard';
import StatusBar from './components/StatusBar';
import SettingsPanel from './components/SettingsPanel';
import { getMatchingKeywords } from './utils/highlighter.jsx';

const CATEGORIES = ['international', 'national', 'regional', 'money', 'cybersecurity'];

function AppInner() {
  const { data, loading, error, manualRefresh } = useFeedsAll();
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [activeCategory, setActiveCategory] = useState('international');
  const { config, getCategoryKeywords } = useConfig();

  // Compute per-category keyword match counts
  const matchCounts = useMemo(() => {
    const counts = {};
    for (const cat of CATEGORIES) {
      const catKw = getCategoryKeywords(cat);
      const items = data?.categories?.[cat]?.items;
      if (!items || catKw.include.length === 0) {
        counts[cat] = 0;
        continue;
      }
      counts[cat] = items.filter((item) => {
        const text = `${item.title} ${item.snippet}`;
        return getMatchingKeywords(text, catKw.include).length > 0;
      }).length;
    }
    return counts;
  }, [data?.categories, config.categoryKeywords]);

  return (
    <div className="h-dvh flex flex-col themed-bg-dark grid-overlay">
      <Header
        onRefresh={manualRefresh}
        loading={loading}
        onOpenSettings={() => setSettingsOpen(true)}
      />
      <StatsStrip
        data={data}
        matchCounts={matchCounts}
        activeCategory={activeCategory}
        onCategoryChange={setActiveCategory}
      />
      <Dashboard
        data={data}
        loading={loading}
        error={error}
        activeCategory={activeCategory}
      />
      <StatusBar data={data} loading={loading} onRefresh={manualRefresh} />
      <SettingsPanel open={settingsOpen} onClose={() => setSettingsOpen(false)} />
    </div>
  );
}

export default function App() {
  return (
    <ConfigProvider>
      <AppInner />
    </ConfigProvider>
  );
}
