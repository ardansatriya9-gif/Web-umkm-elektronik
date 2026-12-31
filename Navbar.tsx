import { useEffect, useState } from 'react';
import { Menu, Moon, Search, ShoppingBag, Sun, X } from 'lucide-react';
import { STORE_CONFIG } from '../data/storeData';
import type { ActivePage } from '../types/store';

interface NavbarProps {
  activePage: ActivePage;
  cartCount: number;
  wishlistCount: number;
  cartBump: boolean;
  isDark: boolean;
  onToggleTheme: () => void;
  onNavigate: (page: ActivePage, sectionId?: string) => void;
  onOpenCart: () => void;
  onOpenSearch?: () => void;
}

export function Navbar({
  activePage,
  cartCount,
  wishlistCount,
  cartBump,
  isDark,
  onToggleTheme,
  onNavigate,
  onOpenCart,
  onOpenSearch,
}: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);

  useEffect(() => {
    let rafId = 0;
    const updateScroll = () => {
      rafId = 0;
      const y = window.scrollY;
      setScrolled(y > 12);
      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      setScrollProgress(docHeight > 0 ? Math.min(1, Math.max(0, y / docHeight)) : 0);
    };
    const onScroll = () => {
      if (!rafId) rafId = window.requestAnimationFrame(updateScroll);
    };
    updateScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  const handleNav = (page: ActivePage, sectionId?: string) => {
    setMobileMenuOpen(false);
    onNavigate(page, sectionId);
  };

  const navLinkClass = (isActive: boolean) =>
    `group relative py-1.5 text-[14px] font-medium whitespace-nowrap shrink-0 transition-colors duration-200 ${
      isActive
        ? 'font-semibold text-[#1A042B] dark:text-[#FFC82C]'
        : 'text-neutral-600 hover:text-[#1A042B] dark:text-purple-100/75 dark:hover:text-white'
    }`;

  const hoverUnderline = (
    <span
      aria-hidden="true"
      className="pointer-events-none absolute bottom-0 left-0 right-0 h-[2px] origin-left scale-x-0 bg-[#FFC82C]/60 transition-transform duration-200 ease-out group-hover:scale-x-100"
    />
  );

  const activeUnderline = (
    <span
      aria-hidden="true"
      className="animate-nav-underline absolute bottom-0 left-0 right-0 h-[2px] bg-[#FFC82C]"
    />
  );

  return (
    <header
      className={`sticky top-0 z-40 border-b transition-all duration-300 ${
        scrolled
          ? 'border-[#E5E0EE]/90 bg-white/90 shadow-[0_6px_24px_-12px_rgba(26,4,43,0.18)] backdrop-blur-md dark:border-white/12 dark:bg-[#160324]/88 dark:shadow-[0_10px_28px_-14px_rgba(0,0,0,0.65)]'
          : 'border-[#E5E0EE] bg-white dark:border-white/10 dark:bg-[#160324]'
      }`}
    >
      {/* Slim announcement bar — classic Indonesian retail detail */}
      <div className="bg-[#1A042B] px-4 py-1.5 text-center text-[11px] font-medium text-purple-100/90 dark:bg-[#0E0118] dark:text-purple-100/80">
        <span>
          Order sebelum 15.00 WIB dikirim hari ini dari {STORE_CONFIG.city}
        </span>
        <span className="mx-2 hidden opacity-40 sm:inline">|</span>
        <button
          type="button"
          onClick={() => handleNav('home', 'promo')}
          className="hidden font-semibold text-[#FFC82C] underline-offset-2 hover:underline sm:inline"
        >
          Promo akhir pekan · Kode {STORE_CONFIG.promoCode}
        </button>
      </div>

      <div className="mx-auto flex h-[64px] max-w-[1220px] items-center justify-between gap-4 px-4 sm:px-6 lg:gap-8">
        {/* Clean typographic wordmark */}
        <button
          type="button"
          onClick={() => handleNav('home')}
          className="group inline-flex items-center gap-2 text-left whitespace-nowrap shrink-0 transition-transform duration-200 active:scale-95"
        >
          <span
            aria-hidden="true"
            className="h-2.5 w-2.5 rounded-[2px] bg-[#FFC82C] transition-transform duration-300 ease-out group-hover:rotate-90 group-hover:scale-110"
          />
          <span className="text-[19px] font-extrabold tracking-[-0.03em] text-[#1A042B] transition-colors dark:text-white">
            {STORE_CONFIG.name}
          </span>
        </button>

        {/* Primary navigation links (desktop) */}
        <nav aria-label="Navigasi utama" className="hidden items-center gap-7 md:flex">
          <button
            type="button"
            onClick={() => handleNav('home')}
            className={navLinkClass(activePage === 'home')}
          >
            Beranda
            {activePage === 'home' ? activeUnderline : hoverUnderline}
          </button>
          <button
            type="button"
            onClick={() => handleNav('catalog')}
            className={navLinkClass(activePage === 'catalog' || activePage === 'detail')}
          >
            Produk
            {activePage === 'catalog' || activePage === 'detail' ? activeUnderline : hoverUnderline}
          </button>
          <button
            type="button"
            onClick={() => handleNav('home', 'promo')}
            className={navLinkClass(false)}
          >
            Promo
            {hoverUnderline}
          </button>
          <button
            type="button"
            onClick={() => handleNav('wishlist')}
            className={navLinkClass(activePage === 'wishlist')}
          >
            Wishlist{wishlistCount > 0 ? ` (${wishlistCount})` : ''}
            {activePage === 'wishlist' ? activeUnderline : hoverUnderline}
          </button>
          <button
            type="button"
            onClick={() => handleNav('home', 'channel')}
            className={navLinkClass(false)}
          >
            Channel
            {hoverUnderline}
          </button>
          <button
            type="button"
            onClick={() => handleNav('home', 'faq')}
            className={navLinkClass(false)}
          >
            FAQ
            {hoverUnderline}
          </button>
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              if (onOpenSearch) {
                onOpenSearch();
              } else {
                handleNav('catalog');
              }
            }}
            aria-label="Cari produk di katalog"
            className="btn-press flex h-9 w-9 items-center justify-center rounded-lg text-neutral-600 hover:bg-neutral-100 hover:text-[#1A042B] dark:text-purple-100/80 dark:hover:bg-white/10 dark:hover:text-[#FFC82C]"
          >
            <Search className="h-[18px] w-[18px]" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={isDark ? 'Aktifkan mode terang' : 'Aktifkan mode gelap'}
            className="btn-press flex h-9 w-9 items-center justify-center rounded-lg text-neutral-600 hover:bg-neutral-100 hover:text-[#1A042B] dark:text-purple-100/80 dark:hover:bg-white/10 dark:hover:text-[#FFC82C]"
          >
            {isDark ? (
              <Sun className="h-[18px] w-[18px] animate-pop-in" aria-hidden="true" />
            ) : (
              <Moon className="h-[18px] w-[18px] animate-pop-in" aria-hidden="true" />
            )}
          </button>

          <button
            type="button"
            onClick={onOpenCart}
            aria-label={`Buka keranjang belanja (${cartCount} item)`}
            className={`btn-sheen btn-press relative flex h-9 items-center gap-2 rounded-lg bg-[#FFC82C] px-3.5 text-[13px] font-bold text-[#1A042B] whitespace-nowrap shrink-0 hover:bg-[#F0B400] hover:shadow-[0_6px_16px_-6px_rgba(255,200,44,0.65)] ${
              cartBump ? 'animate-cart-bump' : ''
            }`}
          >
            <ShoppingBag className="h-4 w-4" aria-hidden="true" />
            <span className="hidden sm:inline">Keranjang</span>
            <span
              data-testid="cart-badge-count"
              className="tabular-price inline-flex h-[18px] min-w-[18px] items-center justify-center rounded bg-[#1A042B] px-1 text-[11px] font-bold text-[#FFC82C]"
            >
              {cartCount}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
            aria-expanded={mobileMenuOpen}
            className="flex h-9 w-9 items-center justify-center rounded-lg text-neutral-700 transition-colors hover:bg-neutral-100 md:hidden dark:text-purple-100 dark:hover:bg-white/10"
          >
            {mobileMenuOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile slide-down nav */}
      {mobileMenuOpen && (
        <nav
          aria-label="Menu seluler"
          className="animate-slide-down border-t border-[#E5E0EE] bg-white px-4 pb-3 pt-1 md:hidden dark:border-white/10 dark:bg-[#160324]"
        >
          <div className="flex flex-col">
            <button
              type="button"
              onClick={() => handleNav('home')}
              className="flex min-h-[44px] items-center justify-between border-b border-neutral-100 text-left text-sm font-medium text-[#1A042B] transition-colors active:bg-purple-50 dark:border-white/10 dark:text-white dark:active:bg-white/5"
            >
              <span>Beranda</span>
            </button>
            <button
              type="button"
              onClick={() => handleNav('catalog')}
              className="flex min-h-[44px] items-center justify-between border-b border-neutral-100 text-left text-sm font-medium text-[#1A042B] transition-colors active:bg-purple-50 dark:border-white/10 dark:text-white dark:active:bg-white/5"
            >
              <span>Produk & Katalog</span>
            </button>
            <button
              type="button"
              onClick={() => handleNav('wishlist')}
              className="flex min-h-[44px] items-center justify-between border-b border-neutral-100 text-left text-sm font-medium text-[#1A042B] transition-colors active:bg-purple-50 dark:border-white/10 dark:text-white dark:active:bg-white/5"
            >
              <span>Wishlist</span>
              <span className="tabular-price text-xs font-semibold text-neutral-500 dark:text-[#FFC82C]">
                {wishlistCount}
              </span>
            </button>
            <button
              type="button"
              onClick={() => handleNav('home', 'promo')}
              className="flex min-h-[44px] items-center justify-between border-b border-neutral-100 text-left text-sm font-medium text-[#1A042B] transition-colors active:bg-purple-50 dark:border-white/10 dark:text-white dark:active:bg-white/5"
            >
              <span>Promo</span>
            </button>
            <button
              type="button"
              onClick={() => handleNav('home', 'channel')}
              className="flex min-h-[44px] items-center justify-between border-b border-neutral-100 text-left text-sm font-medium text-[#1A042B] transition-colors active:bg-purple-50 dark:border-white/10 dark:text-white dark:active:bg-white/5"
            >
              <span>Official Channel</span>
            </button>
            <button
              type="button"
              onClick={() => handleNav('home', 'faq')}
              className="flex min-h-[44px] items-center justify-between text-left text-sm font-medium text-[#1A042B] transition-colors active:bg-purple-50 dark:border-white/10 dark:text-white dark:active:bg-white/5"
            >
              <span>FAQ</span>
            </button>
          </div>
        </nav>
      )}

      {/* Subtle scroll progress hairline */}
      <div
        aria-hidden="true"
        style={{ transform: `scaleX(${scrollProgress})` }}
        className="pointer-events-none h-[2px] w-full origin-left bg-gradient-to-r from-[#FFC82C] via-[#FFD866] to-[#F0B400] transition-transform duration-100 ease-out"
      />
    </header>
  );
}
