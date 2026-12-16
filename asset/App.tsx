import { useEffect, useState } from 'react';
import { ComplianceBar } from './components/ComplianceBar';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { PRODUCTS } from './data/products';
import { AboutSupportPage } from './pages/AboutSupportPage';
import { CartCheckoutPage } from './pages/CartCheckoutPage';
import { HomePage } from './pages/HomePage';
import { ProductDetailsPage } from './pages/ProductDetailsPage';
import { ShopPage, SortMode } from './pages/ShopPage';
import { CartItem, CategoryId, PageId } from './types';

const CART_STORAGE_KEY = 'az_pigeon_cart_v1';

const DEFAULT_CART: CartItem[] = [
  { productId: 'tricho-plus', quantity: 1 },
  { productId: 'probac-1000', quantity: 1 },
];

function loadInitialCart(): CartItem[] {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return DEFAULT_CART;
    const parsed = JSON.parse(raw) as CartItem[];
    if (Array.isArray(parsed)) {
      return parsed.filter(
        (item) =>
          item &&
          typeof item.productId === 'string' &&
          typeof item.quantity === 'number' &&
          item.quantity > 0
      );
    }
  } catch {
    // Ignore storage read errors
  }
  return DEFAULT_CART;
}

export default function App() {
  const [currentPage, setCurrentPage] = useState<PageId>('home');
  const [selectedProductId, setSelectedProductId] = useState<string>(PRODUCTS[0].id);
  const [selectedCategory, setSelectedCategory] = useState<CategoryId>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [sortMode, setSortMode] = useState<SortMode>('newest');
  const [onlyAvailable, setOnlyAvailable] = useState<boolean>(false);
  const [activeAboutTab, setActiveAboutTab] = useState<'about' | 'contact'>('about');
  const [cartItems, setCartItems] = useState<CartItem[]>(loadInitialCart);

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cartItems));
    } catch {
      // Ignore storage write errors
    }
  }, [cartItems]);

  const totalCartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  const navigate = (
    page: PageId,
    options?: { category?: CategoryId; productId?: string; anchor?: string }
  ) => {
    setCurrentPage(page);

    if (options?.category !== undefined) {
      setSelectedCategory(options.category);
    } else if (page === 'shop' && options === undefined) {
      // Preserve current filters when clicking Shop nav link directly
    }

    if (options?.productId) {
      setSelectedProductId(options.productId);
    }

    if (page === 'about') {
      if (options?.anchor === 'contact') {
        setActiveAboutTab('contact');
      } else {
        setActiveAboutTab('about');
      }
    }

    if (options?.anchor) {
      window.setTimeout(() => {
        const el = document.getElementById(options.anchor!);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth' });
        } else {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
      }, 60);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleAddToCart = (productId: string, quantity = 1) => {
    setCartItems((prev) => {
      const existing = prev.find((item) => item.productId === productId);
      if (existing) {
        return prev.map((item) =>
          item.productId === productId
            ? { ...item, quantity: item.quantity + quantity }
            : item
        );
      }
      return [...prev, { productId, quantity }];
    });
  };

  const handleUpdateQty = (productId: string, delta: number) => {
    setCartItems((prev) =>
      prev
        .map((item) =>
          item.productId === productId
            ? { ...item, quantity: Math.max(1, item.quantity + delta) }
            : item
        )
    );
  };

  const handleRemoveItem = (productId: string) => {
    setCartItems((prev) => prev.filter((item) => item.productId !== productId));
  };

  const handleClearCart = () => {
    setCartItems([]);
  };

  const handleHeaderSearchChange = (value: string) => {
    setSearchQuery(value);
  };

  const handleHeaderSearchSubmit = (value: string) => {
    setSearchQuery(value);
    navigate('shop');
  };

  const handleResetFilters = () => {
    setSearchQuery('');
    setSelectedCategory('all');
    setOnlyAvailable(false);
    setSortMode('newest');
  };

  const handleSupportClick = () => {
    if (currentPage === 'home') {
      document.getElementById('inquiry-support')?.scrollIntoView({ behavior: 'smooth' });
    } else if (currentPage === 'product') {
      document.getElementById('inquiry-section')?.scrollIntoView({ behavior: 'smooth' });
    } else {
      navigate('about', { anchor: 'contact' });
    }
  };

  const activeProduct =
    PRODUCTS.find((p) => p.id === selectedProductId) ?? PRODUCTS[0];

  return (
    <div className="min-h-screen flex flex-col bg-surface text-on-surface font-body">
      {currentPage !== 'about' && (
        <ComplianceBar
          variant={currentPage === 'cart' ? 'cart' : 'default'}
          onSupportClick={handleSupportClick}
        />
      )}

      <Header
        currentPage={currentPage}
        activeAboutTab={activeAboutTab}
        cartCount={totalCartCount}
        searchQuery={searchQuery}
        onSearchChange={handleHeaderSearchChange}
        onSearchSubmit={handleHeaderSearchSubmit}
        onNavigate={navigate}
        showSearch={currentPage === 'home' || currentPage === 'shop' || currentPage === 'product'}
      />

      <main className="flex-1 flex flex-col">
        {currentPage === 'home' && (
          <HomePage
            onNavigate={navigate}
            onAddToCart={(id) => handleAddToCart(id, 1)}
          />
        )}

        {currentPage === 'shop' && (
          <ShopPage
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            selectedCategory={selectedCategory}
            onCategoryChange={setSelectedCategory}
            sortMode={sortMode}
            onSortChange={setSortMode}
            onlyAvailable={onlyAvailable}
            onOnlyAvailableChange={setOnlyAvailable}
            onResetFilters={handleResetFilters}
            onNavigate={navigate}
            onAddToCart={(id) => handleAddToCart(id, 1)}
          />
        )}

        {currentPage === 'product' && (
          <ProductDetailsPage
            key={activeProduct.id}
            product={activeProduct}
            onNavigate={navigate}
            onAddToCart={handleAddToCart}
          />
        )}

        {currentPage === 'cart' && (
          <CartCheckoutPage
            cartItems={cartItems}
            onUpdateQty={handleUpdateQty}
            onRemoveItem={handleRemoveItem}
            onClearCart={handleClearCart}
            onNavigate={navigate}
          />
        )}

        {currentPage === 'about' && <AboutSupportPage />}
      </main>

      <Footer
        variant={currentPage === 'cart' || currentPage === 'about' ? 'compact' : 'full'}
        onNavigate={navigate}
      />
    </div>
  );
}
