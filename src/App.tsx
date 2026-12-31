import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Check } from 'lucide-react';
import { CartDrawer } from './components/CartDrawer';
import { CatalogView } from './components/CatalogView';
import { CheckoutView } from './components/CheckoutView';
import { FloatingWhatsApp } from './components/FloatingWhatsApp';
import { Footer } from './components/Footer';
import { HomeView } from './components/HomeView';
import { Navbar } from './components/Navbar';
import { ProductDetailView } from './components/ProductDetailView';
import { WishlistView } from './components/WishlistView';
import { PRODUCTS } from './data/storeData';
import type {
  ActivePage,
  CartItem,
  CategoryId,
  FilterState,
  Product,
} from './types/store';
import {
  buildRouteUrl,
  DEFAULT_FILTERS,
  parseRoute,
} from './utils/routing';
import { getSafeStorage, setSafeStorage } from './utils/storeLogic';

const CART_STORAGE_KEY = 'nexora-cart';
const WISHLIST_STORAGE_KEY = 'nexora-wishlist';
const THEME_STORAGE_KEY = 'nexora-theme';

function getInitialRoute() {
  if (typeof window === 'undefined') {
    return {
      page: 'home' as ActivePage,
      productSlug: null,
      productId: null,
      notFoundSlug: null,
      filters: { ...DEFAULT_FILTERS },
      sectionId: null,
    };
  }
  return parseRoute(
    window.location.pathname,
    window.location.search,
    window.location.hash,
    PRODUCTS
  );
}

