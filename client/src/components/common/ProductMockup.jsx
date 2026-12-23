import React from 'react';

export default function ProductMockup({ name = 'Shri Clean', category = '', className = '' }) {
  const lower = `${name} ${category}`.toLowerCase();
  const isLiquid =
    lower.includes('liquid') ||
    lower.includes('gel') ||
    lower.includes('floor') ||
    lower.includes('conditioner');
  const isBar = lower.includes('bar');

  const accentColor = lower.includes('lemon') || lower.includes('dishwash')
    ? '#10B981'
    : lower.includes('pine') || lower.includes('floor')
    ? '#0EA5E9'
    : '#06B6D4';

  if (isBar) {
    return (
      <div
        className={`relative flex items-center justify-center bg-gradient-to-br from-slate-50 to-cyan-50/70 p-6 ${className}`}
      >
        <svg viewBox="0 0 200 180" className="h-full max-h-48 w-auto drop-shadow-md">
          <rect x="30" y="55" width="140" height="75" rx="16" fill="#0B2C59" />
          <rect x="36" y="61" width="128" height="63" rx="12" fill="#124687" />
          <rect x="52" y="75" width="96" height="35" rx="8" fill="#FFFFFF" />
          <text
            x="100"
            y="95"
            textAnchor="middle"
            fill="#0B2C59"
            fontSize="12"
            fontWeight="800"
            fontFamily="sans-serif"
          >
            SHRI ULTRA
          </text>
          <text
            x="100"
            y="106"
            textAnchor="middle"
            fill={accentColor}
            fontSize="8"
            fontWeight="700"
            fontFamily="sans-serif"
          >
            DETERGENT BAR
          </text>
          <circle cx="155" cy="48" r="10" fill={accentColor} opacity="0.85" />
          <circle cx="170" cy="64" r="5" fill="#10B981" opacity="0.85" />
        </svg>
      </div>
    );
  }

  if (isLiquid) {
    return (
      <div
        className={`relative flex items-center justify-center bg-gradient-to-br from-slate-50 to-cyan-50/70 p-6 ${className}`}
      >
        <svg viewBox="0 0 200 200" className="h-full max-h-48 w-auto drop-shadow-md">
          {/* Bottle Cap */}
          <rect x="82" y="16" width="36" height="18" rx="4" fill={accentColor} />
          {/* Neck */}
          <path d="M84 34 L116 34 L124 52 L76 52 Z" fill="#0B2C59" />
          {/* Bottle Body */}
          <rect x="58" y="50" width="84" height="130" rx="18" fill="#0B2C59" />
          {/* Handle Cutout */}
          <rect x="122" y="68" width="10" height="44" rx="5" fill="#ECFEFF" />
          {/* Label */}
          <rect x="66" y="72" width="52" height="86" rx="10" fill="#FFFFFF" />
          <rect x="66" y="72" width="52" height="18" rx="6" fill={accentColor} />
          <text
            x="92"
            y="84"
            textAnchor="middle"
            fill="#FFFFFF"
            fontSize="9"
            fontWeight="800"
            fontFamily="sans-serif"
          >
            SHRI
          </text>
          <text
            x="92"
            y="112"
            textAnchor="middle"
            fill="#0B2C59"
            fontSize="9"
            fontWeight="800"
            fontFamily="sans-serif"
          >
            LIQUID
          </text>
          <text
            x="92"
            y="126"
            textAnchor="middle"
            fill="#10B981"
            fontSize="7.5"
            fontWeight="700"
            fontFamily="sans-serif"
          >
            ACTIVE CARE
          </text>
          <circle cx="92" cy="143" r="6" fill={accentColor} opacity="0.25" />
          <circle cx="92" cy="143" r="3" fill={accentColor} />
        </svg>
      </div>
    );
  }

  // Detergent Powder Pouch
  return (
    <div
      className={`relative flex items-center justify-center bg-gradient-to-br from-slate-50 to-cyan-50/70 p-6 ${className}`}
    >
      <svg viewBox="0 0 200 200" className="h-full max-h-48 w-auto drop-shadow-md">
        <path
          d="M46 28 Q100 20 154 28 L162 172 Q100 182 38 172 Z"
          fill="#0B2C59"
        />
        <path
          d="M52 38 Q100 32 148 38 L153 60 Q100 54 47 60 Z"
          fill={accentColor}
        />
        <rect x="54" y="68" width="92" height="84" rx="12" fill="#FFFFFF" />
        <text
          x="100"
          y="96"
          textAnchor="middle"
          fill="#0B2C59"
          fontSize="13"
          fontWeight="800"
          fontFamily="sans-serif"
        >
          SHRI
        </text>
        <text
          x="100"
          y="112"
          textAnchor="middle"
          fill={accentColor}
          fontSize="9"
          fontWeight="800"
          fontFamily="sans-serif"
        >
          ACTIVE CLEAN
        </text>
        <rect x="68" y="124" width="64" height="16" rx="8" fill="#ECFDF5" />
        <text
          x="100"
          y="135"
          textAnchor="middle"
          fill="#10B981"
          fontSize="7.5"
          fontWeight="700"
          fontFamily="sans-serif"
        >
          STAIN REMOVER
        </text>
        <circle cx="152" cy="48" r="6" fill="#FFFFFF" opacity="0.4" />
        <circle cx="48" cy="144" r="5" fill="#10B981" opacity="0.8" />
      </svg>
    </div>
  );
}
