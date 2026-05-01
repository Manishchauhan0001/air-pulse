import { useMemo } from 'react';
import { getAQICategory, calculateAQIProgress } from '../utils/aqiUtils';
import { useApp } from '../context/AppContext';

export default function AQIGauge({ aqi, size = 200 }) {
  const { state } = useApp();
  const category = useMemo(() => getAQICategory(aqi), [aqi]);
  const progress = useMemo(() => calculateAQIProgress(aqi), [aqi]);

  const radius = (size - 20) / 2;
  const circumference = Math.PI * radius; // half circle
  const strokeDashoffset = circumference - (progress / 100) * circumference;

  const cx = size / 2;
  const cy = size / 2 + 10;

  return (
    <div className="relative flex flex-col items-center" style={{ width: size, height: size * 0.75 }}>
      {/* SVG Gauge */}
      <svg width={size} height={size * 0.75} className="overflow-visible">
        <defs>
          <linearGradient id="gaugeGradient" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#22c55e" />
            <stop offset="25%" stopColor="#eab308" />
            <stop offset="50%" stopColor="#f97316" />
            <stop offset="75%" stopColor="#ef4444" />
            <stop offset="100%" stopColor="#a855f7" />
          </linearGradient>
          <filter id="glow">
            <feGaussianBlur stdDeviation="3" result="coloredBlur" />
            <feMerge>
              <feMergeNode in="coloredBlur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Background arc */}
        <path
          d={`M ${10} ${cy} A ${radius} ${radius} 0 0 1 ${size - 10} ${cy}`}
          fill="none"
          stroke={state.darkMode ? 'rgba(30, 41, 59, 0.8)' : 'rgba(226, 232, 240, 0.8)'}
          strokeWidth="12"
          strokeLinecap="round"
        />

        {/* Progress arc */}
        <path
          d={`M ${10} ${cy} A ${radius} ${radius} 0 0 1 ${size - 10} ${cy}`}
          fill="none"
          stroke="url(#gaugeGradient)"
          strokeWidth="12"
          strokeLinecap="round"
          strokeDasharray={`${circumference}`}
          strokeDashoffset={strokeDashoffset}
          filter="url(#glow)"
          style={{ transition: 'stroke-dashoffset 1s ease-in-out' }}
        />

        {/* Center AQI value */}
        <text
          x={cx}
          y={cy - 5}
          textAnchor="middle"
          className="number-display"
          fill={category.color}
          fontSize={size * 0.22}
          fontWeight="700"
          fontFamily="Space Mono"
        >
          {aqi ?? '--'}
        </text>

        {/* AQI label */}
        <text
          x={cx}
          y={cy + size * 0.1}
          textAnchor="middle"
          fill={state.darkMode ? 'rgba(148, 163, 184, 0.8)' : 'rgba(100, 116, 139, 0.8)'}
          fontSize={size * 0.065}
          fontFamily="DM Sans"
          fontWeight="500"
        >
          AQI
        </text>

        {/* Min/Max labels */}
        <text x="10" y={cy + 22} textAnchor="start" fill="rgba(100, 116, 139, 0.6)" fontSize="10" fontFamily="Space Mono">0</text>
        <text x={size - 10} y={cy + 22} textAnchor="end" fill="rgba(100, 116, 139, 0.6)" fontSize="10" fontFamily="Space Mono">500</text>

        {/* Indicator dot */}
        {aqi !== null && !isNaN(aqi) && (() => {
          const angle = Math.PI - (progress / 100) * Math.PI;
          const dotX = cx + radius * Math.cos(Math.PI - angle);
          const dotY = cy - radius * Math.sin(Math.PI - angle);
          return (
            <circle
              cx={dotX}
              cy={dotY}
              r="7"
              fill={category.color}
              filter="url(#glow)"
              className="animate-pulse-slow"
            />
          );
        })()}
      </svg>

      {/* Category label */}
      <div
        className="text-center mt-1 px-4 py-1.5 rounded-full text-sm font-display font-600 border"
        style={{
          color: category.color,
          backgroundColor: category.bgColor,
          borderColor: category.borderColor,
        }}
      >
        {category.icon} {category.label}
      </div>
    </div>
  );
}
