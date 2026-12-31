import { useEffect, useRef, useState } from 'react';
import { Check, Heart, Plus, Star } from 'lucide-react';
import { CATEGORIES } from '../data/storeData';
import type { Product } from '../types/store';
import { buildRouteUrl } from '../utils/routing';
import { formatRupiah, getDiscountPercent } from '../utils/storeLogic';
import { BrandLogo } from './BrandLogo';
import { CountryFlag } from './CountryFlag';
import { SmartImage } from './SmartImage';

interface ProductCardProps {
  product: Product;
  isWishlisted: boolean;
  onSelect: (product: Product) => void;
  onAddToCart: (product: Product) => void;
  onToggleWishlist: (productId: string) => void;
  staggerIndex?: number;
}

export function ProductCard({
  product,
  isWishlisted,
  onSelect,
  onAddToCart,
  onToggleWishlist,
  staggerIndex,
}: ProductCardProps) {
  const categoryName =
    CATEGORIES.find((c) => c.id === product.category)?.shortName ?? product.category;
  const discount = getDiscountPercent(product.price, product.originalPrice);

  const [justAdded, setJustAdded] = useState(false);
  const [heartPop, setHeartPop] = useState(false);
  const addTimerRef = useRef<number | null>(null);
  const heartTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (addTimerRef.current) window.clearTimeout(addTimerRef.current);
      if (heartTimerRef.current) window.clearTimeout(heartTimerRef.current);
    };
  }, []);

  const isOutOfStock = product.stock <= 0;
  const productUrl = buildRouteUrl('detail', { productSlug: product.slug });

  const handleLinkClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (e.button === 0 && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
      e.preventDefault();
      onSelect(product);
    }
  };

  const handleAddClick = () => {
    if (isOutOfStock) return;
    onAddToCart(product);
    setJustAdded(true);
    if (addTimerRef.current) window.clearTimeout(addTimerRef.current);
    addTimerRef.current = window.setTimeout(() => setJustAdded(false), 900);
  };

  const handleWishlistClick = () => {
    onToggleWishlist(product.id);
    setHeartPop(false);
    window.requestAnimationFrame(() => {
      setHeartPop(true);
      if (heartTimerRef.current) window.clearTimeout(heartTimerRef.current);
      heartTimerRef.current = window.setTimeout(() => setHeartPop(false), 260);
    });
  };

  const hasStagger = typeof staggerIndex === 'number';
  const delayMs = hasStagger ? Math.min(staggerIndex * 35, 280) : 0;

  return (
    <article
      style={hasStagger ? { animationDelay: `${delayMs}ms` } : undefined}
      className={`group card-lift flex h-full flex-col overflow-hidden rounded-xl border border-[#E5E0EE] bg-white hover:border-[#1A042B]/35 dark:border-white/10 dark:bg-[#210636] dark:hover:border-[#FFC82C]/55 ${
        hasStagger ? 'animate-card-enter' : ''
      }`}
    >
      <div className="relative aspect-[4/3] w-full overflow-hidden border-b border-[#EFEBF5] bg-[#F7F5FA] dark:border-white/10 dark:bg-[#EAE4F2]">
        <a
          href={productUrl}
          onClick={handleLinkClick}
          aria-label={`Lihat detail ${product.name}`}
          className="block h-full w-full p-2.5 text-left sm:p-3"
        >
          <SmartImage
            src={product.images[0]}
            alt={product.name}
            className={`h-full w-full object-contain mix-blend-multiply transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.08] group-hover:-rotate-[1deg] ${
              isOutOfStock ? 'opacity-60 grayscale-[35%]' : ''
            }`}
          />
        </a>

        {isOutOfStock ? (
          <span className="pointer-events-none absolute left-2.5 top-2.5 rounded bg-neutral-900 px-2 py-0.5 text-[11px] font-bold text-white">
            Habis
          </span>
        ) : discount > 0 ? (
          <span className="tabular-price pointer-events-none absolute left-2.5 top-2.5 rounded bg-[#1A042B] px-2 py-0.5 text-[11px] font-bold text-[#FFC82C] dark:bg-[#FFC82C] dark:text-[#1A042B]">
            -{discount}%
          </span>
        ) : product.isNew ? (
          <span className="pointer-events-none absolute left-2.5 top-2.5 rounded bg-white/95 px-2 py-0.5 text-[11px] font-semibold text-[#1A042B] dark:bg-[#160324]/90 dark:text-white">
            Baru
          </span>
        ) : null}

        <button
          type="button"
          onClick={handleWishlistClick}
          aria-label={
            isWishlisted
              ? `Hapus ${product.name} dari wishlist`
              : `Simpan ${product.name} ke wishlist`
          }
          aria-pressed={isWishlisted}
          className={`absolute right-2.5 top-2.5 flex h-8 w-8 items-center justify-center rounded-full bg-white/92 shadow-sm backdrop-blur-sm transition-all duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] hover:scale-110 hover:bg-white active:scale-90 dark:bg-[#160324]/85 dark:hover:bg-[#160324] ${
            isWishlisted
              ? 'text-rose-600 dark:text-rose-400'
              : 'text-neutral-600 hover:text-rose-500 dark:text-purple-100/80 dark:hover:text-rose-400'
          }`}
        >
          <Heart
            className={`h-4 w-4 transition-transform duration-200 ${heartPop ? 'animate-heart-pop' : ''}`}
            fill={isWishlisted ? 'currentColor' : 'none'}
            aria-hidden="true"
          />
        </button>
      </div>

      <div className="flex flex-1 flex-col p-3.5 sm:p-4">
        <div className="mb-1.5 flex items-center justify-between gap-2 text-[11px] text-neutral-500 dark:text-purple-200/65">
          <span className="inline-flex min-w-0 items-center gap-1.5 font-semibold uppercase tracking-wide text-[#3E1260] dark:text-[#FFC82C]">
            <BrandLogo brand={product.brand} size="sm" className="h-5 w-5 rounded-[4px] p-[2px]" />
            <span className="truncate">{product.brand}</span>
            <CountryFlag country={product.brandCountry} size="xs" />
            <span className="hidden font-normal text-neutral-400 sm:inline dark:text-purple-200/50">· {categoryName}</span>
          </span>
          <span className="inline-flex shrink-0 items-center gap-1 tabular-price">
            <Star className="h-3 w-3 text-[#E5A300] dark:text-[#FFC82C]" fill="currentColor" aria-hidden="true" />
            {product.rating.toFixed(1)}
          </span>
        </div>

        <a
          href={productUrl}
          onClick={handleLinkClick}
          className="line-clamp-2 text-left text-[14px] font-semibold leading-snug text-[#1A042B] transition-colors hover:underline underline-offset-2 sm:text-[15px] dark:text-white"
        >
          {product.name}
        </a>

        {isOutOfStock ? (
          <p className="mt-1 text-[11px] font-medium text-red-600 dark:text-red-400">
            Stok habis sementara
          </p>
        ) : product.stock <= 8 ? (
          <p className="mt-1 text-[11px] font-medium text-amber-700 dark:text-[#FFC82C]/85">
            Sisa {product.stock} unit
          </p>
        ) : null}

        <div className="mt-auto flex items-end justify-between gap-2 pt-3.5">
          <div className="min-w-0">
            {product.originalPrice && product.originalPrice > product.price && (
              <p className="tabular-price text-[11px] text-neutral-400 line-through dark:text-purple-200/45">
                {formatRupiah(product.originalPrice)}
              </p>
            )}
            <p className="tabular-price text-[15px] font-bold text-[#1A042B] dark:text-white">
              {formatRupiah(product.price)}
            </p>
          </div>

          <button
            type="button"
            onClick={handleAddClick}
            disabled={isOutOfStock}
            aria-label={
              isOutOfStock
                ? `${product.name} sedang habis`
                : `Tambah ${product.name} ke keranjang`
            }
            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg transition-all duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] ${
              isOutOfStock
                ? 'cursor-not-allowed bg-slate-200 text-slate-400 dark:bg-white/10 dark:text-slate-500'
                : justAdded
                  ? 'scale-105 bg-emerald-600 text-white shadow-[0_6px_14px_-4px_rgba(5,150,105,0.5)]'
                  : 'bg-[#1A042B] text-[#FFC82C] hover:scale-105 hover:bg-[#FFC82C] hover:text-[#1A042B] active:scale-90 dark:bg-[#FFC82C] dark:text-[#1A042B] dark:hover:bg-[#F0B400]'
            }`}
          >
            {justAdded ? (
              <Check className="h-4 w-4 animate-pop-in" aria-hidden="true" />
            ) : (
              <Plus className="h-4 w-4 transition-transform duration-200 group-hover:rotate-90" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>
    </article>
  );
}
