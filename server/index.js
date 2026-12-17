require('dotenv').config({ path: require('path').resolve(__dirname, '../.env') });

const express = require('express');
const { setupSecurity } = require('./middleware/security');
const feedRoutes = require('./routes/feeds');

const app = express();
const PORT = parseInt(process.env.X_ZOHO_CATALYST_LISTEN_PORT || process.env.PORT, 10) || 9000;

// Security middleware
setupSecurity(app);

// JSON parsing
app.use(express.json());

// API routes
app.use('/api', feedRoutes);

// 404 fallback
app.use((_req, res) => {
  res.status(404).json({ error: 'Not found' });
});

// Global error handler
app.use((err, _req, res, _next) => {
  console.error('[Server] Unhandled error:', err.message);
  res.status(500).json({ error: 'Internal server error' });
});

app.listen(PORT, () => {
  console.log(`[NewsWatch Server] Running on http://localhost:${PORT}`);
  console.log(`[NewsWatch Server] Client origin: ${process.env.CLIENT_ORIGIN || 'http://localhost:5173'}`);
});
