import { useEffect, useState } from 'react';
import { RotateCcw, Search, SlidersHorizontal, X } from 'lucide-react';
import { CATEGORIES } from '../data/storeData';
import type {
  BrandRegion,
  CategoryId,
  FilterState,
  PriceRangeId,
  Product,
  SortOption,
} from '../types/store';
import { CATEGORY_ACCENTS } from '../utils/categoryTheme';
import {
  filterAndSortProducts,
  formatDeviceLabel,
  getBrandDirectory,
  getCountryDirectory,
  getUniqueDevices,
} from '../utils/storeLogic';
import { BrandLogo } from './BrandLogo';
import { ContinentBadge, CountryFlag } from './CountryFlag';
import { ProductCard } from './ProductCard';

interface CatalogViewProps {
  products: Product[];
  filters: FilterState;
  wishlistIds: string[];
  onChangeFilters: (next: Partial<FilterState>) => void;
  onResetFilters: () => void;
  onSelectProduct: (product: Product) => void;
  onAddToCart: (product: Product) => void;
  onToggleWishlist: (productId: string) => void;
}

const PRICE_OPTIONS: Array<{ id: PriceRangeId; label: string }> = [
  { id: 'all', label: 'Semua Harga' },
  { id: 'under-200', label: 'Di bawah Rp200rb' },
  { id: '200-500', label: 'Rp200rb – Rp500rb' },
  { id: '500-1000', label: 'Rp500rb – Rp1jt' },
  { id: 'over-1000', label: 'Di atas Rp1jt' },
];

const SORT_OPTIONS: Array<{ id: SortOption; label: string }> = [
  { id: 'relevant', label: 'Paling Relevan' },
  { id: 'bestseller', label: 'Terlaris' },
  { id: 'newest', label: 'Terbaru' },
  { id: 'price-asc', label: 'Harga Terendah' },
  { id: 'price-desc', label: 'Harga Tertinggi' },
  { id: 'discount', label: 'Diskon Terbesar' },
];

const REGION_OPTIONS: Array<{ id: BrandRegion | 'all'; label: string }> = [
  { id: 'all', label: 'Semua Benua' },
  { id: 'Asia', label: 'Asia' },
  { id: 'Eropa', label: 'Eropa' },
  { id: 'Amerika', label: 'Amerika' },
];

const PAGE_SIZE = 24;

