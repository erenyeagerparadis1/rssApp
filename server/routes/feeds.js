const express = require('express');
const { VALID_CATEGORIES } = require('../config/feeds');
const { fetchCategory, fetchAllCategories } = require('../services/feedService');

const router = express.Router();

// GET /api/health
router.get('/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// GET /api/feeds/all — bulk load all categories
router.get('/feeds/all', async (req, res) => {
  try {
    const forceRefresh = req.query.refresh === 'true';
    const data = await fetchAllCategories(forceRefresh);
    res.json(data);
  } catch (err) {
    console.error('[Route] /feeds/all error:', err.message);
    res.status(500).json({ error: 'Failed to fetch feeds.' });
  }
});

// GET /api/feeds/:category
router.get('/feeds/:category', async (req, res) => {
  const { category } = req.params;

  // Whitelist validation — prevents injection
  if (!VALID_CATEGORIES.includes(category)) {
    return res.status(400).json({
      error: `Invalid category. Valid categories: ${VALID_CATEGORIES.join(', ')}`,
    });
  }

  try {
    const forceRefresh = req.query.refresh === 'true';
    const data = await fetchCategory(category, forceRefresh);
    res.json(data);
  } catch (err) {
    console.error(`[Route] /feeds/${category} error:`, err.message);
    res.status(500).json({ error: 'Failed to fetch feeds.' });
  }
});

module.exports = router;
