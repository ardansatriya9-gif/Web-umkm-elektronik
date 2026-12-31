import { useEffect, useState, type FormEvent } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  MessageCircle,
  ShoppingBag,
  Trash2,
} from 'lucide-react';
import { COURIERS, PROMO_CODES, STORE_CONFIG } from '../data/storeData';
import type { CartItem, CheckoutErrors, CheckoutForm, Product } from '../types/store';
import {
  appendOrderHistory,
  buildWhatsAppMessage,
  buildWhatsAppUrl,
  calculateCartTotals,
  copyTextToClipboard,
  formatRupiah,
  getSafeStorage,
  removeSafeStorage,
  setSafeStorage,
  validateCheckoutForm,
  validatePromoCode,
  type OrderHistoryEntry,
} from '../utils/storeLogic';
import { SmartImage } from './SmartImage';

const CHECKOUT_DRAFT_KEY = 'nexora-checkout-draft';
const ORDER_HISTORY_KEY = 'nexora-order-history';

const EMPTY_FORM: CheckoutForm = {
  fullName: '',
  phone: '',
  address: '',
  city: '',
  postalCode: '',
  courierId: COURIERS[0].id,
  promoCode: '',
  notes: '',
};

interface CheckoutViewProps {
  items: CartItem[];
  products: Product[];
  onBackToCatalog: () => void;
  onOrderReady: (message: string, url: string) => void;
  onClearCart: () => void;
}

