import type {
  BrandRegion,
  CartItem,
  CheckoutErrors,
  CheckoutForm,
  CourierOption,
  FilterState,
  Product,
  PromoCodeEntry,
  StoreConfig,
} from '../types/store';

export function formatRupiah(amount: number): string {
  const safe = Number.isFinite(amount) ? Math.round(amount) : 0;
  return `Rp${safe.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.')}`;
}

export function getDiscountPercent(price: number, originalPrice?: number): number {
  if (!originalPrice || originalPrice <= price || originalPrice <= 0) return 0;
  return Math.round(((originalPrice - price) / originalPrice) * 100);
}

const DEVICE_LABEL_MAP: Record<string, string> = {
  audio: 'Audio',
  gaming: 'Gaming',
  handheld: 'Handheld',
  hp: 'HP / Smartphone',
  laptop: 'Laptop',
  pc: 'PC',
  'pc/console': 'PC & Konsol',
  ps5: 'PlayStation 5',
  switch: 'Nintendo Switch',
  tv: 'TV',
  vr: 'VR',
  xbox: 'Xbox',
};

export function formatDeviceLabel(tag: string): string {
  const key = tag.trim().toLowerCase();
  return DEVICE_LABEL_MAP[key] ?? tag;
}

export function getUniqueDevices(products: Product[]): string[] {
  const set = new Set<string>();
  for (const product of products) {
    for (const tag of product.deviceTags) {
      set.add(tag);
    }
  }
  return Array.from(set).sort((a, b) =>
    formatDeviceLabel(a).localeCompare(formatDeviceLabel(b), 'id')
  );
}

export function getUniqueBrands(products: Product[]): string[] {
  const set = new Set<string>();
  for (const product of products) {
    set.add(product.brand);
  }
  return Array.from(set).sort((a, b) => a.localeCompare(b, 'id'));
}

export interface BrandDirectoryItem {
  name: string;
  country: string;
  region: BrandRegion;
  count: number;
}

export interface CountryDirectoryItem {
  country: string;
  region: BrandRegion;
  brands: BrandDirectoryItem[];
  brandCount: number;
  productCount: number;
}

export function getBrandDirectory(products: Product[]): BrandDirectoryItem[] {
  const map = new Map<string, BrandDirectoryItem>();
  for (const product of products) {
    const existing = map.get(product.brand);
    if (existing) {
      existing.count += 1;
    } else {
      map.set(product.brand, {
        name: product.brand,
        country: product.brandCountry,
        region: product.brandRegion,
        count: 1,
      });
    }
  }
  return Array.from(map.values()).sort((a, b) => a.name.localeCompare(b.name, 'id'));
}

export function getCountryDirectory(products: Product[]): CountryDirectoryItem[] {
  const brands = getBrandDirectory(products);
  const map = new Map<string, CountryDirectoryItem>();

  for (const brand of brands) {
    const existing = map.get(brand.country);
    if (existing) {
      existing.brands.push(brand);
      existing.brandCount += 1;
      existing.productCount += brand.count;
    } else {
      map.set(brand.country, {
        country: brand.country,
        region: brand.region,
        brands: [brand],
        brandCount: 1,
        productCount: brand.count,
      });
    }
  }

  return Array.from(map.values()).sort((a, b) => {
    if (b.brandCount !== a.brandCount) return b.brandCount - a.brandCount;
    return a.country.localeCompare(b.country, 'id');
  });
}

export function filterAndSortProducts(products: Product[], filters: FilterState): Product[] {
  const query = filters.search.trim().toLowerCase();

  const filtered = products.filter((product) => {
    if (filters.category !== 'all' && product.category !== filters.category) {
      return false;
    }

    if (filters.promoOnly && !product.isPromo && !product.originalPrice) {
      return false;
    }

    if (filters.device !== 'all' && !product.deviceTags.includes(filters.device)) {
      return false;
    }

    if (filters.brand && filters.brand !== 'all' && product.brand !== filters.brand) {
      return false;
    }

    if (filters.country && filters.country !== 'all' && product.brandCountry !== filters.country) {
      return false;
    }

    if (filters.region && filters.region !== 'all' && product.brandRegion !== filters.region) {
      return false;
    }

    switch (filters.priceRange) {
      case 'under-200':
        if (product.price >= 200000) return false;
        break;
      case '200-500':
        if (product.price < 200000 || product.price > 500000) return false;
        break;
      case '500-1000':
        if (product.price <= 500000 || product.price > 1000000) return false;
        break;
      case 'over-1000':
        if (product.price <= 1000000) return false;
        break;
      default:
        break;
    }

    if (query) {
      const haystack = [
        product.name,
        product.brand,
        product.brandCountry,
        product.brandRegion,
        product.shortDescription,
        product.category,
        ...product.deviceTags,
        ...product.compatibleDevices,
      ]
        .join(' ')
        .toLowerCase();
      const tokens = query.split(/\s+/).filter(Boolean);
      const matchesAll = tokens.every((token) => {
        if (token.length <= 3) {
          const escaped = token.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
          return new RegExp(`(?:^|[^a-z0-9])${escaped}(?:$|[^a-z0-9])`).test(haystack);
        }
        return haystack.includes(token);
      });
      if (!matchesAll) return false;
    }

    return true;
  });

  const sorted = [...filtered];
  switch (filters.sortBy) {
    case 'bestseller':
      sorted.sort((a, b) => {
        const diff = Number(Boolean(b.isBestSeller)) - Number(Boolean(a.isBestSeller));
        return diff !== 0 ? diff : b.reviewCount - a.reviewCount;
      });
      break;
    case 'newest':
      sorted.sort((a, b) => {
        const diff = Number(Boolean(b.isNew)) - Number(Boolean(a.isNew));
        return diff !== 0 ? diff : b.rating - a.rating;
      });
      break;
    case 'price-asc':
      sorted.sort((a, b) => a.price - b.price);
      break;
    case 'price-desc':
      sorted.sort((a, b) => b.price - a.price);
      break;
    case 'discount':
      sorted.sort(
        (a, b) =>
          getDiscountPercent(b.price, b.originalPrice) -
          getDiscountPercent(a.price, a.originalPrice)
      );
      break;
    default:
      break;
  }

  return sorted;
}

