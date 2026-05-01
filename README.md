# 🌬️ AirPulse — Smart Air Quality Monitoring Dashboard

A capstone-level React application for real-time air quality monitoring with health alerts, analytics, and city search.

## 🚀 Features

- **Real-time AQI Monitoring** — Live data from WAQI (World Air Quality Index) API with graceful fallback to realistic mock data
- **Health Alert System** — Dynamic alerts based on AQI levels (Good → Hazardous) with personalized recommendations
- **Interactive Charts** — Line, Area, Bar, and Radar charts powered by Recharts
- **City Search** — Debounced search with pollutant filtering
- **Favorites Management** — Save and monitor multiple cities
- **Analytics Page** — 7-day trends, PM2.5 vs PM10 comparison, AQI scale reference
- **Auto-Refresh** — Configurable periodic data refresh (5 min default)
- **Dark/Light Mode** — Toggle between themes
- **Fully Responsive** — Mobile-first design

## 🛠️ Tech Stack

| Category | Technology |
|----------|-----------|
| Framework | React 18 + Vite |
| Routing | React Router v6 |
| State | Context API + useReducer |
| Styling | Tailwind CSS |
| Charts | Recharts |
| HTTP | Axios |
| API | WAQI (World Air Quality Index) |
| Fonts | Syne + DM Sans + Space Mono |

## 📦 Setup

### 1. Install dependencies
```bash
npm install
```

### 2. Get a free API key (optional)
The app ships with a `demo` token. For production, get a free API key at:
👉 https://aqicn.org/api/

Then update `src/services/airQualityService.js`:
```js
const WAQI_TOKEN = 'your_token_here';
```

### 3. Run development server
```bash
npm run dev
```

### 4. Build for production
```bash
npm run build
```

## 🌐 Deployment

### Vercel
```bash
npm install -g vercel
vercel
```

### Netlify
```bash
npm run build
# Upload the `dist/` folder to Netlify
```

Or connect your GitHub repo to Vercel/Netlify for automatic deployments.

## 📄 Pages

| Route | Description |
|-------|-------------|
| `/` | Dashboard with AQI gauge, charts, health alerts |
| `/search` | City search with pollutant filtering |
| `/analytics` | Deep-dive charts and 7-day trends |

## 🏗️ Project Structure

```
src/
├── components/
│   ├── Navbar.jsx          # Navigation + dark mode toggle
│   ├── AQIGauge.jsx        # SVG circular gauge
│   ├── HealthAlert.jsx     # Dynamic health recommendations
│   ├── PollutantCard.jsx   # Individual pollutant display
│   ├── FavoriteCities.jsx  # Saved cities sidebar
│   └── Skeleton.jsx        # Loading placeholders
├── context/
│   └── AppContext.jsx      # Global state (Context + useReducer)
├── pages/
│   ├── Dashboard.jsx       # Main AQI overview
│   ├── Search.jsx          # City search + filter
│   └── Analytics.jsx       # Charts + trends
├── services/
│   └── airQualityService.js # WAQI API integration
└── utils/
    ├── aqiUtils.js         # AQI calculations + categories
    └── debounce.js         # Debounce helper
```

## 🔌 API

Using the [WAQI API](https://waqi.info/):
- City feed: `https://api.waqi.info/feed/{city}/?token={token}`
- Search: `https://api.waqi.info/search/?token={token}&keyword={query}`

The app gracefully falls back to realistic mock data when the API is unavailable (e.g., demo token rate limits).

## 📊 AQI Health Categories

| AQI Range | Category | Action |
|-----------|----------|--------|
| 0–50 | Good | Enjoy outdoors |
| 51–100 | Moderate | Sensitive groups be cautious |
| 101–150 | Unhealthy for Sensitive Groups | Limit outdoor exertion |
| 151–200 | Unhealthy | Avoid outdoor activities |
| 201–300 | Very Unhealthy | Stay indoors |
| 301–500 | Hazardous | Emergency conditions |
# air-pulse
# air-pulse
# air-pulse
