import { useEffect, useState } from 'react';
import {
  ArrowRight,
  BadgeCheck,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CreditCard,
  Headphones,
  Instagram,
  MessageCircle,
  RefreshCw,
  ShieldCheck,
  ShoppingBag,
  Star,
  Store,
  Truck,
} from 'lucide-react';
import {
  CATEGORIES,
  FAQS,
  HERO_IMAGE,
  STORE_CONFIG,
  TESTIMONIALS,
} from '../data/storeData';
import type { BrandRegion, CategoryId, Product } from '../types/store';
import {
  buildWhatsAppUrl,
  formatPromoDeadlineWib,
  getBrandDirectory,
  getCountryDirectory,
  getCountdownParts,
} from '../utils/storeLogic';
import { BrandLogo } from './BrandLogo';
import { ContinentBadge, CountryFlag } from './CountryFlag';
import { ProductCard } from './ProductCard';
import { Reveal } from './Reveal';
import { SmartImage } from './SmartImage';

interface HomeViewProps {
  products: Product[];
  wishlistIds: string[];
  onShopNow: () => void;
  onShopPromo: () => void;
  onSelectCategory: (category: CategoryId) => void;
  onSelectBrand: (brand: string) => void;
  onSelectCountry: (country: string) => void;
  onSelectProduct: (product: Product) => void;
  onAddToCart: (product: Product) => void;
  onToggleWishlist: (productId: string) => void;
}

const BANNER_SLIDES = [
  {
    id: 'slide-promo',
    label: 'Akhir Pekan',
    headline: 'Diskon hingga 28% untuk charger & audio',
    sub: 'Gunakan kode NEXORAWEEKEND saat konfirmasi pesanan di WhatsApp.',
    cta: 'Lihat Promo',
    image: '/src/assets/images/cat_hp_opt.jpg',
    action: 'promo' as const,
    bg: 'bg-[#25073E]',
  },
  {
    id: 'slide-laptop',
    label: 'Meja Kerja',
    headline: 'Stand aluminium, hub USB-C & keyboard 75%',
    sub: 'Bikin meja kerja lebih rapi dan posisi layar sejajar mata.',
    cta: 'Kategori Laptop',
    image: '/src/assets/images/cat_laptop_opt.jpg',
    action: 'laptop' as const,
    bg: 'bg-[#1F0B3B]',
  },
  {
    id: 'slide-audio',
    label: 'Audio & Gaming',
    headline: 'Fokus kerja atau main tanpa terganggu bising',
    sub: 'Headphone ANC, TWS ringan, dan controller nirkabel low-latency.',
    cta: 'Kategori Audio',
    image: '/src/assets/images/cat_audio_opt.jpg',
    action: 'audio' as const,
    bg: 'bg-[#2A083E]',
  },
  {
    id: 'slide-watch',
    label: 'Smartwatch',
    headline: 'Strap titanium & sport band harian',
    sub: 'Tahan keringat dan mudah dilepas-pasang dalam hitungan detik.',
    cta: 'Kategori Smartwatch',
    image: '/src/assets/images/cat_watch_opt.jpg',
    action: 'smartwatch' as const,
    bg: 'bg-[#210738]',
  },
  {
    id: 'slide-console',
    label: 'Konsol Game',
    headline: 'PlayStation, Nintendo, Xbox & Steam Deck resmi',
    sub: 'Tersedia unit konsol beserta controller, dock, headset, dan aksesoris original.',
    cta: 'Lihat Konsol',
    image: '/src/assets/images/official/ps-01.png',
    action: 'console' as const,
    bg: 'bg-[#15183F]',
  },
];

const HERO_TABS = [
  {
    id: '01',
    short: 'Koleksi Utama',
    kicker: 'Toko aksesoris · Yogyakarta · Multi-Brand',
    title: 'Aksesoris gadget lengkap dari seluruh dunia.',
    description:
      '248 produk original dari 36 brand ternama Asia, Eropa & Amerika — lengkap dengan konsol & aksesoris PlayStation, Nintendo, Xbox, Steam Deck, Apple, Samsung, ASUS, Sony, Anker, Logitech hingga Razer. Kirim cepat dari Yogyakarta.',
    primaryLabel: 'Belanja Sekarang',
    image: HERO_IMAGE,
  },
  {
    id: '02',
    short: 'Garansi 12 Bulan',
    kicker: 'Proteksi resmi NEXORA',
    title: 'Rusak pabrik? Langsung tukar unit baru.',
    description:
      'Setiap produk elektronik seperti charger, power bank, hub, keyboard, dan audio kami cek sebelum kirim dan dilindungi garansi 12 bulan.',
    primaryLabel: 'Lihat Produk',
    image: '/src/assets/images/products/hp_charger_gan.jpg',
  },
  {
    id: '03',
    short: 'Promo Mingguan',
    kicker: 'Kode NEXORAWEEKEND',
    title: 'Potongan sampai 28% akhir pekan ini.',
    description:
      'Harga khusus untuk beberapa produk favorit—mulai dari charger GaN 65W, headphone ANC, hingga stand laptop aluminium.',
    primaryLabel: 'Cek Produk Promo',
    image: '/src/assets/images/products/audio_headphone.jpg',
  },
  {
    id: '04',
    short: 'Kirim Hari Ini',
    kicker: 'Cut-off order 15.00 WIB',
    title: 'Proses cepat via JNE, J&T, atau GoSend.',
    description:
      'Pesanan terkonfirmasi sebelum jam 3 sore langsung dipacking dari Yogyakarta. Pengiriman instan tersedia untuk area Jogja & sekitarnya.',
    primaryLabel: 'Mulai Belanja',
    image: '/src/assets/images/products/laptop_keyboard.jpg',
  },
];

const WHY_ITEMS = [
  { icon: BadgeCheck, title: 'Barang Original', note: 'Stok dicek sebelum dikirim', action: 'catalog' as const },
  { icon: ShieldCheck, title: 'Garansi 12 Bulan', note: 'Untuk produk elektronik', action: 'faq' as const },
  { icon: RefreshCw, title: 'Tukar Unit Baru', note: 'Bila ditemukan cacat pabrik', action: 'faq' as const },
  { icon: Truck, title: 'Kirim Hari Ini', note: 'Order sebelum 15.00 WIB', action: 'faq' as const },
  { icon: CreditCard, title: 'QRIS & Transfer', note: 'BCA, Mandiri, BNI, BRI', action: 'faq' as const },
  { icon: MessageCircle, title: 'Tanya Sebelum Beli', note: 'Bantu cek tipe perangkat', action: 'wa' as const },
];

