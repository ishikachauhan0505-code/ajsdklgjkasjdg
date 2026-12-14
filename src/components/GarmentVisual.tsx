import { useState } from 'react';
import type { ApparelCategory } from '../types/market';

interface GarmentVisualProps {
  imageUrl?: string;
  title: string;
  brand: string;
  category: ApparelCategory;
  colorHex: string;
  colorName: string;
  className?: string;
}

function GarmentSilhouetteSvg({
  category,
  colorHex,
}: {
  category: ApparelCategory;
  colorHex: string;
}) {
  const strokeColor =
    colorHex.toLowerCase() === '#eceae4' || colorHex.toLowerCase() === '#d6cfc2'
      ? '#6B7280'
      : 'rgba(255,255,255,0.42)';

  switch (category) {
    case 'Outerwear':
      return (
        <svg
          viewBox="0 0 160 140"
          className="w-36 h-32 drop-shadow-sm"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M54 18 L80 28 L106 18 L136 36 L146 96 L124 100 L118 56 L116 126 L44 126 L42 56 L36 100 L14 96 L24 36 Z"
            fill={colorHex}
            stroke={strokeColor}
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <path
            d="M66 23 L80 54 L94 23 M80 54 L80 126"
            stroke={strokeColor}
            strokeWidth="1.4"
          />
          <rect x="52" y="76" width="18" height="22" rx="1" stroke={strokeColor} strokeWidth="1.2" />
          <rect x="90" y="76" width="18" height="22" rx="1" stroke={strokeColor} strokeWidth="1.2" />
        </svg>
      );
    case 'Tops':
      return (
        <svg
          viewBox="0 0 160 140"
          className="w-36 h-32 drop-shadow-sm"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M56 20 L80 30 L104 20 L138 40 L126 70 L112 62 L112 122 L48 122 L48 62 L34 70 L22 40 Z"
            fill={colorHex}
            stroke={strokeColor}
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <path d="M80 30 L80 122" stroke={strokeColor} strokeWidth="1.3" />
          <path d="M62 22 L80 38 L98 22" stroke={strokeColor} strokeWidth="1.3" />
        </svg>
      );
    case 'Trousers':
      return (
        <svg
          viewBox="0 0 160 140"
          className="w-36 h-32 drop-shadow-sm"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M46 18 L114 18 L120 126 L88 126 L80 62 L72 126 L40 126 Z"
            fill={colorHex}
            stroke={strokeColor}
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <path d="M46 30 L114 30 M80 18 L80 54" stroke={strokeColor} strokeWidth="1.2" />
          <path d="M63 30 L63 48 M97 30 L97 48" stroke={strokeColor} strokeWidth="1.2" />
        </svg>
      );
    case 'Knitwear':
      return (
        <svg
          viewBox="0 0 160 140"
          className="w-36 h-32 drop-shadow-sm"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M58 22 C66 32 94 32 102 22 L134 38 L144 98 L122 102 L114 58 L112 122 L48 122 L46 58 L38 102 L16 98 L26 38 Z"
            fill={colorHex}
            stroke={strokeColor}
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <path
            d="M48 110 L112 110 M58 25 C66 37 94 37 102 25"
            stroke={strokeColor}
            strokeWidth="1.4"
          />
        </svg>
      );
    case 'Accessories':
      return (
        <svg
          viewBox="0 0 160 140"
          className="w-36 h-32 drop-shadow-sm"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M60 44 C60 22 100 22 100 44"
            stroke={colorHex}
            strokeWidth="5"
            strokeLinecap="round"
          />
          <rect
            x="38"
            y="44"
            width="84"
            height="76"
            rx="4"
            fill={colorHex}
            stroke={strokeColor}
            strokeWidth="1.5"
          />
          <path d="M74 44 L74 68 L86 68 L86 44" stroke={strokeColor} strokeWidth="1.4" />
        </svg>
      );
  }
}

export function GarmentVisual({
  imageUrl,
  title,
  brand,
  category,
  colorHex,
  colorName,
  className = '',
}: GarmentVisualProps) {
  const [imgFailed, setImgFailed] = useState(false);

  if (imageUrl && !imgFailed) {
    return (
      <div className={`relative w-full h-full overflow-hidden bg-[#ECEEF1] ${className}`}>
        <img
          src={imageUrl}
          alt={`${brand} ${title} in ${colorName}`}
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
        />
      </div>
    );
  }

  return (
    <div
      className={`relative w-full h-full overflow-hidden bg-[#EEF0F2] flex flex-col items-center justify-center p-5 ${className}`}
    >
      <div
        className="absolute inset-0 opacity-[0.06]"
        style={{
          backgroundImage:
            'radial-gradient(#111315 1px, transparent 1px)',
          backgroundSize: '14px 14px',
        }}
        aria-hidden="true"
      />
      <div className="relative z-10 flex flex-col items-center justify-center">
        <GarmentSilhouetteSvg category={category} colorHex={colorHex} />
        <div className="mt-2 flex items-center gap-2 text-[11px] font-medium text-[#4B5563]">
          <span
            className="inline-block w-2.5 h-2.5 rounded-full border border-black/20 shrink-0"
            style={{ backgroundColor: colorHex }}
            aria-hidden="true"
          />
          <span className="truncate max-w-[140px]">{colorName}</span>
        </div>
      </div>
    </div>
  );
}
