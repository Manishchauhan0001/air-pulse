import { useMemo } from 'react';
import { POLLUTANTS, getPollutantStatus } from '../utils/aqiUtils';
import { useApp } from '../context/AppContext';

export default function PollutantCard({ pollutant, value }) {
  const { state } = useApp();
  const info = POLLUTANTS[pollutant];
  const status = useMemo(() => getPollutantStatus(pollutant, value), [pollutant, value]);

  if (!info) return null;

  const percentage = Math.min((value / (info.safeLevel * 2.5)) * 100, 100);

  return (
    <div className={`glass-card p-4 transition-all duration-200 hover:scale-[1.02] ${!state.darkMode && 'glass-card-light'}`}>
      {/* Header */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <span className="text-lg">{info.icon}</span>
          <div>
            <div className="font-mono font-700 text-sm" style={{ color: status.color }}>
              {info.label}
            </div>
            <div className={`text-xs ${state.darkMode ? 'text-slate-500' : 'text-slate-400'}`}>
              {info.description}
            </div>
          </div>
        </div>
        <div className="text-right">
          <span className="number-display font-700 text-lg" style={{ color: status.color }}>
            {value?.toFixed(1) ?? '--'}
          </span>
          <div className={`text-xs ${state.darkMode ? 'text-slate-500' : 'text-slate-400'}`}>
            {info.unit}
          </div>
        </div>
      </div>

      {/* Progress bar */}
      <div className={`h-1.5 rounded-full overflow-hidden ${state.darkMode ? 'bg-slate-800' : 'bg-slate-100'}`}>
        <div
          className="h-full rounded-full transition-all duration-1000 ease-out"
          style={{
            width: `${percentage}%`,
            backgroundColor: status.color,
            boxShadow: `0 0 8px ${status.color}60`,
          }}
        />
      </div>

      {/* Safe level indicator */}
      <div className={`flex justify-between mt-1.5 text-xs ${state.darkMode ? 'text-slate-600' : 'text-slate-400'} font-mono`}>
        <span>0</span>
        <span>Safe: {info.safeLevel}</span>
      </div>
    </div>
  );
}