const OFFICIAL_CHANNELS = [
  {
    id: 'tokopedia',
    name: 'Tokopedia',
    subtitle: 'Official Store',
    handle: 'nexora.official',
    description: 'Etalase resmi NEXORA di Tokopedia (contoh tautan).',
    topBar: 'bg-emerald-600',
    badgeBg: 'bg-emerald-600 text-white',
    icon: ShoppingBag,
  },
  {
    id: 'shopee',
    name: 'Shopee',
    subtitle: 'Official Store',
    handle: 'nexoraofficial',
    description: 'Etalase resmi NEXORA di Shopee dengan voucher toko (contoh tautan).',
    topBar: 'bg-orange-500',
    badgeBg: 'bg-orange-500 text-white',
    icon: Store,
  },
  {
    id: 'tiktok',
    name: 'TikTok Shop',
    subtitle: 'Live & Demo',
    handle: '@nexora.gear',
    description: 'Video demo produk dan sesi live mingguan NEXORA (contoh tautan).',
    topBar: 'bg-neutral-900',
    badgeBg: 'bg-neutral-900 text-white',
    icon: Headphones,
  },
  {
    id: 'instagram',
    name: 'Instagram',
    subtitle: 'Katalog Visual',
    handle: '@nexora.id',
    description: 'Info restock, foto setup meja, dan rilis terbaru (contoh tautan).',
    topBar: 'bg-fuchsia-700',
    badgeBg: 'bg-fuchsia-700 text-white',
    icon: Instagram,
  },
];

