import { useMemo, useState } from 'react';
import {
  LineChart, Line, AreaChart, Area, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, RadarChart, Radar, PolarGrid,
  PolarAngleAxis, PolarRadiusAxis, Legend, BarChart, Bar, Cell,
} from 'recharts';
import { useApp } from '../context/AppContext';
import { getAQICategory, POLLUTANTS, generateTrendData, AQI_CATEGORIES } from '../utils/aqiUtils';

const CustomTooltip = ({ active, payload, label, darkMode }) => {
  if (active && payload?.length) {
    return (
      <div className={`px-3 py-2 rounded-xl border text-xs font-mono shadow-xl ${
        darkMode ? 'bg-slate-900 border-slate-700 text-slate-300' : 'bg-white border-slate-200 text-slate-600'
      }`}>
        <div className="mb-1 text-slate-500">{label}</div>
        {payload.map((p, i) => (
          <div key={i} style={{ color: p.color || p.stroke }}>
            {p.name}: {typeof p.value === 'number' ? p.value.toFixed(1) : p.value}
          </div>
        ))}
      </div>
    );
  }
  return null;
};

export default function Analytics() {
  const { state } = useApp();
  const { currentData, trendData, darkMode } = state;
  const [timeRange, setTimeRange] = useState('24h');

  const category = useMemo(() =>
    currentData?.aqi ? getAQICategory(currentData.aqi) : null,
    [currentData]
  );

  // Extended trend for 7 days
  const weeklyData = useMemo(() => {
    if (!currentData?.aqi) return [];
    const data = generateTrendData(currentData.aqi, 168); // 7 days
    // Group by day averages
    const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    return days.map((day, i) => {
      const slice = data.slice(i * 24, (i + 1) * 24);
      const avgAQI = slice.reduce((s, d) => s + d.aqi, 0) / slice.length;
      const avgPM25 = slice.reduce((s, d) => s + (d.pm25 || 0), 0) / slice.length;
      return {
        day,
        aqi: Math.round(avgAQI),
        pm25: Math.round(avgPM25),
      };
    });
  }, [currentData]);

  const chartData = useMemo(() => {
    const hours = timeRange === '24h' ? 25 : 13;
    return trendData.slice(-hours);
  }, [trendData, timeRange]);

  // Radar chart data for pollutant comparison
  const radarData = useMemo(() => {
    if (!currentData?.iaqi) return [];
    return Object.entries(POLLUTANTS)
      .filter(([key]) => currentData.iaqi[key])
      .map(([key, info]) => {
        const value = currentData.iaqi[key]?.v || 0;
        const normalized = Math.min((value / info.safeLevel) * 100, 200);
        return {
          subject: info.label,
          value: normalized,
          fullMark: 200,
        };
      });
  }, [currentData]);

  // AQI distribution stats
  const stats = useMemo(() => {
    if (!trendData.length) return null;
    const aqiValues = trendData.map(d => d.aqi);
    return {
      min: Math.min(...aqiValues),
      max: Math.max(...aqiValues),
      avg: Math.round(aqiValues.reduce((s, v) => s + v, 0) / aqiValues.length),
      current: currentData?.aqi || 0,
    };
  }, [trendData, currentData]);

  const axisStyle = { fontSize: 9, fill: darkMode ? '#475569' : '#94a3b8', fontFamily: 'Space Mono' };
  const gridColor = darkMode ? '#1e293b' : '#f1f5f9';

  return (
    <div className={`min-h-screen pt-20 pb-8 grid-bg ${!darkMode && 'light-mode'}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6">

        {/* Header */}
        <div className="mb-8 animate-slide-up">
          <h1 className={`font-display font-800 text-3xl sm:text-4xl mb-2 ${darkMode ? 'text-white' : 'text-slate-900'}`}>
            Analytics
          </h1>
          <p className={`text-sm font-mono ${darkMode ? 'text-slate-500' : 'text-slate-400'}`}>
            Deep dive into air quality trends and patterns
          </p>
        </div>

        {/* Stats Bar */}
        {stats && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
            {[
              { label: 'Current AQI', value: stats.current, color: category?.color },
              { label: '24h Average', value: stats.avg, color: '#22d3ee' },
              { label: '24h Minimum', value: stats.min, color: getAQICategory(stats.min).color },
              { label: '24h Maximum', value: stats.max, color: getAQICategory(stats.max).color },
            ].map((s, i) => (
              <div key={i} className={`glass-card p-4 text-center ${!darkMode && 'glass-card-light'}`}>
                <div className="number-display font-800 text-3xl mb-1" style={{ color: s.color }}>
                  {s.value}
                </div>
                <div className={`text-xs font-mono ${darkMode ? 'text-slate-500' : 'text-slate-400'}`}>
                  {s.label}
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">

          {/* Area Chart - AQI Over Time */}
          <div className={`glass-card p-5 ${!darkMode && 'glass-card-light'}`}>
            <div className="flex items-center justify-between mb-4">
              <h3 className={`font-display font-600 text-sm uppercase tracking-widest ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                AQI Over Time
              </h3>
              <div className="flex gap-1">
                {['12h', '24h'].map(r => (
                  <button
                    key={r}
                    onClick={() => setTimeRange(r)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-mono transition-all ${
                      timeRange === r
                        ? 'text-cyan-400 bg-cyan-400/10'
                        : darkMode ? 'text-slate-500 hover:text-slate-300' : 'text-slate-400 hover:text-slate-600'
                    }`}
                  >
                    {r}
                  </button>
                ))}
              </div>
            </div>
            <ResponsiveContainer width="100%" height={200}>
              <AreaChart data={chartData} margin={{ top: 5, right: 10, bottom: 5, left: -20 }}>
                <defs>
                  <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#22d3ee" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="#22d3ee" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="pm25Grad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#f97316" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#f97316" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
                <XAxis dataKey="time" tick={axisStyle} tickLine={false} axisLine={false} interval={3} />
                <YAxis tick={axisStyle} tickLine={false} axisLine={false} />
                <Tooltip content={<CustomTooltip darkMode={darkMode} />} />
                <Legend wrapperStyle={{ fontSize: '10px', fontFamily: 'Space Mono' }} />
                <Area type="monotone" dataKey="aqi" stroke="#22d3ee" strokeWidth={2} fill="url(#areaGrad)" dot={false} name="AQI" />
                <Area type="monotone" dataKey="pm25" stroke="#f97316" strokeWidth={1.5} fill="url(#pm25Grad)" dot={false} name="PM2.5" />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          {/* Weekly Bar Chart */}
          <div className={`glass-card p-5 ${!darkMode && 'glass-card-light'}`}>
            <h3 className={`font-display font-600 text-sm uppercase tracking-widest mb-4 ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>
              7-Day AQI Average
            </h3>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={weeklyData} margin={{ top: 5, right: 10, bottom: 5, left: -20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
                <XAxis dataKey="day" tick={axisStyle} tickLine={false} axisLine={false} />
                <YAxis tick={axisStyle} tickLine={false} axisLine={false} />
                <Tooltip content={<CustomTooltip darkMode={darkMode} />} />
                <Bar dataKey="aqi" radius={[6, 6, 0, 0]} maxBarSize={48} name="Avg AQI">
                  {weeklyData.map((entry, i) => (
                    <Cell key={i} fill={getAQICategory(entry.aqi).color} fillOpacity={0.75} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Radar Chart */}
          {radarData.length > 0 && (
            <div className={`glass-card p-5 ${!darkMode && 'glass-card-light'}`}>
              <h3 className={`font-display font-600 text-sm uppercase tracking-widest mb-4 ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                Pollutant Profile (% of Safe Limit)
              </h3>
              <ResponsiveContainer width="100%" height={220}>
                <RadarChart data={radarData} margin={{ top: 10, right: 30, bottom: 10, left: 30 }}>
                  <PolarGrid stroke={darkMode ? '#1e293b' : '#e2e8f0'} />
                  <PolarAngleAxis dataKey="subject" tick={{ fontSize: 9, fill: darkMode ? '#475569' : '#94a3b8', fontFamily: 'Space Mono' }} />
                  <PolarRadiusAxis angle={30} domain={[0, 200]} tick={{ fontSize: 8, fill: darkMode ? '#334155' : '#cbd5e1', fontFamily: 'Space Mono' }} />
                  <Radar name="Pollutants" dataKey="value" stroke="#22d3ee" fill="#22d3ee" fillOpacity={0.2} strokeWidth={2} />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          )}

          {/* AQI Scale Reference */}
          <div className={`glass-card p-5 ${!darkMode && 'glass-card-light'}`}>
            <h3 className={`font-display font-600 text-sm uppercase tracking-widest mb-4 ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>
              AQI Scale Reference
            </h3>
            <div className="space-y-2.5">
              {AQI_CATEGORIES.map((cat, i) => (
                <div key={i} className="flex items-center gap-3">
                  <div className="flex-shrink-0 w-16 text-right">
                    <span className="number-display text-xs font-700" style={{ color: cat.color }}>
                      {cat.range[0]}–{cat.range[1] > 400 ? '500+' : cat.range[1]}
                    </span>
                  </div>
                  <div className="flex-1 h-2 rounded-full overflow-hidden" style={{ backgroundColor: `${cat.color}20` }}>
                    <div
                      className="h-full rounded-full"
                      style={{
                        width: `${(cat.range[1] / 500) * 100}%`,
                        backgroundColor: cat.color,
                        opacity: 0.7,
                      }}
                    />
                  </div>
                  <div className="flex items-center gap-1.5 min-w-32">
                    <span>{cat.icon}</span>
                    <span className="text-xs font-display font-500" style={{ color: cat.color }}>{cat.label}</span>
                  </div>
                  {/* Current AQI marker */}
                  {currentData?.aqi >= cat.range[0] && currentData?.aqi <= cat.range[1] && (
                    <div className="text-xs font-mono font-700 px-2 py-0.5 rounded-full" style={{ backgroundColor: cat.bgColor, color: cat.color }}>
                      ← NOW
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Multi-line PM trend */}
        <div className={`glass-card p-5 mt-5 ${!darkMode && 'glass-card-light'}`}>
          <h3 className={`font-display font-600 text-sm uppercase tracking-widest mb-4 ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>
            Particulate Matter Trend — PM2.5 vs PM10 (24h)
          </h3>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={trendData.slice(-25)} margin={{ top: 5, right: 10, bottom: 5, left: -20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
              <XAxis dataKey="time" tick={axisStyle} tickLine={false} axisLine={false} interval={3} />
              <YAxis tick={axisStyle} tickLine={false} axisLine={false} />
              <Tooltip content={<CustomTooltip darkMode={darkMode} />} />
              <Legend wrapperStyle={{ fontSize: '10px', fontFamily: 'Space Mono' }} />
              <Line type="monotone" dataKey="pm25" stroke="#f97316" strokeWidth={2} dot={false} name="PM2.5 (µg/m³)" />
              <Line type="monotone" dataKey="pm10" stroke="#a855f7" strokeWidth={2} dot={false} name="PM10 (µg/m³)" />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
