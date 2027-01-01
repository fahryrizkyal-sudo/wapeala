import { useState, useRef, useEffect, useMemo } from 'react';
import { X, Plus, Minus, ShoppingBag, Search, ChevronRight } from 'lucide-react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import { auth, googleProvider } from './firebase';

interface Product {
  id: string;
  name: string;
  category: string;
  price: number;
  soldOut?: boolean;
  sizes: string[];
  image: string;
}

interface CartLine {
  key: string;
  product: Product;
  size: string;
  qty: number;
}

const SIZES = ['XXS', 'XS', 'S', 'M', 'L', 'XL', 'XXL'];

const SHOP_CATEGORIES = [
  'JAKET WINDBREAKER',
  'BASELAYER / JERSEY',
  'BUFF',
  'KAOS',
  'CANGKIR',
  'KALENDER DINDING',
  'KALENDER MEJA',
  'POLO SHIRT',
  'STIKER PER DIVISI',
  'SLAYER',
  'TUMBLER',
  'PAYUNG',
  'KOREK ZIPPO',
  'KEYCHAIN',
  'TOTEBAG',
  'TOPI',
  'POUCH BAG',
  'PAPER BAG',
  'E-MONEY',
  'BUKU AGENDA / NOTES BOOK',
  'LANYARD',
  'ID CARD',
  'PULPEN / BOLPOIN',
  'GELAS KACA',
  'TOPI RIMBA',
  'VEST',
] as const;

const ONE_SIZE_CATEGORIES = new Set<string>([
  'BUFF',
  'CANGKIR',
  'KALENDER DINDING',
  'KALENDER MEJA',
  'STIKER PER DIVISI',
  'SLAYER',
  'TUMBLER',
  'PAYUNG',
  'KOREK ZIPPO',
  'KEYCHAIN',
  'TOTEBAG',
  'TOPI',
  'POUCH BAG',
  'PAPER BAG',
  'E-MONEY',
  'BUKU AGENDA / NOTES BOOK',
  'LANYARD',
  'ID CARD',
  'PULPEN / BOLPOIN',
  'GELAS KACA',
  'TOPI RIMBA',
]);

const CATEGORY_IMAGE_OVERRIDES: Record<string, string> = {
  'kaos-1': '/merch/kaos-01.jpg',
  'polo-shirt-1': '/merch/kaos-01.jpg',
};

const WAPEALA_LOGO_SRC = '/wapeala-logo.jpeg';

function slugify(text: string) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

