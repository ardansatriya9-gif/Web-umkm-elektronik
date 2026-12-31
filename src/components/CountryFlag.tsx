import type { BrandRegion } from '../types/store';

interface CountryFlagProps {
  country: string;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<CountryFlagProps['size']>, string> = {
  xs: 'h-3 w-[18px] rounded-[2px]',
  sm: 'h-3.5 w-5 rounded-[3px]',
  md: 'h-5 w-7 rounded-[4px]',
  lg: 'h-6 w-9 rounded-[4px]',
};

/**
 * Bendera vektor SVG untuk setiap negara asal brand agar tampil tajam & konsisten di semua OS/browser.
 */
export function CountryFlag({ country, size = 'sm', className = '' }: CountryFlagProps) {
  const baseClass = `inline-block shrink-0 overflow-hidden ring-1 ring-black/10 dark:ring-white/15 ${SIZE_CLASSES[size]} ${className}`;

  const renderSvg = () => {
    switch (country) {
      case 'Indonesia':
        return (
          <svg viewBox="0 0 30 20" className="h-full w-full" aria-hidden="true">
            <rect width="30" height="10" fill="#E11D2E" />
            <rect y="10" width="30" height="10" fill="#FFFFFF" />
          </svg>
        );
      case 'Jepang':
        return (
          <svg viewBox="0 0 30 20" className="h-full w-full" aria-hidden="true">
            <rect width="30" height="20" fill="#FFFFFF" />
            <circle cx="15" cy="10" r="5.5" fill="#BC002D" />
          </svg>
        );
      case 'Korea Selatan':
        return (
          <svg viewBox="0 0 30 20" className="h-full w-full" aria-hidden="true">
            <rect width="30" height="20" fill="#FFFFFF" />
            <circle cx="15" cy="10" r="4.5" fill="#CD2E3A" />
            <path d="M10.5 10a4.5 4.5 0 0 0 9 0 2.25 2.25 0 0 0-4.5 0 2.25 2.25 0 0 1-4.5 0Z" fill="#0047A0" />
            <g stroke="#111111" strokeWidth="1.2">
              <line x1="6" y1="4.5" x2="9" y2="2.5" />
              <line x1="6.8" y1="5.8" x2="9.8" y2="3.8" />
              <line x1="21" y1="2.5" x2="24" y2="4.5" />
              <line x1="20.2" y1="3.8" x2="23.2" y2="5.8" />
              <line x1="6" y1="15.5" x2="9" y2="17.5" />
              <line x1="6.8" y1="14.2" x2="9.8" y2="16.2" />
              <line x1="21" y1="17.5" x2="24" y2="15.5" />
              <line x1="20.2" y1="16.2" x2="23.2" y2="14.2" />
            </g>
          </svg>
        );
      case 'Tiongkok':
        return (
          <svg viewBox="0 0 30 20" className="h-full w-full" aria-hidden="true">
            <rect width="30" height="20" fill="#DE2910" />
            <polygon points="5.5,3.2 6.6,6.6 3.7,4.5 7.3,4.5 4.4,6.6" fill="#FFDE00" transform="scale(1.25) translate(-0.8,-0.5)" />
            <circle cx="10.8" cy="3.5" r="0.85" fill="#FFDE00" />
            <circle cx="12.6" cy="5.4" r="0.85" fill="#FFDE00" />
            <circle cx="12.6" cy="8" r="0.85" fill="#FFDE00" />
            <circle cx="10.8" cy="9.8" r="0.85" fill="#FFDE00" />
          </svg>
        );
      case 'Hong Kong':
        return (
          <svg viewBox="0 0 30 20" className="h-full w-full" aria-hidden="true">
            <rect width="30" height="20" fill="#DE2910" />
            <g transform="translate(15,10)" fill="#FFFFFF">
              <ellipse cx="0" cy="-3.6" rx="1.6" ry="2.8" transform="rotate(0)" />
              <ellipse cx="0" cy="-3.6" rx="1.6" ry="2.8" transform="rotate(72)" />
              <ellipse cx="0" cy="-3.6" rx="1.6" ry="2.8" transform="rotate(144)" />
              <ellipse cx="0" cy="-3.6" rx="1.6" ry="2.8" transform="rotate(216)" />
              <ellipse cx="0" cy="-3.6" rx="1.6" ry="2.8" transform="rotate(288)" />
              <circle r="1.2" fill="#DE2910" />
            </g>
          </svg>
        );
      case 'Singapura':
        return (
          <svg viewBox="0 0 30 20" className="h-full w-full" aria-hidden="true">
            <rect width="30" height="10" fill="#EF3340" />
            <rect y="10" width="30" height="10" fill="#FFFFFF" />
            <circle cx="6.2" cy="5" r="3.1" fill="#FFFFFF" />
            <circle cx="7.4" cy="5" r="2.7" fill="#EF3340" />
            <circle cx="8.6" cy="3.1" r="0.55" fill="#FFFFFF" />
            <circle cx="10.3" cy="4.2" r="0.55" fill="#FFFFFF" />
            <circle cx="9.7" cy="6.2" r="0.55" fill="#FFFFFF" />
            <circle cx="7.6" cy="6.2" r="0.55" fill="#FFFFFF" />
            <circle cx="7.0" cy="4.2" r="0.55" fill="#FFFFFF" />
          </svg>
        );
      case 'Taiwan':
        return (
          <svg viewBox="0 0 30 20" className="h-full w-full" aria-hidden="true">
            <rect width="30" height="20" fill="#FE0000" />
            <rect width="15" height="10" fill="#000095" />
            <g transform="translate(7.5,5)" fill="#FFFFFF">
              <polygon points="0,-3.4 0.7,-1.5 2.4,-2.4 1.5,-0.7 3.4,0 1.5,0.7 2.4,2.4 0.7,1.5 0,3.4 -0.7,1.5 -2.4,2.4 -1.5,0.7 -3.4,0 -1.5,-0.7 -2.4,-2.4 -0.7,-1.5" />
              <circle r="1.45" fill="#000095" />
              <circle r="1.15" fill="#FFFFFF" />
            </g>
          </svg>
        );
      case 'Amerika Serikat':
        return (
          <svg viewBox="0 0 30 20" className="h-full w-full" aria-hidden="true">
            <rect width="30" height="20" fill="#FFFFFF" />
            {[0, 3.08, 6.16, 9.24, 12.32, 15.4, 18.48].map((y) => (
              <rect key={y} y={y} width="30" height="1.54" fill="#B22234" />
            ))}
            <rect width="12.5" height="10.78" fill="#3C3B6E" />
            {[2.2, 5.4, 8.6].map((y) =>
              [2.2, 6.2, 10.2].map((x) => (
                <circle key={`${x}-${y}`} cx={x} cy={y} r="0.7" fill="#FFFFFF" />
              ))
            )}
          </svg>
        );
      case 'Jerman':
        return (
          <svg viewBox="0 0 30 20" className="h-full w-full" aria-hidden="true">
            <rect width="30" height="6.67" fill="#111111" />
            <rect y="6.67" width="30" height="6.67" fill="#DD0000" />
            <rect y="13.34" width="30" height="6.66" fill="#FFCE00" />
          </svg>
        );
      case 'Belanda':
        return (
          <svg viewBox="0 0 30 20" className="h-full w-full" aria-hidden="true">
            <rect width="30" height="6.67" fill="#AE1C28" />
            <rect y="6.67" width="30" height="6.67" fill="#FFFFFF" />
            <rect y="13.34" width="30" height="6.66" fill="#21468B" />
          </svg>
        );
      case 'Denmark':
        return (
          <svg viewBox="0 0 30 20" className="h-full w-full" aria-hidden="true">
            <rect width="30" height="20" fill="#C60C30" />
            <rect x="9" width="3.5" height="20" fill="#FFFFFF" />
            <rect y="8.25" width="30" height="3.5" fill="#FFFFFF" />
          </svg>
        );
      case 'Swedia':
        return (
          <svg viewBox="0 0 30 20" className="h-full w-full" aria-hidden="true">
            <rect width="30" height="20" fill="#006AA7" />
            <rect x="9" width="3.6" height="20" fill="#FECC00" />
            <rect y="8.2" width="30" height="3.6" fill="#FECC00" />
          </svg>
        );
      case 'Inggris':
        return (
          <svg viewBox="0 0 30 20" className="h-full w-full" aria-hidden="true">
            <rect width="30" height="20" fill="#012169" />
            <path d="M0 0L30 20M30 0L0 20" stroke="#FFFFFF" strokeWidth="4" />
            <path d="M0 0L30 20M30 0L0 20" stroke="#C8102E" strokeWidth="2" />
            <rect x="12" width="6" height="20" fill="#FFFFFF" />
            <rect y="7" width="30" height="6" fill="#FFFFFF" />
            <rect x="13.2" width="3.6" height="20" fill="#C8102E" />
            <rect y="8.2" width="30" height="3.6" fill="#C8102E" />
          </svg>
        );
      case 'Prancis':
        return (
          <svg viewBox="0 0 30 20" className="h-full w-full" aria-hidden="true">
            <rect width="10" height="20" fill="#002395" />
            <rect x="10" width="10" height="20" fill="#FFFFFF" />
            <rect x="20" width="10" height="20" fill="#ED2939" />
          </svg>
        );
      case 'Swiss':
        return (
          <svg viewBox="0 0 30 20" className="h-full w-full" aria-hidden="true">
            <rect width="30" height="20" fill="#DA291C" />
            <rect x="13" y="4" width="4" height="12" fill="#FFFFFF" />
            <rect x="9" y="8" width="12" height="4" fill="#FFFFFF" />
          </svg>
        );
      case 'Finlandia':
        return (
          <svg viewBox="0 0 30 20" className="h-full w-full" aria-hidden="true">
            <rect width="30" height="20" fill="#FFFFFF" />
            <rect x="8.5" width="4.2" height="20" fill="#003580" />
            <rect y="7.9" width="30" height="4.2" fill="#003580" />
          </svg>
        );
      case 'Austria':
        return (
          <svg viewBox="0 0 30 20" className="h-full w-full" aria-hidden="true">
            <rect width="30" height="6.67" fill="#ED2939" />
            <rect y="6.67" width="30" height="6.67" fill="#FFFFFF" />
            <rect y="13.34" width="30" height="6.66" fill="#ED2939" />
          </svg>
        );
      default:
        return (
          <svg viewBox="0 0 30 20" className="h-full w-full" aria-hidden="true">
            <rect width="30" height="20" fill="#3E1260" />
            <circle cx="15" cy="10" r="5" fill="#FFC82C" />
          </svg>
        );
    }
  };

  return (
    <span className={baseClass} title={country} role="img" aria-label={`Bendera ${country}`}>
      {renderSvg()}
    </span>
  );
}

export function ContinentBadge({ region }: { region: BrandRegion | 'all' }) {
  if (region === 'Asia') {
    return (
      <svg viewBox="0 0 20 20" className="h-4 w-4 shrink-0" aria-hidden="true">
        <circle cx="10" cy="10" r="9" fill="#DC2626" fillOpacity="0.16" stroke="currentColor" strokeWidth="1.4" />
        <path d="M5 10.5c1.5-2.5 3.5-4 6-3.5 1.8.4 3 1.8 4 3-1.2 1.8-2.8 2.8-5.2 2.5-1.9-.3-3.2-1-4.8-2Z" fill="currentColor" />
      </svg>
    );
  }
  if (region === 'Eropa') {
    return (
      <svg viewBox="0 0 20 20" className="h-4 w-4 shrink-0" aria-hidden="true">
        <circle cx="10" cy="10" r="9" fill="#2563EB" fillOpacity="0.16" stroke="currentColor" strokeWidth="1.4" />
        <circle cx="10" cy="5" r="1.1" fill="currentColor" />
        <circle cx="14.3" cy="7.5" r="1.1" fill="currentColor" />
        <circle cx="14.3" cy="12.5" r="1.1" fill="currentColor" />
        <circle cx="10" cy="15" r="1.1" fill="currentColor" />
        <circle cx="5.7" cy="12.5" r="1.1" fill="currentColor" />
        <circle cx="5.7" cy="7.5" r="1.1" fill="currentColor" />
      </svg>
    );
  }
  if (region === 'Amerika') {
    return (
      <svg viewBox="0 0 20 20" className="h-4 w-4 shrink-0" aria-hidden="true">
        <circle cx="10" cy="10" r="9" fill="#059669" fillOpacity="0.16" stroke="currentColor" strokeWidth="1.4" />
        <path d="M7.2 5.2h5.2l-1 3.3L9.7 10l1.6 2.8-1.4 2.5-1.6-2.4.7-2.6-2.2-1.8z" fill="currentColor" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 20 20" className="h-4 w-4 shrink-0" aria-hidden="true">
      <circle cx="10" cy="10" r="8.5" fill="none" stroke="currentColor" strokeWidth="1.4" />
      <ellipse cx="10" cy="10" rx="4" ry="8.5" fill="none" stroke="currentColor" strokeWidth="1.2" />
      <line x1="2" y1="10" x2="18" y2="10" stroke="currentColor" strokeWidth="1.2" />
    </svg>
  );
}