export function CatalogView({
  products,
  filters,
  wishlistIds,
  onChangeFilters,
  onResetFilters,
  onSelectProduct,
  onAddToCart,
  onToggleWishlist,
}: CatalogViewProps) {
  const devices = getUniqueDevices(products);
  const allBrands = getBrandDirectory(products);
  const allCountries = getCountryDirectory(products);
  const results = filterAndSortProducts(products, filters);

  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  useEffect(() => {
    setVisibleCount(PAGE_SIZE);
  }, [
    filters.search,
    filters.category,
    filters.priceRange,
    filters.device,
    filters.brand,
    filters.country,
    filters.region,
    filters.promoOnly,
    filters.sortBy,
  ]);

  const visibleResults = results.slice(0, visibleCount);
  const remainingCount = Math.max(0, results.length - visibleResults.length);

  const activeBrand = filters.brand ?? 'all';
  const activeCountry = filters.country ?? 'all';
  const activeRegion = filters.region ?? 'all';

  const visibleCountries = allCountries.filter(
    (c) => activeRegion === 'all' || c.region === activeRegion
  );

  const visibleBrands = allBrands.filter((b) => {
    const matchRegion = activeRegion === 'all' || b.region === activeRegion;
    const matchCountry = activeCountry === 'all' || b.country === activeCountry;
    return matchRegion && matchCountry;
  });

  const hasActiveFilter =
    Boolean(filters.search.trim()) ||
    filters.category !== 'all' ||
    filters.priceRange !== 'all' ||
    filters.device !== 'all' ||
    activeBrand !== 'all' ||
    activeCountry !== 'all' ||
    activeRegion !== 'all' ||
    Boolean(filters.promoOnly) ||
    filters.sortBy !== 'relevant';

  return (
    <section className="mx-auto max-w-[1200px] px-4 py-10 sm:px-6 sm:py-12">
      <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-[#1E0533] dark:text-white">
            Katalog Produk
          </h1>
          <p className="mt-1 flex flex-wrap items-center gap-1.5 text-sm text-slate-600 dark:text-slate-400">
            <span>
              Menampilkan{' '}
              <span className="tabular-price font-semibold text-[#1E0533] dark:text-white">
                {results.length}
              </span>{' '}
              dari <span className="tabular-price">{products.length}</span> aksesoris
            </span>
            {activeCountry !== 'all' && (
              <span className="inline-flex items-center gap-1.5 rounded-md bg-slate-100 px-2 py-0.5 text-xs font-semibold text-[#1E0533] dark:bg-[#260842] dark:text-white">
                <CountryFlag country={activeCountry} size="xs" />
                <span>{activeCountry}</span>
              </span>
            )}
            {activeBrand !== 'all' && (
              <span className="inline-flex items-center gap-1.5 rounded-md bg-slate-100 px-2 py-0.5 text-xs font-semibold text-[#1E0533] dark:bg-[#260842] dark:text-white">
                <BrandLogo brand={activeBrand} size="sm" className="h-4 w-4 rounded-[3px]" />
                <span>{activeBrand}</span>
              </span>
            )}
          </p>
        </div>

        {hasActiveFilter && (
          <button
            type="button"
            onClick={onResetFilters}
            className="btn-press inline-flex min-h-[40px] items-center gap-1.5 self-start rounded-xl border border-slate-200 px-3.5 text-xs font-semibold text-slate-700 hover:border-[#FFC82C] hover:text-[#FFC82C] sm:self-auto dark:border-white/15 dark:text-slate-200 dark:hover:border-[#FFC82C]"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Reset Semua Filter</span>
          </button>
        )}
      </div>

      {/* Category tabs */}
      <div
        role="tablist"
        aria-label="Filter kategori produk"
        className="no-scrollbar mb-4 flex gap-2 overflow-x-auto pb-1"
      >
        {(
          [{ id: 'all', shortName: 'Semua' }, ...CATEGORIES] as Array<{
            id: CategoryId | 'all';
            shortName: string;
          }>
        ).map((cat) => {
          const active = filters.category === cat.id;
          const activeClass =
            cat.id === 'all'
              ? 'bg-[#1E0533] text-white shadow-[0_6px_16px_rgba(11,18,32,0.18)] dark:bg-[#FFC82C] dark:text-[#1E0533]'
              : CATEGORY_ACCENTS[cat.id].tabActive;
          return (
            <button
              key={cat.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => onChangeFilters({ category: cat.id })}
              className={`inline-flex min-h-[40px] items-center gap-2 rounded-xl px-4 py-2 text-sm font-medium whitespace-nowrap shrink-0 transition-all duration-200 active:scale-95 ${
                active
                  ? `${activeClass} -translate-y-0.5`
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-[#260842] dark:text-slate-300 dark:hover:bg-[#350E58]'
              }`}
            >
              {cat.id !== 'all' && !active && (
                <span
                  aria-hidden="true"
                  className={`h-2 w-2 rounded-full ${CATEGORY_ACCENTS[cat.id].dot}`}
                />
              )}
              <span>{cat.shortName}</span>
            </button>
          );
        })}
      </div>

      {/* Panel filter Benua → Negara Berbendera → Brand Berlogo */}
      <div className="mb-5 space-y-3 rounded-2xl border border-slate-200/80 bg-white p-3.5 dark:border-white/10 dark:bg-[#210636]">
        {/* Continent tabs */}
        <div className="flex flex-wrap items-center gap-1.5">
          {REGION_OPTIONS.map((opt) => {
            const active = activeRegion === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() =>
                  onChangeFilters({
                    region: opt.id,
                    country: 'all',
                    brand: 'all',
                  })
                }
                className={`btn-press inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-semibold ${
                  active
                    ? 'border-[#1E0533] bg-[#1E0533] text-white shadow-sm dark:border-[#FFC82C] dark:bg-[#FFC82C] dark:text-[#1E0533]'
                    : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-400 dark:border-white/10 dark:bg-[#160324] dark:text-slate-200'
                }`}
              >
                <ContinentBadge region={opt.id} />
                <span>{opt.label}</span>
              </button>
            );
          })}
        </div>

        {/* Country flag selector strip */}
        <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto pb-0.5">
          <button
            type="button"
            onClick={() => onChangeFilters({ country: 'all', brand: 'all' })}
            className={`btn-press inline-flex shrink-0 items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium whitespace-nowrap ${
              activeCountry === 'all'
                ? 'border-[#FFC82C] bg-[#FFC82C]/15 font-semibold text-[#1E0533] dark:bg-[#FFC82C] dark:text-[#1E0533]'
                : 'border-slate-200 bg-white text-slate-700 hover:border-[#FFC82C] dark:border-white/10 dark:bg-[#160324] dark:text-slate-200'
            }`}
          >
            <ContinentBadge region={activeRegion} />
            <span>Semua Negara</span>
          </button>
          {visibleCountries.map((item) => {
            const active = activeCountry === item.country;
            return (
              <button
                key={item.country}
                type="button"
                onClick={() =>
                  onChangeFilters({
                    country: active ? 'all' : item.country,
                    brand: 'all',
                  })
                }
                className={`btn-press inline-flex shrink-0 items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium whitespace-nowrap ${
                  active
                    ? 'border-[#FFC82C] bg-[#FFC82C] font-semibold text-[#1E0533] shadow-sm'
                    : 'border-slate-200 bg-white text-slate-700 hover:border-[#FFC82C] dark:border-white/10 dark:bg-[#160324] dark:text-slate-200 dark:hover:border-[#FFC82C]/60'
                }`}
              >
                <CountryFlag country={item.country} size="xs" />
                <span>{item.country}</span>
                <span className="opacity-65">({item.brandCount})</span>
              </button>
            );
          })}
        </div>

        {/* Brand logo strip for active continent/country */}
        <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto border-t border-slate-100 pt-2.5 dark:border-white/10">
          <button
            type="button"
            onClick={() => onChangeFilters({ brand: 'all' })}
            className={`inline-flex h-8 shrink-0 items-center rounded-lg border px-2.5 text-xs font-medium whitespace-nowrap transition-colors ${
              activeBrand === 'all'
                ? 'border-[#1E0533] bg-[#1E0533] text-white dark:border-[#FFC82C] dark:bg-[#FFC82C] dark:text-[#1E0533]'
                : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-400 dark:border-white/10 dark:bg-[#160324] dark:text-slate-200'
            }`}
          >
            Semua Brand ({visibleBrands.length})
          </button>
          {visibleBrands.map((brand) => {
            const active = activeBrand === brand.name;
            return (
              <button
                key={brand.name}
                type="button"
                onClick={() => onChangeFilters({ brand: active ? 'all' : brand.name })}
                className={`btn-press inline-flex h-8 shrink-0 items-center gap-1.5 rounded-lg border pl-1 pr-2.5 text-xs font-medium whitespace-nowrap ${
                  active
                    ? 'border-[#FFC82C] bg-[#FFC82C] font-semibold text-[#1E0533] shadow-sm'
                    : 'border-slate-200 bg-white text-slate-700 hover:border-[#FFC82C] dark:border-white/10 dark:bg-[#160324] dark:text-slate-200 dark:hover:border-[#FFC82C]/60'
                }`}
              >
                <BrandLogo brand={brand.name} size="sm" />
                <span>{brand.name}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Search + filter selects */}
      <div className="mb-8 grid grid-cols-1 gap-3 rounded-2xl border border-slate-200/80 bg-slate-50/70 p-3.5 sm:grid-cols-2 lg:grid-cols-12 dark:border-white/10 dark:bg-[#260842]/70">
        <div className="relative sm:col-span-2 lg:col-span-5">
          <label htmlFor="catalog-search" className="sr-only">
            Cari nama produk, brand, atau perangkat
          </label>
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            id="catalog-search"
            type="search"
            value={filters.search}
            onChange={(e) => onChangeFilters({ search: e.target.value })}
            placeholder="Cari brand, negara, produk (Apple, Rexus, Fantech, Jepang...)"
            className="h-11 w-full rounded-xl border border-slate-200 bg-white pl-10 pr-9 text-sm text-[#1E0533] placeholder:text-slate-400 dark:border-white/10 dark:bg-[#1E0533] dark:text-white dark:placeholder:text-slate-500"
          />
          {filters.search && (
            <button
              type="button"
              onClick={() => onChangeFilters({ search: '' })}
              aria-label="Hapus kata kunci pencarian"
              className="absolute right-2.5 top-1/2 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-md text-slate-400 hover:text-[#1E0533] dark:hover:text-white"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          )}
        </div>

        <div className="lg:col-span-2">
          <label htmlFor="filter-price" className="sr-only">
            Filter rentang harga
          </label>
          <select
            id="filter-price"
            value={filters.priceRange}
            onChange={(e) => onChangeFilters({ priceRange: e.target.value as PriceRangeId })}
            className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-[#1E0533] dark:border-white/10 dark:bg-[#1E0533] dark:text-white"
          >
            {PRICE_OPTIONS.map((opt) => (
              <option key={opt.id} value={opt.id}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        <div className="lg:col-span-3">
          <label htmlFor="filter-device" className="sr-only">
            Filter perangkat
          </label>
          <select
            id="filter-device"
            value={filters.device}
            onChange={(e) => onChangeFilters({ device: e.target.value })}
            className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-[#1E0533] dark:border-white/10 dark:bg-[#1E0533] dark:text-white"
          >
            <option value="all">Semua Perangkat</option>
            {devices.map((device) => (
              <option key={device} value={device}>
                {formatDeviceLabel(device)}
              </option>
            ))}
          </select>
        </div>

        <div className="lg:col-span-2">
          <label htmlFor="filter-sort" className="sr-only">
            Urutkan produk
          </label>
          <select
            id="filter-sort"
            value={filters.sortBy}
            onChange={(e) => onChangeFilters({ sortBy: e.target.value as SortOption })}
            className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-[#1E0533] dark:border-white/10 dark:bg-[#1E0533] dark:text-white"
          >
            {SORT_OPTIONS.map((opt) => (
              <option key={opt.id} value={opt.id}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1 sm:col-span-2 lg:col-span-12">
          <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-slate-600 dark:text-slate-300">
            <input
              type="checkbox"
              checked={Boolean(filters.promoOnly)}
              onChange={(e) => onChangeFilters({ promoOnly: e.target.checked })}
              className="h-4 w-4 rounded border-slate-300 accent-[#FFC82C]"
            />
            <span>Hanya tampilkan produk sedang diskon / promo</span>
          </label>

          <span className="hidden items-center gap-1.5 text-xs text-slate-500 sm:inline-flex dark:text-slate-400">
            <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Pencarian langsung aktif</span>
          </span>
        </div>
      </div>

      {/* Results grid or empty state */}
      {results.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-slate-300 px-6 py-20 text-center dark:border-white/15">
          <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-500 dark:bg-[#260842] dark:text-slate-400">
            <Search className="h-5 w-5" aria-hidden="true" />
          </div>
          <h2 className="text-lg font-semibold text-[#1E0533] dark:text-white">
            Produk tidak ditemukan
          </h2>
          <p className="mt-1.5 max-w-md text-sm text-slate-600 dark:text-slate-400">
            Tidak ada aksesoris yang cocok dengan kombinasi pencarian atau filter saat ini. Coba
            ubah kata kunci atau atur ulang filter.
          </p>
          <button
            type="button"
            onClick={onResetFilters}
            className="mt-6 inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#FFC82C] px-5 py-2.5 text-sm font-bold text-[#1E0533] transition-colors hover:bg-[#F5B400]"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            <span>Reset Semua Filter</span>
          </button>
        </div>
      ) : (
        <>
          <div
            key={`${filters.category}-${activeRegion}-${activeCountry}-${activeBrand}-${filters.priceRange}-${filters.device}-${filters.sortBy}-${filters.promoOnly ? '1' : '0'}`}
            data-testid="catalog-grid"
            className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4"
          >
            {visibleResults.map((product, idx) => (
              <ProductCard
                key={product.id}
                product={product}
                isWishlisted={wishlistIds.includes(product.id)}
                onSelect={onSelectProduct}
                onAddToCart={onAddToCart}
                onToggleWishlist={onToggleWishlist}
                staggerIndex={idx % PAGE_SIZE}
              />
            ))}
          </div>

          {remainingCount > 0 && (
            <div className="mt-10 flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
              <button
                type="button"
                onClick={() => setVisibleCount((prev) => prev + PAGE_SIZE)}
                className="btn-sheen btn-press inline-flex min-h-[44px] items-center justify-center rounded-xl bg-[#1E0533] px-6 py-2.5 text-sm font-bold text-white hover:bg-[#350E58] dark:bg-[#FFC82C] dark:text-[#1E0533] dark:hover:bg-[#F5B400]"
              >
                Tampilkan Lebih Banyak (+{Math.min(PAGE_SIZE, remainingCount)} dari {remainingCount} tersisa)
              </button>
              <button
                type="button"
                onClick={() => setVisibleCount(results.length)}
                className="btn-press inline-flex min-h-[44px] items-center justify-center rounded-xl border border-slate-300 px-5 py-2.5 text-sm font-semibold text-slate-700 hover:border-[#FFC82C] hover:text-[#1E0533] dark:border-white/20 dark:text-slate-200 dark:hover:border-[#FFC82C] dark:hover:text-[#FFC82C]"
              >
                Lihat Semua ({results.length} produk)
              </button>
            </div>
          )}
        </>
      )}
    </section>
  );
}
