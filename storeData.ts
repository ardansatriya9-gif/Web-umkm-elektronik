import type {
  CategoryInfo,
  CourierOption,
  FaqItem,
  Product,
  PromoCodeEntry,
  StoreConfig,
  Testimonial,
} from '../types/store';
import { CURATED_BRAND_PRODUCTS } from './extraProducts';
import { EXPANDED_BRAND_PRODUCTS } from './expandedProducts';
import { CONSOLE_PRODUCTS } from './consoleProducts';

/**
 * =====================================================================
 * FILE KONFIGURASI & DATA PRODUK TUNGGAL
 * Edit nama toko, nomor WhatsApp, banner promo, dan konfigurasi kurir
 * dari file ini. Daftar 248 produk dari 36 brand ternama dikelola di
 * ./extraProducts.ts, ./expandedProducts.ts, dan ./consoleProducts.ts.
 * =====================================================================
 */

export const STORE_CONFIG: StoreConfig = {
  // Ganti dengan nama toko Anda, misalnya "RakaTech Store"
  name: 'NEXORA',
  tagline: 'Aksesoris gadget & konsol game yang awet, pas di tangan.',
  heroDescription:
    '248 produk original dari 36 brand ternama Asia, Eropa & Amerika — termasuk konsol & aksesoris PlayStation, Nintendo, Xbox, Steam Deck, Apple, Samsung, ASUS, Sony, Anker, Baseus, Xiaomi, Rexus, Fantech, Logitech, JBL hingga Razer. Kirim dari Yogyakarta.',
  // Ganti dengan nomor WhatsApp Anda (format 628xxxxxxxxxx tanpa spasi/tanda +)
  whatsappNumber: '6281234567890',
  email: 'halo@nexora.id',
  city: 'Yogyakarta',
  operatingHours: 'Senin – Sabtu, 09.00 – 21.00 WIB',
  promoTitle: 'Potongan sampai 28% akhir pekan ini',
  promoSubtitle:
    'Berlaku untuk charger GaN, audio ANC, dan stand laptop pilihan selama stok masih ada.',
  promoCode: 'NEXORAWEEKEND',
  // Ganti tanggal berakhir promo di sini (format ISO 8601, +07:00 = WIB)
  promoEndsAt: '2027-01-03T23:59:00+07:00',
};

/**
 * Daftar kode promo yang diterima pada halaman Checkout.
 * Potongan harga tetap dihitung oleh admin saat konfirmasi via WhatsApp.
 */
export const PROMO_CODES: PromoCodeEntry[] = [
  {
    code: STORE_CONFIG.promoCode,
    expiresAt: STORE_CONFIG.promoEndsAt,
    description: 'Promo akhir pekan NEXORA — potongan dihitung admin saat konfirmasi WhatsApp.',
  },
];

export const HERO_IMAGE = '/src/assets/images/hero_optimized.jpg';

export const CATEGORIES: CategoryInfo[] = [
  {
    id: 'hp',
    name: 'Aksesoris HP',
    shortName: 'HP',
    description: 'Casing magnetik, charger GaN, power bank, dan kabel braided.',
    image: '/src/assets/images/cat_hp_opt.jpg',
  },
  {
    id: 'laptop',
    name: 'Laptop & Komputer',
    shortName: 'Laptop',
    description: 'Stand aluminium, keyboard mekanikal, hub USB-C, dan sleeve.',
    image: '/src/assets/images/cat_laptop_opt.jpg',
  },
  {
    id: 'tablet',
    name: 'Tablet',
    shortName: 'Tablet',
    description: 'Stylus aktif, folio magnetik, pelindung layar, dan stand lipat.',
    image: '/src/assets/images/cat_tablet_opt.jpg',
  },
  {
    id: 'smartwatch',
    name: 'Smartwatch',
    shortName: 'Smartwatch',
    description: 'Strap titanium, band olahraga, bumper pelindung, dan dock.',
    image: '/src/assets/images/cat_watch_opt.jpg',
  },
  {
    id: 'audio',
    name: 'Audio',
    shortName: 'Audio',
    description: 'Headphone ANC, earbuds TWS, mikrofon USB-C, dan case audio.',
    image: '/src/assets/images/cat_audio_opt.jpg',
  },
  {
    id: 'gaming',
    name: 'Gaming',
    shortName: 'Gaming',
    description: 'Mouse ultra-ringan, controller nirkabel, cooling pad, dan deskmat.',
    image: '/src/assets/images/products/gaming_controller.jpg',
  },
  {
    id: 'console',
    name: 'Konsol Game',
    shortName: 'Konsol',
    description: 'Unit konsol PlayStation, Nintendo, Xbox, Steam Deck hingga aksesoris resmi.',
    image: '/src/assets/images/official/ps-01.png',
  },
];

