import { useState, useRef, useEffect } from 'react';
import { X, Plus, Minus, ShoppingCart } from 'lucide-react';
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
  const accent = variant % 2 === 0 ? '#000000' : '#b94e3a';
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="800" viewBox="0 0 800 800">
    <rect width="800" height="800" fill="${bg}"/>
    <rect x="44" y="44" width="712" height="712" fill="none" stroke="#000000" stroke-opacity="0.14" stroke-width="2"/>
    <circle cx="400" cy="360" r="130" fill="${accent}" fill-opacity="0.08"/>
    <text x="400" y="365" text-anchor="middle" font-family="Arial, sans-serif" font-size="28" font-weight="700" fill="#000000" letter-spacing="4">${label.replace(/&/g, '&amp;')}</text>
    <text x="400" y="415" text-anchor="middle" font-family="Arial, sans-serif" font-size="18" fill="#888888" letter-spacing="3">SAMPLE #0${variant}</text>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

const HERO_SAMPLE_IMAGE = makeSampleSvg('WAPEALA 2027', 1, '#ededeb');

const PRODUCTS: Product[] = SHOP_CATEGORIES.flatMap((category, catIdx) => {
  const sizes = ONE_SIZE_CATEGORIES.has(category) ? ['UNIQUE'] : SIZES;
  const basePrice = 45 + (catIdx % 6) * 20;
  const bg = catIdx % 2 === 0 ? '#f4f4f2' : '#f7f5e8';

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
      image: CATEGORY_IMAGE_OVERRIDES[id] ?? makeSampleSvg(category, num, bg),
    };
  });
});

function formatEuro(amount: number) {
  return `${amount.toFixed(2).replace('.', ',')} €`;
}

