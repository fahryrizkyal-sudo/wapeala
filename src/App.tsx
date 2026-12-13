import { useState, useRef } from 'react';
import {
  Search,
  ShoppingBag,
  User,
  Menu,
  X,
  Plus,
  Minus,
  ArrowRight,
  ArrowLeft,
} from 'lucide-react';

interface Variant {
  colorName: string;
  colorHex: string;
}

interface Product {
  id: string;
  name: string;
  section: 'knitwear' | 'breezewear' | 'carousel';
  price: number;
  compareAtPrice?: number;
  soldOut?: boolean;
  saveBadge?: string;
  sizes: string[];
  description: string;
  variants: Variant[];
}

interface CartItem {
  key: string;
  product: Product;
  variant: Variant;
  size: string;
  quantity: number;
}

const PRODUCTS: Product[] = [
  // Grid 1 (sesuai IMG_0699)
  {
    id: 'layer-cake-long-sleeve',
    name: 'LAYER CAKE LONG SLEEVE',
    section: 'knitwear',
    price: 379000,
    compareAtPrice: 799000,
    soldOut: true,
    sizes: ['S', 'M', 'L', 'XL'],
    description: 'Layer Cake Long Sleeve.',
    variants: [
      { colorName: 'Forest / Burgundy', colorHex: '#233B2E' },
      { colorName: 'Navy', colorHex: '#19234A' },
    ],
  },
  {
    id: 'cable-knit-cotton-gg-half-zip',
    name: 'CABLE-KNIT COTTON GG HALF-ZIP SWEATER',
    section: 'knitwear',
    price: 379000,
    compareAtPrice: 799000,
    soldOut: true,
    sizes: ['S', 'M', 'L', 'XL'],
    description: 'Cable-Knit Cotton GG Half-Zip Sweater.',
    variants: [
      { colorName: 'Dark Espresso', colorHex: '#3B2822' },
      { colorName: 'Mahogany', colorHex: '#6E2A25' },
      { colorName: 'Cream', colorHex: '#F3EFE6' },
    ],
  },
  {
    id: 'grand-prix-knitwear',
    name: 'GRAND PRIX KNITWEAR',
    section: 'knitwear',
    price: 429000,
    compareAtPrice: 999000,
    sizes: ['S', 'M', 'L', 'XL'],
    description: 'Grand Prix Knitwear.',
    variants: [
      { colorName: 'Off White / Green', colorHex: '#111111' },
      { colorName: 'White', colorHex: '#F3F2EE' },
    ],
  },
  {
    id: 'button-half-zip-knits',
    name: 'BUTTON HALF ZIP KNITS',
    section: 'knitwear',
    price: 449000,
    sizes: ['S', 'M', 'L', 'XL'],
    description: 'Button Half Zip Knits.',
    variants: [
      { colorName: 'Charcoal', colorHex: '#4E5052' },
      { colorName: 'Rust', colorHex: '#7A382E' },
      { colorName: 'Sand', colorHex: '#EFE4C8' },
    ],
  },

  // Grid 2 (sesuai IMG_0701)
  {
    id: 'cheetah-t-shirt-foaming',
    name: 'CHEETAH T-SHIRT FOAMING',
    section: 'breezewear',
    price: 199000,
    compareAtPrice: 399000,
    soldOut: true,
    sizes: ['S', 'M', 'L', 'XL'],
    description: 'Cheetah T-Shirt Foaming.',
    variants: [
      { colorName: 'Black', colorHex: '#141414' },
      { colorName: 'White', colorHex: '#F5F5F5' },
    ],
  },
  {
    id: 'henley-breezewear-longsleeve',
    name: 'HENLEY BREEZEWEAR LONGSLEEVE',
    section: 'breezewear',
    price: 199000,
    compareAtPrice: 399000,
    soldOut: true,
    sizes: ['S', 'M', 'L', 'XL'],
    description: 'Henley Breezewear Longsleeve.',
    variants: [
      { colorName: 'Black', colorHex: '#111111' },
      { colorName: 'Navy', colorHex: '#1E2D5E' },
      { colorName: 'Burgundy', colorHex: '#6E2323' },
      { colorName: 'Stone', colorHex: '#8E8A84' },
      { colorName: 'Ecru', colorHex: '#EFECE6' },
    ],
  },
  {
    id: 'half-zip-breezewear-signore',
    name: 'HALF ZIP BREEZEWEAR SIGNORE',
    section: 'breezewear',
    price: 279000,
    compareAtPrice: 499000,
    soldOut: true,
    sizes: ['S', 'M', 'L', 'XL'],
    description: 'Half Zip Breezewear Signore.',
    variants: [
      { colorName: 'Black', colorHex: '#111111' },
      { colorName: 'Brown', colorHex: '#6B362E' },
      { colorName: 'Cobalt', colorHex: '#1E2F6B' },
    ],
  },
  {
    id: 'henley-shirt-breezewear-2-34',
    name: 'HENLEY SHIRT BREEZEWEAR 2.0 - 3/4 SLEEVE - WHITE',
    section: 'breezewear',
    price: 149000,
    soldOut: true,
    sizes: ['S', 'M', 'L', 'XL'],
    description: 'Henley Shirt Breezewear 2.0 - 3/4 Sleeve - White.',
    variants: [{ colorName: 'White', colorHex: '#F6F5F0' }],
  },

  // Carousel (sesuai IMG_0703)
  {
    id: 'layer-cake-polo-knitwear',
    name: 'Layer Cake Polo Knitwear',
    section: 'carousel',
    price: 249000,
    compareAtPrice: 449000,
    saveBadge: 'Save 200.000,00',
    sizes: ['S', 'M', 'L', 'XL'],
    description: 'Layer Cake Polo Knitwear.',
    variants: [{ colorName: 'Black / Pink', colorHex: '#181818' }],
  },
  {
    id: 'overshirt-denim',
    name: 'Overshirt Denim',
    section: 'carousel',
    price: 249000,
    compareAtPrice: 499000,
    saveBadge: 'Save 250.000,00',
    sizes: ['S', 'M', 'L', 'XL'],
    description: 'Overshirt Denim.',
    variants: [{ colorName: 'Washed Black', colorHex: '#19191B' }],
  },
  {
    id: 'minimal-knitwear-half-zip',
    name: 'Minimal Knitwear Half Zip',
    section: 'carousel',
    price: 299000,
    compareAtPrice: 699000,
    saveBadge: 'Save 400.000,00',
    sizes: ['S', 'M', 'L', 'XL'],
    description: 'Minimal Knitwear Half Zip.',
    variants: [{ colorName: 'Brown', colorHex: '#3A281E' }],
  },
  {
    id: 'cotton-rich-half-zip-knitwear',
    name: 'Cotton Rich Half Zip Knitwear',
    section: 'carousel',
    price: 249000,
    compareAtPrice: 699000,
    saveBadge: 'Save 450.000,00',
    sizes: ['S', 'M', 'L', 'XL'],
    description: 'Cotton Rich Half Zip Knitwear.',
    variants: [{ colorName: 'Olive', colorHex: '#3E4B27' }],
  },
];

