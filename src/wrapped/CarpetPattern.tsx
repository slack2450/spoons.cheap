import type { CSSProperties } from 'react';
import { carpetTileSize, carpetTileUrl, floorTileUrl } from './carpetHelpers';
import type { PubCarpet, PubFloor } from './types';

type CarpetPatternProps = {
  className?: string;
  pubRef?: string;
  carpet?: PubCarpet | PubFloor;
  kind?: 'carpet' | 'floor';
  tileWidth?: number;
  animate?: boolean;
};

export function CarpetPattern({
  className = '',
  pubRef,
  carpet,
  kind = 'carpet',
  tileWidth = 190,
  animate = false,
}: CarpetPatternProps) {
  if (pubRef && carpet) {
    const { width, height } = carpetTileSize(carpet, tileWidth);
    const url = kind === 'floor' ? floorTileUrl(pubRef) : carpetTileUrl(pubRef);
    const style = {
      backgroundImage: `url("${url}")`,
      backgroundRepeat: 'repeat',
      backgroundSize: `${width}px ${height}px`,
      '--carpet-w': `${width}px`,
      '--carpet-h': `${height}px`,
    } as CSSProperties;

    return (
      <div
        aria-hidden="true"
        className={`pointer-events-none select-none ${animate ? 'carpet-drift' : ''} ${className}`}
        style={style}
      />
    );
  }

  return (
    <svg
      aria-hidden="true"
      className={`pointer-events-none select-none ${className}`}
      width="100%"
      height="100%"
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <pattern id="spoons-carpet-tile" width="96" height="96" patternUnits="userSpaceOnUse">
          {/* Subtle Victorian Spoons carpet diamond & medallion lattice */}
          <path
            d="M48 4 L92 48 L48 92 L4 48 Z"
            fill="none"
            stroke="#d9ff4f"
            strokeOpacity="0.16"
            strokeWidth="1.2"
          />
          <path
            d="M48 18 L78 48 L48 78 L18 48 Z"
            fill="#d9ff4f"
            fillOpacity="0.045"
            stroke="#fbbf24"
            strokeOpacity="0.18"
            strokeWidth="1"
          />
          <circle cx="48" cy="48" r="10" fill="none" stroke="#ff6b4a" strokeOpacity="0.22" strokeWidth="1.2" />
          <circle cx="48" cy="48" r="3.5" fill="#d9ff4f" fillOpacity="0.28" />
          {/* Corner petals */}
          <circle cx="0" cy="0" r="9" fill="none" stroke="#fbbf24" strokeOpacity="0.16" strokeWidth="1" />
          <circle cx="96" cy="0" r="9" fill="none" stroke="#fbbf24" strokeOpacity="0.16" strokeWidth="1" />
          <circle cx="0" cy="96" r="9" fill="none" stroke="#fbbf24" strokeOpacity="0.16" strokeWidth="1" />
          <circle cx="96" cy="96" r="9" fill="none" stroke="#fbbf24" strokeOpacity="0.16" strokeWidth="1" />
          <circle cx="48" cy="4" r="2.2" fill="#2dd4bf" fillOpacity="0.25" />
          <circle cx="92" cy="48" r="2.2" fill="#2dd4bf" fillOpacity="0.25" />
          <circle cx="48" cy="92" r="2.2" fill="#2dd4bf" fillOpacity="0.25" />
          <circle cx="4" cy="48" r="2.2" fill="#2dd4bf" fillOpacity="0.25" />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#spoons-carpet-tile)" />
    </svg>
  );
}
