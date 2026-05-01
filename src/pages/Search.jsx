import { useState, useCallback, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { getAQICategory, POLLUTANTS } from '../utils/aqiUtils';
import { searchCities, fetchCityAQI } from '../services/airQualityService';
import { debounce } from '../utils/debounce';

const POPULAR_CITIES = [
  'Delhi', 'Mumbai', 'Beijing', 'London', 'New York', 'Tokyo',
  'Los Angeles', 'Paris', 'Shanghai', 'Kolkata', 'Bangkok', 'Seoul',
];

const POLLUTANT_FILTERS = [
  { key: 'all', label: 'All Pollutants' },
  { key: 'pm25', label: 'PM2.5' },
  { key: 'pm10', label: 'PM10' },
  { key: 'o3', label: 'Ozone' },
  { key: 'no2', label: 'NO₂' },
  { key: 'co', label: 'CO' },
];

export default function Search() {
  const { state, actions } = useApp();
  const { darkMode, favorites } = state;
  const navigate = useNavigate();

  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState(null);
  const [selectedCity, setSelectedCity] = useState(null);
  const [cityData, setCityData] = useState(null);
  const [loadingCity, setLoadingCity] = useState(false);

  const debouncedSearch = useCallback(
    debounce(async (keyword) => {
      if (!keyword.trim() || keyword.length < 2) {
        setResults([]);
        return;
      }
      setSearching(true);
      setSearchError(null);
      try {
        const result = await searchCities(keyword);
        if (result.error) {
          setSearchError(result.error);
          setResults([]);
        } else {
          setResults(result.results?.slice(0, 8) || []);
        }
      } catch {
        setSearchError('Search failed. Try again.');
      } finally {
        setSearching(false);
      }
    }, 400),
    []
  );

  const handleInput = (e) => {
    const val = e.target.value;
    setQuery(val);
    debouncedSearch(val);
  };

  const handleSelectCity = async (cityName) => {
    setSelectedCity(cityName);
    setLoadingCity(true);
    setCityData(null);
    try {
      const result = await fetchCityAQI(cityName);
      if (result.data) setCityData(result.data);
    } catch {}
    finally { setLoadingCity(false); }
  };

  const handleGoToDashboard = (city) => {
    actions.loadCity(city.toLowerCase());
    navigate('/');
  };

  const category = useMemo(() => cityData?.aqi ? getAQICategory(cityData.aqi) : null, [cityData]);

  const filteredPollutants = useMemo(() => {
    if (!cityData?.iaqi) return [];
    return Object.entries(POLLUTANTS)
      .filter(([key]) => {
        if (state.pollutantFilter !== 'all') return key === state.pollutantFilter;
        return cityData.iaqi[key] !== undefined;
      })
      .map(([key, info]) => ({ key, ...info, value: cityData.iaqi[key]?.v }))
      .filter(p => p.value !== undefined);
  }, [cityData, state.pollutantFilter]);

  return (
    <div className={`min-h-screen pt-20 pb-8 grid-bg ${!darkMode && 'light-mode'}`}>
      <div className="max-w-4xl mx-auto px-4 sm:px-6">

        {/* Header */}
        <div className="mb-8 animate-slide-up">
          <h1 className={`font-display font-800 text-3xl sm:text-4xl mb-2 ${darkMode ? 'text-white' : 'text-slate-900'}`}>
            Search Cities
          </h1>
          <p className={`text-sm font-mono ${darkMode ? 'text-slate-500' : 'text-slate-400'}`}>
            Find real-time air quality data for any location worldwide
          </p>
        </div>

        {/* Search Input */}
        <div className="relative mb-6">
          <div className={`flex items-center gap-3 px-5 py-4 rounded-2xl border transition-all ${
            darkMode
              ? 'bg-slate-900/80 border-slate-700 focus-within:border-cyan-400/50'
              : 'bg-white border-slate-200 focus-within:border-cyan-400/60'
          }`}>
            <svg className="w-5 h-5 text-slate-500 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <input
              type="text"
              value={query}
              onChange={handleInput}
              placeholder="Search for a city (e.g. Delhi, London, Tokyo...)"
              className={`flex-1 bg-transparent outline-none text-base font-body placeholder-slate-500 ${
                darkMode ? 'text-slate-100' : 'text-slate-800'
              }`}
            />
            {searching && (
              <svg className="w-4 h-4 text-cyan-400 animate-spin flex-shrink-0" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
            )}
            {query && (
              <button onClick={() => { setQuery(''); setResults([]); }} className="text-slate-500 hover:text-slate-300">
                ×
              </button>
            )}
          </div>

          {/* Search Results Dropdown */}
          {results.length > 0 && (
            <div className={`absolute z-10 w-full mt-2 rounded-xl border overflow-hidden shadow-2xl ${
              darkMode ? 'bg-slate-900 border-slate-700' : 'bg-white border-slate-200'
            }`}>
              {results.map((r, i) => (
                <button
                  key={i}
                  onClick={() => {
                    const name = r.station?.name || r.city?.name || '';
                    setQuery(name);
                    setResults([]);
                    handleSelectCity(name);
                  }}
                  className={`w-full flex items-center justify-between px-5 py-3 transition-colors text-left ${
                    darkMode ? 'hover:bg-slate-800' : 'hover:bg-slate-50'
                  } ${i !== 0 ? (darkMode ? 'border-t border-slate-800' : 'border-t border-slate-100') : ''}`}
                >
                  <span className={`text-sm font-medium ${darkMode ? 'text-slate-200' : 'text-slate-700'}`}>
                    {r.station?.name || r.city?.name || 'Unknown'}
                  </span>
                  {r.aqi && r.aqi !== '-' && (
                    <span
                      className="text-xs font-mono font-700 px-2 py-0.5 rounded-md"
                      style={{
                        color: getAQICategory(parseInt(r.aqi)).color,
                        backgroundColor: getAQICategory(parseInt(r.aqi)).bgColor,
                      }}
                    >
                      AQI {r.aqi}
                    </span>
                  )}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Pollutant Filter */}
        <div className="flex gap-2 flex-wrap mb-6">
          {POLLUTANT_FILTERS.map(f => (
            <button
              key={f.key}
              onClick={() => actions.setFilter(f.key)}
              className={`px-3 py-1.5 rounded-lg text-xs font-mono font-700 transition-all border ${
                state.pollutantFilter === f.key
                  ? 'text-cyan-400 bg-cyan-400/10 border-cyan-400/30'
                  : darkMode
                    ? 'text-slate-500 border-slate-800 hover:border-slate-600'
                    : 'text-slate-400 border-slate-200 hover:border-slate-300'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        {/* Popular Cities */}
        {!selectedCity && (
          <div className="mb-8">
            <h3 className={`text-xs font-mono uppercase tracking-widest mb-3 ${darkMode ? 'text-slate-500' : 'text-slate-400'}`}>
              Popular Cities
            </h3>
            <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
              {POPULAR_CITIES.map(city => (
                <button
                  key={city}
                  onClick={() => handleSelectCity(city)}
                  className={`px-4 py-2.5 rounded-xl text-sm font-display font-500 text-left transition-all border ${
                    darkMode
                      ? 'bg-slate-900/60 border-slate-800 text-slate-300 hover:border-cyan-400/30 hover:text-cyan-400'
                      : 'bg-white border-slate-200 text-slate-600 hover:border-cyan-400/40 hover:text-cyan-600'
                  }`}
                >
                  {city}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* City Detail Panel */}
        {(selectedCity || loadingCity) && (
          <div className={`glass-card p-6 animate-slide-up ${!darkMode && 'glass-card-light'}`}>
            {loadingCity ? (
              <div className="space-y-4">
                <div className="skeleton h-8 w-48 rounded" />
                <div className="skeleton h-4 w-full rounded" />
                <div className="grid grid-cols-2 gap-3">
                  {[1,2,3,4].map(i => <div key={i} className="skeleton h-20 rounded-xl" />)}
                </div>
              </div>
            ) : cityData ? (
              <>
                {/* City header */}
                <div className="flex items-start justify-between mb-5">
                  <div>
                    <h2 className={`font-display font-800 text-2xl mb-1 ${darkMode ? 'text-white' : 'text-slate-900'}`}>
                      {cityData.city?.name || selectedCity}
                    </h2>
                    {category && (
                      <span
                        className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-sm font-display font-600 border"
                        style={{ color: category.color, backgroundColor: category.bgColor, borderColor: category.borderColor }}
                      >
                        {category.icon} {category.label}
                      </span>
                    )}
                  </div>
                  <div className="text-right">
                    <div
                      className="number-display font-800 text-5xl"
                      style={{ color: category?.color || '#22d3ee' }}
                    >
                      {cityData.aqi}
                    </div>
                    <div className={`text-xs font-mono ${darkMode ? 'text-slate-500' : 'text-slate-400'}`}>AQI</div>
                  </div>
                </div>

                {/* Health note */}
                {category && (
                  <div
                    className="p-3 rounded-xl text-sm mb-5"
                    style={{ backgroundColor: category.bgColor, color: category.color, borderLeft: `3px solid ${category.color}` }}
                  >
                    {category.health}
                  </div>
                )}

                {/* Pollutants */}
                {filteredPollutants.length > 0 && (
                  <div>
                    <h4 className={`text-xs font-mono uppercase tracking-widest mb-3 ${darkMode ? 'text-slate-500' : 'text-slate-400'}`}>
                      Pollutant Data
                    </h4>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                      {filteredPollutants.map(p => (
                        <div
                          key={p.key}
                          className={`p-3 rounded-xl border ${darkMode ? 'bg-slate-800/50 border-slate-700' : 'bg-slate-50 border-slate-100'}`}
                        >
                          <div className="flex items-center justify-between mb-1">
                            <span className="text-lg">{p.icon}</span>
                            <span className={`text-xs font-mono ${darkMode ? 'text-slate-500' : 'text-slate-400'}`}>{p.unit}</span>
                          </div>
                          <div className={`font-mono font-700 text-base ${darkMode ? 'text-white' : 'text-slate-800'}`}>
                            {p.value?.toFixed(1)}
                          </div>
                          <div className={`text-xs ${darkMode ? 'text-slate-500' : 'text-slate-400'}`}>{p.label}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Actions */}
                <div className="flex gap-3 mt-5">
                  <button
                    onClick={() => handleGoToDashboard(selectedCity)}
                    className="flex-1 py-3 bg-cyan-400/20 border border-cyan-400/30 text-cyan-400 rounded-xl font-display font-600 text-sm hover:bg-cyan-400/30 transition-all"
                  >
                    View Full Dashboard →
                  </button>
                  {!favorites.includes(selectedCity.toLowerCase()) ? (
                    <button
                      onClick={() => actions.addFavorite(selectedCity.toLowerCase())}
                      className={`px-4 py-3 rounded-xl font-display font-600 text-sm transition-all border ${
                        darkMode
                          ? 'border-slate-700 text-slate-400 hover:border-slate-500'
                          : 'border-slate-200 text-slate-500 hover:border-slate-300'
                      }`}
                    >
                      ♡ Save
                    </button>
                  ) : (
                    <button
                      onClick={() => actions.removeFavorite(selectedCity.toLowerCase())}
                      className="px-4 py-3 rounded-xl font-display font-600 text-sm border border-red-400/30 text-red-400 hover:bg-red-400/10 transition-all"
                    >
                      ♥ Saved
                    </button>
                  )}
                </div>
              </>
            ) : null}
          </div>
        )}

        {searchError && (
          <div className="text-center text-sm text-red-400 font-mono py-4">
            ⚠️ {searchError}
          </div>
        )}
      </div>
    </div>
  );
}
