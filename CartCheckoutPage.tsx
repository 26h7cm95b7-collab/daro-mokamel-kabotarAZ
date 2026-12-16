import React, { useState } from 'react';
import { PRODUCTS } from '../data/products';
import { CartItem, InquirySubmission, PageId } from '../types';
import { buildTelegramInquiryUrl, toPersianDigits } from '../utils/format';
import { SafeImage } from '../components/SafeImage';

interface CartCheckoutPageProps {
  cartItems: CartItem[];
  onUpdateQty: (productId: string, delta: number) => void;
  onRemoveItem: (productId: string) => void;
  onClearCart: () => void;
  onNavigate: (page: PageId, options?: { productId?: string }) => void;
}

export const CartCheckoutPage: React.FC<CartCheckoutPageProps> = ({
  cartItems,
  onUpdateQty,
  onRemoveItem,
  onClearCart,
  onNavigate,
}) => {
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [submittedRecord, setSubmittedRecord] = useState<InquirySubmission | null>(null);

  const resolvedItems = cartItems
    .map((item) => {
      const product = PRODUCTS.find((p) => p.id === item.productId);
      if (!product) return null;
      return { ...item, product };
    })
    .filter((x): x is { productId: string; quantity: number; product: (typeof PRODUCTS)[number] } =>
      Boolean(x)
    );

  const totalQty = resolvedItems.reduce((sum, item) => sum + item.quantity, 0);

  const telegramOrderMessage = resolvedItems.length
    ? `سلام، درخواست استعلام قیمت اقلام زیر را دارم:\n${resolvedItems
        .map(
          (item, idx) =>
            `${toPersianDigits(idx + 1)}. ${item.product.name} (${item.product.brand}) — ${toPersianDigits(item.quantity)} عدد`
        )
        .join('\n')}`
    : 'سلام، درخواست استعلام قیمت محصولات AZ را دارم.';

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (resolvedItems.length === 0) return;

    const record: InquirySubmission = {
      id: `AZ-${Math.floor(1000 + Math.random() * 9000)}`,
      fullName: fullName.trim(),
      phone: phone.trim(),
      address: address.trim(),
      items: resolvedItems.map((item) => ({
        productId: item.product.id,
        name: item.product.name,
        brand: item.product.brand,
        quantity: item.quantity,
      })),
      createdAt: new Date().toLocaleDateString('fa-IR'),
    };

    try {
      const existingRaw = localStorage.getItem('az_pigeon_inquiries_v1');
      const existing = existingRaw ? (JSON.parse(existingRaw) as InquirySubmission[]) : [];
      localStorage.setItem('az_pigeon_inquiries_v1', JSON.stringify([record, ...existing]));
    } catch {
      // Ignore storage errors
    }

    setSubmittedRecord(record);
    setFullName('');
    setPhone('');
    setAddress('');
    onClearCart();
  };

  return (
    <div className="bg-surface-container py-gutter-xl flex-1">
      <div className="max-w-7xl mx-auto px-page-margin">
        <div className="mb-gutter-lg">
          <h1 className="font-headline text-headline-lg text-primary mb-gutter-xs">
            سبد خرید و ثبت درخواست استعلام
          </h1>
          <p className="font-body text-body-md text-on-surface-muted">
            اقلام انتخاب‌شده خود را بررسی کنید و اطلاعات تماس خود را برای دریافت قیمت و هماهنگی ارسال ثبت نمایید.
          </p>
        </div>

        {submittedRecord ? (
          <div className="bg-surface rounded-xl border border-outline-subtle shadow-sm p-gutter-lg lg:p-gutter-xl flex flex-col gap-gutter-md">
            <div className="rounded-lg bg-success-container text-on-success-container p-gutter-md flex items-start gap-gutter-sm">
              <span className="material-symbols-outlined text-title-lg shrink-0" aria-hidden="true">
                check_circle
              </span>
              <div className="flex flex-col gap-gutter-xs">
                <p className="font-title text-title-md">
                  درخواست شما با موفقیت ثبت شد (کد پیگیری: <span className="font-mono" dir="ltr">{submittedRecord.id}</span>)
                </p>
                <p className="font-body text-body-md">
                  همکاران ما در اسرع وقت برای اعلام قیمت و هماهنگی ارسال با شماره {submittedRecord.phone} تماس خواهند گرفت.
                </p>
              </div>
            </div>

            <div className="bg-surface-container rounded-lg p-gutter-md border border-outline-subtle flex flex-col gap-gutter-sm">
              <h2 className="font-title text-title-md text-primary">خلاصه اقلام ثبت‌شده</h2>
              <ul className="flex flex-col gap-gutter-xs font-body text-body-md text-on-surface">
                {submittedRecord.items.map((item) => (
                  <li key={item.productId} className="flex items-center justify-between gap-gutter-md">
                    <span>
                      {item.name} ({item.brand})
                    </span>
                    <span className="font-label text-label-lg text-primary tabular-nums">
                      {toPersianDigits(item.quantity)} عدد
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="flex flex-wrap items-center gap-gutter-md">
              <button
                type="button"
                onClick={() => {
                  setSubmittedRecord(null);
                  onNavigate('shop');
                }}
                className="rounded bg-accent text-on-accent px-gutter-xl py-gutter-sm font-label text-label-lg hover:bg-warning-container cursor-pointer"
              >
                بازگشت به فروشگاه
              </button>
              <a
                href={buildTelegramInquiryUrl(
                  `سلام، درخواست استعلام قیمت با کد پیگیری ${submittedRecord.id} به نام ${submittedRecord.fullName} ثبت شد.`
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-gutter-sm rounded bg-primary text-on-primary px-gutter-lg py-gutter-sm font-label text-label-lg hover:opacity-90"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  send
                </span>
                <span>پیگیری سریع در تلگرام</span>
              </a>
            </div>
          </div>
        ) : resolvedItems.length > 0 ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start">
            {/* Cart Items Column */}
            <section className="lg:col-span-7 flex flex-col gap-gutter-md">
              <div className="bg-surface rounded-xl border border-outline-subtle shadow-sm p-gutter-lg flex flex-col gap-gutter-md">
                <h2 className="font-title text-title-lg text-primary border-b border-outline-subtle pb-gutter-sm">
                  محصولات انتخاب‌شده
                </h2>

                {resolvedItems.map(({ product, quantity }, idx) => (
                  <div
                    key={product.id}
                    className={`flex flex-col sm:flex-row items-center justify-between gap-gutter-md ${
                      idx < resolvedItems.length - 1 ? 'pb-gutter-md border-b border-outline-subtle' : ''
                    }`}
                  >
                    <div className="flex items-center gap-gutter-md w-full sm:w-auto">
                      <button
                        type="button"
                        onClick={() => onNavigate('product', { productId: product.id })}
                        className="shrink-0 cursor-pointer"
                        aria-label={product.name}
                      >
                        <SafeImage
                          src={product.image}
                          alt={product.imageAlt}
                          className="w-20 h-20 object-contain bg-surface-container rounded p-gutter-xs"
                        />
                      </button>

                      <div className="flex flex-col gap-gutter-xs">
                        <h3 className="font-title text-title-md text-primary">
                          <button
                            type="button"
                            onClick={() => onNavigate('product', { productId: product.id })}
                            className="text-right hover:underline cursor-pointer"
                          >
                            {product.name}
                          </button>
                        </h3>
                        <span className="font-label text-label-sm text-on-surface-muted">
                          {product.brand}
                        </span>
                        <a
                          href={buildTelegramInquiryUrl(
                            `سلام، استعلام قیمت محصول «${product.name}» (${toPersianDigits(quantity)} عدد)`
                          )}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex self-start items-center gap-gutter-xs rounded bg-accent text-on-accent px-gutter-sm py-gutter-xs font-label text-label-sm hover:bg-warning-container"
                        >
                          <span>استعلام قیمت</span>
                        </a>
                      </div>
                    </div>

                    <div className="flex items-center gap-gutter-md">
                      <div className="inline-flex items-center rounded border border-outline-subtle bg-surface-container">
                        <button
                          type="button"
                          onClick={() => onUpdateQty(product.id, -1)}
                          aria-label="کاهش تعداد"
                          className="px-gutter-sm py-gutter-xs font-title text-title-md text-primary hover:bg-surface-container-high cursor-pointer"
                        >
                          -
                        </button>
                        <span className="px-gutter-sm py-gutter-xs font-label text-label-lg text-primary tabular-nums">
                          {toPersianDigits(quantity)}
                        </span>
                        <button
                          type="button"
                          onClick={() => onUpdateQty(product.id, 1)}
                          aria-label="افزایش تعداد"
                          className="px-gutter-sm py-gutter-xs font-title text-title-md text-primary hover:bg-surface-container-high cursor-pointer"
                        >
                          +
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => onRemoveItem(product.id)}
                        aria-label={`حذف ${product.name}`}
                        className="inline-flex items-center justify-center rounded bg-error-container text-on-error-container p-gutter-xs hover:opacity-80 cursor-pointer"
                      >
                        <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                          delete
                        </span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Disabled Price Calculation Notice */}
              <div className="bg-warning-container text-on-warning-container rounded-lg p-gutter-md flex items-start gap-gutter-sm">
                <span className="material-symbols-outlined text-title-lg shrink-0" aria-hidden="true">
                  info
                </span>
                <p className="font-body text-body-md">
                  محاسبه جمع کل، هزینه ارسال و درگاه پرداخت آنلاین تا زمان درج قیمت نهایی توسط مدیریت فروشگاه غیرفعال است. پس از ثبت درخواست، قیمت اقلام از طریق پشتیبانی تلگرام یا تماس تلفنی اعلام خواهد شد.
                </p>
              </div>
            </section>

            {/* Checkout / Order Inquiry Form Column */}
            <section className="lg:col-span-5 bg-surface rounded-xl border border-outline-subtle shadow-sm p-gutter-lg flex flex-col gap-gutter-md">
              <h2 className="font-title text-title-lg text-primary border-b border-outline-subtle pb-gutter-sm">
                فرم ثبت درخواست و مشخصات ارسال
              </h2>

              <form onSubmit={handleSubmit} className="flex flex-col gap-gutter-md">
                <label className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-lg text-primary">نام و نام خانوادگی</span>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="مثال: علی رضایی"
                    className="w-full rounded border border-outline-subtle bg-surface-container px-gutter-md py-gutter-sm text-body-md text-on-surface focus:bg-surface focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
                  />
                </label>

                <label className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-lg text-primary">
                    شماره تماس (موبایل یا تلگرام)
                  </span>
                  <input
                    type="tel"
                    required
                    inputMode="numeric"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="۰۹۱۲۰۰۰۰۰۰۰"
                    className="w-full rounded border border-outline-subtle bg-surface-container px-gutter-md py-gutter-sm text-body-md text-on-surface focus:bg-surface focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
                  />
                </label>

                <label className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-lg text-primary">نشانی دقیق ارسال</span>
                  <textarea
                    rows={3}
                    required
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="استان، شهر، خیابان، پلاک و کد پستی..."
                    className="w-full rounded border border-outline-subtle bg-surface-container px-gutter-md py-gutter-sm text-body-md text-on-surface focus:bg-surface focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
                  />
                </label>

                {/* Order Summary (No Prices) */}
                <div className="bg-surface-container rounded-lg p-gutter-md border border-outline-subtle flex flex-col gap-gutter-xs">
                  <span className="font-title text-title-md text-primary">خلاصه درخواست</span>
                  <div className="flex items-center justify-between font-body text-body-md text-on-surface-muted">
                    <span>تعداد کل اقلام:</span>
                    <span className="font-label text-label-lg text-primary tabular-nums">
                      {toPersianDigits(totalQty)} عدد
                    </span>
                  </div>
                  <div className="flex items-center justify-between font-body text-body-md text-on-surface-muted">
                    <span>وضعیت قیمت‌گذاری:</span>
                    <span className="font-label text-label-sm text-primary">
                      تعیین پس از استعلام قیمت
                    </span>
                  </div>
                </div>

                {/* Payment Method Placeholder */}
                <div className="bg-surface-container rounded-lg p-gutter-md border border-outline-subtle flex items-center justify-between gap-gutter-sm">
                  <div className="flex items-center gap-gutter-sm">
                    <span className="material-symbols-outlined text-title-lg text-primary" aria-hidden="true">
                      payments
                    </span>
                    <span className="font-label text-label-lg text-primary">
                      روش پرداخت (آماده اتصال در آینده)
                    </span>
                  </div>
                  <span className="font-label text-label-sm text-on-surface-muted">
                    هماهنگی پس از استعلام
                  </span>
                </div>

                <button
                  type="submit"
                  className="w-full inline-flex items-center justify-center gap-gutter-sm rounded bg-accent text-on-accent px-gutter-lg py-gutter-md shadow-sm hover:bg-warning-container cursor-pointer transition-colors duration-state-change"
                >
                  <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                    check_circle
                  </span>
                  <span className="font-label text-label-lg">ثبت درخواست سفارش و استعلام قیمت</span>
                </button>

                <a
                  href={buildTelegramInquiryUrl(telegramOrderMessage)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center gap-gutter-sm rounded bg-primary text-on-primary px-gutter-lg py-gutter-sm hover:opacity-90 transition-opacity duration-state-change"
                >
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    send
                  </span>
                  <span className="font-label text-label-lg">استعلام قیمت مستقیم در تلگرام</span>
                </a>
              </form>
            </section>
          </div>
        ) : (
          /* Empty Cart State */
          <div className="bg-surface rounded-xl border border-outline-subtle p-section text-center flex flex-col items-center gap-gutter-md">
            <span className="inline-flex items-center justify-center rounded-full bg-surface-container text-on-surface-muted p-gutter-lg">
              <span className="material-symbols-outlined text-headline-lg" aria-hidden="true">
                remove_shopping_cart
              </span>
            </span>
            <h2 className="font-headline text-headline-md text-primary">سبد خرید شما خالی است</h2>
            <p className="font-body text-body-md text-on-surface-muted max-w-md">
              برای انتخاب دارو یا مکمل کبوتر و ثبت استعلام قیمت، وارد صفحه فروشگاه شوید.
            </p>
            <button
              type="button"
              onClick={() => onNavigate('shop')}
              className="rounded bg-accent text-on-accent px-gutter-xl py-gutter-sm font-label text-label-lg hover:bg-warning-container cursor-pointer"
            >
              مشاهده محصولات فروشگاه
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