export default function App() {
  const initialRoute = useMemo(() => getInitialRoute(), []);
  const [activePage, setActivePage] = useState<ActivePage>(initialRoute.page);
  const [selectedProductId, setSelectedProductId] = useState<string>(
    initialRoute.productId ?? PRODUCTS[0].id
  );
  const [notFoundSlug, setNotFoundSlug] = useState<string | null>(
    initialRoute.notFoundSlug
  );
  const [filters, setFilters] = useState<FilterState>(initialRoute.filters);
  const [cartOpen, setCartOpen] = useState(false);
  const [cartBump, setCartBump] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const bumpTimerRef = useRef<number | null>(null);

  const [cart, setCart] = useState<CartItem[]>(() =>
    getSafeStorage<CartItem[]>(CART_STORAGE_KEY, [])
  );
  const [wishlistIds, setWishlistIds] = useState<string[]>(() =>
    getSafeStorage<string[]>(WISHLIST_STORAGE_KEY, [])
  );
  const [isDark, setIsDark] = useState<boolean>(() => {
    if (typeof document === 'undefined') return false;
    return document.documentElement.classList.contains('dark');
  });

  useEffect(() => {
    setSafeStorage(CART_STORAGE_KEY, cart);
  }, [cart]);

  useEffect(() => {
    setSafeStorage(WISHLIST_STORAGE_KEY, wishlistIds);
  }, [wishlistIds]);

  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
      setSafeStorage(THEME_STORAGE_KEY, 'dark');
    } else {
      root.classList.remove('dark');
      setSafeStorage(THEME_STORAGE_KEY, 'light');
    }
  }, [isDark]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
      if (bumpTimerRef.current) window.clearTimeout(bumpTimerRef.current);
    };
  }, []);

  const showToast = useCallback((message: string) => {
    setToast(message);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
    }, 2400);
  }, []);

  const triggerCartBump = useCallback(() => {
    setCartBump(false);
    window.requestAnimationFrame(() => {
      setCartBump(true);
      if (bumpTimerRef.current) window.clearTimeout(bumpTimerRef.current);
      bumpTimerRef.current = window.setTimeout(() => setCartBump(false), 380);
    });
  }, []);

  const cartCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  );

  const selectedProduct = useMemo(
    () => PRODUCTS.find((p) => p.id === selectedProductId) ?? PRODUCTS[0],
    [selectedProductId]
  );

  const pushHistoryUrl = useCallback((url: string) => {
    if (typeof window === 'undefined') return;
    const current = `${window.location.pathname}${window.location.search}${window.location.hash}`;
    if (current !== url) {
      window.history.pushState(null, '', url);
    }
  }, []);

  const replaceHistoryUrl = useCallback((url: string) => {
    if (typeof window === 'undefined') return;
    const current = `${window.location.pathname}${window.location.search}${window.location.hash}`;
    if (current !== url) {
      window.history.replaceState(null, '', url);
    }
  }, []);

  // Scroll to hash section on initial direct load (e.g., /#promo or /#faq)
  useEffect(() => {
    if (initialRoute.page === 'home' && initialRoute.sectionId) {
      const timer = window.setTimeout(() => {
        const target = document.getElementById(initialRoute.sectionId!);
        if (target) {
          target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }, 120);
      return () => window.clearTimeout(timer);
    }
  }, [initialRoute]);

  // Listen to browser Back / Forward buttons
  useEffect(() => {
    const handlePopState = () => {
      const next = parseRoute(
        window.location.pathname,
        window.location.search,
        window.location.hash,
        PRODUCTS
      );
      setActivePage(next.page);
      setNotFoundSlug(next.notFoundSlug);
      if (next.productId) {
        setSelectedProductId(next.productId);
      }
      if (next.page === 'catalog') {
        setFilters(next.filters);
      }
      setCartOpen(false);
      if (next.page === 'home' && next.sectionId) {
        window.setTimeout(() => {
          const target = document.getElementById(next.sectionId!);
          if (target) {
            target.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }
        }, 60);
      }
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  // Keep document title synchronized with current page
  useEffect(() => {
    if (typeof document === 'undefined') return;
    if (activePage === 'detail') {
      document.title = notFoundSlug
        ? 'Produk Tidak Ditemukan — NEXORA'
        : `${selectedProduct.name} — NEXORA`;
    } else if (activePage === 'catalog') {
      document.title = 'Katalog Produk — NEXORA';
    } else if (activePage === 'wishlist') {
      document.title = 'Wishlist — NEXORA';
    } else if (activePage === 'checkout') {
      document.title = 'Checkout Pesanan — NEXORA';
    } else {
      document.title = 'NEXORA — Aksesoris Gadget Premium';
    }
  }, [activePage, notFoundSlug, selectedProduct]);

  const handleNavigate = useCallback(
    (page: ActivePage, sectionId?: string) => {
      const targetUrl = buildRouteUrl(page, {
        filters,
        productSlug: page === 'detail' ? selectedProduct.slug : null,
        sectionId: sectionId ?? null,
      });
      pushHistoryUrl(targetUrl);
      setNotFoundSlug(null);
      setActivePage(page);
      setCartOpen(false);
      if (sectionId) {
        window.setTimeout(() => {
          const target = document.getElementById(sectionId);
          if (target) {
            target.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }
        }, 60);
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    },
    [filters, pushHistoryUrl, selectedProduct.slug]
  );

  const navigateToCatalogFilters = useCallback(
    (nextFilters: FilterState) => {
      setFilters(nextFilters);
      setNotFoundSlug(null);
      setActivePage('catalog');
      pushHistoryUrl(buildRouteUrl('catalog', { filters: nextFilters }));
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [pushHistoryUrl]
  );

  const handleSelectCategory = useCallback(
    (category: CategoryId) => {
      navigateToCatalogFilters({ ...DEFAULT_FILTERS, category });
    },
    [navigateToCatalogFilters]
  );

  const handleSelectBrand = useCallback(
    (brand: string) => {
      navigateToCatalogFilters({ ...DEFAULT_FILTERS, brand });
    },
    [navigateToCatalogFilters]
  );

  const handleSelectCountry = useCallback(
    (country: string) => {
      navigateToCatalogFilters({ ...DEFAULT_FILTERS, country });
    },
    [navigateToCatalogFilters]
  );

  const handleShopPromo = useCallback(() => {
    navigateToCatalogFilters({
      ...DEFAULT_FILTERS,
      promoOnly: true,
      sortBy: 'discount',
    });
  }, [navigateToCatalogFilters]);

  const handleSelectProduct = useCallback(
    (product: Product) => {
      setSelectedProductId(product.id);
      setNotFoundSlug(null);
      setActivePage('detail');
      pushHistoryUrl(buildRouteUrl('detail', { productSlug: product.slug }));
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [pushHistoryUrl]
  );

  const handleChangeFilters = useCallback(
    (partial: Partial<FilterState>) => {
      setFilters((prev) => {
        const next = { ...prev, ...partial };
        replaceHistoryUrl(buildRouteUrl('catalog', { filters: next }));
        return next;
      });
    },
    [replaceHistoryUrl]
  );

  const handleResetFilters = useCallback(() => {
    setFilters(DEFAULT_FILTERS);
    replaceHistoryUrl(buildRouteUrl('catalog', { filters: DEFAULT_FILTERS }));
  }, [replaceHistoryUrl]);

  const handleOpenSearch = useCallback(() => {
    setNotFoundSlug(null);
    setActivePage('catalog');
    pushHistoryUrl(buildRouteUrl('catalog', { filters }));
    window.scrollTo({ top: 0, behavior: 'smooth' });
    window.setTimeout(() => {
      const input = document.getElementById('catalog-search') as HTMLInputElement | null;
      input?.focus();
      input?.select();
    }, 120);
  }, [filters, pushHistoryUrl]);

  const handleAddToCart = useCallback(
    (product: Product, colorName?: string, quantity = 1) => {
      if (product.stock <= 0) {
        showToast(`Stok ${product.name} sedang habis`);
        return;
      }
      const chosenColor = colorName ?? product.colors[0]?.name ?? 'Standar';
      setCart((prev) => {
        const idx = prev.findIndex(
          (item) => item.productId === product.id && item.colorName === chosenColor
        );
        if (idx >= 0) {
          const next = [...prev];
          const updatedQty = Math.min(product.stock, next[idx].quantity + quantity);
          next[idx] = { ...next[idx], quantity: updatedQty };
          return next;
        }
        return [
          ...prev,
          {
            productId: product.id,
            colorName: chosenColor,
            quantity: Math.min(product.stock, Math.max(1, quantity)),
          },
        ];
      });
      triggerCartBump();
      showToast(`${product.name} ditambahkan ke keranjang`);
    },
    [showToast, triggerCartBump]
  );

  const handleAddAllToCart = useCallback(
    (targetProducts: Product[]) => {
      const available = targetProducts.filter((p) => p.stock > 0);
      if (available.length === 0) {
        showToast('Semua produk di wishlist sedang habis');
        return;
      }
      setCart((prev) => {
        const next = [...prev];
        for (const product of available) {
          const chosenColor = product.colors[0]?.name ?? 'Standar';
          const idx = next.findIndex(
            (item) => item.productId === product.id && item.colorName === chosenColor
          );
          if (idx >= 0) {
            next[idx] = {
              ...next[idx],
              quantity: Math.min(product.stock, next[idx].quantity + 1),
            };
          } else {
            next.push({
              productId: product.id,
              colorName: chosenColor,
              quantity: 1,
            });
          }
        }
        return next;
      });
      triggerCartBump();
      showToast(`${available.length} produk wishlist ditambahkan ke keranjang`);
    },
    [showToast, triggerCartBump]
  );

  const handleClearWishlist = useCallback(() => {
    setWishlistIds([]);
    showToast('Wishlist dikosongkan');
  }, [showToast]);

  const handleUpdateQty = useCallback(
    (productId: string, colorName: string, delta: number) => {
      const product = PRODUCTS.find((p) => p.id === productId);
      const maxStock = product?.stock ?? 99;
      setCart((prev) =>
        prev
          .map((item) => {
            if (item.productId !== productId || item.colorName !== colorName) {
              return item;
            }
            const nextQty = Math.min(maxStock, item.quantity + delta);
            return { ...item, quantity: nextQty };
          })
          .filter((item) => item.quantity > 0)
      );
    },
    []
  );

  const handleRemoveItem = useCallback((productId: string, colorName: string) => {
    setCart((prev) =>
      prev.filter(
        (item) => !(item.productId === productId && item.colorName === colorName)
      )
    );
  }, []);

  const handleToggleWishlist = useCallback(
    (productId: string) => {
      const product = PRODUCTS.find((p) => p.id === productId);
      setWishlistIds((prev) => {
        const exists = prev.includes(productId);
        if (exists) {
          if (product) showToast(`${product.name} dihapus dari wishlist`);
          return prev.filter((id) => id !== productId);
        }
        if (product) showToast(`${product.name} disimpan ke wishlist`);
        return [...prev, productId];
      });
    },
    [showToast]
  );

  const handleClearCart = useCallback(() => {
    setCart([]);
  }, []);

  return (
    <div className="flex min-h-screen flex-col bg-[#FAF9FC] text-[#1A042B] transition-colors duration-200 dark:bg-[#140223] dark:text-[#F8F5FC]">
      <Navbar
        activePage={activePage}
        cartCount={cartCount}
        wishlistCount={wishlistIds.length}
        cartBump={cartBump}
        isDark={isDark}
        onToggleTheme={() => setIsDark((prev) => !prev)}
        onNavigate={handleNavigate}
        onOpenCart={() => setCartOpen(true)}
        onOpenSearch={handleOpenSearch}
      />

      <main className="flex-1">
        <div
          key={
            activePage === 'detail'
              ? `detail-${notFoundSlug ?? selectedProductId}`
              : activePage
          }
          className="animate-page-in"
        >
          {activePage === 'home' && (
            <HomeView
              products={PRODUCTS}
              wishlistIds={wishlistIds}
              onShopNow={() => navigateToCatalogFilters({ ...DEFAULT_FILTERS })}
              onShopPromo={handleShopPromo}
              onSelectCategory={handleSelectCategory}
              onSelectBrand={handleSelectBrand}
              onSelectCountry={handleSelectCountry}
              onSelectProduct={handleSelectProduct}
              onAddToCart={(p) => handleAddToCart(p)}
              onToggleWishlist={handleToggleWishlist}
            />
          )}

          {activePage === 'catalog' && (
            <CatalogView
              products={PRODUCTS}
              filters={filters}
              wishlistIds={wishlistIds}
              onChangeFilters={handleChangeFilters}
              onResetFilters={handleResetFilters}
              onSelectProduct={handleSelectProduct}
              onAddToCart={(p) => handleAddToCart(p)}
              onToggleWishlist={handleToggleWishlist}
            />
          )}

          {activePage === 'detail' && (
            <ProductDetailView
              product={selectedProduct}
              notFoundSlug={notFoundSlug}
              allProducts={PRODUCTS}
              wishlistIds={wishlistIds}
              onBack={() => handleNavigate('catalog')}
              onSelectProduct={handleSelectProduct}
              onAddToCart={handleAddToCart}
              onToggleWishlist={handleToggleWishlist}
              onShareCopied={() => showToast('Link produk berhasil disalin')}
              onShareFailed={() => showToast('Gagal menyalin otomatis, salin URL dari browser')}
            />
          )}

          {activePage === 'wishlist' && (
            <WishlistView
              products={PRODUCTS}
              wishlistIds={wishlistIds}
              onBrowseCatalog={() => handleNavigate('catalog')}
              onSelectProduct={handleSelectProduct}
              onAddToCart={(p) => handleAddToCart(p)}
              onAddAllToCart={handleAddAllToCart}
              onClearWishlist={handleClearWishlist}
              onToggleWishlist={handleToggleWishlist}
            />
          )}

          {activePage === 'checkout' && (
            <CheckoutView
              items={cart}
              products={PRODUCTS}
              onBackToCatalog={() => handleNavigate('catalog')}
              onOrderReady={() => showToast('Format pesanan WhatsApp berhasil dibuat')}
              onClearCart={handleClearCart}
            />
          )}
        </div>
      </main>

      <Footer
        onNavigate={handleNavigate}
        onSelectCategory={handleSelectCategory}
      />

      <CartDrawer
        open={cartOpen}
        items={cart}
        products={PRODUCTS}
        onClose={() => setCartOpen(false)}
        onUpdateQty={handleUpdateQty}
        onRemoveItem={handleRemoveItem}
        onGoCheckout={() => handleNavigate('checkout')}
        onBrowseCatalog={() => handleNavigate('catalog')}
      />

      <FloatingWhatsApp hidden={cartOpen || activePage === 'checkout' || activePage === 'detail'} />

      {/* Subtle feedback toast */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="animate-toast-in fixed bottom-20 left-1/2 z-50 flex max-w-[90vw] -translate-x-1/2 items-center gap-2 rounded-lg bg-[#1A042B] px-4 py-2.5 text-sm font-medium text-white shadow-lg sm:bottom-6 dark:bg-[#FFC82C] dark:text-[#1A042B]"
        >
          <Check className="h-4 w-4 shrink-0 text-[#FFC82C] dark:text-[#1A042B]" aria-hidden="true" />
          <span className="truncate">{toast}</span>
        </div>
      )}
    </div>
  );
}
