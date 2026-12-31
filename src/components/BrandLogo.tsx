interface BrandLogoProps {
  brand: string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const BRAND_LOGO_FILES: Record<string, string> = {
  // Indonesia
  Rexus: '/src/assets/logos/rexus.png',
  Fantech: '/src/assets/logos/fantech.png',
  Robot: '/src/assets/logos/robot.png',
  VortexSeries: '/src/assets/logos/vortexseries.png',
  // Tiongkok
  Anker: '/src/assets/logos/anker.png',
  UGREEN: '/src/assets/logos/ugreen.png',
  Baseus: '/src/assets/logos/baseus.png',
  Xiaomi: '/src/assets/logos/xiaomi.svg',
  Vention: '/src/assets/logos/vention.png',
  // Jepang
  Sony: '/src/assets/logos/sony.svg',
  'Audio-Technica': '/src/assets/logos/audiotechnica.svg',
  Wacom: '/src/assets/logos/wacom.svg',
  PlayStation: '/src/assets/logos/playstation.svg',
  Nintendo: '/src/assets/logos/nintendo.svg',
  // Korea Selatan
  Samsung: '/src/assets/logos/samsung.svg',
  Spigen: '/src/assets/logos/spigen.png',
  Ringke: '/src/assets/logos/ringke.png',
  // Hong Kong
  Keychron: '/src/assets/logos/keychron.png',
  '8BitDo': '/src/assets/logos/8bitdo.png',
  // Singapura
  Razer: '/src/assets/logos/razer.svg',
  // Taiwan
  ASUS: '/src/assets/logos/asus.svg',
  // Swiss
  Logitech: '/src/assets/logos/logitech.png',
  // Jerman
  Sennheiser: '/src/assets/logos/sennheiser.svg',
  // Denmark
  SteelSeries: '/src/assets/logos/steelseries.svg',
  Jabra: '/src/assets/logos/jabra.png',
  // Swedia
  Marshall: '/src/assets/logos/marshall.png',
  // Inggris
  Nothing: '/src/assets/logos/nothing.png',
  // Amerika Serikat
  Apple: '/src/assets/logos/apple.svg',
  Belkin: '/src/assets/logos/belkin.png',
  Bose: '/src/assets/logos/bose.svg',
  JBL: '/src/assets/logos/jbl.svg',
  Corsair: '/src/assets/logos/corsair.svg',
  Garmin: '/src/assets/logos/garmin.svg',
  Satechi: '/src/assets/logos/satechi.png',
  Xbox: '/src/assets/logos/xbox.svg',
  Steam: '/src/assets/logos/steam.svg',
};

const SIZE_CLASSES: Record<NonNullable<BrandLogoProps['size']>, string> = {
  sm: 'h-6 w-6 rounded-md p-0.5',
  md: 'h-10 w-10 rounded-lg p-1',
  lg: 'h-14 w-14 rounded-xl p-1.5',
};

/**
 * Menampilkan gambar logo resmi masing-masing brand yang tersimpan lokal di /src/assets/logos/.
 */
export function BrandLogo({ brand, size = 'md', className = '' }: BrandLogoProps) {
  const src = BRAND_LOGO_FILES[brand];

  if (!src) {
    return (
      <span
        className={`inline-flex shrink-0 items-center justify-center bg-white font-bold text-[#1A042B] ring-1 ring-black/10 ${SIZE_CLASSES[size]} ${className}`}
        aria-hidden="true"
      >
        {brand.slice(0, 2).toUpperCase()}
      </span>
    );
  }

  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center overflow-hidden bg-white ring-1 ring-black/10 dark:ring-white/20 ${SIZE_CLASSES[size]} ${className}`}
    >
      <img
        src={src}
        alt={`Logo ${brand}`}
        loading="lazy"
        decoding="async"
        className="h-full w-full object-contain"
      />
    </span>
  );
}
