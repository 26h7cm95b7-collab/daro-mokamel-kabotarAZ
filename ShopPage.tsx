import React, { useMemo } from 'react';
import { CATEGORIES, PRODUCTS } from '../data/products';
import { CategoryId, PageId } from '../types';
import { toPersianDigits } from '../utils/format';
import { ProductCard } from '../components/ProductCard';

export type SortMode = 'newest' | 'popular' | 'name';

interface ShopPageProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  selectedCategory: CategoryId;
  onCategoryChange: (cat: CategoryId) => void;
  sortMode: SortMode;
  onSortChange: (sort: SortMode) => void;
  onlyAvailable: boolean;
  onOnlyAvailableChange: (value: boolean) => void;
  onResetFilters: () => void;
  onNavigate: (page: PageId, options?: { productId?: string }) => void;
  onAddToCart: (productId: string) => void;
}

export const ShopPage: React.FC<ShopPageProps> = ({
  searchQuery,
  onSearchChange,
  selectedCategory,
  onCategoryChange,
  sortMode,
  onSortChange,
  onlyAvailable,
  onOnlyAvailableChange,
  onResetFilters,
  onNavigate,
  onAddToCart,
}) => {
  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = PRODUCTS.filter((product) => {
      const searchableText = `${product.name} ${product.shortName} ${product.brand} ${product.slug}`.toLowerCase();
      const matchesSearch = !q || searchableText.includes(q);
      const matchesCategory = selectedCategory === 'all' || product.category === selectedCategory;
      const matchesAvail = !onlyAvailable || product.available;
      return matchesSearch && matchesCategory && matchesAvail;
    });

    return [...list].sort((a, b) => {
      if (sortMode === 'popular') return b.popularity - a.popularity;
      if (sortMode === 'name') return a.name.localeCompare(b.name, 'fa');
      return a.newestOrder - b.newestOrder;
    });
  }, [searchQuery, selectedCategory, sortMode, onlyAvailable]);

  return (
    <div className="bg-surface-container py-gutter-xl flex-1">
      <div className="max-w-7xl mx-auto px-page-margin">
        {/* Page Title & Breadcrumb */}
        <div className="mb-gutter-lg">
          <nav
            aria-label="مسیر صفحه"
            className="flex items-center gap-gutter-xs text-label-sm text-on-surface-muted mb-gutter-xs"
          >
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="hover:text-primary cursor-pointer"
            >
              خانه
            </button>
            <span>/</span>
            <span className="text-primary">فروشگاه محصولات</span>
          </nav>
          <h1 className="font-headline text-headline-lg text-primary">
            فروشگاه دارو و مکمل کبوتر
          </h1>
        </div>

        {/* Filter & Search Bar */}
        <section className="bg-surface rounded-lg border border-outline-subtle shadow-sm p-gutter-lg mb-gutter-xl">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-gutter-md items-end">
            <div className="md:col-span-4">
              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-sm text-primary">جستجو در محصولات</span>
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => onSearchChange(e.target.value)}
                  placeholder="نام محصول یا برند (مثلاً Tricho, Belgica)..."
                  className="w-full rounded border border-outline-subtle bg-surface-container px-gutter-md py-gutter-sm text-body-md text-on-surface focus:bg-surface focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
                />
              </label>
            </div>

            <div className="md:col-span-3">
              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-sm text-primary">دسته‌بندی</span>
                <select
                  value={selectedCategory}
                  onChange={(e) => onCategoryChange(e.target.value as CategoryId)}
                  className="w-full rounded border border-outline-subtle bg-surface-container px-gutter-md py-gutter-sm text-body-md text-on-surface focus:bg-surface focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
                >
                  <option value="all">همه دسته‌بندی‌ها</option>
                  {CATEGORIES.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.title}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <div className="md:col-span-3">
              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-sm text-primary">مرتب‌سازی</span>
                <select
                  value={sortMode}
                  onChange={(e) => onSortChange(e.target.value as SortMode)}
                  className="w-full rounded border border-outline-subtle bg-surface-container px-gutter-md py-gutter-sm text-body-md text-on-surface focus:bg-surface focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
                >
                  <option value="newest">جدیدترین محصولات</option>
                  <option value="popular">محبوب‌ترین محصولات</option>
                  <option value="name">مرتب‌سازی بر اساس نام</option>
                </select>
              </label>
            </div>

            <div className="md:col-span-2 flex items-center gap-gutter-sm pb-gutter-xs">
              <input
                id="only-available"
                type="checkbox"
                checked={onlyAvailable}
                onChange={(e) => onOnlyAvailableChange(e.target.checked)}
                className="rounded border-outline text-primary focus:ring-primary h-4 w-4 cursor-pointer"
              />
              <label
                htmlFor="only-available"
                className="font-label text-label-lg text-on-surface cursor-pointer select-none"
              >
                فقط موجود
              </label>
            </div>
          </div>
        </section>

        {/* Results Count */}
        <div className="flex flex-wrap items-center justify-between gap-gutter-sm mb-gutter-md">
          <p className="font-body text-body-md text-on-surface-muted tabular-nums">
            نمایش {toPersianDigits(filteredProducts.length)} محصول
          </p>
          <span className="font-label text-label-sm text-on-surface-muted">
            استعلام قیمت مستقیم از طریق تلگرام پشتیبانی
          </span>
        </div>

        {/* Product Grid or Empty State */}
        {filteredProducts.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-lg items-stretch">
            {filteredProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onAddToCart={onAddToCart}
                onViewDetails={(id) => onNavigate('product', { productId: id })}
              />
            ))}
          </div>
        ) : (
          <div className="bg-surface rounded-lg border border-outline-subtle p-section text-center flex flex-col items-center gap-gutter-md">
            <span className="inline-flex items-center justify-center rounded-full bg-surface-container text-on-surface-muted p-gutter-lg">
              <span className="material-symbols-outlined text-headline-lg" aria-hidden="true">
                search_off
              </span>
            </span>
            <h2 className="font-headline text-headline-md text-primary">
              محصولی با این مشخصات یافت نشد
            </h2>
            <p className="font-body text-body-md text-on-surface-muted max-w-md">
              عبارت جستجو یا فیلترهای انتخاب‌شده را تغییر دهید، یا برای استعلام موجودی جدید با پشتیبانی تلگرام تماس بگیرید.
            </p>
            <button
              type="button"
              onClick={onResetFilters}
              className="rounded bg-accent text-on-accent px-gutter-lg py-gutter-sm font-label text-label-lg hover:bg-warning-container cursor-pointer"
            >
              نمایش همه محصولات
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