const formatPriceID = (value: number) =>
  'RP ' +
  value.toLocaleString('id-ID', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

const formatShortPriceID = (value: number) =>
  value.toLocaleString('id-ID', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

export function App() {
  const [activeSwatches, setActiveSwatches] = useState<Record<string, number>>({});
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [modalSwatchIdx, setModalSwatchIdx] = useState(0);
  const [modalSize, setModalSize] = useState('L');

  const [cart, setCart] = useState<CartItem[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const [showAllKnitwear, setShowAllKnitwear] = useState(false);
  const [showAllBreezewear, setShowAllBreezewear] = useState(false);
  const [carouselOffset, setCarouselOffset] = useState(0);

  const knitwearRef = useRef<HTMLElement | null>(null);
  const breezewearRef = useRef<HTMLElement | null>(null);

  const knitwearProducts = PRODUCTS.filter((p) => p.section === 'knitwear');
  const breezewearProducts = PRODUCTS.filter((p) => p.section === 'breezewear');
  const carouselProducts = PRODUCTS.filter((p) => p.section === 'carousel');

  const matchesSearch = (p: Product) =>
    !searchQuery.trim() ||
    p.name.toLowerCase().includes(searchQuery.toLowerCase());

  const openModal = (product: Product, swatchIdx = 0) => {
    setSelectedProduct(product);
    setModalSwatchIdx(swatchIdx);
    setModalSize(product.sizes.includes('L') ? 'L' : product.sizes[0]);
  };

  const addToCart = (product: Product, variant: Variant, size: string) => {
    if (product.soldOut) return;
    const key = `${product.id}-${variant.colorName}-${size}`;
    setCart((prev) => {
      const existing = prev.find((c) => c.key === key);
      if (existing) {
        return prev.map((c) =>
          c.key === key ? { ...c, quantity: c.quantity + 1 } : c
        );
      }
      return [...prev, { key, product, variant, size, quantity: 1 }];
    });
    setSelectedProduct(null);
    setCartOpen(true);
  };

  const changeQty = (key: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((c) => (c.key === key ? { ...c, quantity: c.quantity + delta } : c))
        .filter((c) => c.quantity > 0)
    );
  };

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const cartSubtotal = cart.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0
  );

  const renderGridCard = (product: Product) => {
    const idx = activeSwatches[product.id] ?? 0;
    const variant = product.variants[idx] || product.variants[0];

    return (
      <div key={product.id} className="flex flex-col bg-white">
        {/* Kotak produk putih keabu-abuan polos tanpa gambar */}
        <div
          onClick={() => openModal(product, idx)}
          className="relative aspect-square bg-[#F7F7F7] mb-2.5 cursor-pointer"
        >
          {product.soldOut && (
            <span className="absolute top-2.5 left-2.5 text-[10px] uppercase tracking-[0.06em] text-[#222222]">
              SOLD OUT
            </span>
          )}

          {!product.soldOut && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                openModal(product, idx);
              }}
              aria-label={`Quick add ${product.name}`}
              className="absolute bottom-2 right-2 w-7 h-7 bg-white text-[#111111] flex items-center justify-center border border-neutral-200 hover:bg-[#111111] hover:text-white transition cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        <button
          onClick={() => openModal(product, idx)}
          className="text-left text-[10px] uppercase tracking-[0.05em] text-[#111111] font-medium hover:underline cursor-pointer"
        >
          {product.name}
        </button>

        <div className="flex items-center gap-1.5 mt-1 text-[10px] tracking-wide">
          <span
            className={
              product.compareAtPrice
                ? 'text-[#C62828] font-medium'
                : 'text-[#111111]'
            }
          >
            {formatPriceID(product.price)}
          </span>
          {product.compareAtPrice && (
            <span className="text-neutral-400 line-through">
              {formatPriceID(product.compareAtPrice)}
            </span>
          )}
        </div>

        <div className="flex items-center gap-1.5 mt-2">
          {product.variants.map((v, sIdx) => (
            <button
              key={v.colorName}
              onClick={() =>
                setActiveSwatches((prev) => ({ ...prev, [product.id]: sIdx }))
              }
              title={v.colorName}
              style={{ backgroundColor: v.colorHex }}
              className={`w-3 h-3 rounded-full border cursor-pointer ${
                sIdx === idx
                  ? 'ring-1 ring-offset-1 ring-[#111111] border-[#111111]'
                  : 'border-neutral-300'
              }`}
            />
          ))}
        </div>
      </div>
    );
  };

 const renderCarouselCard = (product: Product) => {
    const idx = activeSwatches[product.id] ?? 0;

    return (
      <div key={product.id} className="flex flex-col bg-white">
        <div
          onClick={() => openModal(product, idx)}
          className="relative aspect-square bg-[#F7F7F7] mb-2.5 cursor-pointer"
        >
          {product.saveBadge && (
            <span className="absolute top-2.5 left-2.5 bg-[#141414] text-white text-[10px] px-2.5 py-1 rounded-full tracking-wide">
              {product.saveBadge}
            </span>
          )}
        </div>
...
        <button
          onClick={() => openModal(product, idx)}
          className="text-center text-[11px] text-[#111111] hover:underline cursor-pointer"
        >
          {product.name}
        </button>

        <div className="flex items-center justify-center gap-1.5 mt-1 text-[11px]">
          <span className="text-[#C62828] font-medium">
            {formatShortPriceID(product.price)}
          </span>
          {product.compareAtPrice && (
            <span className="text-neutral-400 line-through">
              {formatShortPriceID(product.compareAtPrice)}
            </span>
          )}
        </div>
      </div>
    );
  };

  const orderedCarousel =
    carouselOffset === 0
      ? carouselProducts
      : [
          ...carouselProducts.slice(carouselOffset),
          ...carouselProducts.slice(0, carouselOffset),
        ];

  return (
    <div className="min-h-screen bg-white text-[#111111] rounded-none">
      {/* Top Announcement Bar */}
      <div className="bg-black text-white text-[10px] tracking-[0.22em] uppercase py-2 overflow-hidden">
        <div className="animate-marquee">
          {Array.from({ length: 8 }).map((_, i) => (
            <span key={i} className="mx-8 whitespace-nowrap">
              {i % 2 === 0 ? 'FREE SHIPPING' : 'SIGNORE ARCHIVE'}
            </span>
          ))}
        </div>
      </div>

      {/* Header */}
      <header className="sticky top-0 z-30 bg-white border-b border-neutral-200">
        <div className="px-4 sm:px-6 h-12 flex items-center justify-between">
          <button
            onClick={() =>
              knitwearRef.current?.scrollIntoView({ behavior: 'smooth' })
            }
            aria-label="Menu"
            className="p-1 hover:opacity-60 cursor-pointer"
          >
            <Menu className="w-4 h-4 stroke-[1.5]" />
          </button>

          <a
            href="#"
            onClick={() => {
              setSearchQuery('');
              setShowAllKnitwear(false);
              setShowAllBreezewear(false);
            }}
            className="font-serif text-lg sm:text-xl tracking-[0.14em] uppercase font-normal"
          >
            SIGNORE
          </a>

          <div className="flex items-center gap-3.5">
            <button
              onClick={() =>
                breezewearRef.current?.scrollIntoView({ behavior: 'smooth' })
              }
              aria-label="Account"
              className="p-1 hover:opacity-60 cursor-pointer"
            >
              <User className="w-4 h-4 stroke-[1.5]" />
            </button>
            <button
              onClick={() => setSearchOpen((o) => !o)}
              aria-label="Search"
              className="p-1 hover:opacity-60 cursor-pointer"
            >
              <Search className="w-4 h-4 stroke-[1.5]" />
            </button>
            <button
              onClick={() => setCartOpen(true)}
              aria-label="Bag"
              className="relative p-1 hover:opacity-60 cursor-pointer"
            >
              <ShoppingBag className="w-4 h-4 stroke-[1.5]" />
              {cartCount > 0 && (
                <span className="text-[9px] font-semibold ml-0.5">
                  {cartCount}
                </span>
              )}
            </button>
          </div>
        </div>

        {searchOpen && (
          <div className="border-t border-neutral-200 px-4 sm:px-6 py-2.5 bg-white flex items-center gap-2">
            <Search className="w-3.5 h-3.5 text-neutral-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search products..."
              className="w-full text-xs focus:outline-none bg-white"
            />
            <button
              onClick={() => {
                setSearchQuery('');
                setSearchOpen(false);
              }}
              className="text-[10px] uppercase tracking-wider text-neutral-500 cursor-pointer"
            >
              Close
            </button>
          </div>
        )}
      </header>

      {/* Hero Slot (Kosong) */}
      <section className="h-[62vh] min-h-[340px] w-full bg-white border-b border-neutral-200" />

      {/* Editorial Banner 1: TIMELESS KNITWEAR (sesuai IMG_0698) */}
      <section className="relative h-[42vh] min-h-[250px] w-full bg-white border-b border-neutral-200">
        <div className="h-full flex items-end p-4 sm:p-6">
          <p className="max-w-xl text-[#111111] text-[11px] sm:text-xs font-semibold uppercase tracking-[0.04em] leading-snug">
            TIMELESS KNITWEAR — DESIGNED WITH PREMIUM MATERIALS AND A RELAXED
            SILHOUETTE FOR A SOPHISTICATED EVERYDAY LOOK.
          </p>
        </div>
      </section>

      {/* Product Grid 1 + VIEW ALL (sesuai IMG_0699) */}
      <section ref={knitwearRef} className="px-4 sm:px-6 pt-6 pb-10 bg-white">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-x-4 gap-y-8">
          {(showAllKnitwear
            ? PRODUCTS.filter(matchesSearch)
            : knitwearProducts.filter(matchesSearch)
          ).map(renderGridCard)}
        </div>

        <div className="mt-10 flex justify-center">
          <button
            onClick={() => setShowAllKnitwear((prev) => !prev)}
            className="bg-[#111111] text-white text-[10px] font-semibold uppercase tracking-[0.16em] px-8 py-3 hover:bg-neutral-800 cursor-pointer"
          >
            {showAllKnitwear ? 'SHOW LESS' : 'VIEW ALL'}
          </button>
        </div>
      </section>

      {/* Editorial Banner 2: BREEZEWEAR 2.0 (sesuai IMG_0700) */}
      <section className="h-64 sm:h-72 w-full bg-white border-t border-b border-neutral-200 flex flex-col items-center justify-center text-center text-[#111111] px-4">
        <h2 className="text-sm sm:text-base font-bold uppercase tracking-[0.06em] mb-1.5">
          BREEZEWEAR 2.0
        </h2>
        <p className="text-xs sm:text-[13px] font-medium mb-2">
          Represents a new standard of comfort.
        </p>
        <p className="text-xs sm:text-[13px] max-w-md leading-relaxed text-[#222222]">
          With a refined 210 GSM, this fabric feels lighter against the skin
          while delivering the premium drape and timeless look Signore stands
          for.
        </p>
      </section>

      {/* Product Grid 2 + VIEW ALL (sesuai IMG_0701) */}
      <section
        ref={breezewearRef}
        className="px-4 sm:px-6 pt-6 pb-10 bg-white"
      >
        <div className="grid grid-cols-2 md:grid-cols-4 gap-x-4 gap-y-8">
          {(showAllBreezewear
            ? PRODUCTS.filter(matchesSearch)
            : breezewearProducts.filter(matchesSearch)
          ).map(renderGridCard)}
        </div>

        <div className="mt-10 flex justify-center">
          <button
            onClick={() => setShowAllBreezewear((prev) => !prev)}
            className="bg-[#111111] text-white text-[10px] font-semibold uppercase tracking-[0.16em] px-8 py-3 hover:bg-neutral-800 cursor-pointer"
          >
            {showAllBreezewear ? 'SHOW LESS' : 'VIEW ALL'}
          </button>
        </div>
      </section>

      {/* Banner Slot Kosong (sesuai IMG_0702) */}
      <section className="h-56 sm:h-72 w-full bg-white border-t border-b border-neutral-200" />

      {/* Carousel Section (sesuai IMG_0703) */}
      <section className="px-4 sm:px-6 py-8 bg-white">
        <div className="mb-4">
          <button
            onClick={() => setShowAllKnitwear(true)}
            className="inline-flex items-center gap-2 text-xs text-[#111111] hover:opacity-65 cursor-pointer"
          >
            <span>View all</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-x-4 gap-y-8">
          {orderedCarousel.filter(matchesSearch).map(renderCarouselCard)}
        </div>

        <div className="mt-6 flex items-center justify-between gap-4">
          <div className="flex-1 h-[3px] bg-neutral-200 overflow-hidden">
            <div
              className="h-full bg-[#333333] transition-all duration-300"
              style={{
                width: '32%',
                marginLeft: `${(carouselOffset / Math.max(carouselProducts.length, 1)) * 68}%`,
              }}
            />
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() =>
                setCarouselOffset((prev) =>
                  prev === 0 ? carouselProducts.length - 1 : prev - 1
                )
              }
              aria-label="Previous items"
              className="w-7 h-7 rounded-full border border-neutral-200 flex items-center justify-center text-neutral-600 hover:text-black hover:border-neutral-400 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() =>
                setCarouselOffset(
                  (prev) => (prev + 1) % carouselProducts.length
                )
              }
              aria-label="Next items"
              className="w-7 h-7 rounded-full border border-neutral-200 flex items-center justify-center text-neutral-600 hover:text-black hover:border-neutral-400 cursor-pointer"
            >
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </section>

      {/* Shipping & Order Confirmation (sesuai IMG_0704) */}
      <section className="px-4 sm:px-6 pt-8 pb-10 text-xs leading-relaxed text-[#222222] max-w-2xl space-y-4 bg-white">
        <p className="font-bold uppercase tracking-[0.03em] text-[#111111]">
          SHIPPING &amp; ORDER CONFIRMATION
        </p>
        <p>
          Begitu pesanan kamu berhasil dilakukan, kamu akan langsung menerima
          email konfirmasi. Tim kami akan segera memproses pesananmu agar bisa
          dikirim secepat mungkin.
        </p>
        <p>
          Kamu juga akan menerima email berisi <strong>nomor resi (tracking)</strong>{' '}
          agar bisa memantau status pengiriman secara real-time.
        </p>
        <p>
          Untuk pengiriman di seluruh Indonesia, estimasi waktu pengiriman akan
          mengikuti lokasi dan jasa ekspedisi yang dipilih saat checkout.
        </p>
        <p>
          Jika dalam waktu yang wajar kamu belum menerima paketmu, silakan hubungi
          kami dengan mencantumkan nomor pesanan agar kami bisa bantu cek dan
          cari solusinya secepat mungkin.
        </p>
        <p className="italic text-[#333333] pt-1">
          During the launch of collections, due to the high demand concentrated
          in a few days, it is possible that deliveries may be delayed.
        </p>
      </section>

      {/* Footer Instagram (sesuai IMG_0704) */}
      <footer className="px-4 sm:px-6 pb-8 pt-2 bg-white">
        <a
          href="#"
          aria-label="Instagram"
          className="inline-block text-[#111111] hover:opacity-60"
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
            className="w-5 h-5"
          >
            <rect x="2.5" y="2.5" width="19" height="19" rx="5" />
            <circle cx="12" cy="12" r="4" />
            <circle
              cx="17.5"
              cy="6.5"
              r="1"
              fill="currentColor"
              stroke="none"
            />
          </svg>
        </a>
      </footer>

      {/* Product Detail Modal */}
      {selectedProduct && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-2xl grid grid-cols-1 md:grid-cols-2 border border-neutral-200 relative">
            <button
              onClick={() => setSelectedProduct(null)}
              aria-label="Close modal"
              className="absolute top-2.5 right-2.5 z-10 w-7 h-7 bg-white flex items-center justify-center border border-neutral-200 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>

            <div className="aspect-square bg-[#F7F7F7]" />

            <div className="p-6 flex flex-col justify-between bg-white">
              <div>
                <h3 className="text-xs font-bold uppercase tracking-[0.06em] mb-1.5">
                  {selectedProduct.name}
                </h3>
                <div className="flex items-center gap-2 text-xs mb-3">
                  <span
                    className={
                      selectedProduct.compareAtPrice
                        ? 'text-[#C62828] font-medium'
                        : ''
                    }
                  >
                    {formatPriceID(selectedProduct.price)}
                  </span>
                  {selectedProduct.compareAtPrice && (
                    <span className="text-neutral-400 line-through">
                      {formatPriceID(selectedProduct.compareAtPrice)}
                    </span>
                  )}
                </div>

                <p className="text-xs text-neutral-600 mb-4">
                  {selectedProduct.description}
                </p>

                <p className="text-[10px] uppercase tracking-[0.14em] mb-1.5">
                  COLOR: {selectedProduct.variants[modalSwatchIdx].colorName}
                </p>
                <div className="flex items-center gap-2 mb-4">
                  {selectedProduct.variants.map((v, idx) => (
                    <button
                      key={v.colorName}
                      onClick={() => setModalSwatchIdx(idx)}
                      style={{ backgroundColor: v.colorHex }}
                      className={`w-4 h-4 rounded-full border cursor-pointer ${
                        idx === modalSwatchIdx
                          ? 'ring-1 ring-offset-2 ring-[#111111]'
                          : 'border-neutral-300'
                      }`}
                    />
                  ))}
                </div>

                <p className="text-[10px] uppercase tracking-[0.14em] mb-1.5">
                  SIZE
                </p>
                <div className="flex flex-wrap gap-1.5 mb-6">
                  {selectedProduct.sizes.map((sz) => (
                    <button
                      key={sz}
                      onClick={() => setModalSize(sz)}
                      className={`px-3 py-1.5 text-[10px] uppercase border cursor-pointer ${
                        modalSize === sz
                          ? 'bg-[#111111] text-white border-[#111111]'
                          : 'border-neutral-300 text-[#111111]'
                      }`}
                    >
                      {sz}
                    </button>
                  ))}
                </div>
              </div>

              <button
                disabled={selectedProduct.soldOut}
                onClick={() =>
                  addToCart(
                    selectedProduct,
                    selectedProduct.variants[modalSwatchIdx],
                    modalSize
                  )
                }
                className={`w-full py-3 text-[10px] font-bold uppercase tracking-[0.16em] ${
                  selectedProduct.soldOut
                    ? 'bg-neutral-200 text-neutral-500 cursor-not-allowed'
                    : 'bg-[#111111] text-white hover:bg-neutral-800 cursor-pointer'
                }`}
              >
                {selectedProduct.soldOut ? 'SOLD OUT' : 'ADD TO BAG'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Slide-Over Bag Drawer */}
      {cartOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 flex justify-end">
          <div className="bg-white w-full max-w-sm h-full flex flex-col justify-between p-5 border-l border-neutral-200">
            <div>
              <div className="flex items-center justify-between pb-3 border-b border-neutral-200">
                <span className="text-[11px] font-bold uppercase tracking-[0.16em]">
                  BAG ({cartCount})
                </span>
                <button
                  onClick={() => setCartOpen(false)}
                  aria-label="Close bag"
                  className="p-1 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {cart.length === 0 ? (
                <p className="text-xs text-neutral-500 py-14 text-center">
                  Your bag is empty.
                </p>
              ) : (
                <div className="divide-y divide-neutral-200 max-h-[65vh] overflow-y-auto mt-2">
                  {cart.map((item) => (
                    <div key={item.key} className="py-3 flex gap-3">
                      <div className="w-14 h-16 bg-[#F7F7F7] shrink-0" />
                      <div className="flex-1">
                        <p className="text-[11px] font-medium uppercase">
                          {item.product.name}
                        </p>
                        <p className="text-[10px] text-neutral-500">
                          {item.variant.colorName} / {item.size}
                        </p>
                        <p className="text-[11px] mt-1">
                          {formatPriceID(item.product.price * item.quantity)}
                        </p>
                        <div className="flex items-center gap-2 mt-1.5">
                          <button
                            onClick={() => changeQty(item.key, -1)}
                            className="w-5 h-5 border border-neutral-300 flex items-center justify-center cursor-pointer"
                          >
                            <Minus className="w-2.5 h-2.5" />
                          </button>
                          <span className="text-[11px]">{item.quantity}</span>
                          <button
                            onClick={() => changeQty(item.key, 1)}
                            className="w-5 h-5 border border-neutral-300 flex items-center justify-center cursor-pointer"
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

            {cart.length > 0 && (
              <div className="pt-4 border-t border-neutral-200">
                <div className="flex justify-between text-[11px] uppercase tracking-[0.14em] mb-3">
                  <span>SUBTOTAL</span>
                  <span className="font-semibold">
                    {formatPriceID(cartSubtotal)}
                  </span>
                </div>
                <button
                  onClick={() =>
                    alert(`Checkout: ${formatPriceID(cartSubtotal)}`)
                  }
                  className="w-full bg-[#111111] text-white text-[10px] font-bold uppercase tracking-[0.18em] py-3 hover:bg-neutral-800 cursor-pointer"
                >
                  CHECKOUT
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