import { ArrowRight, Heart, ShoppingBag, Trash2 } from 'lucide-react';
import type { Product } from '../types/store';
import { ProductCard } from './ProductCard';

interface WishlistViewProps {
  products: Product[];
  wishlistIds: string[];
  onBrowseCatalog: () => void;
  onSelectProduct: (product: Product) => void;
  onAddToCart: (product: Product) => void;
  onAddAllToCart?: (products: Product[]) => void;
  onClearWishlist?: () => void;
  onToggleWishlist: (productId: string) => void;
}

export function WishlistView({
  products,
  wishlistIds,
  onBrowseCatalog,
  onSelectProduct,
  onAddToCart,
  onAddAllToCart,
  onClearWishlist,
  onToggleWishlist,
}: WishlistViewProps) {
  const saved = products.filter((p) => wishlistIds.includes(p.id));
  const inStockSaved = saved.filter((p) => p.stock > 0);

  return (
    <section className="mx-auto max-w-[1200px] px-4 py-10 sm:px-6 sm:py-12">
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-[#1E0533] dark:text-white">
            Wishlist Anda
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            {saved.length > 0
              ? `${saved.length} produk favorit tersimpan di browser ini.`
              : 'Simpan aksesoris yang sedang Anda pertimbangkan agar mudah ditemukan kembali.'}
          </p>
        </div>

        {saved.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {onAddAllToCart && inStockSaved.length > 0 && (
              <button
                type="button"
                onClick={() => onAddAllToCart(inStockSaved)}
                className="btn-sheen btn-press inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-[#FFC82C] px-4 py-2 text-xs font-bold text-[#1A042B] hover:bg-[#F0B400]"
              >
                <ShoppingBag className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Tambah Semua ke Keranjang</span>
              </button>
            )}
            {onClearWishlist && (
              <button
                type="button"
                onClick={onClearWishlist}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-700 transition-colors hover:border-red-400 hover:text-red-600 dark:border-white/15 dark:text-slate-200 dark:hover:border-red-400 dark:hover:text-red-400"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Kosongkan</span>
              </button>
            )}
          </div>
        )}
      </div>

      {saved.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-rose-200 bg-rose-50/40 px-6 py-20 text-center dark:border-rose-500/20 dark:bg-rose-500/5">
          <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-100 text-rose-500 dark:bg-rose-500/15 dark:text-rose-400">
            <Heart className="h-6 w-6" aria-hidden="true" />
          </div>
          <h2 className="text-lg font-semibold text-[#1E0533] dark:text-white">
            Belum ada produk favorit
          </h2>
          <p className="mt-1.5 max-w-md text-sm text-slate-600 dark:text-slate-400">
            Tekan ikon hati pada produk mana saja di katalog untuk menyimpannya di sini tanpa perlu login.
          </p>
          <button
            type="button"
            onClick={onBrowseCatalog}
            className="group btn-sheen btn-press mt-6 inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[#FFC82C] px-5 py-2 text-sm font-bold text-[#1A042B] hover:bg-[#F0B400]"
          >
            <span>Lihat Katalog</span>
            <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" aria-hidden="true" />
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {saved.map((product, idx) => (
            <ProductCard
              key={product.id}
              product={product}
              isWishlisted={true}
              onSelect={onSelectProduct}
              onAddToCart={onAddToCart}
              onToggleWishlist={onToggleWishlist}
              staggerIndex={idx}
            />
          ))}
        </div>
      )}
    </section>
  );
}
