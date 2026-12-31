import test from 'node:test';
import assert from 'node:assert/strict';
import { COURIERS, PRODUCTS, PROMO_CODES, STORE_CONFIG } from '../data/storeData';
import {
  appendOrderHistory,
  buildWhatsAppMessage,
  buildWhatsAppUrl,
  calculateCartTotals,
  filterAndSortProducts,
  formatDeviceLabel,
  formatPromoDeadlineWib,
  formatRupiah,
  getBrandDirectory,
  getCountdownParts,
  getCountryDirectory,
  getDiscountPercent,
  getSimilarProducts,
  sanitizePhone,
  validateCheckoutForm,
  validatePromoCode,
} from './storeLogic';

test('formatRupiah formats Indonesian currency without decimals', () => {
  assert.equal(formatRupiah(0), 'Rp0');
  assert.equal(formatRupiah(129000), 'Rp129.000');
  assert.equal(formatRupiah(1490000), 'Rp1.490.000');
});

test('getDiscountPercent returns expected percentage or 0', () => {
  assert.equal(getDiscountPercent(200000, 250000), 20);
  assert.equal(getDiscountPercent(300000, undefined), 0);
  assert.equal(getDiscountPercent(300000, 200000), 0);
});

test('dataset contains 248 curated products across 36 famous brands, 13 countries, and 7 categories', () => {
  assert.equal(PRODUCTS.length, 248);

  const brands = getBrandDirectory(PRODUCTS);
  assert.equal(brands.length, 36);

  const countries = getCountryDirectory(PRODUCTS);
  assert.equal(countries.length, 13);

  const counts = PRODUCTS.reduce<Record<string, number>>((acc, p) => {
    acc[p.category] = (acc[p.category] || 0) + 1;
    return acc;
  }, {});
  for (const cat of ['hp', 'laptop', 'tablet', 'smartwatch', 'audio', 'gaming', 'console']) {
    assert.ok((counts[cat] ?? 0) >= 12, `Expected at least 12 products in ${cat}, got ${counts[cat]}`);
  }

  const regions = new Set(PRODUCTS.map((p) => p.brandRegion));
  assert.ok(regions.has('Asia'));
  assert.ok(regions.has('Eropa'));
  assert.ok(regions.has('Amerika'));

  // Pastikan brand populer Indonesia, Asia & konsol game tersedia dengan nama induk bersih (ASUS tanpa ROG)
  const brandNames = new Set(brands.map((b) => b.name));
  assert.ok(!brandNames.has('ASUS ROG'), 'Expected ASUS ROG to be renamed to ASUS');
  for (const expected of ['Rexus', 'Fantech', 'Robot', 'Baseus', 'Xiaomi', 'Vention', 'Samsung', 'ASUS', 'Apple', 'JBL', 'Jabra', 'Audio-Technica', 'PlayStation', 'Nintendo', 'Xbox', 'Steam']) {
    assert.ok(brandNames.has(expected), `Expected brand ${expected} to be present`);
  }
});

