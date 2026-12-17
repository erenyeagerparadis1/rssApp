import React, { useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useConfig } from '../contexts/ConfigContext';
import { exportConfig, importConfig } from '../utils/storage';
import KeywordManager from './KeywordManager';

const FEED_SOURCES = {
  international: [
    { key: 'AP', name: 'AP News' },
    { key: 'BBC', name: 'BBC World' },
    { key: 'AJ', name: 'Al Jazeera' },
    { key: 'NPR', name: 'NPR World' },
    { key: 'GRDN', name: 'Guardian World' },
  ],
  national: [
    { key: 'NDTV', name: 'NDTV' },
    { key: 'HINDU', name: 'The Hindu' },
    { key: 'TOI', name: 'Times of India' },
    { key: 'IE', name: 'Indian Express' },
    { key: 'HT', name: 'Hindustan Times' },
  ],
  regional: [
    { key: 'HINDU', name: 'The Hindu TN' },
    { key: 'DTNX', name: 'DTNext' },
    { key: 'TOIC', name: 'TOI Chennai' },
    { key: 'TOITN', name: 'TOI Tamil Nadu' },
    { key: 'N18', name: 'News18 TN' },
  ],
  money: [
    { key: 'MC', name: 'Moneycontrol' },
    { key: 'MINT', name: 'LiveMint' },
    { key: 'ETW', name: 'ET Wealth' },
    { key: 'FFC', name: 'Freefincal' },
    { key: 'VR', name: 'Value Research' },
  ],
  cybersecurity: [
    { key: 'KREBS', name: 'Krebs on Security' },
    { key: 'DRKR', name: 'Dark Reading' },
    { key: 'THRP', name: 'Threatpost' },
    { key: 'HKRD', name: 'HackRead' },
    { key: 'CYSC', name: 'CyberScoop' },
    { key: 'NKSC', name: 'Naked Security' },
    { key: 'TCSC', name: 'TechCrunch Security' },
    { key: 'RPD7', name: 'Rapid7' },
    { key: 'DKNT', name: 'Darknet' },
    { key: 'SCHNR', name: 'Schneier on Security' },
  ],
};

const CATEGORY_LABELS = {
  international: 'International',
  national: 'National',
  regional: 'Regional',
  money: 'Money',
  cybersecurity: 'Cybersecurity',
};

export default function SettingsPanel({ open, onClose }) {
  const { config, toggleSource, toggleTheme, replaceConfig } = useConfig();
  const fileInputRef = useRef(null);

  const handleImport = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const newConfig = await importConfig(file);
      replaceConfig(newConfig);
    } catch (err) {
      alert(err.message);
    }
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  return (
    <AnimatePresence>
      {open && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 z-40"
            onClick={onClose}
          />
          {/* Panel */}
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 30, stiffness: 300 }}
            className="fixed right-0 top-0 bottom-0 w-80 max-w-[90vw] themed-bg border-l themed-border z-50 overflow-y-auto"
            onKeyDown={(e) => {
              if (e.key === 'Escape') onClose();
            }}
          >
            <div className="p-4 space-y-6">
              {/* Header */}
              <div className="flex items-center justify-between">
                <h2 className="font-mono text-sm font-bold themed-text tracking-wider">
                  ⚙ SETTINGS
                </h2>
                <button
                  onClick={onClose}
                  className="w-7 h-7 flex items-center justify-center rounded themed-bg-muted themed-bg-muted-hover themed-text-muted transition-colors font-mono text-xs"
                >
                  ✕
                </button>
              </div>

              {/* Keywords */}
              <KeywordManager />

              {/* Theme */}
              <div className="space-y-2">
                <h3 className="font-mono text-xs font-bold themed-text-secondary tracking-wider">
                  DISPLAY
                </h3>
                <button
                  onClick={toggleTheme}
                  className="flex items-center gap-2 w-full px-3 py-2 themed-bg-muted themed-bg-muted-hover border themed-border rounded text-xs themed-text-secondary transition-colors"
                >
                  <span>{config.theme === 'dark' ? '🌙' : '☀️'}</span>
                  <span className="font-mono">
                    {config.theme === 'dark' ? 'DARK MODE' : 'LIGHT MODE'}
                  </span>
                </button>
              </div>

              {/* Feed Sources */}
              <div className="space-y-3">
                <h3 className="font-mono text-xs font-bold themed-text-secondary tracking-wider">
                  FEED SOURCES
                </h3>
                {Object.entries(FEED_SOURCES).map(([cat, sources]) => (
                  <div key={cat} className="space-y-1">
                    <p className="font-mono text-[10px] themed-text-muted tracking-wider uppercase">
                      {CATEGORY_LABELS[cat]}
                    </p>
                    {sources.map((src) => {
                      const disabled = config.disabledSources.includes(src.key);
                      return (
                        <button
                          key={`${cat}-${src.key}`}
                          onClick={() => toggleSource(src.key)}
                          className={`flex items-center gap-2 w-full px-2 py-1 rounded text-xs transition-colors ${
                            disabled
                              ? 'themed-bg-muted themed-text-faint line-through'
                              : 'themed-bg-muted themed-text-secondary themed-bg-muted-hover'
                          }`}
                        >
                          <span
                            className={`w-2 h-2 rounded-full ${
                              disabled ? 'bg-gray-400 dark:bg-gray-600' : 'bg-emerald-500'
                            }`}
                          />
                          <span className="font-mono text-[10px]">{src.key}</span>
                          <span>{src.name}</span>
                        </button>
                      );
                    })}
                  </div>
                ))}
              </div>

              {/* Import/Export */}
              <div className="space-y-2">
                <h3 className="font-mono text-xs font-bold themed-text-secondary tracking-wider">
                  DATA
                </h3>
                <div className="flex gap-2">
                  <button
                    onClick={exportConfig}
                    className="flex-1 px-3 py-2 themed-bg-muted themed-bg-muted-hover border themed-border rounded text-xs font-mono themed-text-secondary transition-colors"
                  >
                    ↓ EXPORT
                  </button>
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    className="flex-1 px-3 py-2 themed-bg-muted themed-bg-muted-hover border themed-border rounded text-xs font-mono themed-text-secondary transition-colors"
                  >
                    ↑ IMPORT
                  </button>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".json"
                    onChange={handleImport}
                    className="hidden"
                  />
                </div>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
