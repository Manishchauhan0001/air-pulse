// AQI categories and health information
export const AQI_CATEGORIES = [
  {
    range: [0, 50],
    label: 'Good',
    color: '#22c55e',
    bgColor: 'rgba(34, 197, 94, 0.1)',
    borderColor: 'rgba(34, 197, 94, 0.3)',
    icon: '🌿',
    description: 'Air quality is satisfactory.',
    health: 'Air quality is considered satisfactory, and air pollution poses little or no risk.',
    recommendations: [
      'Enjoy outdoor activities freely',
      'Great day for a run or bike ride',
      'Open windows for natural ventilation',
    ],
    severity: 'safe',
  },
  {
    range: [51, 100],
    label: 'Moderate',
    color: '#eab308',
    bgColor: 'rgba(234, 179, 8, 0.1)',
    borderColor: 'rgba(234, 179, 8, 0.3)',
    icon: '⚠️',
    description: 'Acceptable air quality.',
    health: 'Air quality is acceptable. However, there may be a risk for some people, particularly those who are unusually sensitive to air pollution.',
    recommendations: [
      'Sensitive groups should limit prolonged outdoor exertion',
      'Consider reducing time outdoors if you feel symptoms',
      'Keep windows partially open',
    ],
    severity: 'moderate',
  },
  {
    range: [101, 150],
    label: 'Unhealthy for Sensitive Groups',
    color: '#f97316',
    bgColor: 'rgba(249, 115, 22, 0.1)',
    borderColor: 'rgba(249, 115, 22, 0.3)',
    icon: '😷',
    description: 'Sensitive groups may experience effects.',
    health: 'Members of sensitive groups may experience health effects. The general public is less likely to be affected.',
    recommendations: [
      'People with respiratory/heart conditions should limit outdoor activity',
      'Children and elderly should reduce prolonged exertion',
      'Keep windows closed during peak pollution hours',
      'Wear a mask if you must go outside',
    ],
    severity: 'caution',
  },
  {
    range: [151, 200],
    label: 'Unhealthy',
    color: '#ef4444',
    bgColor: 'rgba(239, 68, 68, 0.1)',
    borderColor: 'rgba(239, 68, 68, 0.3)',
    icon: '🚫',
    description: 'Everyone may experience health effects.',
    health: 'Some members of the general public may experience health effects; members of sensitive groups may experience more serious health effects.',
    recommendations: [
      'Avoid outdoor activities if possible',
      'Wear N95 mask if going outside',
      'Keep windows and doors closed',
      'Use air purifier indoors',
      'Stay hydrated',
    ],
    severity: 'unhealthy',
  },
  {
    range: [201, 300],
    label: 'Very Unhealthy',
    color: '#a855f7',
    bgColor: 'rgba(168, 85, 247, 0.1)',
    borderColor: 'rgba(168, 85, 247, 0.3)',
    icon: '☣️',
    description: 'Health alert: serious effects.',
    health: 'Health alert: The risk of health effects is increased for everyone. Serious health effects may occur.',
    recommendations: [
      'AVOID all outdoor activities',
      'Keep all windows and doors sealed',
      'Run air purifier on maximum setting',
      'Wear N95/KN95 mask if going outside',
      'Check on vulnerable neighbors and family',
      'Seek medical attention if experiencing symptoms',
    ],
    severity: 'very-unhealthy',
  },
  {
    range: [301, 500],
    label: 'Hazardous',
    color: '#991b1b',
    bgColor: 'rgba(153, 27, 27, 0.15)',
    borderColor: 'rgba(153, 27, 27, 0.4)',
    icon: '☠️',
    description: 'Emergency conditions — everyone at risk.',
    health: 'Health warning of emergency conditions. The entire population is more likely to be affected by serious health effects.',
    recommendations: [
      'STAY INDOORS — this is an emergency',
      'Seal gaps in windows and doors with tape',
      'Do NOT exercise outdoors under any circumstances',
      'Have emergency medical supplies ready',
      'Follow local health authority instructions',
      'Contact emergency services if experiencing severe symptoms',
    ],
    severity: 'hazardous',
  },
];

export function getAQICategory(aqi) {
  if (aqi === null || aqi === undefined || isNaN(aqi)) {
    return AQI_CATEGORIES[0];
  }
  return AQI_CATEGORIES.find(cat => aqi >= cat.range[0] && aqi <= cat.range[1]) || AQI_CATEGORIES[AQI_CATEGORIES.length - 1];
}

export function getAQIColor(aqi) {
  return getAQICategory(aqi).color;
}

export function getAQILabel(aqi) {
  return getAQICategory(aqi).label;
}

export function calculateAQIProgress(aqi) {
  const maxAQI = 500;
  return Math.min((aqi / maxAQI) * 100, 100);
}

// Pollutant info
export const POLLUTANTS = {
  pm25: { label: 'PM2.5', unit: 'µg/m³', description: 'Fine Particulate Matter', safeLevel: 12, icon: '💨' },
  pm10: { label: 'PM10', unit: 'µg/m³', description: 'Coarse Particulate Matter', safeLevel: 54, icon: '🌫' },
  o3: { label: 'O₃', unit: 'ppb', description: 'Ozone', safeLevel: 54, icon: '⚗️' },
  no2: { label: 'NO₂', unit: 'ppb', description: 'Nitrogen Dioxide', safeLevel: 53, icon: '🔬' },
  so2: { label: 'SO₂', unit: 'ppb', description: 'Sulfur Dioxide', safeLevel: 35, icon: '⚡' },
  co: { label: 'CO', unit: 'ppm', description: 'Carbon Monoxide', safeLevel: 4.4, icon: '💀' },
};

export function getPollutantStatus(pollutant, value) {
  if (!POLLUTANTS[pollutant]) return { status: 'unknown', color: '#94a3b8' };
  const safe = POLLUTANTS[pollutant].safeLevel;
  const ratio = value / safe;
  if (ratio <= 0.5) return { status: 'good', color: '#22c55e' };
  if (ratio <= 1.0) return { status: 'moderate', color: '#eab308' };
  if (ratio <= 1.5) return { status: 'elevated', color: '#f97316' };
  return { status: 'high', color: '#ef4444' };
}

// Generate realistic mock trend data
export function generateTrendData(baseAQI, hours = 24) {
  const data = [];
  const now = new Date();
  let currentAQI = baseAQI;
  for (let i = hours; i >= 0; i--) {
    const time = new Date(now.getTime() - i * 60 * 60 * 1000);
    const hourOfDay = time.getHours();
    // Simulate pollution patterns: higher during rush hours
    const rushHourBump = (hourOfDay >= 7 && hourOfDay <= 9) || (hourOfDay >= 17 && hourOfDay <= 19) ? 20 : 0;
    const nightDip = hourOfDay >= 0 && hourOfDay <= 5 ? -15 : 0;
    const noise = (Math.random() - 0.5) * 15;
    currentAQI = Math.max(10, Math.min(300, currentAQI + noise + rushHourBump * 0.3 + nightDip * 0.3));
    data.push({
      time: time.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
      aqi: Math.round(currentAQI),
      pm25: Math.round(currentAQI * 0.45 + Math.random() * 5),
      pm10: Math.round(currentAQI * 0.6 + Math.random() * 8),
    });
    currentAQI = baseAQI + (Math.random() - 0.5) * 30;
  }
  return data;
}

export function formatLastUpdated(date) {
  if (!date) return 'Never';
  const diff = Math.floor((Date.now() - date.getTime()) / 1000);
  if (diff < 60) return 'Just now';
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  return `${Math.floor(diff / 3600)}h ago`;
}