export function getSimilarProducts(
  products: Product[],
  target: Product,
  limit = 4
): Product[] {
  const sameCategory = products.filter(
    (p) => p.category === target.category && p.id !== target.id
  );
  if (sameCategory.length >= limit) {
    return sameCategory.slice(0, limit);
  }
  const others = products.filter(
    (p) => p.category !== target.category && p.id !== target.id
  );
  return [...sameCategory, ...others].slice(0, limit);
}

export interface CartTotals {
  itemCount: number;
  subtotal: number;
  savings: number;
  shippingCost: number;
  total: number;
}

export function calculateCartTotals(
  items: CartItem[],
  products: Product[],
  shippingCost = 0
): CartTotals {
  const productMap = new Map(products.map((p) => [p.id, p]));
  let itemCount = 0;
  let subtotal = 0;
  let savings = 0;

  for (const item of items) {
    const product = productMap.get(item.productId);
    if (!product || item.quantity <= 0) continue;
    itemCount += item.quantity;
    subtotal += product.price * item.quantity;
    if (product.originalPrice && product.originalPrice > product.price) {
      savings += (product.originalPrice - product.price) * item.quantity;
    }
  }

  const effectiveShipping = itemCount > 0 ? Math.max(0, shippingCost) : 0;
  return {
    itemCount,
    subtotal,
    savings,
    shippingCost: effectiveShipping,
    total: subtotal + effectiveShipping,
  };
}

export interface CountdownParts {
  days: string;
  hours: string;
  minutes: string;
  seconds: string;
  expired: boolean;
}

export function getCountdownParts(targetMs: number, nowMs: number): CountdownParts {
  if (!Number.isFinite(targetMs)) {
    return { days: '00', hours: '00', minutes: '00', seconds: '00', expired: true };
  }
  const remaining = Math.max(0, targetMs - nowMs);
  if (remaining === 0) {
    return { days: '00', hours: '00', minutes: '00', seconds: '00', expired: true };
  }
  const totalSeconds = Math.floor(remaining / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  return {
    days: String(days).padStart(2, '0'),
    hours: String(hours).padStart(2, '0'),
    minutes: String(minutes).padStart(2, '0'),
    seconds: String(seconds).padStart(2, '0'),
    expired: false,
  };
}

export function formatPromoDeadlineWib(isoDate: string): string {
  const ms = Date.parse(isoDate);
  if (!Number.isFinite(ms)) return '';
  const datePart = new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'Asia/Jakarta',
  }).format(new Date(ms));
  const timePart = new Intl.DateTimeFormat('id-ID', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
    timeZone: 'Asia/Jakarta',
  })
    .format(new Date(ms))
    .replace(':', '.');
  return `${datePart}, ${timePart} WIB`;
}

export type PromoValidationResult =
  | { status: 'empty' }
  | { status: 'valid'; code: string; description: string; message: string }
  | { status: 'invalid'; code: string; message: string }
  | { status: 'expired'; code: string; message: string };

export function validatePromoCode(
  rawCode: string,
  promoCodes: PromoCodeEntry[],
  nowMs: number
): PromoValidationResult {
  const normalized = rawCode.trim().toUpperCase();
  if (!normalized) {
    return { status: 'empty' };
  }

  const entry = promoCodes.find((item) => item.code.trim().toUpperCase() === normalized);
  if (!entry) {
    return {
      status: 'invalid',
      code: normalized,
      message: `Kode promo "${normalized}" tidak ditemukan. Periksa kembali penulisan kode.`,
    };
  }

  const expiresMs = Date.parse(entry.expiresAt);
  if (!Number.isFinite(expiresMs) || nowMs > expiresMs) {
    return {
      status: 'expired',
      code: entry.code.toUpperCase(),
      message: `Kode promo "${entry.code.toUpperCase()}" sudah kedaluwarsa.`,
    };
  }

  return {
    status: 'valid',
    code: entry.code.toUpperCase(),
    description: entry.description,
    message: `Kode "${entry.code.toUpperCase()}" valid. Potongan akan dihitung admin saat konfirmasi via WhatsApp.`,
  };
}

