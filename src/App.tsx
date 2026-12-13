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

interface ColorOption {
  name: string;
  hex: string;
}

interface StoreItem {
  id: string;
  title: string;
  group: 'knitwear' | 'breezewear' | 'carousel';
  price: number;
  originalPrice?: number;
  soldOut?: boolean;
  saveLabel?: string;
  sizes: string[];
  colors: ColorOption[];
}

interface BagEntry {
  id: string;
  item: StoreItem;
  color: ColorOption;
  size: string;
  qty: number;
}

const ITEMS: StoreItem[] = [
  // Grid 1
  {
    id: 'layer-cake-long-sleeve',
    title: 'LAYER CAKE LONG SLEEVE',
    group: 'knitwear',
    price: 379000,
    originalPrice: 799000,
    soldOut: true,
    sizes: ['S', 'M', 'L', 'XL'],
    colors: [
      { name: 'Forest / Burgundy', hex: '#233B2E' },
      { name: 'Navy', hex: '#19234A' },
    ],
  },
  {
    id: 'cable-knit-cotton-gg-half-zip',
    title: 'CABLE-KNIT COTTON GG HALF-ZIP SWEATER',
    group: 'knitwear',
    price: 379000,
    originalPrice: 799000,
    soldOut: true,
    sizes: ['S', 'M', 'L', 'XL'],
    colors: [
      { name: 'Dark Espresso', hex: '#3B2822' },
      { name: 'Mahogany', hex: '#6E2A25' },
      { name: 'Cream', hex: '#F3EFE6' },
    ],
  },
  {
    id: 'grand-prix-knitwear',
    title: 'GRAND PRIX KNITWEAR',
    group: 'knitwear',
    price: 429000,
    originalPrice: 999000,
    sizes: ['S', 'M', 'L', 'XL'],
    colors: [
      { name: 'Off White / Green', hex: '#111111' },
      { name: 'White', hex: '#F3F2EE' },
    ],
  },
  {
    id: 'button-half-zip-knits',
    title: 'BUTTON HALF ZIP KNITS',
    group: 'knitwear',
    price: 449000,
    sizes: ['S', 'M', 'L', 'XL'],
    colors: [
      { name: 'Charcoal', hex: '#4E5052' },
      { name: 'Rust', hex: '#7A382E' },
      { name: 'Sand', hex: '#EFE4C8' },
    ],
  },

  // Grid 2
  {
    id: 'cheetah-t-shirt-foaming',
    title: 'CHEETAH T-SHIRT FOAMING',
    group: 'breezewear',
    price: 199000,
    originalPrice: 399000,
    soldOut: true,
    sizes: ['S', 'M', 'L', 'XL'],
    colors: [
      { name: 'Black', hex: '#141414' },
      { name: 'White', hex: '#F5F5F5' },
    ],
  },
  {
    id: 'henley-breezewear-longsleeve',
    title: 'HENLEY BREEZEWEAR LONGSLEEVE',
    group: 'breezewear',
    price: 199000,
    originalPrice: 399000,
    soldOut: true,
    sizes: ['S', 'M', 'L', 'XL'],
    colors: [
      { name: 'Black', hex: '#111111' },
      { name: 'Navy', hex: '#1E2D5E' },
      { name: 'Burgundy', hex: '#6E2323' },
      { name: 'Stone', hex: '#8E8A84' },
      { name: 'Ecru', hex: '#EFECE6' },
    ],
  },
  {
    id: 'half-zip-breezewear-signore',
    title: 'HALF ZIP BREEZEWEAR SIGNORE',
    group: 'breezewear',
    price: 279000,
    originalPrice: 499000,
    soldOut: true,
    sizes: ['S', 'M', 'L', 'XL'],
    colors: [
      { name: 'Black', hex: '#111111' },
      { name: 'Brown', hex: '#6B362E' },
      { name: 'Cobalt', hex: '#1E2F6B' },
    ],
  },
  {
    id: 'henley-shirt-breezewear-2-34',
    title: 'HENLEY SHIRT BREEZEWEAR 2.0 - 3/4 SLEEVE - WHITE',
    group: 'breezewear',
    price: 149000,
    soldOut: true,
    sizes: ['S', 'M', 'L', 'XL'],
    colors: [{ name: 'White', hex: '#F6F5F0' }],
  },

  // Carousel
  {
    id: 'layer-cake-polo-knitwear',
    title: 'Layer Cake Polo Knitwear',
    group: 'carousel',
    price: 249000,
    originalPrice: 449000,
    saveLabel: 'Save 200.000,00',
    sizes: ['S', 'M', 'L', 'XL'],
    colors: [{ name: 'Black / Pink', hex: '#181818' }],
  },
  {
    id: 'overshirt-denim',
    title: 'Overshirt Denim',
    group: 'carousel',
    price: 249000,
    originalPrice: 499000,
    saveLabel: 'Save 250.000,00',
    sizes: ['S', 'M', 'L', 'XL'],
    colors: [{ name: 'Washed Black', hex: '#19191B' }],
  },
  {
    id: 'minimal-knitwear-half-zip',
    title: 'Minimal Knitwear Half Zip',
    group: 'carousel',
    price: 299000,
    originalPrice: 699000,
    saveLabel: 'Save 400.000,00',
    sizes: ['S', 'M', 'L', 'XL'],
    colors: [{ name: 'Brown', hex: '#3A281E' }],
  },
  {
    id: 'cotton-rich-half-zip-knitwear',
    title: 'Cotton Rich Half Zip Knitwear',
    group: 'carousel',
    price: 249000,
    originalPrice: 699000,
    saveLabel: 'Save 450.000,00',
    sizes: ['S', 'M', 'L', 'XL'],
    colors: [{ name: 'Olive', hex: '#3E4B27' }],
  },
];