test('filterAndSortProducts filters by category, search, price, device, brand, country, region, and sorts', () => {
  const audioItems = filterAndSortProducts(PRODUCTS, {
    search: '',
    category: 'audio',
    priceRange: 'all',
    device: 'all',
    sortBy: 'price-asc',
  });
  assert.ok(audioItems.length >= 20);
  assert.ok(audioItems[0].price <= audioItems[1].price);

  const ganResults = filterAndSortProducts(PRODUCTS, {
    search: 'GaN',
    category: 'all',
    priceRange: 'all',
    device: 'all',
    sortBy: 'relevant',
  });
  assert.ok(ganResults.length >= 2);
  assert.ok(ganResults.some((p) => p.id === 'ak-01'));

  const europeResults = filterAndSortProducts(PRODUCTS, {
    search: '',
    category: 'all',
    priceRange: 'all',
    device: 'all',
    region: 'Eropa',
    sortBy: 'relevant',
  });
  assert.ok(europeResults.length > 0);
  assert.ok(europeResults.every((p) => p.brandRegion === 'Eropa'));

  const ankerResults = filterAndSortProducts(PRODUCTS, {
    search: '',
    category: 'all',
    priceRange: 'all',
    device: 'all',
    brand: 'Anker',
    sortBy: 'relevant',
  });
  assert.equal(ankerResults.length, 10);
  assert.ok(ankerResults.every((p) => p.brand === 'Anker'));

  const indonesiaResults = filterAndSortProducts(PRODUCTS, {
    search: '',
    category: 'all',
    priceRange: 'all',
    device: 'all',
    country: 'Indonesia',
    sortBy: 'relevant',
  });
  assert.equal(indonesiaResults.length, 32);
  const idBrands = Array.from(new Set(indonesiaResults.map((p) => p.brand))).sort();
  assert.deepEqual(idBrands, ['Fantech', 'Rexus', 'Robot', 'VortexSeries']);

  const japanResults = filterAndSortProducts(PRODUCTS, {
    search: '',
    category: 'all',
    priceRange: 'all',
    device: 'all',
    country: 'Jepang',
    sortBy: 'relevant',
  });
  assert.equal(japanResults.length, 33);
  const jpBrands = Array.from(new Set(japanResults.map((p) => p.brand))).sort();
  assert.deepEqual(jpBrands, ['Audio-Technica', 'Nintendo', 'PlayStation', 'Sony', 'Wacom']);

  const taiwanResults = filterAndSortProducts(PRODUCTS, {
    search: '',
    category: 'all',
    priceRange: 'all',
    device: 'all',
    country: 'Taiwan',
    sortBy: 'relevant',
  });
  assert.equal(taiwanResults.length, 10);
  assert.ok(taiwanResults.every((p) => p.brand === 'ASUS'));

  const consoleResults = filterAndSortProducts(PRODUCTS, {
    search: '',
    category: 'console',
    priceRange: 'all',
    device: 'all',
    sortBy: 'relevant',
  });
  assert.equal(consoleResults.length, 26);

  const emptyResults = filterAndSortProducts(PRODUCTS, {
    search: 'produkyangtidakada999',
    category: 'all',
    priceRange: 'all',
    device: 'all',
    sortBy: 'relevant',
  });
  assert.equal(emptyResults.length, 0);

  const under200 = filterAndSortProducts(PRODUCTS, {
    search: '',
    category: 'all',
    priceRange: 'under-200',
    device: 'all',
    sortBy: 'relevant',
  });
  assert.ok(under200.length > 0);
  assert.ok(under200.every((p) => p.price < 200000));
});

test('getSimilarProducts excludes target and keeps same category first', () => {
  const target = PRODUCTS[0];
  const similar = getSimilarProducts(PRODUCTS, target, 4);
  assert.equal(similar.length, 4);
  assert.ok(similar.every((p) => p.id !== target.id));
  assert.equal(similar[0].category, target.category);
});

test('calculateCartTotals computes count, subtotal, savings, shipping, and total', () => {
  const items = [
    { productId: 'ak-01', colorName: 'Hitam Matte', quantity: 2 },
    { productId: 'ak-03', colorName: 'Oranye Hangat', quantity: 1 },
  ];
  const totals = calculateCartTotals(items, PRODUCTS, 18000);
  assert.equal(totals.itemCount, 3);
  assert.equal(totals.subtotal, 499000 * 2 + 199000);
  assert.equal(totals.savings, (599000 - 499000) * 2);
  assert.equal(totals.shippingCost, 18000);
  assert.equal(totals.total, 499000 * 2 + 199000 + 18000);

  const emptyTotals = calculateCartTotals([], PRODUCTS, 18000);
  assert.equal(emptyTotals.shippingCost, 0);
  assert.equal(emptyTotals.total, 0);
});

test('getCountdownParts formats days, hours, minutes, seconds and handles expiration', () => {
  const now = 1_000_000;
  const twoHoursFiveMinTenSec = (2 * 3600 + 5 * 60 + 10) * 1000;
  assert.deepEqual(getCountdownParts(now + twoHoursFiveMinTenSec, now), {
    days: '00',
    hours: '02',
    minutes: '05',
    seconds: '10',
    expired: false,
  });

  const threeDaysFourHours = (3 * 86400 + 4 * 3600 + 12 * 60 + 30) * 1000;
  assert.deepEqual(getCountdownParts(now + threeDaysFourHours, now), {
    days: '03',
    hours: '04',
    minutes: '12',
    seconds: '30',
    expired: false,
  });

  assert.deepEqual(getCountdownParts(now - 500, now), {
    days: '00',
    hours: '00',
    minutes: '00',
    seconds: '00',
    expired: true,
  });
});

test('STORE_CONFIG.promoEndsAt points to 3 Januari 2027 23:59 WIB and formats cleanly', () => {
  assert.equal(STORE_CONFIG.promoEndsAt, '2027-01-03T23:59:00+07:00');
  const formatted = formatPromoDeadlineWib(STORE_CONFIG.promoEndsAt);
  assert.match(formatted, /3 Jan 2027/);
  assert.match(formatted, /23\.59 WIB/);
});

