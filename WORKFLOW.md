# NEWSWATCH — Workflow & Architecture Guide

## Architecture Overview

```
┌──────────────────────┐      ┌──────────────────────┐      ┌──────────────┐
│   React SPA (Vite)   │ ←──→ │  Express API Server  │ ←──→ │  RSS Sources │
│   localhost:5173     │      │  localhost:3001       │      │  (external)  │
│                      │      │                      │      │              │
│  5 Ticker Columns    │      │  /api/feeds/:cat     │      │  ~35 feeds   │
│  Settings Panel      │      │  /api/feeds/all      │      │  across 5    │
│  localStorage config │      │  In-memory cache     │      │  categories  │
└──────────────────────┘      │  (30-min TTL)        │      └──────────────┘
                              └──────────────────────┘
```

## Data Flow

### 1. Initial Page Load

```
Browser opens → App.jsx mounts
  → useFeedsAll() hook fires
    → GET /api/feeds/all
      → Server checks cache (node-cache, 30-min TTL)
        → Cache MISS: fetch all 35+ RSS feeds in parallel via Promise.allSettled
        → Cache HIT: return cached data immediately
      → Response: { categories: { international: {...}, ... }, totalSources, activeSources }
    → React state updated → 5 TickerColumns render with items
    → StatsStrip shows item counts
    → StatusBar shows source health
```

### 2. Auto-Refresh (every 30 minutes)

```
setInterval in useFeedsAll hook
  → GET /api/feeds/all (hits cache if still valid)
  → Data merges into state → columns re-render
```

### 3. Manual Sweep

```
User clicks "↻ SWEEP" button
  → GET /api/feeds/all?refresh=true
    → Server bypasses cache, fetches all feeds fresh
    → Cache updated with new data
  → UI updates with fresh items
```

### 4. Ticker Item Interaction

```
User clicks collapsed headline row
  → TickerItem/CyberTickerItem toggles to expanded state
  → framer-motion AnimatePresence animates height: 0 → auto
  → Expanded view shows: full title, snippet (DOMPurify-sanitized), source, time, "Read →" link
  → Previous expanded item in same column collapses (accordion pattern)
```

### 5. Keyword Highlighting (Cybersecurity column)

```
CyberTickerItem renders:
  → getMatchingKeywords(title + snippet, keywords) checks each item
  → Matches: colored dot in collapsed view, <mark> highlights in expanded view
  → KeywordFilterBar: "MATCHING" mode filters to keyword-matched items only
```

### 6. Settings Changes

```
User opens SettingsPanel (slide-over from right)
  → Changes persist via ConfigContext → saveConfig() → localStorage
  → All components re-render from context (keywords, disabled sources, theme)
  → Export: downloads JSON file
  → Import: reads JSON file, replaces config
```

---

## File Reference

### Server

| File | Purpose |
|---|---|
| `server/index.js` | Express app entry point, middleware setup, starts listening |
| `server/config/feeds.js` | All RSS source URLs grouped by category (single source of truth) |
| `server/services/feedService.js` | Fetch + parse + normalize + cache logic. Uses `rss-parser` + `node-cache` |
| `server/routes/feeds.js` | Express routes: `/api/feeds/:category`, `/api/feeds/all`, `/api/health` |
| `server/middleware/security.js` | Helmet, CORS, rate limiting, CSP headers |

### Client — Components

| File | Purpose |
|---|---|
| `App.jsx` | Root component. Wraps everything in `ConfigProvider`. Orchestrates data flow. |
| `Header.jsx` | Top bar: "NEWSWATCH" title, Sweep button, Settings gear, Theme toggle |
| `StatsStrip.jsx` | Horizontal metric cards showing item count per category |
| `Dashboard.jsx` | CSS Grid layout rendering 5 `TickerColumn` instances |
| `TickerColumn.jsx` | Single category column: header + scrollable item list + loading/error states |
| `TickerItem.jsx` | Expandable headline row for non-cyber categories (collapsed/expanded) |
| `CyberTickerItem.jsx` | TickerItem variant with keyword matching, colored dots, `<mark>` highlights |
| `SourceBadge.jsx` | Monospace colored pill showing source abbreviation (BBC, NDTV, KREBS) |
| `KeywordFilterBar.jsx` | Chip toggles at top of cybersecurity column — "ALL" / "MATCHING" filter |
| `KeywordManager.jsx` | Add/remove keywords with color picker (used inside SettingsPanel) |
| `SettingsPanel.jsx` | Slide-over panel: keywords, source toggles, theme, export/import |
| `StatusBar.jsx` | Fixed bottom bar: last sweep time, source health, next refresh, manual sweep |
| `ErrorBadge.jsx` | Amber/red badge on column header when some feeds fail |
| `NewItemsPill.jsx` | "N new items" notification pill (available for future use) |