export function CheckoutView({
  items,
  products,
  onBackToCatalog,
  onOrderReady,
  onClearCart,
}: CheckoutViewProps) {
  const [form, setForm] = useState<CheckoutForm>(() => {
    const saved = getSafeStorage<Partial<CheckoutForm> | null>(CHECKOUT_DRAFT_KEY, null);
    if (!saved || typeof saved !== 'object') return EMPTY_FORM;
    const validCourier = COURIERS.some((c) => c.id === saved.courierId)
      ? saved.courierId!
      : COURIERS[0].id;
    return {
      fullName: typeof saved.fullName === 'string' ? saved.fullName : '',
      phone: typeof saved.phone === 'string' ? saved.phone : '',
      address: typeof saved.address === 'string' ? saved.address : '',
      city: typeof saved.city === 'string' ? saved.city : '',
      postalCode: typeof saved.postalCode === 'string' ? saved.postalCode : '',
      courierId: validCourier,
      promoCode: typeof saved.promoCode === 'string' ? saved.promoCode : '',
      notes: typeof saved.notes === 'string' ? saved.notes : '',
    };
  });
  const [orderHistory, setOrderHistory] = useState<OrderHistoryEntry[]>(() =>
    getSafeStorage<OrderHistoryEntry[]>(ORDER_HISTORY_KEY, [])
  );
  const [appliedPromoCode, setAppliedPromoCode] = useState<string | null>(null);
  const [promoFeedback, setPromoFeedback] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);
  const [errors, setErrors] = useState<CheckoutErrors>({});
  const [confirmed, setConfirmed] = useState<{ message: string; url: string } | null>(
    null
  );
  const [copyStatus, setCopyStatus] = useState<'idle' | 'copied' | 'failed'>('idle');
  const [historyCopiedId, setHistoryCopiedId] = useState<string | null>(null);

  useEffect(() => {
    setSafeStorage(CHECKOUT_DRAFT_KEY, form);
  }, [form]);

  useEffect(() => {
    setSafeStorage(ORDER_HISTORY_KEY, orderHistory);
  }, [orderHistory]);

  const productMap = new Map(products.map((p) => [p.id, p]));
  const selectedCourier =
    COURIERS.find((c) => c.id === form.courierId) ?? COURIERS[0];
  const totals = calculateCartTotals(items, products, selectedCourier.cost);

  const updateField = <K extends keyof CheckoutForm>(key: K, value: CheckoutForm[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (key === 'promoCode') {
      setAppliedPromoCode(null);
      setPromoFeedback(null);
    }
    if (errors[key as keyof CheckoutErrors]) {
      setErrors((prev) => ({ ...prev, [key]: undefined }));
    }
  };

  const handleApplyPromo = () => {
    const result = validatePromoCode(form.promoCode, PROMO_CODES, Date.now());
    if (result.status === 'empty') {
      setAppliedPromoCode(null);
      setPromoFeedback({
        type: 'error',
        message: 'Masukkan kode promo terlebih dahulu.',
      });
      setErrors((prev) => ({ ...prev, promoCode: 'Masukkan kode promo terlebih dahulu.' }));
      return;
    }

    if (result.status === 'invalid' || result.status === 'expired') {
      setAppliedPromoCode(null);
      setPromoFeedback({ type: 'error', message: result.message });
      setErrors((prev) => ({ ...prev, promoCode: result.message }));
      return;
    }

    setForm((prev) => ({ ...prev, promoCode: result.code }));
    setAppliedPromoCode(result.code);
    setPromoFeedback({ type: 'success', message: result.message });
    setErrors((prev) => ({ ...prev, promoCode: undefined }));
  };

  const handleClearPromo = () => {
    setForm((prev) => ({ ...prev, promoCode: '' }));
    setAppliedPromoCode(null);
    setPromoFeedback(null);
    setErrors((prev) => ({ ...prev, promoCode: undefined }));
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const validationErrors = validateCheckoutForm(form);
    const promoResult = validatePromoCode(form.promoCode, PROMO_CODES, Date.now());

    if (promoResult.status === 'invalid' || promoResult.status === 'expired') {
      validationErrors.promoCode = promoResult.message;
      setAppliedPromoCode(null);
      setPromoFeedback({ type: 'error', message: promoResult.message });
    }

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    const validPromo = promoResult.status === 'valid' ? promoResult.code : undefined;
    if (promoResult.status === 'valid') {
      setAppliedPromoCode(promoResult.code);
      setPromoFeedback({ type: 'success', message: promoResult.message });
    }

    const message = buildWhatsAppMessage(
      STORE_CONFIG,
      form,
      items,
      products,
      selectedCourier,
      validPromo
    );
    const url = buildWhatsAppUrl(STORE_CONFIG.whatsappNumber, message);
    const entry: OrderHistoryEntry = {
      id: `ord-${Date.now()}`,
      createdAt: new Date().toISOString(),
      customerName: form.fullName.trim(),
      courierName: `${selectedCourier.name} ${selectedCourier.service}`,
      itemCount: totals.itemCount,
      totalEstimate: totals.total,
      promoCode: validPromo,
      message,
      whatsappUrl: url,
    };
    setOrderHistory((prev) => appendOrderHistory(prev, entry, 10));
    setConfirmed({ message, url });
    setCopyStatus('idle');
    onOrderReady(message, url);
  };

  const handleCopy = async (text: string) => {
    const ok = await copyTextToClipboard(text);
    setCopyStatus(ok ? 'copied' : 'failed');
    window.setTimeout(() => setCopyStatus('idle'), 2400);
  };

  const handleCopyHistory = async (entry: OrderHistoryEntry) => {
    const ok = await copyTextToClipboard(entry.message);
    if (ok) {
      setHistoryCopiedId(entry.id);
      window.setTimeout(() => setHistoryCopiedId(null), 2000);
    }
  };

  const formatHistoryDate = (iso: string) => {
    const ms = Date.parse(iso);
    if (!Number.isFinite(ms)) return '';
    return new Intl.DateTimeFormat('id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).format(new Date(ms));
  };

  const historySection =
    orderHistory.length > 0 ? (
      <div className="mt-10 rounded-3xl border border-slate-200/80 bg-white p-6 sm:p-7 dark:border-white/10 dark:bg-[#260842]">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4 text-[#C98A00] dark:text-[#FFC82C]" aria-hidden="true" />
            <h2 className="text-base font-bold text-[#1E0533] dark:text-white">
              Riwayat Pesanan Terakhir
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setOrderHistory([])}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 transition-colors hover:text-red-600 dark:text-slate-400 dark:hover:text-red-400"
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Hapus riwayat</span>
          </button>
        </div>

        <ul className="divide-y divide-slate-200/70 dark:divide-white/10">
          {orderHistory.map((entry) => (
            <li
              key={entry.id}
              className="flex flex-col gap-3 py-3.5 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="min-w-0">
                <p className="text-sm font-semibold text-[#1E0533] dark:text-white">
                  {entry.customerName} · {entry.itemCount} item ·{' '}
                  <span className="tabular-price">{formatRupiah(entry.totalEstimate)}</span>
                </p>
                <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                  {formatHistoryDate(entry.createdAt)} · {entry.courierName}
                  {entry.promoCode ? ` · Promo ${entry.promoCode}` : ''}
                </p>
              </div>
              <div className="flex shrink-0 flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => handleCopyHistory(entry)}
                  className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-slate-200 px-3 text-xs font-semibold text-[#1E0533] transition-colors hover:border-[#FFC82C] dark:border-white/15 dark:text-white"
                >
                  {historyCopiedId === entry.id ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                      <span>Tersalin</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Salin</span>
                    </>
                  )}
                </button>
                <a
                  href={entry.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg bg-[#FFC82C] px-3 text-xs font-bold text-[#1E0533] transition-colors hover:bg-[#F5B400]"
                >
                  <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Buka WA</span>
                </a>
              </div>
            </li>
          ))}
        </ul>
      </div>
    ) : null;

  if (confirmed) {
    return (
      <section className="mx-auto max-w-2xl px-4 py-12 sm:px-6 sm:py-16">
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8 dark:border-white/10 dark:bg-[#260842]">
          <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-500/12 text-emerald-600 dark:text-emerald-400">
            <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-[#1E0533] dark:text-white">
            Pesanan Siap Dikirim ke WhatsApp
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            Format pesanan telah dirapikan. Klik tombol di bawah untuk membuka WhatsApp dan mengirim rincian ini langsung ke {STORE_CONFIG.name}.
          </p>

          <pre className="mt-5 max-h-72 overflow-y-auto whitespace-pre-wrap rounded-2xl bg-slate-50 p-4 font-sans text-xs leading-relaxed text-slate-700 dark:bg-[#1E0533] dark:text-slate-200">
            {confirmed.message}
          </pre>

          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <a
              href={confirmed.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-xl bg-[#FFC82C] px-5 text-sm font-bold text-[#1E0533] transition-colors hover:bg-[#F5B400]"
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              <span>Buka WhatsApp & Kirim</span>
            </a>

            <button
              type="button"
              onClick={() => handleCopy(confirmed.message)}
              className="inline-flex h-12 items-center justify-center gap-2 rounded-xl border border-slate-200 px-5 text-sm font-medium text-[#1E0533] transition-colors hover:border-[#FFC82C] dark:border-white/15 dark:text-white"
            >
              {copyStatus === 'copied' ? (
                <>
                  <Check className="h-4 w-4 text-emerald-600" aria-hidden="true" />
                  <span>Tersalin</span>
                </>
              ) : copyStatus === 'failed' ? (
                <>
                  <Copy className="h-4 w-4 text-red-500" aria-hidden="true" />
                  <span>Gagal salin, blok manual</span>
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4" aria-hidden="true" />
                  <span>Salin Teks</span>
                </>
              )}
            </button>
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-5 text-sm dark:border-white/10">
            <button
              type="button"
              onClick={() => setConfirmed(null)}
              className="font-medium text-slate-600 hover:text-[#1E0533] dark:text-slate-400 dark:hover:text-white"
            >
              Ubah data pengiriman
            </button>
            <button
              type="button"
              onClick={() => {
                onClearCart();
                setForm((prev) => ({ ...prev, promoCode: '', notes: '' }));
                setAppliedPromoCode(null);
                setPromoFeedback(null);
                removeSafeStorage(CHECKOUT_DRAFT_KEY);
                setConfirmed(null);
                onBackToCatalog();
              }}
              className="font-semibold text-[#B47900] hover:text-[#FFC82C] dark:text-[#FFC82C]"
            >
              Kosongkan keranjang & belanja lagi
            </button>
          </div>
        </div>
      </section>
    );
  }

  if (items.length === 0) {
    return (
      <section className="mx-auto max-w-[820px] px-4 py-16 sm:px-6">
        <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-slate-300 px-6 py-20 text-center dark:border-white/15">
          <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400 dark:bg-[#260842]">
            <ShoppingBag className="h-6 w-6" aria-hidden="true" />
          </div>
          <h1 className="text-xl font-bold text-[#1E0533] dark:text-white">
            Keranjang Anda masih kosong
          </h1>
          <p className="mt-1.5 max-w-md text-sm text-slate-600 dark:text-slate-400">
            Pilih minimal satu produk terlebih dahulu sebelum mengisi formulir pengiriman.
          </p>
          <button
            type="button"
            onClick={onBackToCatalog}
            className="mt-6 inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#FFC82C] px-5 py-2.5 text-sm font-bold text-[#1E0533] hover:bg-[#F5B400]"
          >
            <span>Lihat Katalog</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
        {historySection}
      </section>
    );
  }

  const inputClass = (hasError?: boolean) =>
    `w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-[#1E0533] placeholder:text-slate-400 dark:bg-[#1E0533] dark:text-white dark:placeholder:text-slate-500 ${
      hasError
        ? 'border-red-500 dark:border-red-400'
        : 'border-slate-200 focus:border-[#FFC82C] dark:border-white/15'
    }`;

  return (
    <section className="mx-auto max-w-[1200px] px-4 py-10 sm:px-6 sm:py-12">
      <button
        type="button"
        onClick={onBackToCatalog}
        className="mb-6 inline-flex min-h-[40px] items-center gap-2 text-sm font-medium text-slate-600 hover:text-[#1E0533] dark:text-slate-400 dark:hover:text-white"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        <span>Kembali Belanja</span>
      </button>

      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight text-[#1E0533] dark:text-white">
          Checkout Pesanan
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Isi data pengiriman dengan lengkap. Pesanan akan dikirim rapi ke WhatsApp {STORE_CONFIG.name}.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        noValidate
        className="grid grid-cols-1 gap-8 lg:grid-cols-12"
      >
        {/* Form column */}
        <div className="space-y-6 rounded-3xl border border-slate-200/80 bg-white p-6 sm:p-8 lg:col-span-7 dark:border-white/10 dark:bg-[#260842]">
          <h2 className="text-base font-bold text-[#1E0533] dark:text-white">
            Informasi Penerima
          </h2>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="checkout-name"
                className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-200"
              >
                Nama Lengkap *
              </label>
              <input
                id="checkout-name"
                type="text"
                value={form.fullName}
                onChange={(e) => updateField('fullName', e.target.value)}
                placeholder="Contoh: Budi Santoso"
                className={`h-11 ${inputClass(Boolean(errors.fullName))}`}
              />
              {errors.fullName && (
                <p className="mt-1 text-xs text-red-600 dark:text-red-400">
                  {errors.fullName}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="checkout-phone"
                className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-200"
              >
                Nomor WhatsApp / HP *
              </label>
              <input
                id="checkout-phone"
                type="tel"
                value={form.phone}
                onChange={(e) => updateField('phone', e.target.value)}
                placeholder="Contoh: 081234567890"
                className={`h-11 ${inputClass(Boolean(errors.phone))}`}
              />
              {errors.phone && (
                <p className="mt-1 text-xs text-red-600 dark:text-red-400">
                  {errors.phone}
                </p>
              )}
            </div>
          </div>

          <div>
            <label
              htmlFor="checkout-address"
              className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-200"
            >
              Alamat Lengkap *
            </label>
            <textarea
              id="checkout-address"
              rows={3}
              value={form.address}
              onChange={(e) => updateField('address', e.target.value)}
              placeholder="Nama jalan, nomor rumah, RT/RW, patokan..."
              className={inputClass(Boolean(errors.address))}
            />
            {errors.address && (
              <p className="mt-1 text-xs text-red-600 dark:text-red-400">
                {errors.address}
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="checkout-city"
                className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-200"
              >
                Kota / Kecamatan *
              </label>
              <input
                id="checkout-city"
                type="text"
                value={form.city}
                onChange={(e) => updateField('city', e.target.value)}
                placeholder="Contoh: Gondokusuman, Yogyakarta"
                className={`h-11 ${inputClass(Boolean(errors.city))}`}
              />
              {errors.city && (
                <p className="mt-1 text-xs text-red-600 dark:text-red-400">
                  {errors.city}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="checkout-postal"
                className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-200"
              >
                Kode Pos (opsional)
              </label>
              <input
                id="checkout-postal"
                type="text"
                inputMode="numeric"
                value={form.postalCode}
                onChange={(e) => updateField('postalCode', e.target.value)}
                placeholder="Contoh: 12180"
                className={`h-11 ${inputClass(false)}`}
              />
            </div>
          </div>

          <fieldset className="pt-2">
            <legend className="mb-1 text-base font-bold text-[#1E0533] dark:text-white">
              Pilih Kurir Pengiriman
            </legend>
            <p className="mb-3 text-xs text-slate-500 dark:text-slate-400">
              Tarif di bawah adalah perkiraan awal; ongkir final dikonfirmasi admin sesuai alamat lengkap.
            </p>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {COURIERS.map((courier) => {
                const active = form.courierId === courier.id;
                return (
                  <label
                    key={courier.id}
                    className={`btn-press flex cursor-pointer items-center justify-between gap-3 rounded-xl border p-3.5 ${
                      active
                        ? 'border-[#FFC82C] bg-[#FFC82C]/10 shadow-sm dark:bg-[#FFC82C]/15'
                        : 'border-slate-200 hover:border-slate-300 dark:border-white/12 dark:hover:border-white/25'
                    }`}
                  >
                    <div className="flex items-start gap-2.5">
                      <input
                        type="radio"
                        name="courier"
                        value={courier.id}
                        checked={active}
                        onChange={() => updateField('courierId', courier.id)}
                        className="mt-1 accent-[#FFC82C]"
                      />
                      <div>
                        <p className="text-sm font-semibold text-[#1E0533] dark:text-white">
                          {courier.name} {courier.service}
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          {courier.estimatedDays}
                        </p>
                      </div>
                    </div>
                    <div className="shrink-0 text-right">
                      <span className="tabular-price block text-xs font-semibold text-[#1E0533] dark:text-slate-100">
                        ~{formatRupiah(courier.cost)}
                      </span>
                      <span className="block text-[10px] text-slate-500 dark:text-slate-400">
                        perkiraan
                      </span>
                    </div>
                  </label>
                );
              })}
            </div>
            {errors.courierId && (
              <p className="mt-1 text-xs text-red-600 dark:text-red-400">
                {errors.courierId}
              </p>
            )}
          </fieldset>

          <div>
            <label
              htmlFor="checkout-promo"
              className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-200"
            >
              Kode Promo (opsional)
            </label>
            <div className="flex gap-2">
              <input
                id="checkout-promo"
                type="text"
                value={form.promoCode}
                onChange={(e) => updateField('promoCode', e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleApplyPromo();
                  }
                }}
                placeholder={`Contoh: ${STORE_CONFIG.promoCode}`}
                className={`h-11 flex-1 uppercase placeholder:normal-case ${inputClass(
                  Boolean(errors.promoCode)
                )}`}
              />
              {appliedPromoCode ? (
                <button
                  type="button"
                  onClick={handleClearPromo}
                  className="inline-flex h-11 shrink-0 items-center justify-center rounded-xl border border-slate-200 px-4 text-xs font-semibold text-slate-700 transition-colors hover:border-red-400 hover:text-red-600 dark:border-white/15 dark:text-slate-200 dark:hover:border-red-400 dark:hover:text-red-400"
                >
                  Hapus
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleApplyPromo}
                  className="inline-flex h-11 shrink-0 items-center justify-center rounded-xl bg-[#1A042B] px-4 text-xs font-bold text-[#FFC82C] transition-colors hover:bg-[#2D0B47] dark:bg-[#FFC82C] dark:text-[#1A042B] dark:hover:bg-[#F0B400]"
                >
                  Terapkan
                </button>
              )}
            </div>
            {promoFeedback && (
              <p
                role="status"
                className={`mt-1.5 text-xs ${
                  promoFeedback.type === 'success'
                    ? 'text-emerald-700 dark:text-emerald-400'
                    : 'text-red-600 dark:text-red-400'
                }`}
              >
                {promoFeedback.message}
              </p>
            )}
            {!promoFeedback && (
              <p className="mt-1.5 text-[11px] text-slate-500 dark:text-slate-400">
                Kode yang valid akan disertakan ke pesan WhatsApp. Potongan dihitung oleh admin.
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="checkout-notes"
              className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-200"
            >
              Catatan Pesanan (opsional)
            </label>
            <textarea
              id="checkout-notes"
              rows={2}
              value={form.notes}
              onChange={(e) => updateField('notes', e.target.value)}
              placeholder="Misalnya: bungkus kado, tambah bubble wrap, atau tipe HP spesifik."
              className={inputClass(false)}
            />
          </div>
        </div>

        {/* Summary column */}
        <div className="lg:col-span-5">
          <div className="rounded-3xl border border-slate-200/80 bg-slate-50/80 p-6 sm:p-7 lg:sticky lg:top-24 dark:border-white/10 dark:bg-[#260842]">
            <h2 className="mb-4 text-base font-bold text-[#1E0533] dark:text-white">
              Ringkasan Pesanan ({totals.itemCount})
            </h2>

            <ul className="divide-y divide-slate-200/70 dark:divide-white/8">
              {items.map((item) => {
                const product = productMap.get(item.productId);
                if (!product) return null;
                return (
                  <li
                    key={`${item.productId}-${item.colorName}`}
                    className="flex items-center gap-3 py-3"
                  >
                    <div className="h-14 w-16 shrink-0 overflow-hidden rounded-lg border border-[#EFEBF5] bg-white p-1 dark:border-white/10">
                      <SmartImage
                        src={product.images[0]}
                        alt={product.name}
                        className="h-full w-full object-contain"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-[#1E0533] dark:text-white">
                        {product.name}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {item.colorName} · x{item.quantity}
                      </p>
                    </div>
                    <p className="tabular-price shrink-0 text-sm font-semibold text-[#1E0533] dark:text-white">
                      {formatRupiah(product.price * item.quantity)}
                    </p>
                  </li>
                );
              })}
            </ul>

            <div className="mt-4 space-y-2 border-t border-slate-200 pt-4 text-sm dark:border-white/10">
              <div className="flex justify-between text-slate-600 dark:text-slate-300">
                <span>Subtotal produk</span>
                <span className="tabular-price font-medium">
                  {formatRupiah(totals.subtotal)}
                </span>
              </div>
              {totals.savings > 0 && (
                <div className="flex justify-between text-emerald-700 dark:text-emerald-400">
                  <span>Hemat diskon</span>
                  <span className="tabular-price font-medium">
                    -{formatRupiah(totals.savings)}
                  </span>
                </div>
              )}
              <div className="flex justify-between gap-2 text-slate-600 dark:text-slate-300">
                <span>Perkiraan ongkir ({selectedCourier.name})</span>
                <span className="tabular-price shrink-0 font-medium">
                  ~{formatRupiah(totals.shippingCost)}
                </span>
              </div>
              {appliedPromoCode && (
                <div className="flex justify-between gap-2 text-emerald-700 dark:text-emerald-400">
                  <span className="truncate">Kode promo ({appliedPromoCode})</span>
                  <span className="shrink-0 font-medium">Dihitung admin</span>
                </div>
              )}
              <div className="flex items-baseline justify-between border-t border-slate-200 pt-3 dark:border-white/10">
                <span className="font-semibold text-[#1E0533] dark:text-white">
                  Total Perkiraan
                </span>
                <span className="tabular-price text-xl font-bold text-[#1E0533] dark:text-white">
                  {formatRupiah(totals.total)}
                </span>
              </div>
            </div>

            <button
              type="submit"
              className="btn-sheen btn-press mt-6 inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#FFC82C] px-5 text-sm font-bold text-[#1E0533] hover:bg-[#F5B400] hover:shadow-[0_10px_22px_-8px_rgba(255,200,44,0.55)]"
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              <span>Kirim Pesanan ke WhatsApp</span>
            </button>

            <p className="mt-3 text-center text-xs leading-relaxed text-slate-500 dark:text-slate-400">
              {appliedPromoCode
                ? 'Ongkir final dan potongan kode promo dikonfirmasi admin melalui WhatsApp.'
                : 'Tanpa login atau kartu kredit. Ongkir final dan pembayaran dikonfirmasi admin via WhatsApp.'}
            </p>
          </div>
        </div>
      </form>
      {historySection}
    </section>
  );
}
