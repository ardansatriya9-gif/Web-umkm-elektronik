import test from 'node:test';
import assert from 'node:assert/strict';
import { PRODUCTS } from '../data/storeData';
import { buildCatalogUrl, buildRouteUrl, DEFAULT_FILTERS, parseRoute } from './routing';

test('parseRoute resolves home, wishlist, checkout, and section hashes', () => {
  const home = parseRoute('/', '', '', PRODUCTS);
  assert.equal(home.page, 'home');
  assert.equal(home.sectionId, null);

  const promoSection = parseRoute('/', '', '#promo', PRODUCTS);
  assert.equal(promoSection.page, 'home');
  assert.equal(promoSection.sectionId, 'promo');

  const wishlist = parseRoute('/wishlist', '', '', PRODUCTS);
  assert.equal(wishlist.page, 'wishlist');

  const checkout = parseRoute('/checkout/', '', '', PRODUCTS);
  assert.equal(checkout.page, 'checkout');
});

test('parseRoute resolves catalog filters from query string and ignores invalid values', () => {
  const parsed = parseRoute(
    '/katalog',
    '?kategori=audio&q=Sony&harga=over-1000&brand=Sony&negara=Jepang&benua=Asia&urut=price-asc&promo=1',
    '',
    PRODUCTS
  );
  assert.equal(parsed.page, 'catalog');
  assert.equal(parsed.filters.category, 'audio');
  assert.equal(parsed.filters.search, 'Sony');
  assert.equal(parsed.filters.priceRange, 'over-1000');
  assert.equal(parsed.filters.brand, 'Sony');
  assert.equal(parsed.filters.country, 'Jepang');
  assert.equal(parsed.filters.region, 'Asia');
  assert.equal(parsed.filters.sortBy, 'price-asc');
  assert.equal(parsed.filters.promoOnly, true);

  const invalid = parseRoute('/katalog', '?kategori=ngawur&harga=invalid&benua=Mars&urut=zzz', '', PRODUCTS);
  assert.equal(invalid.filters.category, 'all');
  assert.equal(invalid.filters.priceRange, 'all');
  assert.equal(invalid.filters.region, 'all');
  assert.equal(invalid.filters.sortBy, 'relevant');
});

test('parseRoute resolves valid product slug, id fallback, and unknown slug', () => {
  const sample = PRODUCTS[0];
  const bySlug = parseRoute(`/produk/${sample.slug}`, '', '', PRODUCTS);
  assert.equal(bySlug.page, 'detail');
  assert.equal(bySlug.productId, sample.id);
  assert.equal(bySlug.notFoundSlug, null);

  const byId = parseRoute(`/produk/${sample.id}`, '', '', PRODUCTS);
  assert.equal(byId.page, 'detail');
  assert.equal(byId.productId, sample.id);

  const missing = parseRoute('/produk/produk-palsu-123', '', '', PRODUCTS);
  assert.equal(missing.page, 'detail');
  assert.equal(missing.productId, null);
  assert.equal(missing.notFoundSlug, 'produk-palsu-123');
});

test('buildRouteUrl and buildCatalogUrl produce clean shareable URLs', () => {
  assert.equal(buildRouteUrl('home'), '/');
  assert.equal(buildRouteUrl('home', { sectionId: 'promo' }), '/#promo');
  assert.equal(buildRouteUrl('wishlist'), '/wishlist');
  assert.equal(buildRouteUrl('checkout'), '/checkout');
  assert.equal(
    buildRouteUrl('detail', { productSlug: PRODUCTS[0].slug }),
    `/produk/${encodeURIComponent(PRODUCTS[0].slug)}`
  );
  assert.equal(buildCatalogUrl(DEFAULT_FILTERS), '/katalog');
  assert.equal(
    buildCatalogUrl({ ...DEFAULT_FILTERS, category: 'console', promoOnly: true }),
    '/katalog?kategori=console&promo=1'
  );
});
