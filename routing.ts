import type {
  ActivePage,
  BrandRegion,
  CategoryId,
  FilterState,
  PriceRangeId,
  Product,
  SortOption,
} from '../types/store';

export const DEFAULT_FILTERS: FilterState = {
  search: '',
  category: 'all',
  priceRange: 'all',
  device: 'all',
  brand: 'all',
  country: 'all',
  region: 'all',
  sortBy: 'relevant',
  promoOnly: false,
};

const VALID_CATEGORIES = new Set<CategoryId>([
  'hp',
  'laptop',
  'tablet',
  'smartwatch',
  'audio',
  'gaming',
  'console',
]);

const VALID_PRICE_RANGES = new Set<PriceRangeId>([
  'all',
  'under-200',
  '200-500',
  '500-1000',
  'over-1000',
]);

const VALID_REGIONS = new Set<BrandRegion>(['Asia', 'Eropa', 'Amerika']);

const VALID_SORTS = new Set<SortOption>([
  'relevant',
  'bestseller',
  'newest',
  'price-asc',
  'price-desc',
  'discount',
]);

export interface ParsedRoute {
  page: ActivePage;
  productSlug: string | null;
  productId: string | null;
  notFoundSlug: string | null;
  filters: FilterState;
  sectionId: string | null;
}

export function buildCatalogUrl(filters: FilterState): string {
  const params = new URLSearchParams();

  if (filters.category && filters.category !== 'all') {
    params.set('kategori', filters.category);
  }
  if (filters.search.trim()) {
    params.set('q', filters.search.trim());
  }
  if (filters.priceRange && filters.priceRange !== 'all') {
    params.set('harga', filters.priceRange);
  }
  if (filters.device && filters.device !== 'all') {
    params.set('device', filters.device);
  }
  if (filters.brand && filters.brand !== 'all') {
    params.set('brand', filters.brand);
  }
  if (filters.country && filters.country !== 'all') {
    params.set('negara', filters.country);
  }
  if (filters.region && filters.region !== 'all') {
    params.set('benua', filters.region);
  }
  if (filters.sortBy && filters.sortBy !== 'relevant') {
    params.set('urut', filters.sortBy);
  }
  if (filters.promoOnly) {
    params.set('promo', '1');
  }

  const query = params.toString();
  return query ? `/katalog?${query}` : '/katalog';
}

export function buildRouteUrl(
  page: ActivePage,
  options?: {
    productSlug?: string | null;
    filters?: FilterState;
    sectionId?: string | null;
  }
): string {
  switch (page) {
    case 'catalog':
      return buildCatalogUrl(options?.filters ?? DEFAULT_FILTERS);
    case 'detail':
      return options?.productSlug
        ? `/produk/${encodeURIComponent(options.productSlug)}`
        : '/katalog';
    case 'wishlist':
      return '/wishlist';
    case 'checkout':
      return '/checkout';
    case 'home':
    default:
      return options?.sectionId ? `/#${options.sectionId}` : '/';
  }
}

export function parseRoute(
  pathname: string,
  search: string,
  hash: string,
  products: Product[]
): ParsedRoute {
  const cleanPath = (pathname || '/').replace(/\/+$/, '') || '/';
  const sectionId = hash ? hash.replace(/^#/, '').trim() || null : null;

  if (cleanPath === '/wishlist') {
    return {
      page: 'wishlist',
      productSlug: null,
      productId: null,
      notFoundSlug: null,
      filters: { ...DEFAULT_FILTERS },
      sectionId: null,
    };
  }

  if (cleanPath === '/checkout') {
    return {
      page: 'checkout',
      productSlug: null,
      productId: null,
      notFoundSlug: null,
      filters: { ...DEFAULT_FILTERS },
      sectionId: null,
    };
  }

  if (cleanPath === '/katalog' || cleanPath === '/produk') {
    const params = new URLSearchParams(search || '');
    const rawCategory = params.get('kategori') ?? 'all';
    const rawPrice = params.get('harga') ?? 'all';
    const rawRegion = params.get('benua') ?? 'all';
    const rawSort = params.get('urut') ?? 'relevant';

    const filters: FilterState = {
      search: params.get('q') ?? '',
      category: VALID_CATEGORIES.has(rawCategory as CategoryId)
        ? (rawCategory as CategoryId)
        : 'all',
      priceRange: VALID_PRICE_RANGES.has(rawPrice as PriceRangeId)
        ? (rawPrice as PriceRangeId)
        : 'all',
      device: params.get('device') ?? 'all',
      brand: params.get('brand') ?? 'all',
      country: params.get('negara') ?? 'all',
      region: VALID_REGIONS.has(rawRegion as BrandRegion)
        ? (rawRegion as BrandRegion)
        : 'all',
      sortBy: VALID_SORTS.has(rawSort as SortOption)
        ? (rawSort as SortOption)
        : 'relevant',
      promoOnly: params.get('promo') === '1',
    };

    return {
      page: 'catalog',
      productSlug: null,
      productId: null,
      notFoundSlug: null,
      filters,
      sectionId: null,
    };
  }

  if (cleanPath.startsWith('/produk/')) {
    const rawSlug = cleanPath.slice('/produk/'.length);
    let decodedSlug = rawSlug;
    try {
      decodedSlug = decodeURIComponent(rawSlug);
    } catch {
      decodedSlug = rawSlug;
    }

    const matched = products.find(
      (p) => p.slug === decodedSlug || p.id === decodedSlug
    );

    if (matched) {
      return {
        page: 'detail',
        productSlug: matched.slug,
        productId: matched.id,
        notFoundSlug: null,
        filters: { ...DEFAULT_FILTERS },
        sectionId: null,
      };
    }

    return {
      page: 'detail',
      productSlug: null,
      productId: null,
      notFoundSlug: decodedSlug,
      filters: { ...DEFAULT_FILTERS },
      sectionId: null,
    };
  }

  return {
    page: 'home',
    productSlug: null,
    productId: null,
    notFoundSlug: null,
    filters: { ...DEFAULT_FILTERS },
    sectionId,
  };
}