test('validatePromoCode handles empty, invalid, expired, and active codes', () => {
  const beforeExpiry = Date.parse('2026-12-30T10:00:00+07:00');
  const afterExpiry = Date.parse('2027-01-04T00:00:00+07:00');

  assert.deepEqual(validatePromoCode('   ', PROMO_CODES, beforeExpiry), {
    status: 'empty',
  });

  const valid = validatePromoCode('  nexoraweekend  ', PROMO_CODES, beforeExpiry);
  assert.equal(valid.status, 'valid');
  if (valid.status === 'valid') {
    assert.equal(valid.code, 'NEXORAWEEKEND');
    assert.match(valid.message, /admin/i);
  }

  const invalid = validatePromoCode('KODESALAH', PROMO_CODES, beforeExpiry);
  assert.equal(invalid.status, 'invalid');

  const expired = validatePromoCode('NEXORAWEEKEND', PROMO_CODES, afterExpiry);
  assert.equal(expired.status, 'expired');
});

test('sanitizePhone converts leading 0 to 62', () => {
  assert.equal(sanitizePhone('0812-3456-7890'), '6281234567890');
  assert.equal(sanitizePhone('+62 812 3456 7890'), '6281234567890');
});

test('validateCheckoutForm rejects invalid inputs and accepts complete form', () => {
  const invalid = validateCheckoutForm({
    fullName: '',
    phone: '123',
    address: 'Pendek',
    city: '',
    postalCode: '',
    courierId: '',
    promoCode: '',
    notes: '',
  });
  assert.ok(invalid.fullName);
  assert.ok(invalid.phone);
  assert.ok(invalid.address);
  assert.ok(invalid.city);
  assert.ok(invalid.courierId);

  const valid = validateCheckoutForm({
    fullName: 'Budi Santoso',
    phone: '081234567890',
    address: 'Jl. Malioboro No. 12 RT 03/04',
    city: 'Yogyakarta',
    postalCode: '55213',
    courierId: 'jne-reg',
    promoCode: '',
    notes: 'Mohon bubble wrap tebal',
  });
  assert.deepEqual(valid, {});
});

test('buildWhatsAppMessage and URL include items, address, courier estimate, promo code, and total', () => {
  const form = {
    fullName: 'Siti Rahma',
    phone: '081298765432',
    address: 'Jl. Kaliurang Km 5 No. 88',
    city: 'Sleman, Yogyakarta',
    postalCode: '55281',
    courierId: 'jne-reg',
    promoCode: 'NEXORAWEEKEND',
    notes: 'Kirim sore',
  };
  const items = [{ productId: 'ak-01', colorName: 'Hitam Matte', quantity: 1 }];
  const courier = COURIERS[0];
  const msg = buildWhatsAppMessage(
    STORE_CONFIG,
    form,
    items,
    PRODUCTS,
    courier,
    'NEXORAWEEKEND'
  );

  assert.match(msg, /NEXORA/);
  assert.match(msg, /Anker Nano II 65W GaN II Charger/);
  assert.match(msg, /Hitam Matte/);
  assert.match(msg, /Siti Rahma/);
  assert.match(msg, /Perkiraan Ongkir \(JNE Reguler\)/);
  assert.match(msg, /Kode Promo: NEXORAWEEKEND \(potongan dihitung admin\)/);
  assert.match(msg, /Kirim sore/);
  assert.match(msg, /Rp517\.000/);

  const url = buildWhatsAppUrl(STORE_CONFIG.whatsappNumber, msg);
  assert.ok(url.startsWith('https://wa.me/6281234567890?text='));
});

test('formatDeviceLabel maps known tags and preserves unknown tags', () => {
  assert.equal(formatDeviceLabel('hp'), 'HP / Smartphone');
  assert.equal(formatDeviceLabel('ps5'), 'PlayStation 5');
  assert.equal(formatDeviceLabel('switch'), 'Nintendo Switch');
  assert.equal(formatDeviceLabel('pc/console'), 'PC & Konsol');
  assert.equal(formatDeviceLabel('iPhone'), 'iPhone');
});

test('appendOrderHistory prepends newest, deduplicates by id, and respects maxItems', () => {
  const base = (id: string) => ({
    id,
    createdAt: '2026-12-30T10:00:00.000Z',
    customerName: `User ${id}`,
    courierName: 'JNE Reguler',
    itemCount: 1,
    totalEstimate: 100000,
    message: `msg-${id}`,
    whatsappUrl: `https://wa.me/6281234567890?text=${id}`,
  });

  const first = appendOrderHistory([base('1'), base('2')], base('3'), 3);
  assert.deepEqual(
    first.map((item) => item.id),
    ['3', '1', '2']
  );

  const deduped = appendOrderHistory(first, { ...base('2'), customerName: 'Updated 2' }, 3);
  assert.deepEqual(
    deduped.map((item) => item.id),
    ['2', '3', '1']
  );
  assert.equal(deduped[0].customerName, 'Updated 2');

  const capped = appendOrderHistory(deduped, base('4'), 2);
  assert.deepEqual(
    capped.map((item) => item.id),
    ['4', '2']
  );
});