export function HomeView({
  products,
  wishlistIds,
  onShopNow,
  onShopPromo,
  onSelectCategory,
  onSelectBrand,
  onSelectCountry,
  onSelectProduct,
  onAddToCart,
  onToggleWishlist,
}: HomeViewProps) {
  const bestSellers = products.filter((p) => p.isBestSeller).slice(0, 8);
  const newest = products.filter((p) => p.isNew).slice(0, 8);
  const brandDirectory = getBrandDirectory(products);
  const countryDirectory = getCountryDirectory(products);

  const [bannerIdx, setBannerIdx] = useState(0);
  const [bannerDir, setBannerDir] = useState<'next' | 'prev'>('next');
  const [bannerPaused, setBannerPaused] = useState(false);
  const [heroTabIdx, setHeroTabIdx] = useState(0);
  const [brandRegionTab, setBrandRegionTab] = useState<BrandRegion | 'all'>('all');
  const [selectedCountry, setSelectedCountry] = useState<string>('Indonesia');
  const [reviewIdx, setReviewIdx] = useState(0);
  const [reviewDir, setReviewDir] = useState<'next' | 'prev'>('next');
  const [flippedChannels, setFlippedChannels] = useState<string[]>([]);
  const [openFaqId, setOpenFaqId] = useState<string>(FAQS[0]?.id ?? '');

  const promoTargetMs = Date.parse(STORE_CONFIG.promoEndsAt);
  const promoDeadlineLabel = formatPromoDeadlineWib(STORE_CONFIG.promoEndsAt);

  const [countdown, setCountdown] = useState(() =>
    getCountdownParts(promoTargetMs, Date.now())
  );

  useEffect(() => {
    const timer = window.setInterval(() => {
      setCountdown(getCountdownParts(promoTargetMs, Date.now()));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [promoTargetMs]);

  useEffect(() => {
    if (bannerPaused) return;
    const timer = window.setInterval(() => {
      setBannerDir('next');
      setBannerIdx((prev) => (prev + 1) % BANNER_SLIDES.length);
    }, 5800);
    return () => window.clearInterval(timer);
  }, [bannerPaused]);

  const goBannerPrev = () => {
    setBannerDir('prev');
    setBannerIdx((prev) => (prev - 1 + BANNER_SLIDES.length) % BANNER_SLIDES.length);
  };

  const goBannerNext = () => {
    setBannerDir('next');
    setBannerIdx((prev) => (prev + 1) % BANNER_SLIDES.length);
  };

  const goBannerTo = (idx: number) => {
    setBannerDir(idx >= bannerIdx ? 'next' : 'prev');
    setBannerIdx(idx);
  };

  const activeBanner = BANNER_SLIDES[bannerIdx];
  const prevBanner = BANNER_SLIDES[(bannerIdx - 1 + BANNER_SLIDES.length) % BANNER_SLIDES.length];
  const nextBanner = BANNER_SLIDES[(bannerIdx + 1) % BANNER_SLIDES.length];
  const activeHero = HERO_TABS[heroTabIdx];
  const activeReview = TESTIMONIALS[reviewIdx];

  const waUrl = buildWhatsAppUrl(
    STORE_CONFIG.whatsappNumber,
    `Halo ${STORE_CONFIG.name}, saya ingin tanya kecocokan produk aksesoris gadget.`
  );

  const handleBannerAction = (action: (typeof BANNER_SLIDES)[number]['action']) => {
    if (action === 'promo') return onShopPromo();
    onSelectCategory(action);
  };

  const handleHeroPrimary = () => {
    if (heroTabIdx === 2) return onShopPromo();
    onShopNow();
  };

  const handleWhyAction = (action: (typeof WHY_ITEMS)[number]['action']) => {
    if (action === 'catalog') return onShopNow();
    if (action === 'faq') {
      document.getElementById('faq')?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const toggleChannelFlip = (id: string) => {
    setFlippedChannels((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const reviewInitials = activeReview.name
    .split(' ')
    .slice(0, 2)
    .map((p) => p[0])
    .join('');

  return (
    <div>
      {/* 1. PROMO BANNER CAROUSEL */}
      <section
        aria-label="Promo dan penawaran menarik NEXORA"
        onMouseEnter={() => setBannerPaused(true)}
        onMouseLeave={() => setBannerPaused(false)}
        className="border-b border-white/10 bg-[#140223] pb-4 pt-3.5 text-white sm:pb-5 sm:pt-4"
      >
        <div className="mx-auto flex max-w-[1440px] items-center justify-center gap-4 px-4 sm:gap-5">
          {/* Peeking left slide on xl */}
          <button
            type="button"
            onClick={goBannerPrev}
            aria-label={`Promo sebelumnya: ${prevBanner.headline}`}
            className="hidden h-[212px] w-[160px] shrink-0 overflow-hidden rounded-xl opacity-30 transition-all duration-300 hover:scale-[1.03] hover:opacity-60 active:scale-95 xl:block"
          >
            <SmartImage
              src={prevBanner.image}
              alt={prevBanner.headline}
              className="h-full w-full object-cover"
            />
          </button>

          {/* Main active slide */}
          <div className="relative w-full max-w-[1040px]">
            <div
              key={activeBanner.id}
              className={`${bannerDir === 'next' ? 'animate-slide-next' : 'animate-slide-prev'} relative grid grid-cols-1 overflow-hidden rounded-xl border border-white/12 shadow-[0_18px_40px_-20px_rgba(0,0,0,0.65)] md:h-[242px] md:grid-cols-12 ${activeBanner.bg}`}
            >
              {/* Mobile promo image strip */}
              <div className="relative h-[126px] w-full overflow-hidden md:hidden [mask-image:linear-gradient(to_bottom,black_52%,transparent_100%)] [-webkit-mask-image:linear-gradient(to_bottom,black_52%,transparent_100%)]">
                <SmartImage
                  src={activeBanner.image}
                  alt={activeBanner.sub}
                  eager
                  className="animate-ken-burns h-full w-full object-cover"
                />
              </div>

              <div className="relative z-10 flex flex-col justify-center px-5 pb-5 pt-1 sm:px-7 sm:py-6 md:col-span-6 md:py-5 md:pl-9 md:pr-4">
                <p className="mb-1.5 text-[11px] font-bold uppercase tracking-[0.12em] text-[#FFC82C]">
                  {activeBanner.label}
                </p>
                <h2 className="text-xl font-bold leading-tight tracking-tight text-white sm:text-[26px]">
                  {activeBanner.headline}
                </h2>
                <p className="mt-1.5 max-w-md text-[13px] leading-relaxed text-purple-100/80 sm:text-sm">
                  {activeBanner.sub}
                </p>
                <div className="mt-4">
                  <button
                    type="button"
                    onClick={() => handleBannerAction(activeBanner.action)}
                    className="group btn-sheen btn-press inline-flex min-h-[38px] items-center gap-2 rounded-lg bg-[#FFC82C] px-4 py-2 text-[13px] font-bold text-[#1A042B] hover:bg-[#F0B400] hover:shadow-[0_8px_18px_-6px_rgba(255,200,44,0.55)] sm:text-sm"
                  >
                    <span>{activeBanner.cta}</span>
                    <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" aria-hidden="true" />
                  </button>
                </div>
              </div>

              <div className="relative hidden h-full overflow-hidden md:col-span-6 md:block [mask-image:linear-gradient(to_right,transparent_0%,rgba(0,0,0,0.45)_24%,black_58%)] [-webkit-mask-image:linear-gradient(to_right,transparent_0%,rgba(0,0,0,0.45)_24%,black_58%)]">
                <SmartImage
                  src={activeBanner.image}
                  alt={activeBanner.sub}
                  eager
                  className="animate-ken-burns absolute inset-0 h-full w-full object-cover"
                />
              </div>

              {/* Smooth auto-advance progress line */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-[2px] bg-white/10"
              >
                <div
                  key={activeBanner.id}
                  className={`animate-banner-progress h-full w-full bg-[#FFC82C]/85 ${
                    bannerPaused ? 'is-paused' : ''
                  }`}
                />
              </div>
            </div>

            {/* Side arrows on tablet/desktop */}
            <button
              type="button"
              onClick={goBannerPrev}
              aria-label="Promo sebelumnya"
              className="btn-press hidden sm:flex absolute -left-4 top-1/2 h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-white/15 bg-[#1A042B]/95 text-white shadow-lg backdrop-blur-sm hover:border-[#FFC82C] hover:bg-[#FFC82C] hover:text-[#1A042B]"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={goBannerNext}
              aria-label="Promo berikutnya"
              className="btn-press hidden sm:flex absolute -right-4 top-1/2 h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-white/15 bg-[#1A042B]/95 text-white shadow-lg backdrop-blur-sm hover:border-[#FFC82C] hover:bg-[#FFC82C] hover:text-[#1A042B]"
            >
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          {/* Peeking right slide on xl */}
          <button
            type="button"
            onClick={goBannerNext}
            aria-label={`Promo berikutnya: ${nextBanner.headline}`}
            className="hidden h-[212px] w-[160px] shrink-0 overflow-hidden rounded-xl opacity-30 transition-all duration-300 hover:scale-[1.03] hover:opacity-60 active:scale-95 xl:block"
          >
            <SmartImage
              src={nextBanner.image}
              alt={nextBanner.headline}
              className="h-full w-full object-cover"
            />
          </button>
        </div>

        {/* Dots + mobile arrows */}
        <div className="mt-3 flex items-center justify-center gap-3">
          <button
            type="button"
            onClick={goBannerPrev}
            aria-label="Promo sebelumnya"
            className="flex h-7 w-7 items-center justify-center rounded-full border border-white/20 text-white transition-transform hover:bg-white/10 active:scale-90 sm:hidden"
          >
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          </button>

          <div className="flex items-center gap-1.5" role="tablist" aria-label="Pilih slide promo">
            {BANNER_SLIDES.map((slide, idx) => (
              <button
                key={slide.id}
                type="button"
                role="tab"
                aria-selected={idx === bannerIdx}
                aria-label={`Tampilkan promo ${idx + 1}`}
                onClick={() => goBannerTo(idx)}
                className={`h-1.5 rounded-full transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                  idx === bannerIdx
                    ? 'w-7 bg-[#FFC82C]'
                    : 'w-1.5 bg-white/30 hover:w-3 hover:bg-white/60'
                }`}
              />
            ))}
          </div>

          <button
            type="button"
            onClick={goBannerNext}
            aria-label="Promo berikutnya"
            className="flex h-7 w-7 items-center justify-center rounded-full border border-white/20 text-white transition-transform hover:bg-white/10 active:scale-90 sm:hidden"
          >
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </section>

      {/* 2. GROUNDED SPLIT HERO */}
      <section
        aria-label="Keunggulan NEXORA"
        className="relative overflow-hidden border-b border-white/10 bg-[#1A042B] pb-9 pt-7 text-white sm:pb-11 sm:pt-9"
      >
        {/* Subtle ambient atmospheric light */}
        <div
          aria-hidden="true"
          className="animate-ambient-drift pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-[#FFC82C]/[0.07] blur-3xl"
        />
        <div
          aria-hidden="true"
          className="animate-ambient-drift-alt pointer-events-none absolute -bottom-28 right-0 h-80 w-80 rounded-full bg-fuchsia-500/[0.08] blur-3xl"
        />

        <div className="relative z-10 mx-auto max-w-[1220px] px-4 sm:px-6">
          <div className="grid grid-cols-1 items-center gap-7 lg:grid-cols-12 lg:gap-10">
            {/* Editorial photo */}
            <div className="lg:col-span-6">
              <div className="group animate-float-gentle overflow-hidden rounded-xl border border-white/12 bg-[#120220] shadow-[0_24px_48px_-24px_rgba(0,0,0,0.75)] transition-colors duration-300 hover:border-[#FFC82C]/35">
                <div className="aspect-[16/10] overflow-hidden">
                  <SmartImage
                    key={activeHero.image}
                    src={activeHero.image}
                    alt={activeHero.title}
                    eager
                    className="animate-image-swap h-full w-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04]"
                  />
                </div>
              </div>
            </div>

            {/* Copy & CTAs */}
            <div className="lg:col-span-6">
              <div key={activeHero.id} className="animate-hero-rise">
                <p className="mb-2.5 text-xs font-semibold uppercase tracking-[0.12em] text-[#FFC82C]">
                  {activeHero.kicker}
                </p>
                <h1 className="text-[clamp(1.85rem,3.3vw,2.75rem)] font-extrabold leading-[1.1] tracking-[-0.025em] text-white [text-wrap:balance]">
                  {activeHero.title}
                </h1>
                <p className="mt-3 max-w-lg text-[14px] leading-relaxed text-purple-100/80 sm:text-[15px]">
                  {activeHero.description}
                </p>

                <div className="mt-6 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={handleHeroPrimary}
                    className="group btn-sheen btn-press inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#FFC82C] px-6 py-2.5 text-sm font-bold text-[#1A042B] hover:bg-[#F0B400] hover:shadow-[0_10px_22px_-8px_rgba(255,200,44,0.55)]"
                  >
                    <span>{activeHero.primaryLabel}</span>
                    <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" aria-hidden="true" />
                  </button>
                  <a
                    href={waUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group btn-press inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-white/25 px-5 py-2.5 text-sm font-semibold text-white hover:border-[#FFC82C]/60 hover:bg-white/10"
                  >
                    <MessageCircle className="h-4 w-4 text-[#FFC82C] transition-transform duration-200 group-hover:scale-110" aria-hidden="true" />
                    <span>Chat WhatsApp</span>
                  </a>
                </div>
              </div>
            </div>
          </div>

          {/* Clean underline-style 01–04 tab bar */}
          <div
            role="group"
            aria-label="Pilih informasi unggulan NEXORA"
            className="mt-8 grid grid-cols-2 border-t border-white/12 sm:mt-9 sm:grid-cols-4"
          >
            {HERO_TABS.map((tab, idx) => {
              const active = idx === heroTabIdx;
              return (
                <button
                  key={tab.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setHeroTabIdx(idx)}
                  className={`group relative flex items-center gap-2.5 py-4 pr-3 text-left text-xs font-medium transition-all duration-200 active:scale-[0.98] sm:text-sm ${
                    active ? 'text-[#FFC82C]' : 'text-purple-100/60 hover:text-white'
                  }`}
                >
                  {active && (
                    <span
                      aria-hidden="true"
                      className="animate-nav-underline absolute left-0 right-4 top-[-1px] h-[2px] bg-[#FFC82C]"
                    />
                  )}
                  <span className="font-mono text-[11px] transition-transform duration-200 group-hover:-translate-y-0.5">{tab.id}</span>
                  <span className="truncate font-semibold">{tab.short}</span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3. KATEGORI PRODUK */}
      <section className="border-b border-[#E5E0EE] bg-white py-14 sm:py-16 dark:border-white/10 dark:bg-[#140223]" aria-labelledby="kategori-heading">
        <div className="mx-auto max-w-[1220px] px-4 sm:px-6">
          <Reveal>
            <div className="mb-7 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <h2
                  id="kategori-heading"
                  className="text-2xl font-bold tracking-tight text-[#1A042B] sm:text-[28px] dark:text-white"
                >
                  Belanja per kategori
                </h2>
                <p className="mt-1 text-sm text-neutral-600 dark:text-purple-200/70">
                  Tujuh kelompok produk & konsol, total {products.length} item dari {brandDirectory.length} brand siap kirim.
                </p>
              </div>
              <button
                type="button"
                onClick={onShopNow}
                className="group inline-flex items-center gap-1.5 self-start text-sm font-semibold text-[#1A042B] underline underline-offset-4 transition-colors hover:text-purple-800 sm:self-auto dark:text-[#FFC82C]"
              >
                <span>Semua produk</span>
                <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-1" aria-hidden="true" />
              </button>
            </div>
          </Reveal>

          <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-4 lg:grid-cols-7">
            {CATEGORIES.map((category, idx) => {
              const count = products.filter((p) => p.category === category.id).length;
              const isOfficialPackshot = category.image.includes('/official/');
              return (
                <Reveal key={category.id} delayMs={idx * 45} variant="scale">
                  <button
                    type="button"
                    onClick={() => onSelectCategory(category.id)}
                    className="group card-lift flex h-full w-full flex-col overflow-hidden rounded-xl border border-[#E5E0EE] bg-white text-left hover:border-[#1A042B]/40 active:scale-[0.98] dark:border-white/10 dark:bg-[#210636] dark:hover:border-[#FFC82C]/55"
                  >
                    <div
                      className={`aspect-[4/3] w-full overflow-hidden ${
                        isOfficialPackshot
                          ? 'border-b border-[#EFEBF5] bg-white p-2 dark:border-white/10'
                          : 'bg-[#F2EFF6] dark:bg-[#2A0944]'
                      }`}
                    >
                      <SmartImage
                        src={category.image}
                        alt={category.name}
                        className={`h-full w-full transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.09] ${
                          isOfficialPackshot ? 'object-contain' : 'object-cover'
                        }`}
                      />
                    </div>
                    <div className="px-3 py-2.5">
                      <span className="block text-sm font-semibold text-[#1A042B] transition-colors group-hover:text-[#3E1260] dark:text-white dark:group-hover:text-[#FFC82C]">
                        {category.shortName}
                      </span>
                      <span className="block text-[11px] text-neutral-500 dark:text-purple-200/60">
                        {count} produk
                      </span>
                    </div>
                  </button>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3b. DIREKTORI BRAND PER NEGARA (DENGAN BENDERA & LOGO BRAND) */}
      <section className="border-b border-[#E5E0EE] bg-[#FAF9FC] py-14 sm:py-16 dark:border-white/10 dark:bg-[#160324]" aria-labelledby="brand-heading">
        <div className="mx-auto max-w-[1220px] px-4 sm:px-6">
          <Reveal>
            <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
              <div>
                <h2
                  id="brand-heading"
                  className="text-2xl font-bold tracking-tight text-[#1A042B] sm:text-[28px] dark:text-white"
                >
                  Pilih Brand Berdasarkan Negara
                </h2>
                <p className="mt-1 text-sm text-neutral-600 dark:text-purple-200/70">
                  Klik bendera negara untuk menampilkan semua brand beserta logonya ({countryDirectory.length} negara, {brandDirectory.length} brand).
                </p>
              </div>
              <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Filter benua asal brand">
                {(['all', 'Asia', 'Eropa', 'Amerika'] as Array<BrandRegion | 'all'>).map((region) => {
                  const active = brandRegionTab === region;
                  const label = region === 'all' ? 'Semua Benua' : region;
                  return (
                    <button
                      key={region}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => {
                        setBrandRegionTab(region);
                        if (region !== 'all') {
                          const currentInRegion = countryDirectory.some(
                            (c) => c.country === selectedCountry && c.region === region
                          );
                          if (!currentInRegion && selectedCountry !== 'all') {
                            const firstInRegion = countryDirectory.find((c) => c.region === region);
                            setSelectedCountry(firstInRegion?.country ?? 'all');
                          }
                        }
                      }}
                      className={`btn-press inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold ${
                        active
                          ? 'border-[#1A042B] bg-[#1A042B] text-white shadow-sm dark:border-[#FFC82C] dark:bg-[#FFC82C] dark:text-[#1A042B]'
                          : 'border-[#E5E0EE] bg-white text-neutral-700 hover:border-[#1A042B]/40 dark:border-white/10 dark:bg-[#210636] dark:text-purple-100/80 dark:hover:border-[#FFC82C]/50'
                      }`}
                    >
                      <ContinentBadge region={region} />
                      <span>{label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </Reveal>

          {/* Daftar Negara Berbendera */}
          <div className="mb-6 grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
            <button
              type="button"
              onClick={() => setSelectedCountry('all')}
              className={`btn-press flex items-center gap-2.5 rounded-xl border px-3 py-2.5 text-left ${
                selectedCountry === 'all'
                  ? 'border-[#FFC82C] bg-[#1A042B] text-white shadow-sm dark:bg-[#FFC82C] dark:text-[#1A042B]'
                  : 'border-[#E5E0EE] bg-white text-[#1A042B] hover:border-[#1A042B]/40 dark:border-white/10 dark:bg-[#210636] dark:text-white dark:hover:border-[#FFC82C]/50'
              }`}
            >
              <ContinentBadge region={brandRegionTab} />
              <div className="min-w-0">
                <p className="truncate text-xs font-bold">Semua Negara</p>
                <p
                  className={`text-[10px] ${
                    selectedCountry === 'all'
                      ? 'text-purple-100/80 dark:text-[#1A042B]/75'
                      : 'text-neutral-500 dark:text-purple-200/60'
                  }`}
                >
                  {
                    brandDirectory.filter(
                      (b) => brandRegionTab === 'all' || b.region === brandRegionTab
                    ).length
                  }{' '}
                  brand
                </p>
              </div>
            </button>

            {countryDirectory
              .filter((c) => brandRegionTab === 'all' || c.region === brandRegionTab)
              .map((item) => {
                const active = selectedCountry === item.country;
                return (
                  <button
                    key={item.country}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setSelectedCountry(item.country)}
                    className={`btn-press flex items-center gap-2.5 rounded-xl border px-3 py-2.5 text-left ${
                      active
                        ? 'border-[#FFC82C] bg-[#1A042B] text-white shadow-sm dark:bg-[#FFC82C] dark:text-[#1A042B]'
                        : 'border-[#E5E0EE] bg-white text-[#1A042B] hover:border-[#1A042B]/40 dark:border-white/10 dark:bg-[#210636] dark:text-white dark:hover:border-[#FFC82C]/50'
                    }`}
                  >
                    <CountryFlag country={item.country} size="md" />
                    <div className="min-w-0">
                      <p className="truncate text-xs font-bold">{item.country}</p>
                      <p
                        className={`text-[10px] ${
                          active
                            ? 'text-purple-100/80 dark:text-[#1A042B]/75'
                            : 'text-neutral-500 dark:text-purple-200/60'
                        }`}
                      >
                        {item.brandCount} brand
                      </p>
                    </div>
                  </button>
                );
              })}
          </div>

          {/* Panel Daftar Brand + Logo dari Negara Terpilih */}
          {(() => {
            const visibleBrands = brandDirectory.filter((b) => {
              const matchRegion = brandRegionTab === 'all' || b.region === brandRegionTab;
              const matchCountry = selectedCountry === 'all' || b.country === selectedCountry;
              return matchRegion && matchCountry;
            });
            const activeCountryInfo = countryDirectory.find((c) => c.country === selectedCountry);

            return (
              <div
                key={`${brandRegionTab}-${selectedCountry}`}
                className="animate-panel-swap rounded-2xl border border-[#E5E0EE] bg-white p-4 sm:p-6 dark:border-white/10 dark:bg-[#210636]"
              >
                <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-[#E5E0EE] pb-3.5 dark:border-white/10">
                  <div className="flex items-center gap-2.5">
                    {selectedCountry === 'all' ? (
                      <ContinentBadge region={brandRegionTab} />
                    ) : (
                      <CountryFlag country={selectedCountry} size="lg" />
                    )}
                    <div>
                      <h3 className="text-base font-bold text-[#1A042B] dark:text-white">
                        {selectedCountry === 'all'
                          ? `Semua Brand ${brandRegionTab === 'all' ? 'Global & Lokal' : brandRegionTab}`
                          : `Brand dari ${selectedCountry}`}
                      </h3>
                      <p className="text-xs text-neutral-500 dark:text-purple-200/65">
                        {visibleBrands.length} brand tersedia
                        {activeCountryInfo ? ` · ${activeCountryInfo.productCount} produk` : ''}
                      </p>
                    </div>
                  </div>

                  {selectedCountry !== 'all' && (
                    <button
                      type="button"
                      onClick={() => onSelectCountry(selectedCountry)}
                      className="group btn-sheen btn-press inline-flex items-center gap-1.5 rounded-lg bg-[#FFC82C] px-3.5 py-2 text-xs font-bold text-[#1A042B] hover:bg-[#F0B400]"
                    >
                      <span>Lihat semua produk {selectedCountry}</span>
                      <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5" aria-hidden="true" />
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
                  {visibleBrands.map((brand, idx) => (
                    <button
                      key={brand.name}
                      type="button"
                      style={{ animationDelay: `${Math.min(idx * 25, 220)}ms` }}
                      onClick={() => onSelectBrand(brand.name)}
                      className="group animate-card-enter card-lift flex items-center gap-3.5 rounded-xl border border-[#E5E0EE] bg-[#FAF9FC] p-3 text-left hover:border-[#1A042B]/45 hover:bg-white active:scale-[0.98] dark:border-white/10 dark:bg-[#160324] dark:hover:border-[#FFC82C]/60 dark:hover:bg-[#1A042B]"
                    >
                      <div className="transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-105">
                        <BrandLogo brand={brand.name} size="lg" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-bold text-[#1A042B] transition-colors group-hover:text-[#3E1260] dark:text-white dark:group-hover:text-[#FFC82C]">
                          {brand.name}
                        </p>
                        <div className="mt-1 flex items-center gap-1.5 text-[11px] text-neutral-500 dark:text-purple-200/65">
                          <CountryFlag country={brand.country} size="xs" />
                          <span className="truncate">{brand.country}</span>
                          <span aria-hidden="true">·</span>
                          <span className="tabular-price shrink-0 font-semibold text-neutral-700 dark:text-purple-100/80">
                            {brand.count} produk
                          </span>
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            );
          })()}
        </div>
      </section>

      {/* 4. PRODUK TERLARIS */}
      <section className="border-b border-[#E5E0EE] bg-[#F7F5FA] py-14 sm:py-16 dark:border-white/10 dark:bg-[#1A042B]" aria-labelledby="terlaris-heading">
        <div className="mx-auto max-w-[1220px] px-4 sm:px-6">
          <Reveal>
            <div className="mb-7 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <h2
                  id="terlaris-heading"
                  className="text-2xl font-bold tracking-tight text-[#1A042B] sm:text-[28px] dark:text-white"
                >
                  Paling sering dicari
                </h2>
                <p className="mt-1 text-sm text-neutral-600 dark:text-purple-200/70">
                  Produk andalan yang paling banyak diorder bulan ini.
                </p>
              </div>
              <button
                type="button"
                onClick={onShopNow}
                className="group inline-flex items-center gap-1.5 self-start text-sm font-semibold text-[#1A042B] underline underline-offset-4 transition-colors hover:text-purple-800 sm:self-auto dark:text-[#FFC82C]"
              >
                <span>Buka katalog</span>
                <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-1" aria-hidden="true" />
              </button>
            </div>
          </Reveal>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {bestSellers.map((product, idx) => (
              <Reveal key={product.id} delayMs={idx * 28}>
                <ProductCard
                  product={product}
                  isWishlisted={wishlistIds.includes(product.id)}
                  onSelect={onSelectProduct}
                  onAddToCart={onAddToCart}
                  onToggleWishlist={onToggleWishlist}
                />
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* 5. PROMO COUNTDOWN BAND */}
      <section id="promo" className="relative overflow-hidden border-b border-white/10 bg-[#230739] py-12 text-white sm:py-14" aria-labelledby="promo-heading">
        <div
          aria-hidden="true"
          className="animate-ambient-drift pointer-events-none absolute -right-20 top-0 h-64 w-64 rounded-full bg-[#FFC82C]/[0.08] blur-3xl"
        />
        <div className="relative z-10 mx-auto flex max-w-[1220px] flex-col gap-7 px-4 sm:px-6 lg:flex-row lg:items-center lg:justify-between">
          <Reveal variant="left" className="max-w-xl">
            <p className="mb-1.5 text-xs font-bold uppercase tracking-[0.12em] text-[#FFC82C]">
              Kode promo · {STORE_CONFIG.promoCode}
            </p>
            <h2
              id="promo-heading"
              className="text-2xl font-bold tracking-tight text-white sm:text-3xl"
            >
              {STORE_CONFIG.promoTitle}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-purple-100/80">
              {STORE_CONFIG.promoSubtitle}
            </p>
            <button
              type="button"
              onClick={onShopPromo}
              className="group btn-sheen btn-press mt-5 inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[#FFC82C] px-5 py-2 text-sm font-bold text-[#1A042B] hover:bg-[#F0B400] hover:shadow-[0_10px_22px_-8px_rgba(255,200,44,0.5)]"
            >
              <span>Lihat Barang Promo</span>
              <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" aria-hidden="true" />
            </button>
          </Reveal>

          <Reveal variant="right" className="shrink-0">
            <p className="mb-2.5 text-xs font-medium text-purple-200/75">
              {countdown.expired
                ? 'Promo berakhir'
                : `Sisa waktu · s.d. ${promoDeadlineLabel}`}
            </p>
            <div
              className="flex items-center gap-2 sm:gap-2.5"
              role="timer"
              aria-live="off"
              aria-label={`Sisa waktu promo ${countdown.days} hari ${countdown.hours} jam ${countdown.minutes} menit ${countdown.seconds} detik`}
            >
              {[
                { value: countdown.days, label: 'Hari' },
                { value: countdown.hours, label: 'Jam' },
                { value: countdown.minutes, label: 'Menit' },
                { value: countdown.seconds, label: 'Detik' },
              ].map((unit, idx) => (
                <div key={unit.label} className="flex items-center gap-2 sm:gap-2.5">
                  <div className="flex w-[60px] flex-col items-center overflow-hidden rounded-lg border border-white/15 bg-[#160324] py-2.5 shadow-inner transition-transform duration-200 hover:-translate-y-0.5 hover:border-[#FFC82C]/45 sm:w-[74px]">
                    <span
                      key={unit.value}
                      className="animate-digit-tick tabular-price font-mono text-xl font-bold text-[#FFC82C] sm:text-2xl"
                    >
                      {unit.value}
                    </span>
                    <span className="mt-0.5 text-[10px] uppercase tracking-wider text-purple-200/65">
                      {unit.label}
                    </span>
                  </div>
                  {idx < 3 && (
                    <span aria-hidden="true" className="text-lg font-bold text-purple-200/50">
                      :
                    </span>
                  )}
                </div>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      {/* 6. RILISAN TERBARU */}
      <section className="border-b border-[#E5E0EE] bg-white py-14 sm:py-16 dark:border-white/10 dark:bg-[#140223]" aria-labelledby="terbaru-heading">
        <div className="mx-auto max-w-[1220px] px-4 sm:px-6">
          <Reveal>
            <div className="mb-7">
              <h2
                id="terbaru-heading"
                className="text-2xl font-bold tracking-tight text-[#1A042B] sm:text-[28px] dark:text-white"
              >
                Baru masuk stok
              </h2>
              <p className="mt-1 text-sm text-neutral-600 dark:text-purple-200/70">
                Produk terbaru yang sudah tersedia dan siap kirim hari ini.
              </p>
            </div>
          </Reveal>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {newest.map((product, idx) => (
              <Reveal key={product.id} delayMs={idx * 28}>
                <ProductCard
                  product={product}
                  isWishlisted={wishlistIds.includes(product.id)}
                  onSelect={onSelectProduct}
                  onAddToCart={onAddToCart}
                  onToggleWishlist={onToggleWishlist}
                />
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* 7. KENAPA BELANJA DI NEXORA (clean hairline grid) */}
      <section className="border-b border-[#E5E0EE] bg-[#F7F5FA] py-14 sm:py-16 dark:border-white/10 dark:bg-[#1A042B]" aria-labelledby="keunggulan-heading">
        <div className="mx-auto max-w-[1220px] px-4 sm:px-6">
          <Reveal>
            <h2
              id="keunggulan-heading"
              className="mb-8 text-2xl font-bold tracking-tight text-[#1A042B] sm:text-[28px] dark:text-white"
            >
              Kenapa belanja di {STORE_CONFIG.name}
            </h2>
          </Reveal>

          <div className="grid grid-cols-1 divide-y divide-[#E5E0EE] overflow-hidden rounded-xl border border-[#E5E0EE] bg-white sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-3 dark:divide-white/10 dark:border-white/10 dark:bg-[#210636]">
            {WHY_ITEMS.map((item) => {
              const Icon = item.icon;
              const content = (
                <div className="group flex items-start gap-3.5 p-5 text-left transition-colors duration-200 hover:bg-[#FAF8FD] dark:hover:bg-white/[0.05]">
                  <span className="mt-0.5 shrink-0 transition-transform duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] group-hover:-translate-y-0.5 group-hover:scale-110">
                    <Icon
                      className="h-5 w-5 text-[#C98A00] dark:text-[#FFC82C]"
                      aria-hidden="true"
                    />
                  </span>
                  <div>
                    <p className="text-sm font-bold text-[#1A042B] transition-colors group-hover:text-[#3E1260] dark:text-white dark:group-hover:text-[#FFC82C]">
                      {item.title}
                    </p>
                    <p className="mt-0.5 text-xs text-neutral-600 dark:text-purple-200/70">
                      {item.note}
                    </p>
                  </div>
                </div>
              );

              return item.action === 'wa' ? (
                <a
                  key={item.title}
                  href={waUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block sm:border-b sm:border-r sm:border-[#E5E0EE] sm:last:border-b-0 sm:dark:border-white/10 lg:border-b-0 lg:border-r-0 lg:odd:border-r-0"
                >
                  {content}
                </a>
              ) : (
                <button
                  key={item.title}
                  type="button"
                  onClick={() => handleWhyAction(item.action)}
                  className="block w-full text-left sm:border-b sm:border-[#E5E0EE] sm:dark:border-white/10"
                >
                  {content}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* 8. ULASAN PEMBELI (contoh) */}
      <section className="border-b border-[#E5E0EE] bg-white py-14 sm:py-16 dark:border-white/10 dark:bg-[#140223]" aria-labelledby="testimoni-heading">
        <div className="mx-auto max-w-[1220px] px-4 sm:px-6">
          <Reveal>
            <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
              <div className="lg:col-span-5">
                <p className="mb-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-neutral-500 dark:text-[#FFC82C]">
                  Contoh ulasan
                </p>
                <h2
                  id="testimoni-heading"
                  className="text-2xl font-bold tracking-tight text-[#1A042B] sm:text-[30px] dark:text-white"
                >
                  Cerita singkat dari pembeli
                </h2>
                <p className="mt-2 text-sm text-neutral-600 dark:text-purple-200/70">
                  Data di samping hanya contoh tampilan dan dapat diganti dengan ulasan pelanggan asli di <span className="font-mono text-xs">storeData.ts</span>.
                </p>
              </div>

              <div className="lg:col-span-7">
                <figure
                  key={activeReview.id}
                  className={`${reviewDir === 'next' ? 'animate-slide-next' : 'animate-slide-prev'} rounded-xl border border-[#E5E0EE] bg-[#F7F5FA] p-6 shadow-sm sm:p-8 dark:border-white/10 dark:bg-[#210636]`}
                >
                  <div className="mb-3 flex items-center gap-1 text-[#E5A300] dark:text-[#FFC82C]" aria-label={`Rating ${activeReview.rating} dari 5`}>
                    {Array.from({ length: activeReview.rating }).map((_, idx) => (
                      <Star key={idx} className="h-3.5 w-3.5" fill="currentColor" aria-hidden="true" />
                    ))}
                  </div>
                  <blockquote className="text-[15px] leading-relaxed text-[#1A042B] sm:text-base dark:text-purple-50">
                    “{activeReview.quote}”
                  </blockquote>
                  <figcaption className="mt-5 flex items-center justify-between gap-4 border-t border-[#E5E0EE] pt-4 dark:border-white/10">
                    <div className="flex items-center gap-3">
                      <span
                        aria-hidden="true"
                        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#1A042B] text-xs font-bold text-[#FFC82C] dark:bg-[#FFC82C] dark:text-[#1A042B]"
                      >
                        {reviewInitials}
                      </span>
                      <div>
                        <p className="text-sm font-bold text-[#1A042B] dark:text-white">
                          {activeReview.name}
                        </p>
                        <p className="text-xs text-neutral-500 dark:text-purple-200/65">
                          {activeReview.city} · {activeReview.productName}
                        </p>
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          setReviewDir('prev');
                          setReviewIdx((prev) => (prev - 1 + TESTIMONIALS.length) % TESTIMONIALS.length);
                        }}
                        aria-label="Ulasan sebelumnya"
                        className="btn-press flex h-8 w-8 items-center justify-center rounded-lg border border-[#E5E0EE] bg-white text-[#1A042B] hover:border-[#1A042B] hover:bg-[#FAF9FC] dark:border-white/15 dark:bg-transparent dark:text-white dark:hover:border-[#FFC82C] dark:hover:bg-white/10"
                      >
                        <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setReviewDir('next');
                          setReviewIdx((prev) => (prev + 1) % TESTIMONIALS.length);
                        }}
                        aria-label="Ulasan berikutnya"
                        className="btn-press flex h-8 w-8 items-center justify-center rounded-lg border border-[#E5E0EE] bg-white text-[#1A042B] hover:border-[#1A042B] hover:bg-[#FAF9FC] dark:border-white/15 dark:bg-transparent dark:text-white dark:hover:border-[#FFC82C] dark:hover:bg-white/10"
                      >
                        <ChevronRight className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  </figcaption>
                </figure>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* 9. OFFICIAL CHANNEL (calm hanging lanyard 3D flip cards) */}
      <section id="channel" className="border-b border-[#E5E0EE] bg-[#F7F5FA] py-14 sm:py-16 dark:border-white/10 dark:bg-[#1A042B]" aria-labelledby="channel-heading">
        <div className="mx-auto max-w-[1220px] px-4 sm:px-6">
          <Reveal>
            <div className="mb-9 flex flex-col gap-2 md:flex-row md:items-end md:justify-between">
              <div>
                <h2
                  id="channel-heading"
                  className="text-2xl font-bold tracking-tight text-[#1A042B] sm:text-[28px] dark:text-white"
                >
                  Channel resmi {STORE_CONFIG.name}
                </h2>
                <p className="mt-1 text-sm text-neutral-600 dark:text-purple-200/70">
                  Ketuk kartu untuk melihat info akun contoh di tiap platform.
                </p>
              </div>
            </div>

            <div className="pt-2">
              <div
                aria-hidden="true"
                className="mx-auto mb-0 hidden h-2 w-full max-w-[960px] rounded-full bg-neutral-400/80 md:block dark:bg-white/25"
              />

              <div className="mx-auto grid max-w-[980px] grid-cols-2 gap-4 md:grid-cols-4 md:gap-5">
                {OFFICIAL_CHANNELS.map((ch, idx) => {
                  const Icon = ch.icon;
                  const isFlipped = flippedChannels.includes(ch.id);
                  return (
                    <div
                      key={ch.id}
                      style={{ animationDelay: `${idx * -1.35}s` }}
                      className={`lanyard-swing flex flex-col items-center transition-transform duration-300 ${
                        isFlipped ? 'is-flipped-wrap' : ''
                      }`}
                    >
                      {/* Strap + clip */}
                      <div aria-hidden="true" className="hidden flex-col items-center md:flex">
                        <div className="h-6 w-2 bg-[#2D0B47] dark:bg-purple-400/70" />
                        <div className="h-2 w-5 rounded-sm bg-neutral-400 dark:bg-white/40" />
                      </div>

                      <button
                        type="button"
                        onClick={() => toggleChannelFlip(ch.id)}
                        aria-pressed={isFlipped}
                        aria-label={`${ch.name} Official ${STORE_CONFIG.name}. Ketuk untuk membalik`}
                        className={`flip-card h-[220px] w-full max-w-[215px] cursor-pointer text-left transition-transform duration-300 hover:-translate-y-1.5 focus-visible:rounded-xl sm:h-[235px] ${
                          isFlipped ? 'is-flipped' : ''
                        }`}
                      >
                        <div className="flip-card-inner">
                          {/* Front */}
                          <div className="flip-card-face flex flex-col items-center justify-between overflow-hidden rounded-xl border border-[#E5E0EE] bg-white pb-4 text-center shadow-sm dark:border-white/10">
                            <div className={`h-11 w-full ${ch.topBar}`} />
                            <div className="-mt-6 flex h-12 w-12 items-center justify-center rounded-full bg-white shadow">
                              <span className={`flex h-9 w-9 items-center justify-center rounded-full ${ch.badgeBg}`}>
                                <Icon className="h-4 w-4" aria-hidden="true" />
                              </span>
                            </div>
                            <div className="px-3">
                              <p className="text-[15px] font-bold text-[#1A042B]">{ch.name}</p>
                              <p className="text-[11px] text-neutral-500">{ch.subtitle}</p>
                            </div>
                            <p className="border-t border-neutral-100 px-4 pt-2.5 text-[11px] font-mono text-neutral-500">
                              {ch.handle}
                            </p>
                          </div>

                          {/* Back */}
                          <div className="flip-card-face flip-card-back flex flex-col justify-between rounded-xl border border-[#FFC82C]/40 bg-[#1A042B] p-4 text-white">
                            <div>
                              <p className="text-[10px] font-bold uppercase tracking-wider text-[#FFC82C]">
                                {ch.subtitle}
                              </p>
                              <h3 className="mt-1 text-base font-bold">{ch.name}</h3>
                              <p className="mt-2 text-xs leading-relaxed text-purple-100/80">
                                {ch.description}
                              </p>
                            </div>
                            <div className="border-t border-white/15 pt-2.5">
                              <p className="font-mono text-xs text-[#FFC82C]">{ch.handle}</p>
                              <p className="mt-0.5 text-[10px] text-purple-200/70">Ketuk lagi untuk balik</p>
                            </div>
                          </div>
                        </div>
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* 10. FAQ (editorial 2-column split on desktop) */}
      <section id="faq" className="bg-white py-14 sm:py-16 dark:bg-[#140223]" aria-labelledby="faq-heading">
        <div className="mx-auto grid max-w-[1220px] grid-cols-1 gap-8 px-4 sm:px-6 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-4">
            <h2
              id="faq-heading"
              className="text-2xl font-bold tracking-tight text-[#1A042B] sm:text-[28px] dark:text-white"
            >
              Tanya jawab
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-neutral-600 dark:text-purple-200/70">
              Hal yang paling sering ditanyakan soal pemesanan, pengiriman, dan klaim garansi.
            </p>
          </div>

          <div className="divide-y divide-[#E5E0EE] border-y border-[#E5E0EE] lg:col-span-8 dark:divide-white/10 dark:border-white/10">
            {FAQS.map((faq) => {
              const isOpen = openFaqId === faq.id;
              return (
                <div key={faq.id}>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaqId(isOpen ? '' : faq.id)}
                    className="group flex min-h-[54px] w-full items-center justify-between gap-4 py-4 text-left text-[15px] font-semibold text-[#1A042B] transition-colors duration-200 hover:text-purple-800 dark:text-white dark:hover:text-[#FFC82C]"
                  >
                    <span className="transition-transform duration-200 group-hover:translate-x-0.5">{faq.question}</span>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 text-neutral-400 transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                        isOpen ? 'rotate-180 text-[#1A042B] dark:text-[#FFC82C]' : ''
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                  <div
                    className={`grid transition-[grid-template-rows,opacity] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                      isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
                    }`}
                  >
                    <div className="overflow-hidden">
                      <p className="pb-4 pr-6 text-sm leading-relaxed text-neutral-600 dark:text-purple-100/75">
                        {faq.answer}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
