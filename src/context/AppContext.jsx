import { createContext, useContext, useReducer, useEffect, useCallback, useMemo } from 'react';
import { fetchCityAQI } from '../services/airQualityService';
import { generateTrendData } from '../utils/aqiUtils';

// Initial state
const initialState = {
  currentCity: 'delhi',
  currentData: null,
  trendData: [],
  loading: false,
  error: null,
  lastUpdated: null,
  isMockData: false,
  darkMode: true,
  favorites: ['delhi', 'london', 'new york'],
  favoritesData: {},
  autoRefresh: true,
  refreshInterval: 300000, // 5 minutes
  pollutantFilter: 'all',
};

// Actions
const Actions = {
  SET_LOADING: 'SET_LOADING',
  SET_DATA: 'SET_DATA',
  SET_ERROR: 'SET_ERROR',
  SET_CITY: 'SET_CITY',
  SET_TREND: 'SET_TREND',
  TOGGLE_DARK: 'TOGGLE_DARK',
  ADD_FAVORITE: 'ADD_FAVORITE',
  REMOVE_FAVORITE: 'REMOVE_FAVORITE',
  SET_FAVORITES_DATA: 'SET_FAVORITES_DATA',
  SET_POLLUTANT_FILTER: 'SET_POLLUTANT_FILTER',
  SET_AUTO_REFRESH: 'SET_AUTO_REFRESH',
};

function reducer(state, action) {
  switch (action.type) {
    case Actions.SET_LOADING:
      return { ...state, loading: action.payload, error: null };
    case Actions.SET_DATA:
      return {
        ...state,
        currentData: action.payload.data,
        loading: false,
        error: null,
        lastUpdated: new Date(),
        isMockData: action.payload.isMock || false,
        trendData: generateTrendData(action.payload.data?.aqi || 80),
      };
    case Actions.SET_ERROR:
      return { ...state, error: action.payload, loading: false };
    case Actions.SET_CITY:
      return { ...state, currentCity: action.payload };
    case Actions.SET_TREND:
      return { ...state, trendData: action.payload };
    case Actions.TOGGLE_DARK:
      return { ...state, darkMode: !state.darkMode };
    case Actions.ADD_FAVORITE:
      if (state.favorites.includes(action.payload)) return state;
      return { ...state, favorites: [...state.favorites, action.payload] };
    case Actions.REMOVE_FAVORITE:
      return {
        ...state,
        favorites: state.favorites.filter(f => f !== action.payload),
        favoritesData: Object.fromEntries(
          Object.entries(state.favoritesData).filter(([k]) => k !== action.payload)
        ),
      };
    case Actions.SET_FAVORITES_DATA:
      return {
        ...state,
        favoritesData: { ...state.favoritesData, [action.payload.city]: action.payload.data },
      };
    case Actions.SET_POLLUTANT_FILTER:
      return { ...state, pollutantFilter: action.payload };
    case Actions.SET_AUTO_REFRESH:
      return { ...state, autoRefresh: action.payload };
    default:
      return state;
  }
}

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, initialState);

  // Apply dark/light mode to document
  useEffect(() => {
    if (state.darkMode) {
      document.body.classList.remove('light-mode');
    } else {
      document.body.classList.add('light-mode');
    }
  }, [state.darkMode]);

  const loadCityData = useCallback(async (city) => {
    dispatch({ type: Actions.SET_LOADING, payload: true });
    dispatch({ type: Actions.SET_CITY, payload: city });
    try {
      const result = await fetchCityAQI(city);
      if (result.error) {
        dispatch({ type: Actions.SET_ERROR, payload: result.error });
      } else {
        dispatch({ type: Actions.SET_DATA, payload: { data: result.data, isMock: result.isMock } });
      }
    } catch (err) {
      dispatch({ type: Actions.SET_ERROR, payload: 'Failed to fetch air quality data.' });
    }
  }, []);

  // Load initial city
  useEffect(() => {
    loadCityData(state.currentCity);
  }, []);

  // Auto-refresh
  useEffect(() => {
    if (!state.autoRefresh) return;
    const interval = setInterval(() => {
      loadCityData(state.currentCity);
    }, state.refreshInterval);
    return () => clearInterval(interval);
  }, [state.autoRefresh, state.currentCity, state.refreshInterval, loadCityData]);

  // Load favorites data
  const loadFavoriteData = useCallback(async (city) => {
    try {
      const result = await fetchCityAQI(city);
      if (!result.error && result.data) {
        dispatch({ type: Actions.SET_FAVORITES_DATA, payload: { city, data: result.data } });
      }
    } catch {}
  }, []);

  useEffect(() => {
    state.favorites.forEach(city => {
      if (!state.favoritesData[city]) {
        loadFavoriteData(city);
      }
    });
  }, [state.favorites]);

  const actions = useMemo(() => ({
    loadCity: loadCityData,
    toggleDark: () => dispatch({ type: Actions.TOGGLE_DARK }),
    addFavorite: (city) => {
      dispatch({ type: Actions.ADD_FAVORITE, payload: city });
      loadFavoriteData(city);
    },
    removeFavorite: (city) => dispatch({ type: Actions.REMOVE_FAVORITE, payload: city }),
    setFilter: (f) => dispatch({ type: Actions.SET_POLLUTANT_FILTER, payload: f }),
    setAutoRefresh: (v) => dispatch({ type: Actions.SET_AUTO_REFRESH, payload: v }),
    refresh: () => loadCityData(state.currentCity),
  }), [loadCityData, loadFavoriteData, state.currentCity]);

  return (
    <AppContext.Provider value={{ state, actions }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}

export default AppContext;