export const COURIERS: CourierOption[] = [
  {
    id: 'jne-reg',
    name: 'JNE',
    service: 'Reguler',
    estimatedDays: '2–3 hari kerja',
    cost: 18000,
  },
  {
    id: 'jnt-ez',
    name: 'J&T Express',
    service: 'EZ',
    estimatedDays: '2–4 hari kerja',
    cost: 16000,
  },
  {
    id: 'sicepat-best',
    name: 'SiCepat',
    service: 'BEST',
    estimatedDays: '1–2 hari kerja',
    cost: 28000,
  },
  {
    id: 'gosend-instant',
    name: 'GoSend / Grab',
    service: 'Instant (Jogja & sekitarnya)',
    estimatedDays: 'Tiba hari yang sama',
    cost: 35000,
  },
];

/**
 * 248 produk pilihan dari 36 brand ternama (13 negara, 3 benua) dengan foto resmi lokal
 * termasuk konsol game & aksesoris asli PlayStation, Nintendo, Xbox, Steam Deck, dan ASUS.
 */
export const PRODUCTS: Product[] = [
  ...CURATED_BRAND_PRODUCTS,
  ...EXPANDED_BRAND_PRODUCTS,
  ...CONSOLE_PRODUCTS,
];

/**
 * TESTIMONI CONTOH (ditandai jelas sebagai contoh di antarmuka)
 */
export const TESTIMONIALS: Testimonial[] = [
  {
    id: 't-1',
    name: 'Dimas Prasetyo',
    role: 'Desainer Produk',
    city: 'Bandung',
    productName: 'Keychron Q1 Max Wireless QMK/VIA 75%',
    quote:
      'Tadinya ragu pindah dari full-size, ternyata layout 75% jauh lebih nyaman di meja kecil. Suara ketiknya empuk dan tidak berisik.',
    rating: 5,
  },
  {
    id: 't-2',
    name: 'Nadia Kusuma',
    role: 'Karyawan Swasta',
    city: 'Jakarta',
    productName: 'Anker Nano II 65W GaN II Charger',
    quote:
      'Biasanya bawa dua adaptor waktu dinas luar kota. Sekarang cukup satu ini untuk cas HP bareng MacBook, suhu juga aman.',
    rating: 5,
  },
  {
    id: 't-3',
    name: 'Rizky Mahendra',
    role: 'Mahasiswa',
    city: 'Yogyakarta',
    productName: 'Sony WH-1000XM5 Wireless ANC Headphone',
    quote:
      'Dipakai nugas di kafe lumayan kedap suaranya. Baterai awet semingguan, packing waktu sampai juga aman berlapis bubble wrap.',
    rating: 5,
  },
];

export const FAQS: FaqItem[] = [
  {
    id: 'faq-1',
    question: 'Gimana cara pesannya?',
    answer:
      'Pilih produk dan warna, masukkan ke keranjang, lalu lanjut ke halaman Checkout. Isi nama, alamat, dan kurir — nanti ringkasan pesanan langsung siap dikirim ke WhatsApp admin kami.',
  },
  {
    id: 'faq-2',
    question: 'Apakah semua produk bergaransi?',
    answer:
      'Ya. Charger, power bank, hub, keyboard, audio, mouse, dan controller dapat garansi tukar baru 12 bulan untuk cacat pabrik. Casing, strap, dan sleeve garansi 30 hari.',
  },
  {
    id: 'faq-3',
    question: 'Kapan pesanan dikirim?',
    answer:
      'Order yang masuk dan dikonfirmasi sebelum pukul 15.00 WIB dikirim di hari kerja yang sama dari Yogyakarta. GoSend/Grab Instant tersedia untuk area Jogja & sekitarnya.',
  },
  {
    id: 'faq-4',
    question: 'Bayarnya lewat apa saja?',
    answer:
      'Setelah stok dikonfirmasi lewat WhatsApp, admin akan mengirim rincian pembayaran via transfer BCA, Mandiri, BNI, BRI, atau QRIS tanpa biaya tambahan.',
  },
  {
    id: 'faq-5',
    question: 'Harus bikin akun dulu untuk belanja?',
    answer:
      'Tidak perlu. Keranjang dan wishlist otomatis tersimpan di perangkat Anda tanpa login.',
  },
];