function formatRp(amount: number) {
  return (
    'RP ' +
    amount.toLocaleString('id-ID', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })
  );
}

function formatNumberId(amount: number) {
  return amount.toLocaleString('id-ID', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

export function App() {
  const [selectedColorMap, setSelectedColorMap] = useState<Record<string, number>>({});
  const [activeItem, setActiveItem] = useState<StoreItem | null>(null);
  const [modalColorIdx, setModalColorIdx] = useState(0);
  const [modalSize, setModalSize] = useState('L');

  const [bag, setBag] = useState<BagEntry[]>([]);
  const [bagOpen, setBagOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');

  const [expandAllGrid1, setExpandAllGrid1] = useState(false);
  const [expandAllGrid2, setExpandAllGrid2] = useState(false);
  const [slideIndex, setSlideIndex] = useState(0);

  const grid1Ref = useRef<HTMLElement | null>(null);
  const grid2Ref = useRef<HTMLElement | null>(null);

  const knitwearList = ITEMS.filter((item) => item.group === 'knitwear');
  const breezewearList = ITEMS.filter((item) => item.group === 'breezewear');
  const carouselList = ITEMS.filter((item) => item.group === 'carousel');

  const matchesQuery = (item: StoreItem) =>
    !query.trim() || item.title.toLowerCase().includes(query.toLowerCase());

  const openItemModal = (item: StoreItem, colorIdx = 0) => {
    setActiveItem(item);
    setModalColorIdx(colorIdx);
    setModalSize(item.sizes.includes('L') ? 'L' : item.sizes[0]);
  };

  const handleAddToBag = (item: StoreItem, color: ColorOption, size: string) => {
    if (item.soldOut) return;
    const entryId = `${item.id}-${color.name}-${size}`;
    setBag((prev) => {
      const found = prev.find((entry) => entry.id === entryId);
      if (found) {
        return prev.map((entry) =>
          entry.id === entryId ? { ...entry, qty: entry.qty + 1 } : entry
        );
      }
      return [...prev, { id: entryId, item, color, size, qty: 1 }];
    });
    setActiveItem(null);
    setBagOpen(true);
  };

  const handleChangeQty = (entryId: string, delta: number) => {
    setBag((prev) =>
      prev
        .map((entry) =>
          entry.id === entryId ? { ...entry, qty: entry.qty + delta } : entry
        )
        .filter((entry) => entry.qty > 0)
    );
  };

  const totalBagCount = bag.reduce((sum, entry) => sum + entry.qty, 0);
  const bagSubtotal = bag.reduce(
    (sum, entry) => sum + entry.item.price * entry.qty,
    0
  );

  const renderProductGridCard = (item: StoreItem) => {
    const colorIdx = selectedColorMap[item.id] ?? 0;

    return (
      <div key={item.id} className="flex flex-col bg-white">
        <div
          onClick={() => openItemModal(item, colorIdx)}
          className="relative aspect-square bg-[#F7F7F7] mb-2.5 cursor-pointer"
        >
          {item.soldOut && (
            <span className="absolute top-2.5 left-2.5 text-[10px] uppercase tracking-[0.06em] text-[#222222]">
              SOLD OUT
            </span>
          )}

          {!item.soldOut && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                openItemModal(item, colorIdx);
              }}
              aria-label={`Quick add ${item.title}`}
              className="absolute bottom-2 right-2 w-7 h-7 bg-white text-[#111111] flex items-center justify-center border border-neutral-200 hover:bg-[#111111] hover:text-white transition cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={() => openItemModal(item, colorIdx)}
          className="text-left text-[10px] uppercase tracking-[0.05em] text-[#111111] font-medium hover:underline cursor-pointer"
        >
          {item.title}
        </button>

        <div className="flex items-center gap-1.5 mt-1 text-[10px] tracking-wide">
          <span
            className={
              item.originalPrice ? 'text-[#C62828] font-medium' : 'text-[#111111]'
            }
          >
            {formatRp(item.price)}
          </span>
          {item.originalPrice && (
            <span className="text-neutral-400 line-through">
              {formatRp(item.originalPrice)}
            </span>
          )}
        </div>

        <div className="flex items-center gap-1.5 mt-2">
          {item.colors.map((c, idx) => (
            <button
              type="button"
              key={c.name}
              onClick={() =>
                setSelectedColorMap((prev) => ({ ...prev, [item.id]: idx }))
              }
              title={c.name}
              style={{ backgroundColor: c.hex }}
              className={`w-3 h-3 rounded-full border cursor-pointer ${
                idx === colorIdx
                  ? 'ring-1 ring-offset-1 ring-[#111111] border-[#111111]'
                  : 'border-neutral-300'
              }`}
            />
          ))}
        </div>
      </div>
    );
  };

  const renderCarouselSlideCard = (item: StoreItem) => {
    const colorIdx = selectedColorMap[item.id] ?? 0;

    return (
      <div key={item.id} className="flex flex-col bg-white">
        <div
          onClick={() => openItemModal(item, colorIdx)}
          className="relative aspect-square bg-[#F7F7F7] mb-2.5 cursor-pointer"
        >
          {item.saveLabel && (
            <span className="absolute top-2.5 left-2.5 bg-[#141414] text-white text-[10px] px-2.5 py-1 rounded-full tracking-wide">
              {item.saveLabel}
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={() => openItemModal(item, colorIdx)}
          className="text-center text-[11px] text-[#111111] hover:underline cursor-pointer"
        >
          {item.title}
        </button>

        <div className="flex items-center justify-center gap-1.5 mt-1 text-[11px]">
          <span className="text-[#C62828] font-medium">
            {formatNumberId(item.price)}
          </span>
          {item.originalPrice && (
            <span className="text-neutral-400 line-through">
              {formatNumberId(item.originalPrice)}
            </span>
          )}
        </div>
      </div>
    );
  };

  const orderedCarouselItems =
    slideIndex === 0
      ? carouselList
      : [...carouselList.slice(slideIndex), ...carouselList.slice(0, slideIndex)];

  return (
    <div className="min-h-screen bg-white text-[#111111] rounded-none">
      {/* Top Announcement Bar */}
      <div className="bg-black text-white text-[10px] tracking-[0.22em] uppercase py-2 overflow-hidden">
        <div className="animate-marquee">
          {Array.from({ length: 8 }).map((_, idx) => (
            <span key={idx} className="mx-8 whitespace-nowrap">
              {idx % 2 === 0 ? 'FREE SHIPPING' : 'SIGNORE ARCHIVE'}
            </span>
          ))}
        </div>
      </div>

      {/* Header */}
      <header className="sticky top-0 z-30 bg-white border-b border-neutral-200">
        <div className="px-4 sm:px-6 h-12 flex items-center justify-between">
          <button
            type="button"
            onClick={() => grid1Ref.current?.scrollIntoView({ behavior: 'smooth' })}
            aria-label="Menu"
            className="p-1 hover:opacity-60 cursor-pointer"
          >
            <Menu className="w-4 h-4 stroke-[1.5]" />
          </button>

          <a
            href="#"
            onClick={() => {
              setQuery('');
              setExpandAllGrid1(false);
              setExpandAllGrid2(false);
            }}
            className="font-serif text-lg sm:text-xl tracking-[0.14em] uppercase font-normal"
          >
            SIGNORE
          </a>

          <div className="flex items-center gap-3.5">
            <button
              type="button"
              onClick={() =>
                grid2Ref.current?.scrollIntoView({ behavior: 'smooth' })
              }
              aria-label="Account"
              className="p-1 hover:opacity-60 cursor-pointer"
            >
              <User className="w-4 h-4 stroke-[1.5]" />
            </button>
            <button
              type="button"
              onClick={() => setSearchOpen((prev) => !prev)}
              aria-label="Search"
              className="p-1 hover:opacity-60 cursor-pointer"
            >
              <Search className="w-4 h-4 stroke-[1.5]" />
            </button>
            <button
              type="button"
              onClick={() => setBagOpen(true)}
              aria-label="Bag"
              className="relative p-1 hover:opacity-60 cursor-pointer"
            >
              <ShoppingBag className="w-4 h-4 stroke-[1.5]" />
              {totalBagCount > 0 && (
                <span className="text-[9px] font-semibold ml-0.5">
                  {totalBagCount}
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
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search products..."
              className="w-full text-xs focus:outline-none bg-white"
            />
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setSearchOpen(false);
              }}
              className="text-[10px] uppercase tracking-wider text-neutral-500 cursor-pointer"
            >
              Close
            </button>
          </div>
        )}
      </header>

      {/* Empty Hero Slot */}
      <section className="h-[62vh] min-h-[340px] w-full bg-white border-b border-neutral-200" />

      {/* Editorial Banner 1 */}
      <section className="h-[42vh] min-h-[250px] w-full bg-white border-b border-neutral-200 flex items-end p-4 sm:p-6">
        <p className="max-w-xl text-[#111111] text-[11px] sm:text-xs font-semibold uppercase tracking-[0.04em] leading-snug">
          TIMELESS KNITWEAR — DESIGNED WITH PREMIUM MATERIALS AND A RELAXED
          SILHOUETTE FOR A SOPHISTICATED EVERYDAY LOOK.
        </p>
      </section>

      {/* Grid 1 */}
      <section ref={grid1Ref} className="px-4 sm:px-6 pt-6 pb-10 bg-white">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-x-4 gap-y-8">
          {(expandAllGrid1
            ? ITEMS.filter(matchesQuery)
            : knitwearList.filter(matchesQuery)
          ).map(renderProductGridCard)}
        </div>

        <div className="mt-10 flex justify-center">
          <button
            type="button"
            onClick={() => setExpandAllGrid1((prev) => !prev)}
            className="bg-[#111111] text-white text-[10px] font-semibold uppercase tracking-[0.16em] px-8 py-3 hover:bg-neutral-800 cursor-pointer"
          >
            {expandAllGrid1 ? 'SHOW LESS' : 'VIEW ALL'}
          </button>
        </div>
      </section>

      {/* Editorial Banner 2 */}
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

      {/* Grid 2 */}
      <section ref={grid2Ref} className="px-4 sm:px-6 pt-6 pb-10 bg-white">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-x-4 gap-y-8">
          {(expandAllGrid2
            ? ITEMS.filter(matchesQuery)
            : breezewearList.filter(matchesQuery)
          ).map(renderProductGridCard)}
        </div>

        <div className="mt-10 flex justify-center">
          <button
            type="button"
            onClick={() => setExpandAllGrid2((prev) => !prev)}
            className="bg-[#111111] text-white text-[10px] font-semibold uppercase tracking-[0.16em] px-8 py-3 hover:bg-neutral-800 cursor-pointer"
          >
            {expandAllGrid2 ? 'SHOW LESS' : 'VIEW ALL'}
          </button>
        </div>
      </section>

      {/* Empty Banner Slot 3 */}
      <section className="h-56 sm:h-72 w-full bg-white border-t border-b border-neutral-200" />

      {/* Carousel Section */}
      <section className="px-4 sm:px-6 py-8 bg-white">
        <div className="mb-4">
          <button
            type="button"
            onClick={() => setExpandAllGrid1(true)}
            className="inline-flex items-center gap-2 text-xs text-[#111111] hover:opacity-65 cursor-pointer"
          >
            <span>View all</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-x-4 gap-y-8">
          {orderedCarouselItems.filter(matchesQuery).map(renderCarouselSlideCard)}
        </div>

        <div className="mt-6 flex items-center justify-between gap-4">
          <div className="flex-1 h-[3px] bg-neutral-200 overflow-hidden">
            <div
              className="h-full bg-[#333333] transition-all duration-300"
              style={{
                width: '32%',
                marginLeft: `${(slideIndex / Math.max(carouselList.length, 1)) * 68}%`,
              }}
            />
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() =>
                setSlideIndex((prev) =>
                  prev === 0 ? carouselList.length - 1 : prev - 1
                )
              }
              aria-label="Previous items"
              className="w-7 h-7 rounded-full border border-neutral-200 flex items-center justify-center text-neutral-600 hover:text-black hover:border-neutral-400 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() =>
                setSlideIndex((prev) => (prev + 1) % carouselList.length)
              }
              aria-label="Next items"
              className="w-7 h-7 rounded-full border border-neutral-200 flex items-center justify-center text-neutral-600 hover:text-black hover:border-neutral-400 cursor-pointer"
            >
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </section>

      {/* Shipping & Order Confirmation */}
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

      {/* Footer */}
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

      {/* Product Modal */}
      {activeItem && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-2xl grid grid-cols-1 md:grid-cols-2 border border-neutral-200 relative">
            <button
              type="button"
              onClick={() => setActiveItem(null)}
              aria-label="Close modal"
              className="absolute top-2.5 right-2.5 z-10 w-7 h-7 bg-white flex items-center justify-center border border-neutral-200 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>

            <div className="aspect-square bg-[#F7F7F7]" />

            <div className="p-6 flex flex-col justify-between bg-white">
              <div>
                <h3 className="text-xs font-bold uppercase tracking-[0.06em] mb-1.5">
                  {activeItem.title}
                </h3>
                <div className="flex items-center gap-2 text-xs mb-3">
                  <span
                    className={
                      activeItem.originalPrice ? 'text-[#C62828] font-medium' : ''
                    }
                  >
                    {formatRp(activeItem.price)}
                  </span>
                  {activeItem.originalPrice && (
                    <span className="text-neutral-400 line-through">
                      {formatRp(activeItem.originalPrice)}
                    </span>
                  )}
                </div>

                <p className="text-[10px] uppercase tracking-[0.14em] mb-1.5">
                  COLOR: {activeItem.colors[modalColorIdx].name}
                </p>
                <div className="flex items-center gap-2 mb-4">
                  {activeItem.colors.map((c, idx) => (
                    <button
                      type="button"
                      key={c.name}
                      onClick={() => setModalColorIdx(idx)}
                      style={{ backgroundColor: c.hex }}
                      className={`w-4 h-4 rounded-full border cursor-pointer ${
                        idx === modalColorIdx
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
                  {activeItem.sizes.map((sz) => (
                    <button
                      type="button"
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
                type="button"
                disabled={activeItem.soldOut}
                onClick={() =>
                  handleAddToBag(
                    activeItem,
                    activeItem.colors[modalColorIdx],
                    modalSize
                  )
                }
                className={`w-full py-3 text-[10px] font-bold uppercase tracking-[0.16em] ${
                  activeItem.soldOut
                    ? 'bg-neutral-200 text-neutral-500 cursor-not-allowed'
                    : 'bg-[#111111] text-white hover:bg-neutral-800 cursor-pointer'
                }`}
              >
                {activeItem.soldOut ? 'SOLD OUT' : 'ADD TO BAG'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Bag Drawer */}
      {bagOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 flex justify-end">
          <div className="bg-white w-full max-w-sm h-full flex flex-col justify-between p-5 border-l border-neutral-200">
            <div>
              <div className="flex items-center justify-between pb-3 border-b border-neutral-200">
                <span className="text-[11px] font-bold uppercase tracking-[0.16em]">
                  BAG ({totalBagCount})
                </span>
                <button
                  type="button"
                  onClick={() => setBagOpen(false)}
                  aria-label="Close bag"
                  className="p-1 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {bag.length === 0 ? (
                <p className="text-xs text-neutral-500 py-14 text-center">
                  Your bag is empty.
                </p>
              ) : (
                <div className="divide-y divide-neutral-200 max-h-[65vh] overflow-y-auto mt-2">
                  {bag.map((entry) => (
                    <div key={entry.id} className="py-3 flex gap-3">
                      <div className="w-14 h-16 bg-[#F7F7F7] shrink-0" />
                      <div className="flex-1">
                        <p className="text-[11px] font-medium uppercase">
                          {entry.item.title}
                        </p>
                        <p className="text-[10px] text-neutral-500">
                          {entry.color.name} / {entry.size}
                        </p>
                        <p className="text-[11px] mt-1">
                          {formatRp(entry.item.price * entry.qty)}
                        </p>
                        <div className="flex items-center gap-2 mt-1.5">
                          <button
                            type="button"
                            onClick={() => handleChangeQty(entry.id, -1)}
                            className="w-5 h-5 border border-neutral-300 flex items-center justify-center cursor-pointer"
                          >
                            <Minus className="w-2.5 h-2.5" />
                          </button>
                          <span className="text-[11px]">{entry.qty}</span>
                          <button
                            type="button"
                            onClick={() => handleChangeQty(entry.id, 1)}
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

            {bag.length > 0 && (
              <div className="pt-4 border-t border-neutral-200">
                <div className="flex justify-between text-[11px] uppercase tracking-[0.14em] mb-3">
                  <span>SUBTOTAL</span>
                  <span className="font-semibold">{formatRp(bagSubtotal)}</span>
                </div>
                <button
                  type="button"
                  onClick={() => alert(`Checkout: ${formatRp(bagSubtotal)}`)}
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