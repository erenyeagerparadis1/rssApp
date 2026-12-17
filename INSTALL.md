# NEWSWATCH — Installation Guide

## Prerequisites

- **Node.js** ≥ 18.x (recommended: 20.x LTS)
- **npm** ≥ 9.x (comes with Node.js)
- macOS, Linux, or Windows

## Quick Start

```bash
# 1. Navigate to the project root
cd /funProjects/rssAppv1

# 2. Install all dependencies (root + server + client)
npm run install:all

# 3. Start both server and client in development mode
npm run dev
```

This opens:
- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:3001

## Step-by-Step Installation

### 1. Install Root Dependencies

```bash
cd rssAppv1
npm install
```

This installs `concurrently` for running both server and client together.

### 2. Install Server Dependencies

```bash
cd server
npm install
```

Installs: `express`, `cors`, `helmet`, `express-rate-limit`, `rss-parser`, `node-cache`, `dotenv`

### 3. Install Client Dependencies

```bash
cd ../client
npm install
```

Installs: `react`, `react-dom`, `framer-motion`, `dompurify`, `vite`, `tailwindcss`, `autoprefixer`, `postcss`

### 4. Configure Environment

The `.env` file at the project root comes pre-configured:

```env
PORT=3001
CACHE_TTL=1800
CLIENT_ORIGIN=http://localhost:5173
```

| Variable | Default | Description |
|---|---|---|
| `PORT` | `3001` | Express server port |
| `CACHE_TTL` | `1800` | Feed cache TTL in seconds (30 min) |
| `CLIENT_ORIGIN` | `http://localhost:5173` | Allowed CORS origin |

### 5. Run in Development

From the project root:

```bash
npm run dev
```

This runs `concurrently`:
- Server: `node --watch server/index.js` (auto-restarts on changes)
- Client: `vite` (hot module reload)

### 6. Production Build

```bash
# Build the client
npm run build

# Start the server (serves API only — host client build separately or via reverse proxy)
npm start
```

The client build output goes to `client/dist/`.

## Available Scripts

| Script | Location | Description |
|---|---|---|
| `npm run dev` | root | Start server + client together |
| `npm run dev:server` | root | Start server only |
| `npm run dev:client` | root | Start client only |
| `npm run install:all` | root | Install all dependencies |
| `npm run build` | root | Build client for production |
| `npm start` | root | Start production server |

## Verifying the Installation

1. **Health check**: `curl http://localhost:3001/api/health` → `{"status":"ok","timestamp":"..."}`
2. **Fetch a feed**: `curl http://localhost:3001/api/feeds/international` → JSON with `items` array
3. **Fetch all feeds**: `curl http://localhost:3001/api/feeds/all` → all 5 categories
4. **Open dashboard**: http://localhost:5173 → 5-column NEWSWATCH dashboard

## Troubleshooting

| Issue | Solution |
|---|---|
| `ECONNREFUSED` on API calls | Ensure server is running on port 3001 |
| Blank columns / "FEED ERROR" | Some RSS feeds may be geo-restricted or temporarily down. This is normal — partial results still display. |
| `@tailwind` CSS warnings in editor | Install the Tailwind CSS IntelliSense VS Code extension |
| Port 5173 already in use | Kill the process or change the port in `client/vite.config.js` |

---

## Free Hosting Deployment (Vercel + Render)

Deploy NEWSWATCH for free using **Vercel** (static React frontend) and **Render** (Node.js API backend).

### Architecture

```
[Browser] → [Vercel — static React build] → [Render — Express API] → [Public RSS feeds]
              <your-app>.vercel.app            <your-api>.onrender.com
```

### Step 1: Push to GitHub

Create a GitHub repository and push the project:

```bash
cd rssAppv1
git init
git add .
git commit -m "initial commit"
git remote add origin https://github.com/<your-username>/<repo-name>.git
git push -u origin main
```

### Step 2: Deploy Backend on Render

1. Go to [render.com](https://render.com) and sign up (free)
2. Click **New → Web Service**
3. Connect your GitHub repo
4. Configure:

| Setting | Value |
|---|---|
| **Root Directory** | `server` |
| **Environment** | Node |
| **Build Command** | `npm install` |
| **Start Command** | `npm start` |
| **Instance Type** | Free |

5. Add environment variables:

| Variable | Value |
|---|---|
| `CACHE_TTL` | `1800` |
| `CLIENT_ORIGIN` | *(set after Vercel deploy — see step 3.6)* |

> `PORT` is auto-injected by Render — do not set it manually.

6. Click **Create Web Service** and note your URL (e.g. `https://newswatch-api.onrender.com`)
7. **Verify**: `curl https://<your-api>.onrender.com/api/health` → `{"status":"ok",...}`

### Step 3: Deploy Frontend on Vercel

1. Go to [vercel.com](https://vercel.com) and sign up (free)
2. Click **Add New → Project** and import your GitHub repo
3. Configure:

| Setting | Value |
|---|---|
| **Root Directory** | `client` |
| **Framework Preset** | Vite (auto-detected) |
| **Build Command** | `npm run build` (auto-detected) |
| **Output Directory** | `dist` (auto-detected) |

4. Add environment variable:

| Variable | Value |
|---|---|
| `VITE_API_URL` | `https://<your-api>.onrender.com/api` |

> Replace `<your-api>` with the actual Render service name from step 2.6.

5. Click **Deploy**
6. Note your Vercel URL (e.g. `https://newswatch.vercel.app`)
7. **Go back to Render** → Settings → Environment → set `CLIENT_ORIGIN` to your Vercel URL (e.g. `https://newswatch.vercel.app`). Redeploy.

### Step 4: Verify Deployment

1. Open your Vercel URL — all 5 columns should load with news items
2. Open browser DevTools → Network tab — API calls should go to `*.onrender.com`
3. Test keyword add/remove, include/exclude filtering, settings panel
4. Check browser console — no CORS errors

### Environment Variables Summary

**Render (backend)**:

| Variable | Value | Notes |
|---|---|---|
| `CLIENT_ORIGIN` | `https://<app>.vercel.app` | Required for CORS |
| `CACHE_TTL` | `1800` | Feed cache in seconds |
| `PORT` | *(auto)* | Injected by Render |

**Vercel (frontend)**:

| Variable | Value | Notes |
|---|---|---|
| `VITE_API_URL` | `https://<api>.onrender.com/api` | Baked into build |

### Free Tier Limitations

| Platform | Limitation | Mitigation |
|---|---|---|
| **Render** | Free instances spin down after 15 min of inactivity. First request after idle takes ~30s. | Set up [UptimeRobot](https://uptimerobot.com) (free) to ping `https://<api>.onrender.com/api/health` every 5 minutes. |
| **Render** | 750 free hours/month | Sufficient for a single always-on service |
| **Vercel** | 100 GB bandwidth/month | More than enough for personal use |
| **Vercel** | No server-side code | Not needed — our frontend is fully static |

### Auto-Deploy

Both Vercel and Render auto-deploy on every push to `main`. To deploy a change:

```bash
git add .
git commit -m "update"
git push
```

Both services will rebuild automatically within minutes.
| Port 3001 already in use | Change `PORT` in `.env` and update `CLIENT_ORIGIN` accordingly |
| Rate limit (429) responses | Default: 100 req/15min. Adjust in `server/middleware/security.js` |