export function sanitizePhone(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (digits.startsWith('0')) {
    return `62${digits.slice(1)}`;
  }
  return digits;
}

export function validateCheckoutForm(form: CheckoutForm): CheckoutErrors {
  const errors: CheckoutErrors = {};

  if (!form.fullName.trim() || form.fullName.trim().length < 2) {
    errors.fullName = 'Mohon isi nama lengkap minimal 2 huruf.';
  }

  const phoneDigits = form.phone.replace(/\D/g, '');
  if (!phoneDigits || phoneDigits.length < 9 || phoneDigits.length > 15) {
    errors.phone = 'Nomor WhatsApp/HP harus 9–15 digit angka.';
  }

  if (!form.address.trim() || form.address.trim().length < 8) {
    errors.address = 'Mohon isi alamat lengkap pengiriman.';
  }

  if (!form.city.trim()) {
    errors.city = 'Mohon isi kota atau kecamatan tujuan.';
  }

  if (!form.courierId.trim()) {
    errors.courierId = 'Pilih salah satu kurir pengiriman.';
  }

  return errors;
}

export function buildWhatsAppMessage(
  config: StoreConfig,
  form: CheckoutForm,
  items: CartItem[],
  products: Product[],
  courier: CourierOption,
  appliedPromoCode?: string
): string {
  const productMap = new Map(products.map((p) => [p.id, p]));
  const totals = calculateCartTotals(items, products, courier.cost);
  const promoCode = appliedPromoCode?.trim().toUpperCase() || '';

  const lines: string[] = [
    `Halo ${config.name}, saya ingin memesan:`,
    '',
    '*Rincian Produk*',
  ];

  items.forEach((item, index) => {
    const product = productMap.get(item.productId);
    if (!product) return;
    const lineTotal = product.price * item.quantity;
    lines.push(
      `${index + 1}. ${product.name} (${item.colorName}) x${item.quantity} — ${formatRupiah(lineTotal)}`
    );
  });

  lines.push('');
  lines.push(`Subtotal: ${formatRupiah(totals.subtotal)}`);
  lines.push(
    `Perkiraan Ongkir (${courier.name} ${courier.service}): ${formatRupiah(totals.shippingCost)}`
  );
  if (promoCode) {
    lines.push(`Kode Promo: ${promoCode} (potongan dihitung admin)`);
  }
  lines.push(`*Total Perkiraan: ${formatRupiah(totals.total)}*`);
  if (promoCode) {
    lines.push('(Belum termasuk potongan kode promo; ongkir final dikonfirmasi admin)');
  } else {
    lines.push('(Ongkir di atas adalah perkiraan; tarif final dikonfirmasi admin)');
  }
  lines.push('');
  lines.push('*Data Pengiriman*');
  lines.push(`Nama: ${form.fullName.trim()}`);
  lines.push(`No. HP/WA: ${form.phone.trim()}`);
  const postalPart = form.postalCode.trim() ? ` ${form.postalCode.trim()}` : '';
  lines.push(`Alamat: ${form.address.trim()}, ${form.city.trim()}${postalPart}`);
  lines.push(`Kurir: ${courier.name} ${courier.service} (${courier.estimatedDays})`);
  if (form.notes.trim()) {
    lines.push(`Catatan: ${form.notes.trim()}`);
  }
  lines.push('');
  lines.push('Mohon konfirmasi ketersediaan stok, ongkir final, dan instruksi pembayaran. Terima kasih.');

  return lines.join('\n');
}

export function buildWhatsAppUrl(phoneNumber: string, message: string): string {
  const cleanPhone = sanitizePhone(phoneNumber);
  return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(message)}`;
}

export function getSafeStorage<T>(key: string, fallback: T): T {
  try {
    if (typeof window === 'undefined') return fallback;
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function setSafeStorage<T>(key: string, value: T): void {
  try {
    if (typeof window === 'undefined') return;
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Abaikan error penyimpanan (misalnya private mode)
  }
}

export function removeSafeStorage(key: string): void {
  try {
    if (typeof window === 'undefined') return;
    window.localStorage.removeItem(key);
  } catch {
    // Abaikan error penyimpanan
  }
}

export async function copyTextToClipboard(text: string): Promise<boolean> {
  if (!text || typeof window === 'undefined') return false;

  try {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Lanjut ke fallback textarea bila izin clipboard ditolak
  }

  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.top = '-9999px';
    textarea.style.left = '-9999px';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.focus();
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

export interface OrderHistoryEntry {
  id: string;
  createdAt: string;
  customerName: string;
  courierName: string;
  itemCount: number;
  totalEstimate: number;
  promoCode?: string;
  message: string;
  whatsappUrl: string;
}

export function appendOrderHistory(
  existing: OrderHistoryEntry[],
  entry: OrderHistoryEntry,
  maxItems = 10
): OrderHistoryEntry[] {
  return [entry, ...existing.filter((item) => item.id !== entry.id)].slice(
    0,
    Math.max(1, maxItems)
  );
}
