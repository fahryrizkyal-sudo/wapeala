import { useState, useRef, useEffect, useMemo } from 'react';
import {
  X,
  Plus,
  Minus,
  ShoppingBag,
  Search,
  ChevronLeft,
  ChevronRight,
  Store,
  User as UserIcon,
  ShieldCheck,
  FileText,
  Truck,
} from 'lucide-react';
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
  compareAtPrice?: number;
  badge?: string;
  tagline?: string;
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

const TOP_NAV_CATEGORIES = [
  'JAKET WINDBREAKER',
  'BASELAYER / JERSEY',
  'KAOS',
  'POLO SHIRT',
  'TUMBLER',
  'TOTEBAG',
  'TOPI',
  'LANYARD',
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

function makeSampleSvg(label: string, variant: number, bg = '#ffffff') {
  const accent = variant % 2 === 0 ? '#1d1d1f' : '#b94e3a';
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="800" viewBox="0 0 800 800">
    <rect width="800" height="800" fill="${bg}"/>
    <circle cx="400" cy="370" r="165" fill="${accent}" fill-opacity="0.08"/>
    <text x="400" y="370" text-anchor="middle" font-family="Arial, sans-serif" font-size="28" font-weight="700" fill="#1d1d1f" letter-spacing="2">${label.replace(/&/g, '&amp;')}</text>
    <text x="400" y="416" text-anchor="middle" font-family="Arial, sans-serif" font-size="16" fill="#6e6e73" letter-spacing="2">EDITION #0${variant}</text>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

const PRODUCTS: Product[] = SHOP_CATEGORIES.flatMap((category, catIdx) => {
  const sizes = ONE_SIZE_CATEGORIES.has(category) ? ['UNIQUE'] : SIZES;
  const basePrice = 45 + (catIdx % 6) * 20;

  return [1, 2, 3, 4].map((num) => {
    const id = `${slugify(category)}-${num}`;
    const price = basePrice + (num - 1) * 10;
    return {
      id,
      name:
        id === 'polo-shirt-1' || id === 'kaos-1'
          ? 'RUGBY POLO STRIPE NAVY'
          : `${category} 0${num}`,
      category,
      price,
      compareAtPrice: num === 1 ? price + 15 : undefined,
      badge: num === 1 ? 'NEW' : undefined,
      tagline:
        num === 1
          ? 'Material pilihan dengan finishing rapi.'
          : 'Cocok untuk kebutuhan harian & divisi.',
      soldOut: num === 4 && catIdx % 3 === 0,
      sizes,
      image: CATEGORY_IMAGE_OVERRIDES[id] ?? makeSampleSvg(category, num),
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
  const [deskFilter, setDeskFilter] = useState<'Semua' | 'Sekretariat' | 'Pickup Kampus'>('Semua');
  const [allCatOpen, setAllCatOpen] = useState(false);

  const [announcementIdx, setAnnouncementIdx] = useState(0);
  const [heroSlide, setHeroSlide] = useState(0);

  const [bag, setBag] = useState<CartLine[]>([]);
  const [bagOpen, setBagOpen] = useState(false);
  const [previewProduct, setPreviewProduct] = useState<Product | null>(null);

  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(false);
  const [checkoutLoading, setCheckoutLoading] = useState(false);

  const latestTrackRef = useRef<HTMLDivElement | null>(null);
  const catTrackRef = useRef<HTMLDivElement | null>(null);
  const helpRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!auth) return;
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
    });
    return () => unsubscribe();
  }, []);

  const announcements = [
    'WAPEALA Merchandise 2027 — Pemesanan resmi dengan nota otomatis (.docx) via email.',
    'Konfirmasi pembayaran & rekap divisi langsung terhubung ke akun Google kamu.',
  ];

  const heroSlides = [
    {
      title: 'WAPEALA Edition',
      lines: ['Rapi. Fungsional. Kolektibel.'],
      subtitle: 'Kini tersedia untuk batch 2027.',
      priceNote: 'Mulai dari 45,00 € per item.',
      cat: 'KAOS',
      image: '/merch/kaos-01.jpg',
    },
    {
      title: 'Windbreaker Series',
      lines: ['Tahan angin. Siap lapangan.'],
      subtitle: 'Batch terbatas divisi & anggota.',
      priceNote: 'Mulai dari 65,00 € per item.',
      cat: 'JAKET WINDBREAKER',
      image: WAPEALA_LOGO_SRC,
    },
    {
      title: 'Drinkware & Gear',
      lines: ['Tumbler, Slayer, Lanyard.'],
      subtitle: 'Cocok untuk harian & event.',
      priceNote: 'Mulai dari 45,00 € per item.',
      cat: 'TUMBLER',
      image: WAPEALA_LOGO_SRC,
    },
  ];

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
      alert('Silakan login Google terlebih dahulu agar nota bisa dikirim ke email kamu.');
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

  const latestProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const base = [
      'kaos-1',
      'polo-shirt-1',
      'jaket-windbreaker-1',
      'baselayer-jersey-1',
      'tumbler-1',
      'totebag-1',
    ];
    const items = selectedCategory
      ? PRODUCTS.filter((p) => p.category === selectedCategory)
      : PRODUCTS.filter((p) => base.includes(p.id));
    if (!q) return items;
    return items.filter(
      (p) =>
        p.name.toLowerCase().includes(q) || p.category.toLowerCase().includes(q)
    );
  }, [selectedCategory, searchQuery]);

  const accessoryCards = useMemo(() => {
    const mapping = [
      { title: 'Aksesori Lanyard', sub: 'Lanyard & ID card resmi', cat: 'LANYARD' },
      { title: 'Aksesori Drinkware', sub: 'Tumbler, cangkir & gelas kaca', cat: 'TUMBLER' },
      { title: 'Aksesori Tas', sub: 'Totebag, pouch & paper bag', cat: 'TOTEBAG' },
      { title: 'Aksesori Kepala', sub: 'Topi, buff & topi rimba', cat: 'TOPI' },
    ];
    return mapping.map((m) => {
      const sample = PRODUCTS.find((p) => p.category === m.cat);
      const minPrice = Math.min(
        ...PRODUCTS.filter((p) => p.category === m.cat).map((p) => p.price)
      );
      return { ...m, sample, minPrice };
    });
  }, []);

  const scrollTrack = (ref: React.RefObject<HTMLDivElement | null>, dir: -1 | 1) => {
    ref.current?.scrollBy({ left: dir * 340, behavior: 'smooth' });
  };

  const jumpToCategory = (category: string | null) => {
    setSelectedCategory(category);
    setAllCatOpen(false);
    latestTrackRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  const activeHero = heroSlides[heroSlide];

  return (
    <div className="min-h-screen bg-[#ffffff] text-[#1d1d1f] flex flex-col">
      {/* Top Blue Announcement Bar */}
      <div className="w-full bg-[#0071e3] text-white h-9 px-4 flex items-center justify-between text-[12px]">
        <button
          type="button"
          aria-label="Pengumuman sebelumnya"
          onClick={() =>
            setAnnouncementIdx((prev) => (prev - 1 + announcements.length) % announcements.length)
          }
          className="p-1 hover:opacity-80 cursor-pointer"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>
        <p className="truncate text-center font-medium">
          {announcements[announcementIdx]}
        </p>
        <button
          type="button"
          aria-label="Pengumuman berikutnya"
          onClick={() => setAnnouncementIdx((prev) => (prev + 1) % announcements.length)}
          className="p-1 hover:opacity-80 cursor-pointer"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>

      {/* 2-Tier Header */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-[#e5e5e7]">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 shrink-0">
            <a
              href="#"
              onClick={(e) => {
                e.preventDefault();
                setSelectedCategory(null);
                setSearchQuery('');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="flex items-center gap-2.5 cursor-pointer"
            >
              <span className="w-9 h-9 rounded-full overflow-hidden border border-[#1d1d1f] bg-white flex items-center justify-center shrink-0">
                <img
                  src={WAPEALA_LOGO_SRC}
                  alt="WAPEALA Merchandise"
                  className="w-full h-full object-cover scale-125"
                />
              </span>
              <span className="text-[20px] font-bold tracking-tight text-[#1d1d1f]">
                WAPEALA
              </span>
            </a>
            <span className="hidden sm:inline-flex items-center rounded-md border border-[#1d1d1f] px-2 py-0.5 text-[10px] font-semibold leading-tight text-[#1d1d1f]">
              Official<br />Merch
            </span>
          </div>

          <div className="hidden md:flex flex-1 max-w-md items-center gap-2.5 bg-[#f2f2f4] rounded-full px-4 py-2">
            <Search className="w-4 h-4 text-[#6e6e73] shrink-0" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari produk"
              className="w-full bg-transparent text-[13px] text-[#1d1d1f] placeholder:text-[#6e6e73] outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="text-[#6e6e73] hover:text-[#1d1d1f] cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-3 sm:gap-4 shrink-0">
            <button
              type="button"
              onClick={() =>
                setDeskFilter((prev) =>
                  prev === 'Semua'
                    ? 'Sekretariat'
                    : prev === 'Sekretariat'
                      ? 'Pickup Kampus'
                      : 'Semua'
                )
              }
              className="hidden sm:inline-flex items-center gap-1.5 text-[12px] font-medium text-[#1d1d1f] hover:text-[#0071e3] cursor-pointer"
            >
              <Store className="w-4 h-4" />
              <span>{deskFilter === 'Semua' ? 'Pilih desk' : deskFilter}</span>
            </button>

            {user ? (
              <button
                type="button"
                disabled={authLoading}
                onClick={handleLogout}
                title={user.email ?? 'Akun Google'}
                className="inline-flex items-center gap-1.5 text-[12px] font-medium text-[#1d1d1f] hover:text-[#0071e3] cursor-pointer"
              >
                <UserIcon className="w-4 h-4" />
                <span className="hidden lg:inline max-w-[110px] truncate">
                  {user.displayName ?? 'Logout'}
                </span>
              </button>
            ) : (
              <button
                type="button"
                disabled={authLoading}
                onClick={handleGoogleLogin}
                className="inline-flex items-center gap-1.5 text-[12px] font-medium text-[#1d1d1f] hover:text-[#0071e3] cursor-pointer"
              >
                <UserIcon className="w-4 h-4" />
                <span className="hidden lg:inline">{authLoading ? '...' : 'Login'}</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setBagOpen(true)}
              aria-label="Keranjang"
              className="relative inline-flex items-center justify-center text-[#1d1d1f] hover:text-[#0071e3] cursor-pointer"
            >
              <ShoppingBag className="w-5 h-5 stroke-[1.6]" />
              {bagCount > 0 && (
                <span className="absolute -top-1.5 -right-2 min-w-[17px] h-[17px] px-1 rounded-full bg-[#0071e3] text-white text-[10px] font-semibold flex items-center justify-center">
                  {bagCount}
                </span>
              )}
            </button>
          </div>
        </div>

        <nav className="border-t border-[#f0f0f2] bg-white">
          <div className="max-w-[1280px] mx-auto px-4 sm:px-6 h-10 flex items-center justify-between gap-4 overflow-x-auto text-[12px] text-[#424245]">
            <div className="flex items-center gap-5 shrink-0">
              {TOP_NAV_CATEGORIES.map((cat) => (
                <button
                  type="button"
                  key={cat}
                  onClick={() => jumpToCategory(cat)}
                  className={`whitespace-nowrap transition-colors cursor-pointer ${
                    selectedCategory === cat
                      ? 'text-[#0071e3] font-semibold'
                      : 'hover:text-[#1d1d1f]'
                  }`}
                >
                  {cat.split(' ')[0]}
                </button>
              ))}
              <button
                type="button"
                onClick={() => setAllCatOpen((v) => !v)}
                className="whitespace-nowrap hover:text-[#1d1d1f] cursor-pointer"
              >
                Semua Kategori
              </button>
            </div>

            <div className="hidden lg:flex items-center gap-4 border-l border-[#e5e5e7] pl-4 shrink-0 text-[#6e6e73]">
              <button type="button" onClick={() => jumpToCategory(null)} className="hover:text-[#1d1d1f] cursor-pointer">
                Terbaru
              </button>
              <button type="button" onClick={() => helpRef.current?.scrollIntoView({ behavior: 'smooth' })} className="hover:text-[#1d1d1f] cursor-pointer">
                Bantuan
              </button>
              <span>Nota .docx</span>
            </div>
          </div>
        </nav>

        {allCatOpen && (
          <div className="bg-white border-t border-[#e5e5e7] shadow-lg">
            <div className="max-w-[1280px] mx-auto px-6 py-5">
              <div className="flex items-center justify-between mb-3">
                <span className="text-[12px] font-semibold text-[#6e6e73]">
                  Semua Kategori ({SHOP_CATEGORIES.length})
                </span>
                <button
                  type="button"
                  onClick={() => jumpToCategory(null)}
                  className="text-[12px] font-medium text-[#0071e3] hover:underline cursor-pointer"
                >
                  Reset
                </button>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2">
                {SHOP_CATEGORIES.map((category) => (
                  <button
                    type="button"
                    key={category}
                    onClick={() => jumpToCategory(category)}
                    className={`text-left text-[12px] rounded-lg px-2.5 py-1.5 cursor-pointer ${
                      selectedCategory === category
                        ? 'bg-[#0071e3] text-white'
                        : 'hover:bg-[#f5f5f7] text-[#1d1d1f]'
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

      {/* Full-Width Dark Hero Banner + Floating Dots */}
      <section className="relative w-full bg-[#0b0b0c] text-white pb-10">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 pt-12 pb-8 grid grid-cols-1 md:grid-cols-2 gap-8 items-center min-h-[380px]">
          <div className="flex flex-col items-center md:items-end text-center md:text-right">
            <div className="inline-flex items-center gap-2 mb-3">
              <span className="w-6 h-6 rounded-full overflow-hidden border border-white/40 bg-white flex items-center justify-center">
                <img
                  src={WAPEALA_LOGO_SRC}
                  alt="WAPEALA"
                  className="w-full h-full object-cover scale-125"
                />
              </span>
              <h1 className="text-[34px] sm:text-[42px] font-bold tracking-tight">
                {activeHero.title}
              </h1>
            </div>

            {activeHero.lines.map((line) => (
              <p key={line} className="text-[20px] sm:text-[24px] font-semibold text-white/95">
                {line}
              </p>
            ))}
            <p className="mt-3 text-[13px] text-white/75">{activeHero.subtitle}</p>
            <p className="text-[13px] text-white/75">{activeHero.priceNote}</p>

            <button
              type="button"
              onClick={() => jumpToCategory(activeHero.cat)}
              className="mt-5 rounded-full border border-white/60 px-6 py-2 text-[13px] font-medium text-white hover:bg-white hover:text-[#0b0b0c] transition-colors cursor-pointer"
            >
              Selengkapnya
            </button>
          </div>

          <div className="flex justify-center md:justify-start">
            <div className="w-64 sm:w-72 h-64 sm:h-72 rounded-3xl overflow-hidden border border-white/15 bg-[#161618] flex items-center justify-center shadow-2xl">
              <img
                src={activeHero.image}
                alt={activeHero.title}
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>

        <div className="max-w-fit mx-auto bg-white rounded-full px-4 py-2 shadow-lg flex items-center gap-2">
          {heroSlides.map((_, idx) => (
            <button
              type="button"
              key={idx}
              aria-label={`Hero slide ${idx + 1}`}
              onClick={() => setHeroSlide(idx)}
              className={`h-2 rounded-full transition-all cursor-pointer ${
                heroSlide === idx ? 'w-5 bg-[#6e6e73]' : 'w-2 bg-[#d2d2d7]'
              }`}
            />
          ))}
        </div>
      </section>

      {/* Category Icon Strip */}
      <section className="max-w-[1280px] w-full mx-auto px-4 sm:px-6 pt-8 pb-4">
        <h2 className="text-[24px] sm:text-[28px] font-bold tracking-tight text-[#1d1d1f] mb-4">
          Berbagai produk WAPEALA.
        </h2>

        <div className="relative">
          <button
            type="button"
            onClick={() => scrollTrack(catTrackRef, -1)}
            aria-label="Geser kategori kiri"
            className="hidden md:flex items-center justify-center w-9 h-9 rounded-full bg-[#0071e3] text-white shadow-md absolute -left-3 top-1/2 -translate-y-1/2 z-10 cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          <div ref={catTrackRef} className="flex gap-6 overflow-x-auto pb-2 scroll-smooth">
            {SHOP_CATEGORIES.map((category, i) => {
              const active = selectedCategory === category;
              return (
                <button
                  type="button"
                  key={category}
                  onClick={() => jumpToCategory(active ? null : category)}
                  className="shrink-0 w-28 flex flex-col items-center text-center group cursor-pointer"
                >
                  <div
                    className={`w-16 h-16 rounded-full overflow-hidden border flex items-center justify-center transition-all ${
                      active
                        ? 'border-[#0071e3] ring-2 ring-[#0071e3]/30'
                        : 'border-[#e5e5e7] group-hover:border-[#1d1d1f]'
                    }`}
                  >
                    <img
                      src={
                        CATEGORY_IMAGE_OVERRIDES[`${slugify(category)}-1`] ??
                        makeSampleSvg(category.slice(0, 4), i + 1)
                      }
                      alt={category}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <span className="mt-2 text-[11px] font-semibold text-[#1d1d1f] leading-tight line-clamp-2">
                    {category}
                  </span>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => scrollTrack(catTrackRef, 1)}
            aria-label="Geser kategori kanan"
            className="hidden md:flex items-center justify-center w-9 h-9 rounded-full bg-[#0071e3] text-white shadow-md absolute -right-3 top-1/2 -translate-y-1/2 z-10 cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </section>

      {/* Carousel "Cek yang terbaru." */}
      <section className="max-w-[1280px] w-full mx-auto px-4 sm:px-6 py-8">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
          <h2 className="text-[24px] sm:text-[28px] font-bold tracking-tight text-[#1d1d1f]">
            {selectedCategory ? `${selectedCategory}.` : 'Cek yang terbaru.'}
          </h2>
          {(selectedCategory || searchQuery) && (
            <button
              type="button"
              onClick={() => {
                setSelectedCategory(null);
                setSearchQuery('');
              }}
              className="rounded-full border border-[#d2d2d7] px-4 py-1.5 text-[12px] font-medium hover:bg-[#f5f5f7] cursor-pointer"
            >
              Reset filter
            </button>
          )}
        </div>

        <div className="relative">
          <button
            type="button"
            onClick={() => scrollTrack(latestTrackRef, -1)}
            aria-label="Geser produk kiri"
            className="hidden md:flex items-center justify-center w-10 h-10 rounded-full bg-[#0071e3] text-white shadow-md absolute -left-4 top-1/2 -translate-y-1/2 z-10 cursor-pointer"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          <div ref={latestTrackRef} className="flex gap-5 overflow-x-auto pb-3 scroll-smooth">
            {latestProducts.map((product) => {
              const activeSize = selectedSizes[product.id] || product.sizes[0];
              return (
                <article
                  key={product.id}
                  className="shrink-0 w-[270px] sm:w-[290px] rounded-2xl border border-[#e5e5e7] bg-white p-6 flex flex-col items-center text-center justify-between"
                >
                  <button
                    type="button"
                    onClick={() => setPreviewProduct(product)}
                    className="w-44 h-44 rounded-xl overflow-hidden bg-[#f9f9fb] flex items-center justify-center cursor-pointer"
                  >
                    <img
                      src={product.image}
                      alt={product.name}
                      className="w-full h-full object-cover"
                    />
                  </button>

                  <div className="mt-4 w-full">
                    <span className="text-[10px] font-bold uppercase tracking-widest text-[#b94e3a]">
                      {product.badge ?? 'MERCH'}
                    </span>
                    <h3 className="mt-1 text-[16px] font-bold text-[#1d1d1f]">
                      {product.name}
                    </h3>
                    <p className="mt-1 text-[12px] text-[#6e6e73]">{product.tagline}</p>

                    <div className="mt-3 flex flex-wrap justify-center gap-1">
                      {product.sizes.slice(0, 4).map((sz) => (
                        <button
                          type="button"
                          key={sz}
                          onClick={() => handleSelectSize(product.id, sz)}
                          className={`px-2 py-0.5 rounded-full text-[10px] font-medium cursor-pointer ${
                            activeSize === sz
                              ? 'bg-[#1d1d1f] text-white'
                              : 'bg-[#f2f2f4] text-[#424245]'
                          }`}
                        >
                          {sz}
                        </button>
                      ))}
                    </div>

                    <div className="mt-3 text-[13px]">
                      {product.compareAtPrice && (
                        <span className="line-through text-[#86868b] mr-2">
                          {formatEuro(product.compareAtPrice)}
                        </span>
                      )}
                      <span className="font-bold text-[#1d1d1f]">
                        {formatEuro(product.price)}
                      </span>
                    </div>

                    <button
                      type="button"
                      disabled={product.soldOut}
                      onClick={() => handleAddToCart(product)}
                      className={`mt-4 rounded-full px-6 py-2 text-[12px] font-semibold transition-colors ${
                        product.soldOut
                          ? 'bg-[#e5e5e7] text-[#86868b] cursor-not-allowed'
                          : 'bg-[#0071e3] text-white hover:bg-[#0062c4] cursor-pointer'
                      }`}
                    >
                      {product.soldOut ? 'Habis' : 'Beli sekarang'}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => scrollTrack(latestTrackRef, 1)}
            aria-label="Geser produk kanan"
            className="hidden md:flex items-center justify-center w-10 h-10 rounded-full bg-[#0071e3] text-white shadow-md absolute -right-4 top-1/2 -translate-y-1/2 z-10 cursor-pointer"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      </section>

      {/* 2-Column Promo Grid */}
      <section className="max-w-[1280px] w-full mx-auto px-4 sm:px-6 py-4 grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="rounded-2xl border border-[#e5e5e7] bg-[#f9f9fb] p-8 flex flex-col items-center text-center justify-between">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-widest text-[#b94e3a]">
              NEW
            </span>
            <h3 className="mt-1 text-[28px] font-bold text-[#1d1d1f]">
              Jaket Windbreaker 2027
            </h3>
            <p className="mt-1 text-[14px] text-[#6e6e73]">
              Siap cuaca dinamis. Mulai 65,00 €.
            </p>
            <button
              type="button"
              onClick={() => jumpToCategory('JAKET WINDBREAKER')}
              className="mt-4 rounded-full bg-[#0071e3] text-white px-6 py-2 text-[13px] font-semibold hover:bg-[#0062c4] cursor-pointer"
            >
              Beli sekarang
            </button>
          </div>
          <img
            src={makeSampleSvg('WINDBREAKER', 1, '#f9f9fb')}
            alt="Jaket Windbreaker"
            className="mt-6 w-52 h-52 object-contain"
          />
        </div>

        <div className="flex flex-col gap-5">
          <div className="rounded-2xl border border-[#e5e5e7] bg-white p-6 flex items-center justify-between gap-4 flex-1">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-widest text-[#b94e3a]">
                NEW
              </span>
              <h3 className="text-[22px] font-bold text-[#1d1d1f]">
                Tumbler &amp; Slayer
              </h3>
              <p className="text-[13px] text-[#6e6e73]">Mulai 45,00 €.</p>
              <button
                type="button"
                onClick={() => jumpToCategory('TUMBLER')}
                className="mt-3 rounded-full bg-[#0071e3] text-white px-5 py-1.5 text-[12px] font-semibold cursor-pointer"
              >
                Beli sekarang
              </button>
            </div>
            <img
              src={makeSampleSvg('TUMBLER', 2, '#ffffff')}
              alt="Tumbler"
              className="w-32 h-32 object-contain shrink-0"
            />
          </div>

          <div className="rounded-2xl border border-[#e5e5e7] bg-white p-6 flex items-center justify-between gap-4 flex-1">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-widest text-[#b94e3a]">
                NEW
              </span>
              <h3 className="text-[22px] font-bold text-[#1d1d1f]">
                Lanyard &amp; Keychain
              </h3>
              <p className="text-[13px] text-[#6e6e73]">Mulai 45,00 €.</p>
              <button
                type="button"
                onClick={() => jumpToCategory('LANYARD')}
                className="mt-3 rounded-full bg-[#0071e3] text-white px-5 py-1.5 text-[12px] font-semibold cursor-pointer"
              >
                Beli sekarang
              </button>
            </div>
            <img
              src={makeSampleSvg('LANYARD', 3, '#ffffff')}
              alt="Lanyard"
              className="w-32 h-32 object-contain shrink-0"
            />
          </div>
        </div>
      </section>

      {/* 3-Column Value Props */}
      <section className="max-w-[1280px] w-full mx-auto px-4 sm:px-6 py-10 border-b border-[#e5e5e7]">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
          <div className="flex flex-col items-center">
            <ShieldCheck className="w-10 h-10 text-[#6e6e73] stroke-[1.4]" />
            <h3 className="mt-3 text-[18px] font-bold text-[#1d1d1f]">
              Rekap &amp; konfirmasi resmi.
            </h3>
            <p className="mt-1 text-[13px] text-[#6e6e73] max-w-xs">
              Data pesanan terhubung dengan akun Google untuk validasi pembeli.
            </p>
            <button
              type="button"
              onClick={() => setBagOpen(true)}
              className="mt-2 text-[12px] font-medium text-[#0071e3] hover:underline cursor-pointer"
            >
              Lebih lanjut &gt;
            </button>
          </div>

          <div className="flex flex-col items-center">
            <FileText className="w-10 h-10 text-[#0071e3] stroke-[1.4]" />
            <h3 className="mt-3 text-[18px] font-bold text-[#1d1d1f]">
              Nota .docx otomatis
            </h3>
            <p className="mt-1 text-[13px] text-[#6e6e73] max-w-xs">
              Dokumen nota langsung dikirim ke email saat tombol Commander ditekan.
            </p>
            <button
              type="button"
              onClick={() => setBagOpen(true)}
              className="mt-2 text-[12px] font-medium text-[#0071e3] hover:underline cursor-pointer"
            >
              Lebih lanjut &gt;
            </button>
          </div>

          <div className="flex flex-col items-center">
            <Truck className="w-10 h-10 text-[#6e6e73] stroke-[1.4]" />
            <h3 className="mt-3 text-[18px] font-bold text-[#1d1d1f]">
              Kirim atau ambil di desk.
            </h3>
            <p className="mt-1 text-[13px] text-[#6e6e73] max-w-xs">
              Pengiriman ekspedisi atau pengambilan langsung sesuai jadwal divisi.
            </p>
            <button
              type="button"
              onClick={() => helpRef.current?.scrollIntoView({ behavior: 'smooth' })}
              className="mt-2 text-[12px] font-medium text-[#0071e3] hover:underline cursor-pointer"
            >
              Lebih lanjut &gt;
            </button>
          </div>
        </div>
      </section>

      {/* 4-Column Accessory Cards */}
      <section className="max-w-[1280px] w-full mx-auto px-4 sm:px-6 py-10">
        <h2 className="text-[24px] font-bold tracking-tight text-[#1d1d1f] mb-5">
          Aksesori unggulan WAPEALA.
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {accessoryCards.map((item) => (
            <button
              type="button"
              key={item.title}
              onClick={() => jumpToCategory(item.cat)}
              className="text-left rounded-2xl border border-[#e5e5e7] bg-white p-5 hover:shadow-md transition-shadow cursor-pointer flex flex-col justify-between"
            >
              <div className="h-36 w-full rounded-xl bg-[#f9f9fb] overflow-hidden flex items-center justify-center mb-4">
                {item.sample && (
                  <img
                    src={item.sample.image}
                    alt={item.title}
                    className="h-full w-full object-cover"
                  />
                )}
              </div>
              <div>
                <h3 className="text-[16px] font-bold text-[#1d1d1f]">{item.title}</h3>
                <p className="mt-1 text-[12px] text-[#6e6e73]">{item.sub}</p>
                <p className="mt-3 text-[12px] font-medium text-[#1d1d1f]">
                  Tersedia mulai {formatEuro(item.minPrice)}.
                </p>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* 4-Card Services Grid */}
      <section className="max-w-[1280px] w-full mx-auto px-4 sm:px-6 py-6">
        <h2 className="text-[24px] font-bold tracking-tight text-[#1d1d1f] mb-5">
          Layanan pemesanan &amp; rekap.
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {[
            { tag: 'IN DESK', title: 'Kirim atau ambil', desc: 'Atur pengiriman atau pickup di sekretariat.' },
            { tag: 'REKAP', title: 'Pesanan divisi', desc: 'Satukan rekap ukuran per anggota.' },
            { tag: 'DOCX', title: 'Nota otomatis', desc: 'Lampiran nota .docx terkirim ke email.' },
            { tag: 'SUPPORT', title: 'Bantuan untukmu', desc: 'Konfirmasi stok & revisi data pesanan.' },
          ].map((card) => (
            <div
              key={card.title}
              className="rounded-2xl border border-[#e5e5e7] bg-white p-6 flex flex-col justify-between"
            >
              <div>
                <span className="text-[10px] font-bold uppercase tracking-widest text-[#6e6e73]">
                  {card.tag}
                </span>
                <h3 className="mt-2 text-[18px] font-bold text-[#1d1d1f]">{card.title}</h3>
                <p className="mt-2 text-[13px] text-[#6e6e73]">{card.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Split Help Banner */}
      <section ref={helpRef} className="max-w-[1280px] w-full mx-auto px-4 sm:px-6 py-6">
        <div className="rounded-2xl border border-[#e5e5e7] bg-[#f5f5f7] overflow-hidden grid grid-cols-1 md:grid-cols-2">
          <div className="p-8 bg-white flex flex-col items-center justify-center text-center border-b md:border-b-0 md:border-r border-[#e5e5e7]">
            <div className="w-24 h-24 rounded-full overflow-hidden border border-[#1d1d1f] bg-white flex items-center justify-center">
              <img
                src={WAPEALA_LOGO_SRC}
                alt="Tim WAPEALA"
                className="w-full h-full object-cover scale-125"
              />
            </div>
            <p className="mt-3 text-[12px] font-semibold text-[#1d1d1f]">
              WAPEALA Merchandise Desk
            </p>
          </div>
          <div className="p-8 sm:p-12 flex flex-col items-center justify-center text-center">
            <h3 className="text-[28px] font-bold text-[#1d1d1f]">Butuh bantuan?</h3>
            <p className="mt-2 text-[14px] text-[#6e6e73]">
              Dapatkan bantuan pemesanan, ukuran, atau nota yang kamu butuhkan.
            </p>
            <a
              href="mailto:wapeala@example.com"
              className="mt-5 rounded-full border border-[#0071e3] text-[#0071e3] px-7 py-2.5 text-[13px] font-medium hover:bg-[#0071e3] hover:text-white transition-colors"
            >
              Hubungi kami
            </a>
          </div>
        </div>
      </section>

      {/* Footer 5-Kolom Ala iBox */}
      <footer className="mt-auto border-t border-[#e5e5e7] bg-white px-4 sm:px-6 pt-12 pb-8 text-[#424245]">
        <div className="max-w-[1280px] mx-auto">
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-8 pb-10 border-b border-[#e5e5e7]">
            <div>
              <h4 className="text-[13px] font-bold text-[#1d1d1f] mb-4">Belanja</h4>
              <ul className="space-y-2.5 text-[12px]">
                {['KAOS', 'POLO SHIRT', 'JAKET WINDBREAKER', 'TUMBLER', 'TOTEBAG', 'LANYARD'].map((cat) => (
                  <li key={cat}>
                    <button
                      type="button"
                      onClick={() => jumpToCategory(cat)}
                      className="hover:text-[#0071e3] transition-colors cursor-pointer"
                    >
                      {cat}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h4 className="text-[13px] font-bold text-[#1d1d1f] mb-4">Layanan</h4>
              <ul className="space-y-2.5 text-[12px]">
                <li>
                  <button type="button" onClick={() => helpRef.current?.scrollIntoView({ behavior: 'smooth' })} className="hover:text-[#0071e3] cursor-pointer">
                    Layanan Pelanggan
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => setBagOpen(true)} className="hover:text-[#0071e3] cursor-pointer">
                    Rekap Divisi
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => setBagOpen(true)} className="hover:text-[#0071e3] cursor-pointer">
                    Nota Otomatis (.docx)
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => setBagOpen(true)} className="hover:text-[#0071e3] cursor-pointer">
                    Pickup Sekretariat
                  </button>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="text-[13px] font-bold text-[#1d1d1f] mb-4">Tentang WAPEALA</h4>
              <ul className="space-y-2.5 text-[12px]">
                <li><a href="#" className="hover:text-[#0071e3]">Tentang Kami</a></li>
                <li>
                  <button type="button" onClick={() => helpRef.current?.scrollIntoView({ behavior: 'smooth' })} className="hover:text-[#0071e3] cursor-pointer">
                    Hubungi Kami
                  </button>
                </li>
                <li><a href="mailto:wapeala@example.com" className="hover:text-[#0071e3]">Pertanyaan Umum (FAQ)</a></li>
                <li>
                  <button type="button" onClick={() => helpRef.current?.scrollIntoView({ behavior: 'smooth' })} className="hover:text-[#0071e3] cursor-pointer">
                    Lokasi Desk
                  </button>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="text-[13px] font-bold text-[#1d1d1f] mb-4">Kebijakan</h4>
              <ul className="space-y-2.5 text-[12px]">
                <li><a href="#" className="hover:text-[#0071e3]">Kebijakan Pengiriman</a></li>
                <li><a href="#" className="hover:text-[#0071e3]">Kebijakan Pembayaran</a></li>
                <li><a href="#" className="hover:text-[#0071e3]">Kebijakan Privasi</a></li>
                <li>
                  <button type="button" onClick={handleGoogleLogin} className="hover:text-[#0071e3] cursor-pointer">
                    Akun Saya
                  </button>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="text-[13px] font-bold text-[#1d1d1f] mb-4">Official Merch</h4>
              <div className="inline-flex items-center gap-2 rounded-lg border border-[#1d1d1f] px-3 py-2">
                <span className="w-7 h-7 rounded-full overflow-hidden border border-[#d2d2d7] bg-white flex items-center justify-center shrink-0">
                  <img
                    src={WAPEALA_LOGO_SRC}
                    alt="WAPEALA"
                    className="w-full h-full object-cover scale-125"
                  />
                </span>
                <div className="leading-tight">
                  <p className="text-[11px] font-bold text-[#1d1d1f]">WAPEALA</p>
                  <p className="text-[10px] text-[#6e6e73]">Merch 2027</p>
                </div>
              </div>
              <p className="mt-3 text-[11px] text-[#6e6e73]">
                Authorized Merchandise Desk
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-8 text-[12px]">
            <div className="space-y-2 text-[#424245]">
              <p>Jam Layanan: 09:00 - 18:00 WIB</p>
              <p>
                Email:{' '}
                <a href="mailto:wapeala@example.com" className="text-[#0071e3] hover:underline">
                  wapeala@example.com
                </a>
              </p>
              <p>Nota Otomatis: Terkirim via email setelah klik COMMANDER</p>
            </div>

            <div className="md:text-right space-y-4">
              <div>
                <p className="text-[12px] font-semibold text-[#1d1d1f] mb-2">
                  Metode Pembayaran
                </p>
                <div className="flex flex-wrap md:justify-end gap-1.5 text-[10px] font-semibold text-[#424245]">
                  {['QRIS', 'BCA', 'BNI', 'BRI', 'Mandiri', 'GoPay', 'OVO', 'DANA'].map((pay) => (
                    <span key={pay} className="rounded border border-[#e5e5e7] bg-[#f9f9fb] px-2 py-0.5">
                      {pay}
                    </span>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-[12px] font-semibold text-[#1d1d1f] mb-2">
                  Jasa Pengiriman
                </p>
                <div className="flex flex-wrap md:justify-end gap-1.5 text-[10px] font-semibold text-[#424245]">
                  {['Pickup Desk', 'JNE', 'J&T', 'GrabExpress'].map((ship) => (
                    <span key={ship} className="rounded border border-[#e5e5e7] bg-[#f9f9fb] px-2 py-0.5">
                      {ship}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="mt-8 pt-4 border-t border-[#f0f0f2] flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-[#86868b]">
            <span>© 2027 WAPEALA Merchandise. All rights reserved.</span>
            <span>Nota otomatis (.docx) via /api/send-receipt</span>
          </div>
        </div>
      </footer>

      {/* Quick View Modal */}
      {previewProduct && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-2xl grid grid-cols-1 md:grid-cols-2 overflow-hidden relative">
            <button
              type="button"
              onClick={() => setPreviewProduct(null)}
              aria-label="Tutup"
              className="absolute top-4 right-4 z-10 w-8 h-8 rounded-full bg-[#f2f2f4] flex items-center justify-center cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="p-6 bg-[#f9f9fb] flex items-center justify-center">
              <img
                src={previewProduct.image}
                alt={previewProduct.name}
                className="w-full aspect-square rounded-2xl object-cover"
              />
            </div>

            <div className="p-6 flex flex-col justify-between">
              <div>
                <div className="inline-flex items-center gap-2 mb-2">
                  <span className="w-5 h-5 rounded-full overflow-hidden border border-[#1d1d1f] flex items-center justify-center">
                    <img
                      src={WAPEALA_LOGO_SRC}
                      alt="WAPEALA"
                      className="w-full h-full object-cover scale-125"
                    />
                  </span>
                  <span className="text-[11px] font-semibold uppercase text-[#6e6e73]">
                    {previewProduct.category}
                  </span>
                </div>
                <h3 className="text-[20px] font-bold text-[#1d1d1f]">
                  {previewProduct.name}
                </h3>
                <p className="mt-2 text-[18px] font-bold text-[#1d1d1f]">
                  {formatEuro(previewProduct.price)}
                </p>

                <div className="mt-5 flex flex-wrap gap-1.5">
                  {previewProduct.sizes.map((sz) => {
                    const active =
                      (selectedSizes[previewProduct.id] ||
                        previewProduct.sizes[0]) === sz;
                    return (
                      <button
                        type="button"
                        key={sz}
                        onClick={() => handleSelectSize(previewProduct.id, sz)}
                        className={`px-3 py-1 rounded-full text-[11px] font-medium cursor-pointer ${
                          active
                            ? 'bg-[#1d1d1f] text-white'
                            : 'bg-[#f2f2f4] text-[#424245]'
                        }`}
                      >
                        {sz}
                      </button>
                    );
                  })}
                </div>
              </div>

              <button
                type="button"
                disabled={previewProduct.soldOut}
                onClick={() => handleAddToCart(previewProduct)}
                className={`mt-8 w-full rounded-full py-3 text-[13px] font-semibold ${
                  previewProduct.soldOut
                    ? 'bg-[#e5e5e7] text-[#86868b] cursor-not-allowed'
                    : 'bg-[#0071e3] text-white hover:bg-[#0062c4] cursor-pointer'
                }`}
              >
                {previewProduct.soldOut ? 'Habis' : 'Beli sekarang'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Cart Drawer */}
      {bagOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 flex justify-end">
          <div className="bg-white w-full max-w-md h-full shadow-2xl flex flex-col justify-between p-6">
            <div className="flex flex-col min-h-0 flex-1">
              <div className="flex items-center justify-between pb-4 border-b border-[#e5e5e7]">
                <span className="inline-flex items-center gap-2 text-[16px] font-bold">
                  <ShoppingBag className="w-4 h-4" />
                  <span>Keranjang ({bagCount})</span>
                </span>
                <button
                  type="button"
                  onClick={() => setBagOpen(false)}
                  aria-label="Tutup keranjang"
                  className="w-8 h-8 rounded-full bg-[#f2f2f4] flex items-center justify-center cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {bag.length === 0 ? (
                <p className="py-20 text-center text-[14px] text-[#6e6e73]">
                  Keranjang masih kosong.
                </p>
              ) : (
                <div className="divide-y divide-[#f0f0f2] overflow-y-auto flex-1 pr-1">
                  {bag.map((line) => (
                    <div key={line.key} className="py-4 flex gap-4">
                      <img
                        src={line.product.image}
                        alt={line.product.name}
                        className="w-16 h-16 rounded-xl object-cover bg-[#f9f9fb] shrink-0"
                      />
                      <div className="flex-1 min-w-0">
                        <p className="text-[14px] font-semibold truncate">
                          {line.product.name}
                        </p>
                        <p className="text-[12px] text-[#6e6e73]">Ukuran: {line.size}</p>
                        <div className="mt-2 flex items-center justify-between">
                          <span className="text-[13px] font-bold">
                            {formatEuro(line.product.price * line.qty)}
                          </span>
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => handleQtyChange(line.key, -1)}
                              className="w-7 h-7 rounded-full bg-[#f2f2f4] flex items-center justify-center cursor-pointer"
                            >
                              <Minus className="w-3 h-3" />
                            </button>
                            <span className="text-[13px] font-medium w-4 text-center">
                              {line.qty}
                            </span>
                            <button
                              type="button"
                              onClick={() => handleQtyChange(line.key, 1)}
                              className="w-7 h-7 rounded-full bg-[#f2f2f4] flex items-center justify-center cursor-pointer"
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
                <div className="flex justify-between text-[15px] font-bold">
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
                  className="w-full rounded-full bg-[#0071e3] text-white py-3 text-[14px] font-semibold hover:bg-[#0062c4] cursor-pointer disabled:opacity-50"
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