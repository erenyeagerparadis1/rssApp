const RSSParser = require('rss-parser');
const NodeCache = require('node-cache');
const https = require('https');
const http = require('http');

const { feeds } = require('../config/feeds');

const FETCH_TIMEOUT = 25000; // 25 seconds
const MAX_REDIRECTS = 5;

const parser = new RSSParser({
  customFields: {
    item: [['media:content', 'media'], ['dc:creator', 'creator']],
  },
});

const REQUEST_HEADERS = {
  'User-Agent':
    'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
  Accept:
    'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
  'Accept-Language': 'en-US,en;q=0.9',
  'Accept-Encoding': 'identity',
  Connection: 'keep-alive',
};

/**
 * Fetch XML using Node's built-in https/http modules.
 * More reliable than undici's fetch — no UND_ERR_CONNECT_TIMEOUT issues.
 */
function fetchXml(url, redirectCount = 0) {
  return new Promise((resolve, reject) => {
    if (redirectCount > MAX_REDIRECTS) {
      return reject(new Error(`TOO_MANY_REDIRECTS (>${MAX_REDIRECTS})`));
    }

    const mod = url.startsWith('https') ? https : http;

    const req = mod.get(url, { headers: REQUEST_HEADERS, timeout: FETCH_TIMEOUT }, (res) => {
      // Follow redirects
      if ([301, 302, 303, 307, 308].includes(res.statusCode) && res.headers.location) {
        const redirectUrl = new URL(res.headers.location, url).href;
        res.resume(); // drain response
        return fetchXml(redirectUrl, redirectCount + 1).then(resolve, reject);
      }

      if (res.statusCode < 200 || res.statusCode >= 300) {
        const chunks = [];
        res.on('data', (c) => chunks.push(c));
        res.on('end', () => {
          const body = Buffer.concat(chunks).toString('utf8').slice(0, 200);
          const ct = res.headers['content-type'] || '(none)';
          reject(new Error(`HTTP ${res.statusCode} ${res.statusMessage} | content-type: ${ct} | body: ${body}`));
        });
        res.on('error', () => reject(new Error(`HTTP ${res.statusCode} ${res.statusMessage}`)));
        return;
      }

      const chunks = [];
      res.on('data', (chunk) => chunks.push(chunk));
      res.on('end', () => {
        const text = Buffer.concat(chunks).toString('utf8');
        const ct = res.headers['content-type'] || '';
        const trimmed = text.trimStart();
        if (!trimmed.startsWith('<?xml') && !trimmed.startsWith('<rss') && !trimmed.startsWith('<feed') && !trimmed.startsWith('<')) {
          return reject(new Error(`NOT_XML | content-type: ${ct} | body starts with: ${trimmed.slice(0, 120)}`));
        }
        resolve(text);
      });
      res.on('error', reject);
    });

    req.on('error', (err) => reject(err));
    req.on('timeout', () => {
      req.destroy();
      reject(new Error(`TIMEOUT after ${FETCH_TIMEOUT / 1000}s`));
    });
  });
}

const cacheTTL = parseInt(process.env.CACHE_TTL, 10) || 1800;
const cache = new NodeCache({ stdTTL: cacheTTL, checkperiod: 120 });

/**
 * Strip HTML tags from a string for safe plain-text snippets.
 */
function stripHtml(html) {
  if (!html) return '';
  return html
    .replace(/<[^>]*>/g, '')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Fetch and normalize a single RSS feed. Returns { items, error }.
 */
async function fetchSingleFeed(source) {
  try {
    const xml = await fetchXml(source.url);
    let feed;
    try {
      feed = await parser.parseString(xml);
    } catch (parseErr) {
      console.error(
        `[FeedService] XML_PARSE_ERROR ${source.name} (${source.url}): ${parseErr.message} | xml starts with: ${xml.trimStart().slice(0, 150)}`
      );
      return { items: [], error: { source: source.name, message: `XML parse error: ${parseErr.message}` } };
    }
    const items = (feed.items || []).map((item) => {
      const rawSnippet = item.contentSnippet || item.content || item.summary || '';
      const snippet = stripHtml(rawSnippet).slice(0, 300);
      return {
        id: item.guid || item.link || `${source.key}-${Date.now()}-${Math.random()}`,
        title: stripHtml(item.title || 'Untitled'),
        link: item.link || '',
        pubDate: item.isoDate || item.pubDate || new Date().toISOString(),
        source: source.name,
        sourceKey: source.key,
        sourceColor: source.color,
        snippet,
      };
    });
    return { items, error: null };
  } catch (err) {
    const code = err.code || '';
    const msg = code ? `${code}: ${err.message}` : err.message;
    console.error(`[FeedService] FETCH_FAILED ${source.name} (${source.url}): ${msg}`);
    return { items: [], error: { source: source.name, message: msg } };
  }
}

/**
 * Fetch all feeds for a category. Uses cache unless refresh=true.
 */
async function fetchCategory(category, forceRefresh = false) {
  const cacheKey = `feeds:${category}`;

  if (!forceRefresh) {
    const cached = cache.get(cacheKey);
    if (cached) {
      return cached;
    }
  }

  const sources = feeds[category];
  if (!sources) {
    return { items: [], errors: [], totalSources: 0, activeSources: 0 };
  }

  const results = await Promise.allSettled(sources.map(fetchSingleFeed));

  let allItems = [];
  const errors = [];

  for (const result of results) {
    if (result.status === 'fulfilled') {
      allItems = allItems.concat(result.value.items);
      if (result.value.error) {
        errors.push(result.value.error);
      }
    } else {
      errors.push({ source: 'unknown', message: result.reason?.message || 'Unknown error' });
    }
  }

  // Sort by date descending
  allItems.sort((a, b) => new Date(b.pubDate) - new Date(a.pubDate));

  const data = {
    items: allItems,
    errors,
    totalSources: sources.length,
    activeSources: sources.length - errors.length,
    fetchedAt: new Date().toISOString(),
  };

  cache.set(cacheKey, data);
  return data;
}

/**
 * Fetch all categories at once (for initial page load).
 */
async function fetchAllCategories(forceRefresh = false) {
  const categories = Object.keys(feeds);
  const results = await Promise.allSettled(
    categories.map((cat) => fetchCategory(cat, forceRefresh))
  );

  const data = {};
  let totalSources = 0;
  let activeSources = 0;

  for (let i = 0; i < categories.length; i++) {
    const cat = categories[i];
    if (results[i].status === 'fulfilled') {
      data[cat] = results[i].value;
      totalSources += results[i].value.totalSources;
      activeSources += results[i].value.activeSources;
    } else {
      data[cat] = { items: [], errors: [{ source: cat, message: 'Category fetch failed' }], totalSources: 0, activeSources: 0, fetchedAt: new Date().toISOString() };
    }
  }

  return { categories: data, totalSources, activeSources, fetchedAt: new Date().toISOString() };
}

module.exports = { fetchCategory, fetchAllCategories };
