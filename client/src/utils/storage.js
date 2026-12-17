const STORAGE_KEY = 'rssAppConfig';

const CATEGORIES = ['international', 'national', 'regional', 'money', 'cybersecurity'];

function makeDefaultCategoryKeywords() {
  const base = { include: [], exclude: [], filterMode: 'all' };
  return {
    international: { ...base, include: [] },
    national: { ...base, include: [] },
    regional: { ...base, include: [] },
    money: {
      ...base,
      include: [
        { word: 'mutual fund', color: '#eab308' },
        { word: 'SIP', color: '#10b981' },
        { word: 'tax saving', color: '#3b82f6' },
      ],
    },
    cybersecurity: {
      ...base,
      include: [
        { word: 'zero-day', color: '#ef4444' },
        { word: 'ransomware', color: '#f97316' },
        { word: 'CVE', color: '#eab308' },
        { word: 'data breach', color: '#ef4444' },
        { word: 'vulnerability', color: '#f97316' },
        { word: 'exploit', color: '#ef4444' },
        { word: 'APT', color: '#eab308' },
      ],
    },
  };
}

const DEFAULT_CONFIG = {
  categoryKeywords: makeDefaultCategoryKeywords(),
  disabledSources: [],
  theme: 'dark',
  density: 'comfortable',
};

export function loadConfig() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_CONFIG };
    const parsed = JSON.parse(raw);

    // Migrate old flat keywords format to per-category
    if (parsed.keywords && !parsed.categoryKeywords) {
      const migrated = makeDefaultCategoryKeywords();
      migrated.cybersecurity.include = parsed.keywords;
      parsed.categoryKeywords = migrated;
      delete parsed.keywords;
      delete parsed.keywordFilterMode;
    }

    // Ensure all categories exist in keywords config
    const catKw = parsed.categoryKeywords || makeDefaultCategoryKeywords();
    for (const cat of CATEGORIES) {
      if (!catKw[cat]) catKw[cat] = { include: [], exclude: [], filterMode: 'all' };
      if (!catKw[cat].include) catKw[cat].include = [];
      if (!catKw[cat].exclude) catKw[cat].exclude = [];
      if (!catKw[cat].filterMode) catKw[cat].filterMode = 'all';
    }
    parsed.categoryKeywords = catKw;

    return { ...DEFAULT_CONFIG, ...parsed };
  } catch {
    return { ...DEFAULT_CONFIG };
  }
}

export function saveConfig(config) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
  } catch (e) {
    console.error('Failed to save config:', e);
  }
}

export function exportConfig() {
  const config = loadConfig();
  const blob = new Blob([JSON.stringify(config, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'newswatch-config.json';
  a.click();
  URL.revokeObjectURL(url);
}

export function importConfig(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const config = JSON.parse(e.target.result);
        const merged = { ...DEFAULT_CONFIG, ...config };
        saveConfig(merged);
        resolve(merged);
      } catch (err) {
        reject(new Error('Invalid config file'));
      }
    };
    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.readAsText(file);
  });
}

export { DEFAULT_CONFIG };