function makeSampleSvg(label: string, variant: number, bg: string) {
  const accent = variant % 2 === 0 ? '#1d1d1f' : '#b94e3a';
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="800" viewBox="0 0 800 800">
    <rect width="800" height="800" fill="${bg}"/>
    <circle cx="400" cy="360" r="150" fill="${accent}" fill-opacity="0.06"/>
    <text x="400" y="365" text-anchor="middle" font-family="Arial, sans-serif" font-size="26" font-weight="600" fill="#1d1d1f" letter-spacing="3">${label.replace(/&/g, '&amp;')}</text>
    <text x="400" y="410" text-anchor="middle" font-family="Arial, sans-serif" font-size="16" fill="#6e6e73" letter-spacing="2">SERIES #0${variant}</text>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

const PRODUCTS: Product[] = SHOP_CATEGORIES.flatMap((category, catIdx) => {
  const sizes = ONE_SIZE_CATEGORIES.has(category) ? ['UNIQUE'] : SIZES;
  const basePrice = 45 + (catIdx % 6) * 20;

  return [1, 2, 3, 4].map((num) => {
    const id = `${slugify(category)}-${num}`;
    return {
      id,
      name:
        id === 'polo-shirt-1' || id === 'kaos-1'
          ? 'RUGBY POLO STRIPE NAVY'
          : `${category} 0${num}`,
      category,
      price: basePrice + (num - 1) * 10,
      soldOut: num === 4 && catIdx % 3 === 0,
      sizes,
      image: CATEGORY_IMAGE_OVERRIDES[id] ?? makeSampleSvg(category, num, '#f5f5f7'),
    };
  });
});

function formatEuro(amount: number) {
  return `${amount.toFixed(2).replace('.', ',')} €`;
}

export function App() {
  const [selectedSizes, setSelectedSizes] = useState<Record<string, string>>({});
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [allCatOpen, setAllCatOpen] = useState(false);

  const [bag, setBag] = useState<CartLine[]>([]);
  const [bagOpen, setBagOpen] = useState(false);
  const [previewProduct, setPreviewProduct] = useState<Product | null>(null);

  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(false);
  const [checkoutLoading, setCheckoutLoading] = useState(false);

  const shopRef = useRef<HTMLElement | null>(null);
  const contactRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!auth) return;
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
    });
    return () => unsubscribe();
  }, []);

  const handleGoogleLogin = async () => {
    if (!auth) {
      alert('Konfigurasi Firebase Auth belum siap.');
      return;
    }
    try {
      setAuthLoading(true);
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      console.error('Google login gagal:', err);
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = async () => {
    if (!auth) return;
    try {
      setAuthLoading(true);
      await signOut(auth);
    } finally {
      setAuthLoading(false);
    }
  };

  const handleSelectSize = (productId: string, size: string) => {
    setSelectedSizes((prev) => ({ ...prev, [productId]: size }));
  };

  const handleAddToCart = (product: Product) => {
    if (product.soldOut) return;
    const size = selectedSizes[product.id] || product.sizes[0];
    const key = `${product.id}-${size}`;
    setBag((prev) => {
      const existing = prev.find((item) => item.key === key);
      if (existing) {
        return prev.map((item) =>
          item.key === key ? { ...item, qty: item.qty + 1 } : item
        );
      }
      return [...prev, { key, product, size, qty: 1 }];
    });
    setPreviewProduct(null);
    setBagOpen(true);
  };

  const handleQtyChange = (key: string, delta: number) => {
    setBag((prev) =>
      prev
        .map((item) =>
          item.key === key ? { ...item, qty: item.qty + delta } : item
        )
        .filter((item) => item.qty > 0)
    );
  };

  const bagCount = bag.reduce((sum, item) => sum + item.qty, 0);
  const bagSubtotal = bag.reduce(
    (sum, item) => sum + item.product.price * item.qty,
    0
  );

  const handleCheckout = async () => {
    if (!user || !user.email) {
      alert('Silakan LOGIN GOOGLE terlebih dahulu agar nota bisa dikirim ke email kamu.');
      return;
    }
    if (bag.length === 0) return;

    try {
      setCheckoutLoading(true);
      const orderId = `WPL-${Date.now().toString().slice(-6)}`;
      const orderDate = new Date().toLocaleDateString('id-ID', {
        day: '2-digit',
        month: 'long',
        year: 'numeric',
      });

      const response = await fetch('/api/send-receipt', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          toEmail: user.email,
          notaNo: orderId,
          tanggal: orderDate,
          kepada: user.displayName ?? user.email,
          items: bag.map((line) => ({
            qty: line.qty,
            nama: `${line.product.name} (${line.size})`,
            harga: formatEuro(line.product.price),
            jumlah: formatEuro(line.product.price * line.qty),
          })),
          total: formatEuro(bagSubtotal),
        }),
      });

      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(data?.error || 'Endpoint /api/send-receipt gagal');
      }

      alert(`Pesanan ${orderId} berhasil! File nota .docx sudah dikirim ke ${user.email}`);
      setBag([]);
      setBagOpen(false);
    } catch (err) {
      console.error('Gagal kirim nota:', err);
      const message = err instanceof Error ? err.message : 'Gagal mengirim nota ke email.';
      alert(`Pesanan gagal diproses: ${message}`);
    } finally {
      setCheckoutLoading(false);
    }
  };

  const featuredProducts = useMemo(() => {
    const picks = ['kaos-1', 'polo-shirt-1', 'jaket-windbreaker-1', 'totebag-1'];
    return PRODUCTS.filter((p) => picks.includes(p.id));
  }, []);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return PRODUCTS.filter((p) => {
      const matchCat = selectedCategory ? p.category === selectedCategory : true;
      const matchQuery = q
        ? p.name.toLowerCase().includes(q) || p.category.toLowerCase().includes(q)
        : true;
      return matchCat && matchQuery;
    });
  }, [selectedCategory, searchQuery]);

  const jumpToCategory = (category: string | null) => {
    setSelectedCategory(category);
    setAllCatOpen(false);
    shopRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const renderProductCard = (product: Product) => {
    const activeSize = selectedSizes[product.id] || product.sizes[0];
    return (
      <article
        key={product.id}
        className="group bg-[#ffffff] rounded-2xl border border-[#e5e5e7] p-4 flex flex-col justify-between transition-all duration-200 hover:shadow-md hover:border-[#d2d2d7]"
      >
        <div>
          <button
            type="button"
            onClick={() => setPreviewProduct(product)}
            className="relative aspect-square w-full rounded-xl bg-[#f5f5f7] overflow-hidden flex items-center justify-center cursor-pointer"
          >
            <img
              src={product.image}
              alt={product.name}
              className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
            />
            {product.soldOut && (
              <span className="absolute top-3 left-3 rounded-full bg-[#1d1d1f]/85 text-white px-3 py-1 text-[10px] font-medium uppercase tracking-wider">
                Habis
              </span>
            )}
          </button>

          <p className="mt-3 text-[11px] font-medium text-[#6e6e73] uppercase tracking-wider">
            {product.category}
          </p>
          <button
            type="button"
            onClick={() => setPreviewProduct(product)}
            className="mt-1 text-left text-[15px] font-semibold text-[#1d1d1f] leading-snug hover:text-[#b94e3a] transition-colors cursor-pointer"
          >
            {product.name}
          </button>

          <div className="mt-3 flex flex-wrap gap-1.5">
            {product.sizes.map((size) => {
              const isSelected = activeSize === size;
              return (
                <button
                  type="button"
                  key={size}
                  onClick={() => handleSelectSize(product.id, size)}
                  className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-[#1d1d1f] text-white'
                      : 'bg-[#f5f5f7] text-[#1d1d1f] hover:bg-[#e5e5e7]'
                  }`}
                >
                  {size}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-4 pt-3 border-t border-[#f0f0f2] flex items-center justify-between gap-2">
          <span className="text-[15px] font-semibold text-[#1d1d1f]">
            {formatEuro(product.price)}
          </span>
          <button
            type="button"
            disabled={product.soldOut}
            onClick={() => handleAddToCart(product)}
            className={`rounded-full px-4 py-1.5 text-[12px] font-medium transition-colors ${
              product.soldOut
                ? 'bg-[#f5f5f7] text-[#86868b] cursor-not-allowed'
                : 'bg-[#1d1d1f] text-white hover:bg-[#3a3a3c] cursor-pointer'
            }`}
          >
            {product.soldOut ? 'Habis' : 'Beli'}
          </button>
        </div>
      </article>
    );
  };

  return (
    <div className="min-h-screen bg-[#ffffff] text-[#1d1d1f] flex flex-col">
      <div className="w-full bg-[#1d1d1f] text-white text-center py-2 px-4 text-[12px] tracking-wide">
        WAPEALA Merchandise 2027 — Pemesanan resmi langsung dengan nota otomatis (.docx)
      </div>

      <header className="sticky top-0 z-30 w-full bg-white/90 backdrop-blur-md border-b border-[#e5e5e7]">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <a
            href="#"
            onClick={(e) => {
              e.preventDefault();
              setSelectedCategory(null);
              setSearchQuery('');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="flex items-center gap-2.5 shrink-0 cursor-pointer"
          >
            <span className="w-9 h-9 rounded-full overflow-hidden border border-[#d2d2d7] bg-white flex items-center justify-center">
              <img
                src={WAPEALA_LOGO_SRC}
                alt="WAPEALA Merchandise"
                className="w-full h-full object-cover scale-125"
              />
            </span>
            <span className="hidden sm:inline text-[15px] font-semibold tracking-tight text-[#1d1d1f]">
              WAPEALA Store
            </span>
          </a>

          <div className="flex-1 max-w-md hidden md:flex items-center gap-2 bg-[#f5f5f7] rounded-full px-4 py-1.5 border border-transparent focus-within:border-[#d2d2d7] focus-within:bg-white transition-colors">
            <Search className="w-4 h-4 text-[#86868b] shrink-0" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari kaos, jaket, lanyard, tumbler..."
              className="w-full bg-transparent text-[13px] text-[#1d1d1f] placeholder:text-[#86868b] outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="text-[#86868b] hover:text-[#1d1d1f] cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setAllCatOpen((v) => !v)}
              className="hidden lg:inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-[13px] font-medium text-[#1d1d1f] hover:bg-[#f5f5f7] transition-colors cursor-pointer"
            >
              Kategori
            </button>

            {user ? (
              <div className="flex items-center gap-2">
                <span className="hidden sm:inline text-[12px] font-medium text-[#6e6e73] max-w-[140px] truncate">
                  {user.displayName ?? user.email}
                </span>
                <button
                  type="button"
                  disabled={authLoading}
                  onClick={handleLogout}
                  className="rounded-full border border-[#d2d2d7] px-3.5 py-1.5 text-[12px] font-medium text-[#1d1d1f] hover:bg-[#f5f5f7] transition-colors cursor-pointer"
                >
                  {authLoading ? '...' : 'Logout'}
                </button>
              </div>
            ) : (
              <button
                type="button"
                disabled={authLoading}
                onClick={handleGoogleLogin}
                className="rounded-full border border-[#1d1d1f] px-3.5 py-1.5 text-[12px] font-medium text-[#1d1d1f] hover:bg-[#1d1d1f] hover:text-white transition-colors cursor-pointer"
              >
                {authLoading ? '...' : 'Login Google'}
              </button>
            )}

            <button
              type="button"
              onClick={() => setBagOpen(true)}
              aria-label="Keranjang belanja"
              className="relative inline-flex items-center justify-center w-9 h-9 rounded-full bg-[#f5f5f7] hover:bg-[#e5e5e7] text-[#1d1d1f] transition-colors cursor-pointer"
            >
              <ShoppingBag className="w-4 h-4 stroke-[1.75]" />
              {bagCount > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#b94e3a] text-white text-[10px] font-semibold flex items-center justify-center">
                  {bagCount}
                </span>
              )}
            </button>
          </div>
        </div>

        {allCatOpen && (
          <div className="w-full bg-white border-t border-[#e5e5e7] shadow-lg">
            <div className="max-w-[1280px] mx-auto px-6 py-6">
              <div className="flex items-center justify-between mb-4">
                <span className="text-[12px] font-semibold text-[#6e6e73] uppercase tracking-wider">
                  Semua Kategori ({SHOP_CATEGORIES.length})
                </span>
                <button
                  type="button"
                  onClick={() => jumpToCategory(null)}
                  className="text-[12px] font-medium text-[#b94e3a] hover:underline cursor-pointer"
                >
                  Tampilkan semua
                </button>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2">
                {SHOP_CATEGORIES.map((category) => (
                  <button
                    type="button"
                    key={category}
                    onClick={() => jumpToCategory(category)}
                    className={`text-left text-[12px] rounded-lg px-2.5 py-1.5 transition-colors cursor-pointer ${
                      selectedCategory === category
                        ? 'bg-[#1d1d1f] text-white'
                        : 'text-[#1d1d1f] hover:bg-[#f5f5f7]'
                    }`}
                  >
                    {category}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </header>

      <div className="md:hidden px-4 py-2.5 bg-white border-b border-[#e5e5e7]">
        <div className="flex items-center gap-2 bg-[#f5f5f7] rounded-full px-4 py-2">
          <Search className="w-4 h-4 text-[#86868b]" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari merchandise WAPEALA..."
            className="w-full bg-transparent text-[13px] outline-none"
          />
        </div>
      </div>

      <section className="w-full bg-[#f5f5f7] border-b border-[#e5e5e7]">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-12 md:py-16 grid grid-cols-1 md:grid-cols-2 gap-10 items-center">
          <div className="flex flex-col items-start text-left">
            <div className="w-16 h-16 rounded-full overflow-hidden border border-[#d2d2d7] bg-white flex items-center justify-center mb-5 shadow-xs">
              <img
                src={WAPEALA_LOGO_SRC}
                alt="WAPEALA Merchandise"
                className="w-full h-full object-cover scale-125"
              />
            </div>
            <p className="text-[12px] font-semibold uppercase tracking-[0.14em] text-[#b94e3a]">
              Koleksi Resmi 2027
            </p>
            <h1 className="mt-2 text-[36px] sm:text-[48px] font-bold tracking-tight text-[#1d1d1f] leading-[1.08]">
              WAPEALA Merchandise.
            </h1>
            <p className="mt-3 text-[16px] text-[#6e6e73] max-w-md leading-relaxed">
              Perlengkapan dan apparel resmi. Pilih produk, masuk keranjang, dan terima nota .docx otomatis di emailmu.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => shopRef.current?.scrollIntoView({ behavior: 'smooth' })}
                className="rounded-full bg-[#1d1d1f] text-white px-6 py-2.5 text-[14px] font-medium hover:bg-[#3a3a3c] transition-colors cursor-pointer"
              >
                Belanja Sekarang
              </button>
              <button
                type="button"
                onClick={() => contactRef.current?.scrollIntoView({ behavior: 'smooth' })}
                className="inline-flex items-center gap-1 rounded-full border border-[#1d1d1f] text-[#1d1d1f] px-5 py-2.5 text-[14px] font-medium hover:bg-white transition-colors cursor-pointer"
              >
                Hubungi Desk <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="flex justify-center md:justify-end">
            <div className="w-full max-w-md aspect-square rounded-3xl bg-white border border-[#e5e5e7] overflow-hidden shadow-xs">
              <img
                src="/merch/kaos-01.jpg"
                alt="WAPEALA Featured Merch"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      <section className="w-full bg-white border-b border-[#e5e5e7]">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-5">
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            <button
              type="button"
              onClick={() => jumpToCategory(null)}
              className={`shrink-0 rounded-full px-4 py-2 text-[12px] font-medium transition-colors cursor-pointer ${
                selectedCategory === null
                  ? 'bg-[#1d1d1f] text-white'
                  : 'bg-[#f5f5f7] text-[#1d1d1f] hover:bg-[#e5e5e7]'
              }`}
            >
              Semua ({PRODUCTS.length})
            </button>
            {SHOP_CATEGORIES.map((category) => (
              <button
                type="button"
                key={category}
                onClick={() => jumpToCategory(category)}
                className={`shrink-0 rounded-full px-4 py-2 text-[12px] font-medium transition-colors cursor-pointer ${
                  selectedCategory === category
                    ? 'bg-[#1d1d1f] text-white'
                    : 'bg-[#f5f5f7] text-[#1d1d1f] hover:bg-[#e5e5e7]'
                }`}
              >
                {category}
              </button>
            ))}
          </div>
        </div>
      </section>

      {!selectedCategory && !searchQuery && (
        <section className="max-w-[1280px] w-full mx-auto px-4 sm:px-6 pt-12">
          <div className="flex items-end justify-between mb-6">
            <div>
              <h2 className="text-[24px] sm:text-[28px] font-bold tracking-tight text-[#1d1d1f]">
                Pilihan Teratas
              </h2>
              <p className="text-[14px] text-[#6e6e73] mt-0.5">
                Koleksi favorit yang paling sering dipesan.
              </p>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {featuredProducts.map(renderProductCard)}
          </div>
        </section>
      )}

      <section
        ref={shopRef}
        className="max-w-[1280px] w-full mx-auto px-4 sm:px-6 py-12 scroll-mt-20"
      >
        <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
          <div>
            <h2 className="text-[24px] sm:text-[28px] font-bold tracking-tight text-[#1d1d1f]">
              {selectedCategory ?? (searchQuery ? `Hasil "${searchQuery}"` : 'Semua Produk')}
            </h2>
            <p className="text-[14px] text-[#6e6e73] mt-0.5">
              Menampilkan {filteredProducts.length} produk
            </p>
          </div>
          {(selectedCategory || searchQuery) && (
            <button
              type="button"
              onClick={() => {
                setSelectedCategory(null);
                setSearchQuery('');
              }}
              className="rounded-full border border-[#d2d2d7] px-4 py-1.5 text-[12px] font-medium text-[#1d1d1f] hover:bg-[#f5f5f7] cursor-pointer"
            >
              Reset Filter
            </button>
          )}
        </div>

        {filteredProducts.length === 0 ? (
          <div className="rounded-2xl bg-[#f5f5f7] py-16 text-center">
            <p className="text-[15px] text-[#6e6e73]">
              Produk tidak ditemukan. Coba kata kunci atau kategori lain.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {filteredProducts.map(renderProductCard)}
          </div>
        )}
      </section>

      <section
        ref={contactRef}
        className="w-full bg-[#f5f5f7] border-t border-[#e5e5e7] py-12 px-4 sm:px-6 mt-auto"
      >
        <div className="max-w-[1280px] mx-auto flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <h3 className="text-[20px] font-bold text-[#1d1d1f]">
              WAPEALA Merchandise Desk
            </h3>
            <p className="mt-1 text-[14px] text-[#6e6e73]">
              Pemesanan koleksi, rekap divisi, dan konfirmasi pengiriman.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <a
              href="mailto:wapeala@example.com"
              className="rounded-full border border-[#1d1d1f] px-5 py-2 text-[13px] font-medium text-[#1d1d1f] hover:bg-white transition-colors"
            >
              Email
            </a>
            <a
              href="https://wa.me/"
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-full bg-[#1d1d1f] px-5 py-2 text-[13px] font-medium text-white hover:bg-[#3a3a3c] transition-colors"
            >
              WhatsApp
            </a>
          </div>
        </div>
      </section>

      <footer className="w-full bg-white border-t border-[#e5e5e7] px-4 sm:px-6 py-5">
        <div className="max-w-[1280px] mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-[12px] text-[#86868b]">
          <span>© 2027 WAPEALA Merchandise. All rights reserved.</span>
          <span>Checkout aman dengan nota otomatis (.docx)</span>
        </div>
      </footer>

      {previewProduct && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-2xl grid grid-cols-1 md:grid-cols-2 overflow-hidden relative">
            <button
              type="button"
              onClick={() => setPreviewProduct(null)}
              aria-label="Tutup"
              className="absolute top-4 right-4 z-10 w-8 h-8 rounded-full bg-[#f5f5f7] hover:bg-[#e5e5e7] flex items-center justify-center text-[#1d1d1f] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="p-6 bg-[#f5f5f7] flex items-center justify-center">
              <img
                src={previewProduct.image}
                alt={previewProduct.name}
                className="w-full aspect-square rounded-2xl object-cover"
              />
            </div>

            <div className="p-6 flex flex-col justify-between">
              <div>
                <div className="inline-flex items-center gap-2 mb-2">
                  <span className="w-5 h-5 rounded-full overflow-hidden border border-[#d2d2d7] bg-white flex items-center justify-center shrink-0">
                    <img
                      src={WAPEALA_LOGO_SRC}
                      alt="WAPEALA"
                      className="w-full h-full object-cover scale-125"
                    />
                  </span>
                  <span className="text-[11px] font-medium uppercase tracking-wider text-[#6e6e73]">
                    {previewProduct.category}
                  </span>
                </div>
                <h3 className="text-[20px] font-bold text-[#1d1d1f] leading-snug">
                  {previewProduct.name}
                </h3>
                <p className="mt-2 text-[18px] font-semibold text-[#1d1d1f]">
                  {formatEuro(previewProduct.price)}
                </p>

                <p className="mt-6 text-[12px] font-medium text-[#6e6e73]">
                  Pilih Ukuran
                </p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {previewProduct.sizes.map((size) => {
                    const active =
                      (selectedSizes[previewProduct.id] ||
                        previewProduct.sizes[0]) === size;
                    return (
                      <button
                        type="button"
                        key={size}
                        onClick={() => handleSelectSize(previewProduct.id, size)}
                        className={`rounded-full px-3.5 py-1.5 text-[12px] font-medium transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#1d1d1f] text-white'
                            : 'bg-[#f5f5f7] text-[#1d1d1f] hover:bg-[#e5e5e7]'
                        }`}
                      >
                        {size}
                      </button>
                    );
                  })}
                </div>
              </div>

              <button
                type="button"
                disabled={previewProduct.soldOut}
                onClick={() => handleAddToCart(previewProduct)}
                className={`mt-8 w-full rounded-full py-3 text-[14px] font-medium transition-colors ${
                  previewProduct.soldOut
                    ? 'bg-[#f5f5f7] text-[#86868b] cursor-not-allowed'
                    : 'bg-[#1d1d1f] text-white hover:bg-[#3a3a3c] cursor-pointer'
                }`}
              >
                {previewProduct.soldOut ? 'Stok Habis' : 'Tambah ke Keranjang'}
              </button>
            </div>
          </div>
        </div>
      )}

      {bagOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex justify-end">
          <div className="bg-white w-full max-w-md h-full shadow-2xl flex flex-col justify-between p-6">
            <div className="flex flex-col min-h-0 flex-1">
              <div className="flex items-center justify-between pb-4 border-b border-[#e5e5e7]">
                <span className="inline-flex items-center gap-2 text-[16px] font-bold text-[#1d1d1f]">
                  <ShoppingBag className="w-4 h-4 stroke-[1.75]" />
                  <span>Keranjang ({bagCount})</span>
                </span>
                <button
                  type="button"
                  onClick={() => setBagOpen(false)}
                  aria-label="Tutup keranjang"
                  className="w-8 h-8 rounded-full bg-[#f5f5f7] hover:bg-[#e5e5e7] flex items-center justify-center text-[#1d1d1f] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {bag.length === 0 ? (
                <p className="py-20 text-center text-[14px] text-[#6e6e73]">
                  Keranjang belanja masih kosong.
                </p>
              ) : (
                <div className="divide-y divide-[#f0f0f2] overflow-y-auto flex-1 pr-1">
                  {bag.map((line) => (
                    <div key={line.key} className="py-4 flex gap-4">
                      <img
                        src={line.product.image}
                        alt={line.product.name}
                        className="w-16 h-16 rounded-xl object-cover bg-[#f5f5f7] shrink-0"
                      />
                      <div className="flex-1 min-w-0">
                        <p className="text-[14px] font-semibold text-[#1d1d1f] truncate">
                          {line.product.name}
                        </p>
                        <p className="mt-0.5 text-[12px] text-[#6e6e73]">
                          Ukuran: {line.size}
                        </p>
                        <div className="mt-2 flex items-center justify-between">
                          <span className="text-[13px] font-semibold text-[#1d1d1f]">
                            {formatEuro(line.product.price * line.qty)}
                          </span>
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => handleQtyChange(line.key, -1)}
                              className="w-7 h-7 rounded-full bg-[#f5f5f7] hover:bg-[#e5e5e7] flex items-center justify-center cursor-pointer"
                            >
                              <Minus className="w-3 h-3" />
                            </button>
                            <span className="text-[13px] font-medium w-4 text-center">
                              {line.qty}
                            </span>
                            <button
                              type="button"
                              onClick={() => handleQtyChange(line.key, 1)}
                              className="w-7 h-7 rounded-full bg-[#f5f5f7] hover:bg-[#e5e5e7] flex items-center justify-center cursor-pointer"
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {bag.length > 0 && (
              <div className="pt-4 border-t border-[#e5e5e7] space-y-3">
                <div className="flex justify-between text-[15px] font-bold text-[#1d1d1f]">
                  <span>Total</span>
                  <span>{formatEuro(bagSubtotal)}</span>
                </div>
                <p className="text-[12px] text-[#6e6e73]">
                  {user?.email
                    ? `Nota .docx akan dikirim ke ${user.email}`
                    : 'Login Google dulu untuk menerima nota .docx di email.'}
                </p>
                <button
                  type="button"
                  disabled={checkoutLoading}
                  onClick={handleCheckout}
                  className="w-full rounded-full bg-[#1d1d1f] text-white py-3 text-[14px] font-medium hover:bg-[#3a3a3c] cursor-pointer disabled:opacity-50 transition-colors"
                >
                  {checkoutLoading ? 'MENGIRIM NOTA...' : 'COMMANDER'}
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default App;