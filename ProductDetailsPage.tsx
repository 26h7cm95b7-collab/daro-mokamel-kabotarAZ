import React, { useState } from 'react';
import { PageId, Product } from '../types';
import { buildTelegramInquiryUrl, toPersianDigits } from '../utils/format';
import { SafeImage } from '../components/SafeImage';

interface ProductDetailsPageProps {
  product: Product;
  onNavigate: (page: PageId) => void;
  onAddToCart: (productId: string, quantity: number) => void;
}

type DetailTab = 'desc' | 'ing' | 'mfg';

export const ProductDetailsPage: React.FC<ProductDetailsPageProps> = ({
  product,
  onNavigate,
  onAddToCart,
}) => {
  const [qty, setQty] = useState(1);
  const [activeTab, setActiveTab] = useState<DetailTab>('desc');
  const [addedFeedback, setAddedFeedback] = useState(false);

  const handleAddToCart = () => {
    if (!product.available) return;
    onAddToCart(product.id, qty);
    setAddedFeedback(true);
    window.setTimeout(() => setAddedFeedback(false), 1800);
  };

  const telegramHref = buildTelegramInquiryUrl(
    `سلام، لطفاً قیمت روز و موجودی محصول «${product.shortName}» به تعداد ${toPersianDigits(qty)} عدد را اعلام بفرمایید.`
  );

  return (
    <div className="bg-surface-container py-gutter-xl flex-1">
      <div className="max-w-7xl mx-auto px-page-margin">
        {/* Breadcrumb */}
        <nav
          aria-label="مسیر صفحه"
          className="flex flex-wrap items-center gap-gutter-xs text-label-sm text-on-surface-muted mb-gutter-lg"
        >
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="hover:text-primary cursor-pointer"
          >
            خانه
          </button>
          <span>/</span>
          <button
            type="button"
            onClick={() => onNavigate('shop')}
            className="hover:text-primary cursor-pointer"
          >
            فروشگاه
          </button>
          <span>/</span>
          <span className="text-primary">{product.name}</span>
        </nav>

        {/* Product Main Card */}
        <section className="bg-surface rounded-xl border border-outline-subtle shadow-sm p-gutter-lg lg:p-gutter-xl mb-gutter-xl">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start">
            {/* Large Product Image */}
            <div className="lg:col-span-5 bg-surface-container rounded-lg p-gutter-lg flex items-center justify-center aspect-square">
              <SafeImage
                src={product.image}
                alt={product.imageAlt}
                className="w-full h-full object-contain rounded"
              />
            </div>

            {/* Product Info (NO PRICES) */}
            <div className="lg:col-span-7 flex flex-col gap-gutter-md">
              <div className="flex flex-wrap items-center gap-gutter-sm">
                <span
                  className={`inline-flex items-center rounded-full px-gutter-md py-gutter-xs font-label text-label-sm ${
                    product.available
                      ? 'bg-success-container text-on-success-container'
                      : 'bg-error-container text-on-error-container'
                  }`}
                >
                  {product.available ? 'موجود در انبار' : 'ناموجود در انبار'}
                </span>
                {product.requiresComplianceBadge && (
                  <span className="inline-flex items-center rounded-full bg-warning-container text-on-warning-container px-gutter-md py-gutter-xs font-label text-label-sm">
                    عرضه ویژه خریداران مجاز قانونی
                  </span>
                )}
              </div>

              <h1 className="font-headline text-headline-lg text-primary">{product.shortName}</h1>

              <p className="font-body text-body-lg text-on-surface-muted">{product.summary}</p>

              {/* Verified Metadata Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md bg-surface-container rounded-lg p-gutter-md border border-outline-subtle">
                <div className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-sm text-on-surface-muted">برند</span>
                  <span className="font-title text-title-md text-primary">{product.brand}</span>
                </div>
                <div className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-sm text-on-surface-muted">اندازه بسته‌بندی</span>
                  <span className="font-title text-title-md text-primary">{product.packSize}</span>
                </div>
                <div className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-sm text-on-surface-muted">شرکت تولیدکننده</span>
                  <span className="font-title text-title-md text-primary">{product.manufacturer}</span>
                </div>
                <div className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-sm text-on-surface-muted">
                    شماره ثبت / مجوز (قابل ویرایش)
                  </span>
                  <span className="font-mono text-mono-sm text-primary" dir="auto">
                    {product.registrationCode}
                  </span>
                </div>
              </div>

              {/* Quantity & Actions (Price replaced with استعلام قیمت) */}
              <div className="flex flex-col gap-gutter-md pt-gutter-sm border-t border-outline-subtle">
                <div className="flex flex-wrap items-center gap-gutter-md">
                  <span className="font-label text-label-lg text-primary">تعداد:</span>
                  <div className="inline-flex items-center rounded border border-outline-subtle bg-surface-container">
                    <button
                      type="button"
                      onClick={() => setQty((prev) => (prev > 1 ? prev - 1 : 1))}
                      aria-label="کاهش تعداد"
                      className="px-gutter-md py-gutter-xs font-title text-title-md text-primary hover:bg-surface-container-high cursor-pointer"
                    >
                      -
                    </button>
                    <span className="px-gutter-md py-gutter-xs font-label text-label-lg text-primary tabular-nums">
                      {toPersianDigits(qty)}
                    </span>
                    <button
                      type="button"
                      onClick={() => setQty((prev) => prev + 1)}
                      aria-label="افزایش تعداد"
                      className="px-gutter-md py-gutter-xs font-title text-title-md text-primary hover:bg-surface-container-high cursor-pointer"
                    >
                      +
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
                  <a
                    href="#inquiry-section"
                    className="inline-flex items-center justify-center gap-gutter-sm rounded bg-accent text-on-accent px-gutter-lg py-gutter-md shadow-sm transition-colors duration-state-change hover:bg-warning-container"
                  >
                    <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                      chat
                    </span>
                    <span className="font-label text-label-lg">استعلام قیمت</span>
                  </a>

                  {product.available ? (
                    <button
                      type="button"
                      onClick={handleAddToCart}
                      className={`inline-flex items-center justify-center gap-gutter-sm rounded px-gutter-lg py-gutter-md shadow-sm transition-all duration-state-change cursor-pointer ${
                        addedFeedback
                          ? 'bg-success text-on-success'
                          : 'bg-primary text-on-primary hover:opacity-90'
                      }`}
                    >
                      <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                        {addedFeedback ? 'check' : 'add_shopping_cart'}
                      </span>
                      <span className="font-label text-label-lg">
                        {addedFeedback ? 'به سبد خرید اضافه شد' : 'افزودن به سبد خرید'}
                      </span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled
                      className="inline-flex items-center justify-center gap-gutter-sm rounded bg-primary text-on-primary px-gutter-lg py-gutter-md opacity-50 cursor-not-allowed"
                    >
                      <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                        inventory_2
                      </span>
                      <span className="font-label text-label-lg">ناموجود</span>
                    </button>
                  )}
                </div>

                {addedFeedback && (
                  <div className="flex items-center justify-between rounded-lg bg-success-container text-on-success-container px-gutter-md py-gutter-sm">
                    <span className="font-body text-body-md">
                      {toPersianDigits(qty)} عدد از این محصول به سبد استعلام شما اضافه شد.
                    </span>
                    <button
                      type="button"
                      onClick={() => onNavigate('cart')}
                      className="font-label text-label-lg underline cursor-pointer shrink-0"
                    >
                      مشاهده سبد خرید
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* Tabs: Manufacturer Info, Ingredients, Compliance */}
        <section className="bg-surface rounded-xl border border-outline-subtle shadow-sm p-gutter-lg lg:p-gutter-xl mb-gutter-xl">
          <div role="tablist" aria-label="جزئیات فنی محصول" className="flex flex-wrap gap-gutter-sm border-b border-outline-subtle pb-gutter-sm mb-gutter-md">
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'desc'}
              onClick={() => setActiveTab('desc')}
              className={`rounded px-gutter-md py-gutter-sm font-label text-label-lg cursor-pointer transition-colors duration-state-change ${
                activeTab === 'desc'
                  ? 'bg-accent text-on-accent'
                  : 'bg-surface-container text-on-surface-muted hover:bg-surface-container-high'
              }`}
            >
              توضیحات تاییدشده
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'ing'}
              onClick={() => setActiveTab('ing')}
              className={`rounded px-gutter-md py-gutter-sm font-label text-label-lg cursor-pointer transition-colors duration-state-change ${
                activeTab === 'ing'
                  ? 'bg-accent text-on-accent'
                  : 'bg-surface-container text-on-surface-muted hover:bg-surface-container-high'
              }`}
            >
              ترکیبات و مجوز
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'mfg'}
              onClick={() => setActiveTab('mfg')}
              className={`rounded px-gutter-md py-gutter-sm font-label text-label-lg cursor-pointer transition-colors duration-state-change ${
                activeTab === 'mfg'
                  ? 'bg-accent text-on-accent'
                  : 'bg-surface-container text-on-surface-muted hover:bg-surface-container-high'
              }`}
            >
              اطلاعات سازنده و ضوابط
            </button>
          </div>

          {activeTab === 'desc' && (
            <div role="tabpanel" className="bg-surface-container rounded-md p-gutter-lg">
              <p className="font-body text-body-md text-on-surface leading-relaxed">
                {product.description}
              </p>
            </div>
          )}

          {activeTab === 'ing' && (
            <div role="tabpanel" className="bg-surface-container rounded-md p-gutter-lg">
              <ul className="flex flex-col gap-gutter-sm font-body text-body-md text-on-surface">
                {product.ingredients.map((line, index) => (
                  <li key={index}>• {line}</li>
                ))}
              </ul>
            </div>
          )}

          {activeTab === 'mfg' && (
            <div role="tabpanel" className="bg-surface-container rounded-md p-gutter-lg">
              <p className="font-body text-body-md text-on-surface leading-relaxed">
                {product.complianceNote}
              </p>
            </div>
          )}
        </section>

        {/* Price Inquiry Section */}
        <section
          id="inquiry-section"
          className="bg-accent text-on-accent rounded-xl p-gutter-lg lg:p-gutter-xl flex flex-col lg:flex-row items-center justify-between gap-gutter-lg"
        >
          <div className="flex flex-col gap-gutter-xs">
            <h2 className="font-headline text-headline-md text-on-accent">
              استعلام قیمت این محصول
            </h2>
            <p className="font-body text-body-md text-on-accent">
              قیمت روز محصولات پس از بررسی موجودی انبار از طریق پشتیبانی تلگرام AZ | دارو و مکمل کبوتر اعلام می‌شود.
            </p>
          </div>

          <a
            href={telegramHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-gutter-sm rounded bg-primary text-on-primary px-gutter-xl py-gutter-md shadow-sm hover:opacity-90 shrink-0"
          >
            <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
              send
            </span>
            <span className="font-label text-label-lg">ارسال پیام استعلام قیمت در تلگرام</span>
          </a>
        </section>
      </div>
    </div>
  );
};
