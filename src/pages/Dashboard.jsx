import { useMemo } from 'react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  BarChart, Bar, ResponsiveContainer, ReferenceLine,
} from 'recharts';
import { useApp } from '../context/AppContext';
import AQIGauge from '../components/AQIGauge';
import HealthAlert from '../components/HealthAlert';
import PollutantCard from '../components/PollutantCard';
import FavoriteCities from '../components/FavoriteCities';
import { SkeletonCard, SkeletonGauge } from '../components/Skeleton';
import { getAQICategory, POLLUTANTS } from '../utils/aqiUtils';

const CustomTooltip = ({ active, payload, label, darkMode }) => {
  if (active && payload && payload.length) {
    return (
      <div className={`px-3 py-2 rounded-xl border text-xs font-mono ${
        darkMode
          ? 'bg-slate-900 border-slate-700 text-slate-300'
          : 'bg-white border-slate-200 text-slate-600'
      }`}>
        <div className="text-slate-500 mb-1">{label}</div>
        {payload.map((p, i) => (
          <div key={i} style={{ color: p.color }}>
            {p.name}: {p.value}
          </div>
        ))}
      </div>
    );
  }
  return null;
};

export default function Dashboard() {
  const { state, actions } = useApp();
  const { currentData, loading, error, trendData, darkMode } = state;

  const category = useMemo(() =>
    currentData?.aqi ? getAQICategory(currentData.aqi) : null,
    [currentData]
  );

  const pollutants = useMemo(() => {
    if (!currentData?.iaqi) return [];
    return Object.entries(POLLUTANTS)
      .filter(([key]) => currentData.iaqi[key])
      .map(([key, info]) => ({
        key,
        ...info,
        value: currentData.iaqi[key]?.v,
      }));
  }, [currentData]);

  const barData = useMemo(() => pollutants.map(p => ({
    name: p.label,
    value: p.value,
    safe: p.safeLevel,
  })), [pollutants]);

  // Last 12 hours of trend data
  const chartData = useMemo(() => trendData.slice(-13), [trendData]);

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className={`glass-card p-8 text-center max-w-md ${!darkMode && 'glass-card-light'}`}>
          <div className="text-4xl mb-4">⚠️</div>
          <h2 className={`font-display font-700 text-xl mb-2 ${darkMode ? 'text-white' : 'text-slate-800'}`}>
            Data Unavailable
          </h2>
          <p className={`text-sm mb-4 ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>{error}</p>
          <button
            onClick={actions.refresh}
            className="px-5 py-2.5 bg-cyan-400/20 border border-cyan-400/30 text-cyan-400 rounded-xl font-display font-600 text-sm hover:bg-cyan-400/30 transition-all"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className={`min-h-screen pt-20 pb-8 grid-bg ${darkMode ? '' : 'light-mode'}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6">

        {/* Hero section */}
        <div className="mb-6 animate-slide-up">
          <div className="flex items-baseline gap-3">
            <h1 className={`font-display font-800 text-3xl sm:text-4xl ${darkMode ? 'text-white' : 'text-slate-900'}`}>
              {loading ? (
                <span className="inline-block w-48 h-9 skeleton rounded" />
              ) : (
                currentData?.city?.name || state.currentCity.charAt(0).toUpperCase() + state.currentCity.slice(1)
              )}
            </h1>
            {!loading && currentData?.isMockData !== true && (
              <span className={`text-sm font-mono ${darkMode ? 'text-slate-500' : 'text-slate-400'}`}>
                Live Data
              </span>
            )}
          </div>
          <p className={`text-sm font-mono mt-1 ${darkMode ? 'text-slate-500' : 'text-slate-400'}`}>
            Air Quality Monitoring Dashboard
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">

          {/* Left Column */}
          <div className="lg:col-span-2 space-y-5">

            {/* AQI Hero Card */}
            <div className={`glass-card p-6 ${!darkMode && 'glass-card-light'}`}>
              <div className="flex flex-col sm:flex-row items-center gap-6">
                {/* Gauge */}
                <div className="flex-shrink-0">
                  {loading ? <SkeletonGauge /> : <AQIGauge aqi={currentData?.aqi} size={220} />}
                </div>

                {/* Info */}
                <div className="flex-1 w-full">
                  {loading ? (
                    <div className="space-y-3">
                      <div className="skeleton h-6 w-40 rounded" />
                      <div className="skeleton h-4 w-full rounded" />
                      <div className="skeleton h-4 w-3/4 rounded" />
                      <div className="grid grid-cols-3 gap-2 mt-4">
                        {[1,2,3].map(i => <div key={i} className="skeleton h-14 rounded-lg" />)}
                      </div>
                    </div>
                  ) : currentData ? (
                    <>
                      <div className="grid grid-cols-3 gap-3 mt-2">
                        {/* Temperature */}
                        {currentData.iaqi?.t && (
                          <div className={`rounded-xl p-3 text-center ${darkMode ? 'bg-slate-800/80' : 'bg-slate-50'}`}>
                            <div className="text-lg">🌡️</div>
                            <div className={`number-display font-700 text-lg ${darkMode ? 'text-white' : 'text-slate-800'}`}>
                              {currentData.iaqi.t.v}°C
                            </div>
                            <div className={`text-xs ${darkMode ? 'text-slate-500' : 'text-slate-400'}`}>Temp</div>
                          </div>
                        )}
                        {/* Humidity */}
                        {currentData.iaqi?.h && (
                          <div className={`rounded-xl p-3 text-center ${darkMode ? 'bg-slate-800/80' : 'bg-slate-50'}`}>
                            <div className="text-lg">💧</div>
                            <div className={`number-display font-700 text-lg ${darkMode ? 'text-white' : 'text-slate-800'}`}>
                              {currentData.iaqi.h.v}%
                            </div>
                            <div className={`text-xs ${darkMode ? 'text-slate-500' : 'text-slate-400'}`}>Humidity</div>
                          </div>
                        )}
                        {/* Wind */}
                        {currentData.iaqi?.w && (
                          <div className={`rounded-xl p-3 text-center ${darkMode ? 'bg-slate-800/80' : 'bg-slate-50'}`}>
                            <div className="text-lg">💨</div>
                            <div className={`number-display font-700 text-lg ${darkMode ? 'text-white' : 'text-slate-800'}`}>
                              {currentData.iaqi.w.v}
                            </div>
                            <div className={`text-xs ${darkMode ? 'text-slate-500' : 'text-slate-400'}`}>km/h wind</div>
                          </div>
                        )}
                      </div>

                      {/* Dominant pollutant */}
                      {currentData.dominentpol && (
                        <div className={`mt-3 flex items-center gap-2 text-sm ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                          <span className="text-amber-400">◉</span>
                          Dominant pollutant:
                          <span className="font-mono text-amber-400 uppercase">{currentData.dominentpol}</span>
                        </div>
                      )}

                      {/* Source */}
                      {currentData.attributions?.[0] && (
                        <div className={`mt-2 text-xs ${darkMode ? 'text-slate-600' : 'text-slate-400'} font-mono`}>
                          Source: {currentData.attributions[0].name}
                        </div>
                      )}
                    </>
                  ) : null}
                </div>
              </div>
            </div>

            {/* AQI Trend Chart */}
            <div className={`glass-card p-5 ${!darkMode && 'glass-card-light'}`}>
              <div className="flex items-center justify-between mb-4">
                <h3 className={`font-display font-600 text-sm uppercase tracking-widest ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                  AQI Trend — 12 Hours
                </h3>
                {category && (
                  <span className="text-xs font-mono px-2 py-1 rounded-md" style={{ color: category.color, backgroundColor: category.bgColor }}>
                    Current: {currentData?.aqi}
                  </span>
                )}
              </div>
              {loading ? (
                <div className="skeleton h-44 rounded-xl" />
              ) : (
                <ResponsiveContainer width="100%" height={180}>
                  <LineChart data={chartData} margin={{ top: 5, right: 10, bottom: 5, left: -20 }}>
                    <defs>
                      <linearGradient id="aqiGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#22d3ee" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="#22d3ee" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke={darkMode ? '#1e293b' : '#f1f5f9'} />
                    <XAxis
                      dataKey="time"
                      tick={{ fontSize: 9, fill: darkMode ? '#475569' : '#94a3b8', fontFamily: 'Space Mono' }}
                      tickLine={false}
                      axisLine={false}
                      interval={2}
                    />
                    <YAxis
                      tick={{ fontSize: 9, fill: darkMode ? '#475569' : '#94a3b8', fontFamily: 'Space Mono' }}
                      tickLine={false}
                      axisLine={false}
                    />
                    <Tooltip content={<CustomTooltip darkMode={darkMode} />} />
                    <ReferenceLine y={100} stroke="#f97316" strokeDasharray="4 4" strokeOpacity={0.5} />
                    <ReferenceLine y={150} stroke="#ef4444" strokeDasharray="4 4" strokeOpacity={0.5} />
                    <Line
                      type="monotone"
                      dataKey="aqi"
                      stroke="#22d3ee"
                      strokeWidth={2.5}
                      dot={false}
                      activeDot={{ r: 4, fill: '#22d3ee', strokeWidth: 0 }}
                      name="AQI"
                    />
                  </LineChart>
                </ResponsiveContainer>
              )}
            </div>

            {/* Pollutant Bar Chart */}
            {!loading && barData.length > 0 && (
              <div className={`glass-card p-5 ${!darkMode && 'glass-card-light'}`}>
                <h3 className={`font-display font-600 text-sm uppercase tracking-widest mb-4 ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                  Pollutant Levels vs Safe Limits
                </h3>
                <ResponsiveContainer width="100%" height={180}>
                  <BarChart data={barData} margin={{ top: 5, right: 10, bottom: 5, left: -20 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke={darkMode ? '#1e293b' : '#f1f5f9'} vertical={false} />
                    <XAxis dataKey="name" tick={{ fontSize: 10, fill: darkMode ? '#475569' : '#94a3b8', fontFamily: 'Space Mono' }} tickLine={false} axisLine={false} />
                    <YAxis tick={{ fontSize: 9, fill: darkMode ? '#475569' : '#94a3b8', fontFamily: 'Space Mono' }} tickLine={false} axisLine={false} />
                    <Tooltip content={<CustomTooltip darkMode={darkMode} />} />
                    <Bar dataKey="value" fill="#22d3ee" radius={[4, 4, 0, 0]} name="Level" maxBarSize={40} fillOpacity={0.8} />
                    <Bar dataKey="safe" fill="#22c55e" radius={[4, 4, 0, 0]} name="Safe Limit" maxBarSize={40} fillOpacity={0.35} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}

            {/* Pollutant Cards Grid */}
            <div>
              <h3 className={`font-display font-600 text-sm uppercase tracking-widest mb-3 ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                Pollutant Breakdown
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {loading ? (
                  Array.from({ length: 6 }).map((_, i) => (
                    <div key={i} className="skeleton h-24 rounded-2xl" />
                  ))
                ) : (
                  pollutants.map(p => (
                    <PollutantCard key={p.key} pollutant={p.key} value={p.value} />
                  ))
                )}
              </div>
            </div>
          </div>

          {/* Right Column */}
          <div className="space-y-5">
            {/* Health Alert */}
            {loading ? (
              <SkeletonCard />
            ) : currentData?.aqi ? (
              <HealthAlert aqi={currentData.aqi} />
            ) : null}

            {/* Favorites */}
            <FavoriteCities />

            {/* Auto Refresh Control */}
            <div className={`glass-card p-4 ${!darkMode && 'glass-card-light'}`}>
              <div className="flex items-center justify-between">
                <div>
                  <div className={`text-sm font-display font-600 ${darkMode ? 'text-slate-300' : 'text-slate-700'}`}>
                    Auto Refresh
                  </div>
                  <div className={`text-xs ${darkMode ? 'text-slate-500' : 'text-slate-400'}`}>
                    Every 5 minutes
                  </div>
                </div>
                <button
                  onClick={() => actions.setAutoRefresh(!state.autoRefresh)}
                  className={`relative w-12 h-6 rounded-full transition-colors duration-200 ${
                    state.autoRefresh ? 'bg-cyan-400/30 border-cyan-400/50' : darkMode ? 'bg-slate-800' : 'bg-slate-200'
                  } border`}
                >
                  <span className={`absolute top-0.5 w-5 h-5 rounded-full transition-transform duration-200 shadow-sm ${
                    state.autoRefresh
                      ? 'translate-x-6 bg-cyan-400'
                      : 'translate-x-0.5 bg-slate-500'
                  }`} />
                </button>
              </div>
            </div>

            {/* Add current city to favorites */}
            {!loading && state.currentCity && !state.favorites.includes(state.currentCity) && (
              <button
                onClick={() => actions.addFavorite(state.currentCity)}
                className="w-full py-3 rounded-xl border border-dashed border-cyan-400/30 text-cyan-400 text-sm font-display font-600 hover:bg-cyan-400/10 transition-all duration-200"
              >
                + Save "{state.currentCity}" to favorites
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