### Client — Hooks

| File | Purpose |
|---|---|
| `useFeeds.js` | Fetch + auto-refresh for a single category |
| `useFeedsAll.js` | Bulk fetch all categories at once (used on initial load) |
| `useConfig.js` | Re-export of `useConfig` from context |

### Client — Utils

| File | Purpose |
|---|---|
| `storage.js` | localStorage read/write/export/import for app config |
| `sanitize.js` | DOMPurify wrappers for XSS prevention on RSS content |
| `highlighter.js` | Keyword matching + highlight JSX generation (escaped RegExp, prevents ReDoS) |
| `time.js` | Relative time formatting ("3m", "2h", "1d") |
| `sourceColors.js` | Source key → brand color mapping for badges |

### Client — Context

| File | Purpose |
|---|---|
| `ConfigContext.jsx` | React context for app config: keywords, disabled sources, theme, filter mode |

---

## Security Model

| Layer | Mechanism |
|---|---|
| **Input validation** | Category param whitelisted against `VALID_CATEGORIES` array |
| **XSS prevention** | All RSS content sanitized with DOMPurify before rendering |
| **ReDoS prevention** | User keywords escaped via `escapeRegExp()` before building RegExp |
| **CORS** | Locked to `CLIENT_ORIGIN` env var (default: `http://localhost:5173`) |
| **Rate limiting** | 100 requests per 15 minutes per IP via `express-rate-limit` |
| **Security headers** | Helmet middleware sets CSP, X-Frame-Options, etc. |
| **Request timeout** | RSS fetch timeout set to 10s to prevent hanging connections |

## Configuration

All user config is stored in `localStorage` under key `rssAppConfig`:

```json
{
  "keywords": [
    { "word": "zero-day", "color": "#ef4444" },
    { "word": "ransomware", "color": "#f97316" }
  ],
  "disabledSources": [],
  "theme": "dark",
  "density": "comfortable",
  "keywordFilterMode": "all"
}
```

**Export/Import**: Settings → Export downloads a JSON file. Import reads it back.

---

## Customization Guide

### Adding a new RSS feed source

1. Edit `server/config/feeds.js`
2. Add entry to the appropriate category array:
   ```js
   { name: 'Source Name', key: 'SRCKEY', url: 'https://feed-url/rss.xml', color: '#hexcolor' }
   ```
3. Add the source key + color to `client/src/utils/sourceColors.js`
4. Add the source to the feed toggles in `client/src/components/SettingsPanel.jsx` → `FEED_SOURCES`
5. Restart the server

### Adding a new category

1. Add the category array to `server/config/feeds.js`
2. Add accent color to `ACCENT_MAP` in `client/src/components/TickerColumn.jsx`
3. Add to `CATEGORIES` array in `client/src/components/Dashboard.jsx` and `StatsStrip.jsx`
4. Add glow class in `client/src/index.css`
5. Add accent color to `tailwind.config.js`

### Modifying cache TTL

Change `CACHE_TTL` in `.env` (value in seconds). Default: 1800 (30 minutes).

### Changing the refresh interval

Edit the `REFRESH_INTERVAL` constant in `client/src/hooks/useFeedsAll.js` (value in milliseconds).

---

## RSS Feed Sources

### International (4 feeds)
Reuters, BBC World, Al Jazeera, AP News

### National — India (4 feeds)
NDTV, The Hindu, Times of India, Indian Express

### Regional — Tamil Nadu (4 feeds)
The Hindu TN, NDTV TN, DTNext, Dinamalar

### Money Advice (4 feeds)
Moneycontrol, LiveMint, ET Wealth, Freefincal

### Cybersecurity (15 feeds)
Krebs on Security, The Hacker News, BleepingComputer, Dark Reading, Naked Security (Sophos), SecurityWeek, Schneier on Security, Graham Cluley, CSO Online, SANS ISC, Rapid7, The Record (Recorded Future), Mandiant, Qualys, Threatpost

---

## Responsive Behavior

| Breakpoint | Layout |
|---|---|
| ≥1280px (xl) | 5 columns side-by-side |
| ≥1024px (lg) | 3 columns |
| ≥768px (md) | 2 columns |
| <768px | 1 column stacked |
