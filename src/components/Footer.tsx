import { MessageCircle } from 'lucide-react';
import { CATEGORIES, STORE_CONFIG } from '../data/storeData';
import type { ActivePage, CategoryId } from '../types/store';
import { buildWhatsAppUrl } from '../utils/storeLogic';

interface FooterProps {
  onNavigate: (page: ActivePage, sectionId?: string) => void;
  onSelectCategory: (category: CategoryId) => void;
}

const PAYMENT_METHODS = ['QRIS', 'BCA', 'Mandiri', 'BNI', 'BRI', 'GoPay', 'OVO', 'DANA'];
const COURIER_BADGES = ['JNE', 'J&T', 'SiCepat', 'GoSend', 'GrabExpress'];

export function Footer({ onNavigate, onSelectCategory }: FooterProps) {
  const waUrl = buildWhatsAppUrl(
    STORE_CONFIG.whatsappNumber,
    `Halo ${STORE_CONFIG.name}, saya mau tanya soal stok atau kecocokan produk.`
  );

  return (
    <footer className="border-t border-[#E5E0EE] bg-white dark:border-white/10 dark:bg-[#11021D]">
      {/* Simple, direct pre-footer bar */}
      <div className="border-b border-[#E5E0EE] bg-[#F7F5FA] dark:border-white/10 dark:bg-[#1A042B]">
        <div className="mx-auto flex max-w-[1220px] flex-col gap-5 px-4 py-10 sm:px-6 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className="text-xl font-bold tracking-tight text-[#1A042B] sm:text-2xl dark:text-white">
              Ragu soal kecocokan tipe HP atau laptop?
            </h2>
            <p className="mt-1 text-sm text-neutral-600 dark:text-purple-100/75">
              Kirim tipe perangkat lewat WhatsApp, kami bantu pilihkan yang pas sebelum checkout.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="group btn-sheen btn-press inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[#FFC82C] px-5 py-2 text-sm font-bold text-[#1A042B] hover:bg-[#F0B400] hover:shadow-[0_10px_22px_-8px_rgba(255,200,44,0.5)]"
            >
              <MessageCircle className="h-4 w-4 transition-transform duration-200 group-hover:scale-110" aria-hidden="true" />
              <span>Tanya via WhatsApp</span>
            </a>
            <button
              type="button"
              onClick={() => onNavigate('catalog')}
              className="btn-press inline-flex min-h-[42px] items-center rounded-lg border border-[#1A042B]/20 px-5 py-2 text-sm font-semibold text-[#1A042B] hover:bg-[#1A042B]/5 dark:border-white/20 dark:text-white dark:hover:bg-white/10"
            >
              Lihat Katalog
            </button>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-[1220px] px-4 pb-16 pt-12 sm:px-6 sm:pb-12">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-3">
            <div className="inline-flex items-center gap-2">
              <span aria-hidden="true" className="h-2.5 w-2.5 rounded-[2px] bg-[#FFC82C]" />
              <span className="text-lg font-extrabold tracking-[-0.03em] text-[#1A042B] dark:text-white">
                {STORE_CONFIG.name}
              </span>
            </div>
            <p className="max-w-xs text-sm leading-relaxed text-neutral-600 dark:text-purple-100/70">
              {STORE_CONFIG.heroDescription}
            </p>
            <p className="text-xs text-neutral-500 dark:text-purple-200/50">
              {STORE_CONFIG.city} · {STORE_CONFIG.operatingHours}
            </p>
          </div>

          <div>
            <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-neutral-500 dark:text-purple-200/60">
              Kategori
            </h3>
            <ul className="space-y-2 text-sm text-neutral-700 dark:text-purple-100/75">
              {CATEGORIES.map((cat) => (
                <li key={cat.id}>
                  <button
                    type="button"
                    onClick={() => onSelectCategory(cat.id)}
                    className="transition-all duration-200 hover:translate-x-1 hover:text-[#1A042B] dark:hover:text-[#FFC82C]"
                  >
                    {cat.name}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-neutral-500 dark:text-purple-200/60">
              Menu
            </h3>
            <ul className="space-y-2 text-sm text-neutral-700 dark:text-purple-100/75">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('home')}
                  className="transition-all duration-200 hover:translate-x-1 hover:text-[#1A042B] dark:hover:text-[#FFC82C]"
                >
                  Beranda
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('catalog')}
                  className="transition-all duration-200 hover:translate-x-1 hover:text-[#1A042B] dark:hover:text-[#FFC82C]"
                >
                  Semua Produk
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('wishlist')}
                  className="transition-all duration-200 hover:translate-x-1 hover:text-[#1A042B] dark:hover:text-[#FFC82C]"
                >
                  Wishlist
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('checkout')}
                  className="transition-all duration-200 hover:translate-x-1 hover:text-[#1A042B] dark:hover:text-[#FFC82C]"
                >
                  Checkout
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('home', 'faq')}
                  className="transition-all duration-200 hover:translate-x-1 hover:text-[#1A042B] dark:hover:text-[#FFC82C]"
                >
                  FAQ
                </button>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-neutral-500 dark:text-purple-200/60">
              Kontak
            </h3>
            <p className="text-sm leading-relaxed text-neutral-600 dark:text-purple-100/70">
              Admin membalas cepat di jam operasional toko.
            </p>
            <p className="mt-2.5 text-sm font-semibold text-[#1A042B] dark:text-white">
              {STORE_CONFIG.email}
            </p>
            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2 inline-flex items-center gap-1.5 text-sm font-semibold text-[#1A042B] underline underline-offset-4 hover:text-purple-800 dark:text-[#FFC82C] dark:hover:text-[#F0B400]"
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              <span>WhatsApp Resmi</span>
            </a>
          </div>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 border-t border-[#E5E0EE] pt-7 md:grid-cols-2 dark:border-white/10">
          <div>
            <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-neutral-500 dark:text-purple-200/50">
              Pembayaran
            </p>
            <div className="flex flex-wrap gap-1.5 text-xs text-neutral-700 dark:text-purple-100/75">
              {PAYMENT_METHODS.map((method) => (
                <span
                  key={method}
                  className="rounded border border-[#E5E0EE] bg-[#F7F5FA] px-2 py-0.5 dark:border-white/10 dark:bg-white/[0.04]"
                >
                  {method}
                </span>
              ))}
            </div>
          </div>
          <div>
            <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-neutral-500 dark:text-purple-200/50">
              Pengiriman
            </p>
            <div className="flex flex-wrap gap-1.5 text-xs text-neutral-700 dark:text-purple-100/75">
              {COURIER_BADGES.map((courier) => (
                <span
                  key={courier}
                  className="rounded border border-[#E5E0EE] bg-[#F7F5FA] px-2 py-0.5 dark:border-white/10 dark:bg-white/[0.04]"
                >
                  {courier}
                </span>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-8 flex flex-col gap-1.5 border-t border-[#E5E0EE] pt-6 text-xs text-neutral-500 sm:flex-row sm:items-center sm:justify-between dark:border-white/10 dark:text-purple-200/45">
          <p>© {new Date().getFullYear()} {STORE_CONFIG.name}</p>
          <p>Pengiriman setiap hari kerja dari {STORE_CONFIG.city}.</p>
        </div>
      </div>
    </footer>
  );
}
