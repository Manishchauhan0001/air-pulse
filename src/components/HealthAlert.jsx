import { useMemo } from 'react';
import { getAQICategory } from '../utils/aqiUtils';
import { useApp } from '../context/AppContext';

export default function HealthAlert({ aqi }) {
  const { state } = useApp();
  const category = useMemo(() => getAQICategory(aqi), [aqi]);

  const isCritical = category.severity === 'unhealthy' ||
    category.severity === 'very-unhealthy' ||
    category.severity === 'hazardous';

  return (
    <div
      className={`rounded-2xl border p-5 ${isCritical ? 'alert-critical' : ''}`}
      style={{
        backgroundColor: category.bgColor,
        borderColor: category.borderColor,
      }}
    >
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <span className="text-3xl">{category.icon}</span>
          <div>
            <div className="text-xs font-mono uppercase tracking-widest mb-0.5" style={{ color: category.color }}>
              Health Status
            </div>
            <h3 className="font-display font-700 text-lg" style={{ color: category.color }}>
              {category.label}
            </h3>
          </div>
        </div>

        {isCritical && (
          <div
            className="flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-mono border animate-pulse"
            style={{ borderColor: category.color, color: category.color, backgroundColor: `${category.color}15` }}
          >
            ● ALERT
          </div>
        )}
      </div>

      {/* Description */}
      <p className={`text-sm leading-relaxed mb-4 ${state.darkMode ? 'text-slate-300' : 'text-slate-600'}`}>
        {category.health}
      </p>

      {/* Recommendations */}
      <div>
        <div className="text-xs font-mono uppercase tracking-widest mb-2.5" style={{ color: category.color }}>
          Recommendations
        </div>
        <ul className="space-y-2">
          {category.recommendations.map((rec, i) => (
            <li key={i} className="flex items-start gap-2.5">
              <span
                className="flex-shrink-0 w-5 h-5 rounded-full flex items-center justify-center text-xs font-mono mt-0.5"
                style={{ backgroundColor: `${category.color}25`, color: category.color }}
              >
                {i + 1}
              </span>
              <span className={`text-sm ${state.darkMode ? 'text-slate-300' : 'text-slate-600'}`}>
                {rec}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