export function App() {
  const [selectedSizes, setSelectedSizes] = useState<Record<string, string>>({});
  const [activeNav, setActiveNav] = useState<string>('HOME');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [shopMenuOpen, setShopMenuOpen] = useState(false);

  const [bag, setBag] = useState<CartLine[]>([]);
  const [bagOpen, setBagOpen] = useState(false);
  const [previewProduct, setPreviewProduct] = useState<Product | null>(null);

  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(false);
  const [checkoutLoading, setCheckoutLoading] = useState(false);

  const heroRef = useRef<HTMLElement | null>(null);
  const shopRef = useRef<HTMLElement | null>(null);
  const contactRef = useRef<HTMLElement | null>(null);
  const careerRef = useRef<HTMLElement | null>(null);
  const categoryRefs = useRef<Record<string, HTMLElement | null>>({});

  useEffect(() => {
    if (!auth) return;
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    const sections: Array<{ label: string; el: HTMLElement | null }> = [
      { label: 'HOME', el: heroRef.current },
      { label: 'SHOP', el: shopRef.current },
      { label: 'CONTACT', el: contactRef.current },
      { label: 'CARRER HUB', el: careerRef.current },
    ];

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]) {
          const matched = sections.find((s) => s.el === visible[0].target);
          if (matched) setActiveNav(matched.label);
        }
      },
      { rootMargin: '-18% 0px -55% 0px', threshold: [0.1, 0.25, 0.5] }
    );

    sections.forEach(({ el }) => {
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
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

  const handleNavClick = (label: string) => {
    setActiveNav(label);
    setShopMenuOpen(false);
    if (label === 'HOME') {
      setSelectedCategory(null);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (label === 'SHOP') {
      setSelectedCategory(null);
      shopRef.current?.scrollIntoView({ behavior: 'smooth' });
    } else if (label === 'CONTACT') {
      contactRef.current?.scrollIntoView({ behavior: 'smooth' });
    } else if (label === 'CARRER HUB') {
      careerRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleSelectCategory = (category: string) => {
    setActiveNav('SHOP');
    setSelectedCategory(category);
    setShopMenuOpen(false);

    setTimeout(() => {
      const el = categoryRefs.current[category];
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 50);
  };

  const renderProductCard = (product: Product) => {
    const activeSize = selectedSizes[product.id] || product.sizes[0];

    return (
      <article key={product.id} className="bg-[#ffffff] p-[20px] flex flex-col">
        <div
          onClick={() => setPreviewProduct(product)}
          className="relative aspect-square w-full rounded-[15px] bg-[#f4f4f2] overflow-hidden cursor-pointer flex items-center justify-center"
        >
          <img
            src={product.image}
            alt={product.name}
            className="h-full w-full object-cover"
          />
          {product.soldOut && (
            <span className="absolute bg-[#ffffff] text-[#000000] rounded-[50px] px-[20px] py-[10px] text-[12px] font-medium uppercase tracking-[0.047em]">
              ÉPUISÉ
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={() => setPreviewProduct(product)}
          className="mt-4 text-center text-[12px] font-medium uppercase tracking-[0.047em] text-[#000000] hover:underline cursor-pointer"
        >
          {product.name}
        </button>

        <div className="mt-1.5 flex flex-wrap items-center justify-center gap-[5px]">
          {product.sizes.map((size) => {
            const isSelected = activeSize === size;
            return (
              <button
                type="button"
                key={size}
                onClick={() => handleSelectSize(product.id, size)}
                className={`text-[10px] font-medium uppercase tracking-[0.039em] cursor-pointer transition-colors ${
                  isSelected
                    ? 'text-[#000000] underline underline-offset-4'
                    : 'text-[#888888] hover:text-[#000000] hover:underline hover:underline-offset-4'
                }`}
              >
                {size}
              </button>
            );
          })}
        </div>

        <p className="mt-1.5 text-center text-[12px] font-medium uppercase tracking-[0.047em] text-[#000000]">
          {formatEuro(product.price)}
        </p>

        <div className="mt-3 flex justify-center">
          <button
            type="button"
            disabled={product.soldOut}
            onClick={() => handleAddToCart(product)}
            className={`rounded-[50px] px-[20px] py-[8px] text-[11px] font-medium uppercase tracking-[0.058em] transition-colors ${
              product.soldOut
                ? 'border border-[#888888] text-[#888888] cursor-not-allowed'
                : 'border border-[#000000] text-[#000000] hover:bg-[#000000] hover:text-[#ffffff] cursor-pointer'
            }`}
          >
            {product.soldOut ? 'ÉPUISÉ' : 'AJOUTER'}
          </button>
        </div>
      </article>
    );
  };

  const visibleCategories = selectedCategory
    ? SHOP_CATEGORIES.filter((cat) => cat === selectedCategory)
    : SHOP_CATEGORIES;

  const navItemClass = (isActive: boolean) =>
    `text-[14px] font-medium uppercase tracking-[0.058em] rounded-[40px] px-4 py-1.5 cursor-pointer transition-colors ${
      isActive
        ? 'bg-[#000000]/15 text-[#000000] ring-1 ring-[#000000]/20'
        : 'text-[#000000] hover:bg-[#000000]/8'
    }`;

  return (
    <div className="min-h-screen bg-[#ffffff] text-[#000000] flex flex-col">
      {/* 1. Announcement Marquee Bar */}
      <div className="w-full bg-[#000000] text-[#ffffff] py-[4px] overflow-hidden">
        <div className="animate-marquee">
          {Array.from({ length: 10 }).map((_, i) => (
            <span
              key={i}
              className="mx-10 text-[12px] font-medium uppercase tracking-[0.06em] whitespace-nowrap"
            >
              WAPEALA MERCHANDISE 2027
            </span>
          ))}
        </div>
      </div>

      {/* 2. Main Navigation Header */}
      <header
        onMouseLeave={() => setShopMenuOpen(false)}
        className="sticky top-0 z-30 w-full bg-[#ffffff] border-b border-[#000000] relative"
      >
        <div className="max-w-[1400px] mx-auto px-6 h-14 flex items-center justify-between">
          <a
            href="#"
            onClick={(e) => {
              e.preventDefault();
              handleNavClick('HOME');
            }}
            aria-label="WAPEALA Merchandise"
            className="inline-flex items-center cursor-pointer"
          >
            <span className="w-10 h-10 rounded-full overflow-hidden border border-[#000000] bg-[#ffffff] flex items-center justify-center shrink-0">
              <img
                src={WAPEALA_LOGO_SRC}
                alt="WAPEALA Merchandise"
                className="w-full h-full object-cover scale-125"
              />
            </span>
          </a>

          <nav className="hidden md:flex items-center gap-[14px]">
            {(['HOME', 'SHOP', 'CONTACT', 'CARRER HUB'] as const).map((label) => {
              if (label === 'SHOP') {
                return (
                  <div
                    key={label}
                    onMouseEnter={() => setShopMenuOpen(true)}
                    className="relative"
                  >
                    <button
                      type="button"
                      onClick={() => handleNavClick('SHOP')}
                      className={navItemClass(activeNav === 'SHOP' || shopMenuOpen)}
                    >
                      SHOP
                    </button>
                  </div>
                );
              }

              return (
                <button
                  type="button"
                  key={label}
                  onClick={() => handleNavClick(label)}
                  className={navItemClass(activeNav === label)}
                >
                  {label}
                </button>
              );
            })}
          </nav>

          <div className="flex items-center gap-3">
            {user ? (
              <div className="inline-flex items-center gap-2">
                <span className="hidden sm:inline text-[11px] font-medium uppercase tracking-[0.04em] text-[#000000]">
                  {user.displayName ?? user.email}
                </span>
                <button
                  type="button"
                  disabled={authLoading}
                  onClick={handleLogout}
                  className="rounded-[40px] border border-[#000000] px-3 py-1 text-[11px] font-medium uppercase tracking-[0.04em] cursor-pointer hover:bg-[#000000] hover:text-[#ffffff] transition-colors"
                >
                  {authLoading ? '...' : 'LOGOUT'}
                </button>
              </div>
            ) : (
              <button
                type="button"
                disabled={authLoading}
                onClick={handleGoogleLogin}
                className="rounded-[40px] border border-[#000000] px-3 py-1 text-[11px] font-medium uppercase tracking-[0.04em] cursor-pointer hover:bg-[#000000] hover:text-[#ffffff] transition-colors"
              >
                {authLoading ? '...' : 'LOGIN GOOGLE'}
              </button>
            )}

            <button
              type="button"
              onClick={() => setBagOpen(true)}
              aria-label="Keranjang belanja"
              className={`inline-flex items-center gap-1.5 text-[14px] font-medium uppercase tracking-[0.058em] text-[#000000] cursor-pointer rounded-[40px] px-3 py-1.5 transition-colors ${
                bagOpen ? 'bg-[#000000]/15 ring-1 ring-[#000000]/20' : 'hover:bg-[#000000]/8'
              }`}
            >
              <ShoppingCart className="w-4 h-4 stroke-[1.75]" />
              <span className="text-[12px]">{bagCount}</span>
            </button>
          </div>
        </div>

        {shopMenuOpen && (
          <div className="w-full bg-[#ffffff] border-t border-b border-[#000000] px-6 py-6">
            <div className="max-w-[1400px] mx-auto">
              <div className="flex items-center justify-between mb-4">
                <span className="text-[11px] font-bold uppercase tracking-[0.08em] text-[#000000]">
                  CATÉGORIES SHOP ({SHOP_CATEGORIES.length})
                </span>
                {selectedCategory && (
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedCategory(null);
                      setShopMenuOpen(false);
                    }}
                    className="text-[10px] font-medium uppercase tracking-[0.06em] text-[#b94e3a] underline cursor-pointer"
                  >
                    TAMPILKAN SEMUA KATEGORI
                  </button>
                )}
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-x-6 gap-y-2.5">
                {SHOP_CATEGORIES.map((category) => {
                  const active = selectedCategory === category;
                  return (
                    <button
                      type="button"
                      key={category}
                      onClick={() => handleSelectCategory(category)}
                      className={`text-left text-[11px] font-medium uppercase tracking-[0.05em] py-1 cursor-pointer transition-colors ${
                        active
                          ? 'text-[#b94e3a] underline underline-offset-4'
                          : 'text-[#000000] hover:text-[#888888]'
                      }`}
                    >
                      {category}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </header>

      {/* 3. Split Editorial Hero */}
      <section
        ref={heroRef}
        className="w-full grid grid-cols-1 md:grid-cols-2 min-h-[72vh] border-b border-[#000000]"
      >
        <div className="bg-[#ededeb] min-h-[360px] flex items-center justify-center border-b md:border-b-0 md:border-r border-[#000000] overflow-hidden">
          <img
            src={HERO_SAMPLE_IMAGE}
            alt="Wapeala Merchandise 2027 Hero Sample"
            className="h-full w-full object-cover"
          />
        </div>

        <div className="relative bg-[#f7f5e8] min-h-[360px] flex flex-col items-center justify-center p-8 text-center">
          <div className="w-24 h-24 rounded-full overflow-hidden border border-[#000000] bg-[#ffffff] flex items-center justify-center mb-2">
            <img
              src={WAPEALA_LOGO_SRC}
              alt="WAPEALA Merchandise"
              className="w-full h-full object-cover scale-125"
            />
          </div>
          <h1 className="mt-1 text-[45px] font-bold uppercase tracking-[0.016em] text-[#b94e3a] leading-[1.15]">
            DAHLEN
          </h1>
          <p className="mt-1 text-[12px] font-medium uppercase tracking-[0.08em] text-[#000000]">
            ART CLUB
          </p>

          <div className="mt-8 md:absolute md:bottom-8 md:left-8 md:mt-0">
            <button
              type="button"
              onClick={() =>
                shopRef.current?.scrollIntoView({ behavior: 'smooth' })
              }
              className="rounded-[50px] border border-[#000000] bg-transparent px-[20px] py-[10px] text-[14px] font-medium uppercase tracking-[0.058em] text-[#000000] hover:bg-[#000000] hover:text-[#ffffff] transition-colors cursor-pointer"
            >
              VOIR
            </button>
          </div>
        </div>
      </section>

      {/* 4. All Shop Categories */}
      <section ref={shopRef} className="w-full scroll-mt-16">
        {selectedCategory && (
          <div className="max-w-[1400px] mx-auto px-6 pt-8">
            <div className="flex items-center justify-between border-b border-[#000000] pb-3">
              <span className="text-[11px] font-medium uppercase tracking-[0.06em]">
                KATEGORI AKTIF : {selectedCategory}
              </span>
              <button
                type="button"
                onClick={() => setSelectedCategory(null)}
                className="rounded-[50px] border border-[#000000] px-[16px] py-[6px] text-[10px] font-medium uppercase tracking-[0.06em] hover:bg-[#000000] hover:text-[#ffffff] cursor-pointer"
              >
                TAMPILKAN SEMUA ({SHOP_CATEGORIES.length})
              </button>
            </div>
          </div>
        )}

        {visibleCategories.map((category, idx) => {
          const items = PRODUCTS.filter((p) => p.category === category);
          const isCreamHeader = idx % 2 === 1;

          return (
            <section
              key={category}
              ref={(el) => {
                categoryRefs.current[category] = el;
              }}
              className={`w-full scroll-mt-16 ${
                idx > 0 ? 'border-t border-[#000000]' : ''
              }`}
            >
              <div
                className={`w-full px-6 py-8 border-b border-[#000000] ${
                  isCreamHeader ? 'bg-[#f7f5e8]' : 'bg-[#ffffff]'
                }`}
              >
                <div className="max-w-[1400px] mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <h2 className="text-[21px] sm:text-[24px] font-bold uppercase tracking-[0.053em] text-[#000000]">
                    {category}
                  </h2>
                  <span className="text-[10px] font-medium uppercase tracking-[0.10em] text-[#888888]">
                    {items.length} PRODUITS
                  </span>
                </div>
              </div>

              <div className="w-full max-w-[1400px] mx-auto px-4 sm:px-6 pt-[35px] pb-[35px]">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-[30px]">
                  {items.map(renderProductCard)}
                </div>
              </div>
            </section>
          );
        })}
      </section>

      {/* 5. CONTACT Section */}
      <section
        ref={contactRef}
        className="w-full bg-[#f7f5e8] border-t border-[#000000] py-14 px-6 scroll-mt-16"
      >
        <div className="max-w-[1400px] mx-auto grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-[#b94e3a]">
              CONTACT
            </p>
            <h2 className="mt-1 text-[24px] sm:text-[33px] font-bold uppercase tracking-[0.053em] text-[#000000]">
              WAPEALA MERCHANDISE DESK
            </h2>
            <p className="mt-2 text-[12px] font-medium uppercase tracking-[0.04em] text-[#231f20]">
              PEMESANAN KOLEKSI, REKAP DIVISI, DAN KONFIRMASI PENGIRIMAN.
            </p>
          </div>
          <div className="flex flex-wrap md:justify-end gap-3">
            <a
              href="mailto:wapeala@example.com"
              className="rounded-[50px] border border-[#000000] px-[20px] py-[10px] text-[12px] font-medium uppercase tracking-[0.058em] text-[#000000] hover:bg-[#000000] hover:text-[#ffffff] transition-colors"
            >
              EMAIL
            </a>
            <a
              href="https://wa.me/"
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-[50px] bg-[#000000] px-[20px] py-[10px] text-[12px] font-medium uppercase tracking-[0.058em] text-[#ffffff] hover:bg-[#231f20] transition-colors"
            >
              WHATSAPP
            </a>
          </div>
        </div>
      </section>

      {/* 6. CARRER HUB Section */}
      <section
        ref={careerRef}
        className="w-full bg-[#ffffff] border-t border-[#000000] py-14 px-6 scroll-mt-16"
      >
        <div className="max-w-[1400px] mx-auto grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-[#888888]">
              CARRER HUB
            </p>
            <h2 className="mt-1 text-[24px] sm:text-[33px] font-bold uppercase tracking-[0.053em] text-[#000000]">
              RECRUITMENT &amp; DIVISION BOARD
            </h2>
            <p className="mt-2 text-[12px] font-medium uppercase tracking-[0.04em] text-[#231f20]">
              SLOT ARSIP LOWONGAN, MAGANG, DAN KOLABORASI MERCHANDISE.
            </p>
          </div>
          <div className="flex md:justify-end">
            <button
              type="button"
              onClick={() => contactRef.current?.scrollIntoView({ behavior: 'smooth' })}
              className="rounded-[50px] border border-[#000000] px-[20px] py-[10px] text-[12px] font-medium uppercase tracking-[0.058em] text-[#000000] hover:bg-[#000000] hover:text-[#ffffff] transition-colors cursor-pointer"
            >
              AJUKAN MINAT
            </button>
          </div>
        </div>
      </section>

      {/* 7. Cookie / Legal Bar */}
      <footer className="mt-auto w-full bg-[#000000] text-[#ffffff] px-6 py-3">
        <p className="max-w-[1400px] mx-auto text-[11px] font-medium uppercase tracking-[0.033em] text-left">
          WAPEALA MERCHANDISE 2027 — EN POURSUIVANT VOTRE NAVIGATION SUR CE SITE, VOUS ACCEPTEZ L&apos;UTILISATION DE COOKIES.
        </p>
      </footer>

      {/* Product Quick View Modal */}
      {previewProduct && (
        <div className="fixed inset-0 z-50 bg-[#000000]/40 flex items-center justify-center p-4">
          <div className="bg-[#ffffff] border border-[#000000] w-full max-w-2xl grid grid-cols-1 md:grid-cols-2 relative">
            <button
              type="button"
              onClick={() => setPreviewProduct(null)}
              aria-label="Fermer"
              className="absolute top-3 right-3 z-10 w-8 h-8 rounded-[50px] border border-[#000000] bg-[#ffffff] flex items-center justify-center text-[#000000] cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>

            <div className="p-[20px] flex items-center justify-center">
              <div className="relative aspect-square w-full rounded-[15px] bg-[#f4f4f2] overflow-hidden flex items-center justify-center">
                <img
                  src={previewProduct.image}
                  alt={previewProduct.name}
                  className="h-full w-full object-cover"
                />
                {previewProduct.soldOut && (
                  <span className="absolute bg-[#ffffff] text-[#000000] rounded-[50px] px-[20px] py-[10px] text-[12px] font-medium uppercase tracking-[0.047em]">
                    ÉPUISÉ
                  </span>
                )}
              </div>
            </div>

            <div className="p-6 flex flex-col justify-between border-t md:border-t-0 md:border-l border-[#000000]">
              <div>
                <div className="inline-flex items-center gap-2">
                  <span className="w-5 h-5 rounded-full overflow-hidden border border-[#000000] bg-[#ffffff] flex items-center justify-center shrink-0">
                    <img
                      src={WAPEALA_LOGO_SRC}
                      alt="WAPEALA Merchandise"
                      className="w-full h-full object-cover scale-125"
                    />
                  </span>
                  <p className="text-[10px] font-medium uppercase tracking-[0.10em] text-[#888888]">
                    {previewProduct.category}
                  </p>
                </div>
                <h3 className="mt-1 text-[18px] font-bold uppercase tracking-[0.028em] text-[#000000]">
                  {previewProduct.name}
                </h3>
                <p className="mt-2 text-[14px] font-medium uppercase tracking-[0.04em] text-[#231f20]">
                  {formatEuro(previewProduct.price)}
                </p>

                <p className="mt-6 text-[10px] font-medium uppercase tracking-[0.10em] text-[#000000]">
                  TAILLE
                </p>
                <div className="mt-2 flex flex-wrap gap-[5px]">
                  {previewProduct.sizes.map((size) => {
                    const active =
                      (selectedSizes[previewProduct.id] ||
                        previewProduct.sizes[0]) === size;
                    return (
                      <button
                        type="button"
                        key={size}
                        onClick={() => handleSelectSize(previewProduct.id, size)}
                        className={`px-3 py-1 text-[10px] font-medium uppercase tracking-[0.039em] cursor-pointer ${
                          active
                            ? 'text-[#000000] underline underline-offset-4'
                            : 'text-[#888888] hover:text-[#000000]'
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
                className={`mt-8 w-full rounded-[50px] px-[20px] py-[10px] text-[14px] font-medium uppercase tracking-[0.058em] ${
                  previewProduct.soldOut
                    ? 'border border-[#888888] text-[#888888] cursor-not-allowed'
                    : 'bg-[#000000] text-[#ffffff] hover:bg-[#231f20] cursor-pointer'
                }`}
              >
                {previewProduct.soldOut ? 'ÉPUISÉ' : 'AJOUTER AU PANIER'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Cart Drawer */}
      {bagOpen && (
        <div className="fixed inset-0 z-50 bg-[#000000]/40 flex justify-end">
          <div className="bg-[#ffffff] w-full max-w-sm h-full border-l border-[#000000] flex flex-col justify-between p-6">
            <div>
              <div className="flex items-center justify-between pb-4 border-b border-[#000000]">
                <span className="inline-flex items-center gap-2 text-[14px] font-bold uppercase tracking-[0.064em] text-[#000000]">
                  <ShoppingCart className="w-4 h-4 stroke-[1.75]" />
                  <span>({bagCount})</span>
                </span>
                <button
                  type="button"
                  onClick={() => setBagOpen(false)}
                  aria-label="Fermer le panier"
                  className="text-[#000000] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {bag.length === 0 ? (
                <p className="py-16 text-center text-[12px] font-medium uppercase tracking-[0.047em] text-[#888888]">
                  VOTRE PANIER EST VIDE.
                </p>
              ) : (
                <div className="divide-y divide-[#000000] max-h-[65vh] overflow-y-auto">
                  {bag.map((line) => (
                    <div key={line.key} className="py-4 flex gap-4">
                      <img
                        src={line.product.image}
                        alt={line.product.name}
                        className="w-16 h-16 rounded-[15px] object-cover bg-[#f4f4f2] shrink-0"
                      />
                      <div className="flex-1">
                        <p className="text-[12px] font-medium uppercase tracking-[0.047em] text-[#000000]">
                          {line.product.name}
                        </p>
                        <p className="mt-0.5 text-[10px] font-medium uppercase tracking-[0.039em] text-[#888888]">
                          TAILLE : {line.size}
                        </p>
                        <p className="mt-1 text-[12px] font-medium uppercase text-[#000000]">
                          {formatEuro(line.product.price * line.qty)}
                        </p>
                        <div className="mt-2 flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleQtyChange(line.key, -1)}
                            className="w-6 h-6 rounded-[50px] border border-[#000000] flex items-center justify-center cursor-pointer"
                          >
                            <Minus className="w-2.5 h-2.5" />
                          </button>
                          <span className="text-[12px] font-medium">
                            {line.qty}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleQtyChange(line.key, 1)}
                            className="w-6 h-6 rounded-[50px] border border-[#000000] flex items-center justify-center cursor-pointer"
                          >
                            <Plus className="w-2.5 h-2.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {bag.length > 0 && (
              <div className="pt-4 border-t border-[#000000]">
                <div className="flex justify-between text-[12px] font-medium uppercase tracking-[0.047em] mb-4">
                  <span>TOTAL</span>
                  <span>{formatEuro(bagSubtotal)}</span>
                </div>
                <button
                  type="button"
                  disabled={checkoutLoading}
                  onClick={handleCheckout}
                  className="w-full rounded-[50px] bg-[#000000] text-[#ffffff] px-[20px] py-[10px] text-[14px] font-medium uppercase tracking-[0.058em] hover:bg-[#231f20] cursor-pointer disabled:opacity-50"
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