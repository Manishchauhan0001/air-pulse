import axios from 'axios';

// Using WAQI (World Air Quality Index) API - demo token for testing
// Replace with your own token from https://aqicn.org/api/
const WAQI_TOKEN = 'demo';
const WAQI_BASE = 'https://api.waqi.info';

// Mock data for offline/error fallback
const MOCK_CITIES = {
  delhi: {
    city: { name: 'Delhi, India', url: 'delhi' },
    aqi: 187,
    time: { s: new Date().toISOString() },
    iaqi: {
      pm25: { v: 98 },
      pm10: { v: 142 },
      o3: { v: 32 },
      no2: { v: 67 },
      so2: { v: 18 },
      co: { v: 8 },
      t: { v: 28 },
      h: { v: 65 },
      w: { v: 4 },
    },
    dominentpol: 'pm25',
    attributions: [{ name: 'Central Pollution Control Board', url: '#' }],
  },
  london: {
    city: { name: 'London, UK', url: 'london' },
    aqi: 42,
    time: { s: new Date().toISOString() },
    iaqi: {
      pm25: { v: 12 },
      pm10: { v: 18 },
      o3: { v: 45 },
      no2: { v: 28 },
      so2: { v: 5 },
      co: { v: 0.8 },
      t: { v: 14 },
      h: { v: 78 },
      w: { v: 12 },
    },
    dominentpol: 'o3',
    attributions: [{ name: 'DEFRA - UK Air Quality', url: '#' }],
  },
  beijing: {
    city: { name: 'Beijing, China', url: 'beijing' },
    aqi: 156,
    time: { s: new Date().toISOString() },
    iaqi: {
      pm25: { v: 78 },
      pm10: { v: 115 },
      o3: { v: 42 },
      no2: { v: 82 },
      so2: { v: 32 },
      co: { v: 5.2 },
      t: { v: 18 },
      h: { v: 55 },
      w: { v: 6 },
    },
    dominentpol: 'pm25',
    attributions: [{ name: 'Beijing Municipal Environmental Monitoring Center', url: '#' }],
  },
  'new york': {
    city: { name: 'New York, USA', url: 'new-york' },
    aqi: 68,
    time: { s: new Date().toISOString() },
    iaqi: {
      pm25: { v: 22 },
      pm10: { v: 35 },
      o3: { v: 62 },
      no2: { v: 38 },
      so2: { v: 8 },
      co: { v: 1.2 },
      t: { v: 22 },
      h: { v: 58 },
      w: { v: 8 },
    },
    dominentpol: 'o3',
    attributions: [{ name: 'NYC Department of Environmental Protection', url: '#' }],
  },
  mumbai: {
    city: { name: 'Mumbai, India', url: 'mumbai' },
    aqi: 132,
    time: { s: new Date().toISOString() },
    iaqi: {
      pm25: { v: 62 },
      pm10: { v: 95 },
      o3: { v: 28 },
      no2: { v: 55 },
      so2: { v: 14 },
      co: { v: 4.8 },
      t: { v: 32 },
      h: { v: 82 },
      w: { v: 14 },
    },
    dominentpol: 'pm10',
    attributions: [{ name: 'Maharashtra Pollution Control Board', url: '#' }],
  },
  tokyo: {
    city: { name: 'Tokyo, Japan', url: 'tokyo' },
    aqi: 35,
    time: { s: new Date().toISOString() },
    iaqi: {
      pm25: { v: 8 },
      pm10: { v: 15 },
      o3: { v: 38 },
      no2: { v: 22 },
      so2: { v: 3 },
      co: { v: 0.5 },
      t: { v: 20 },
      h: { v: 62 },
      w: { v: 10 },
    },
    dominentpol: 'o3',
    attributions: [{ name: 'Tokyo Metropolitan Government', url: '#' }],
  },
};

function getMockData(city) {
  const key = city.toLowerCase().trim();
  // Find a match or use a random one
  const exactMatch = MOCK_CITIES[key];
  if (exactMatch) return { ...exactMatch, _mock: true };

  // Partial match
  for (const mockKey of Object.keys(MOCK_CITIES)) {
    if (mockKey.includes(key) || key.includes(mockKey)) {
      return { ...MOCK_CITIES[mockKey], _mock: true };
    }
  }

  // Generate random data for unknown cities
  const aqi = Math.floor(Math.random() * 200) + 20;
  return {
    city: { name: `${city}` },
    aqi,
    time: { s: new Date().toISOString() },
    iaqi: {
      pm25: { v: Math.round(aqi * 0.45 + Math.random() * 10) },
      pm10: { v: Math.round(aqi * 0.65 + Math.random() * 15) },
      o3: { v: Math.round(20 + Math.random() * 60) },
      no2: { v: Math.round(15 + Math.random() * 70) },
      so2: { v: Math.round(2 + Math.random() * 30) },
      co: { v: Math.round((0.3 + Math.random() * 6) * 10) / 10 },
      t: { v: Math.round(15 + Math.random() * 20) },
      h: { v: Math.round(40 + Math.random() * 50) },
      w: { v: Math.round(2 + Math.random() * 18) },
    },
    dominentpol: 'pm25',
    attributions: [{ name: 'World Air Quality Index', url: 'https://waqi.info' }],
    _mock: true,
  };
}

export async function fetchCityAQI(city) {
  try {
    const response = await axios.get(
      `${WAQI_BASE}/feed/${encodeURIComponent(city)}/?token=${WAQI_TOKEN}`,
      { timeout: 8000 }
    );

    if (response.data.status === 'ok') {
      return { data: response.data.data, error: null, isMock: false };
    } else {
      // API returned error, use mock
      const mockData = getMockData(city);
      return { data: mockData, error: null, isMock: true };
    }
  } catch (err) {
    // Network error or timeout, use mock data
    const mockData = getMockData(city);
    return { data: mockData, error: null, isMock: true };
  }
}

export async function searchCities(keyword) {
  try {
    const response = await axios.get(
      `${WAQI_BASE}/search/?token=${WAQI_TOKEN}&keyword=${encodeURIComponent(keyword)}`,
      { timeout: 8000 }
    );

    if (response.data.status === 'ok' && response.data.data?.length > 0) {
      return { results: response.data.data, error: null, isMock: false };
    } else {
      return { results: [], error: 'No results found', isMock: false };
    }
  } catch (err) {
    // Fallback: search through mock cities
    const mockResults = Object.entries(MOCK_CITIES)
      .filter(([key]) => key.includes(keyword.toLowerCase()))
      .map(([, data]) => ({
        uid: Math.random(),
        aqi: data.aqi.toString(),
        station: { name: data.city.name, url: data.city.url },
        _mock: true,
      }));
    return { results: mockResults, error: null, isMock: true };
  }
}

export async function fetchMultipleLocations(cities) {
  const promises = cities.map(city => fetchCityAQI(city));
  const results = await Promise.allSettled(promises);
  return results.map((result, index) => ({
    city: cities[index],
    ...(result.status === 'fulfilled' ? result.value : { data: getMockData(cities[index]), error: null, isMock: true }),
  }));
}

export const DEFAULT_CITIES = ['delhi', 'london', 'new york', 'beijing', 'tokyo', 'mumbai'];
