import { useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Menu,
  Minus,
  Plus,
  Search,
  ShoppingBag,
  User,
  X,
} from 'lucide-react';

interface Swatch {
  label: string;
  color: string;
}

interface ProductItem {
  id: string;
  name: string;
  area: 'grid1' | 'grid2' | 'slider';
  price: number;
  comparePrice?: number;
  soldOut?: boolean;
  saveTag?: string;
  sizes: string[];
  swatches: Swatch[];
}

interface BagLine {
  key: string;
  product: ProductItem;
  swatch: Swatch;
  size: string;
  quantity: number;
}

const CATALOG: ProductItem[] = [
  {
    id: 'layer-cake-long-sleeve',
    name: 'LAYER CAKE LONG SLEEVE',
    area: 'grid1',
    price: 379000,
    comparePrice: 799000,
    soldOut: true,
    sizes: ['S', 'M', 'L', 'XL'],
    swatches: [
      { label: 'Forest / Burgundy', color: '#233B2E' },
      { label: 'Navy', color: '#19234A' },
    ],
  },
  {
    id: 'cable-knit-cotton-gg-half-zip',
    name: 'CABLE-KNIT COTTON GG HALF-ZIP SWEATER',
    area: 'grid1',
    price: 379000,
    comparePrice: 799000,
    soldOut: true,
    sizes: ['S', 'M', 'L', 'XL'],
    swatches: [
      { label: 'Espresso', color: '#3B2822' },
      { label: 'Mahogany', color: '#6E2A25' },
      { label: 'Cream', color: '#F3EFE6' },
    ],
  },
  {
    id: 'grand-prix-knitwear',
    name: 'GRAND PRIX KNITWEAR',
    area: 'grid1',
    price: 429000,
    comparePrice: 999000,
    sizes: ['S', 'M', 'L', 'XL'],
    swatches: [
      { label: 'Off White / Green', color: '#111111' },
      { label: 'White', color: '#F3F2EE' },
    ],
  },
  {
    id: 'button-half-zip-knits',
    name: 'BUTTON HALF ZIP KNITS',
    area: 'grid1',
    price: 449000,
    sizes: ['S', 'M', 'L', 'XL'],
    swatches: [
      { label: 'Charcoal', color: '#4E5052' },
      { label: 'Rust', color: '#7A382E' },
      { label: 'Sand', color: '#EFE4C8' },
    ],
  },
  {
    id: 'cheetah-t-shirt-foaming',
    name: 'CHEETAH T-SHIRT FOAMING',
    area: 'grid2',
    price: 199000,
    comparePrice: 399000,
    soldOut: true,
    sizes: ['S', 'M', 'L', 'XL'],
    swatches: [
      { label: 'Black', color: '#141414' },
      { label: 'White', color: '#F5F5F5' },
    ],
  },
  {
    id: 'henley-breezewear-longsleeve',
    name: 'HENLEY BREEZEWEAR LONGSLEEVE',
    area: 'grid2',
    price: 199000,
    comparePrice: 399000,
    soldOut: true,
    sizes: ['S', 'M', 'L', 'XL'],
    swatches: [
      { label: 'Black', color: '#111111' },
      { label: 'Navy', color: '#1E2D5E' },
      { label: 'Burgundy', color: '#6E2323' },
      { label: 'Stone', color: '#8E8A84' },
      { label: 'Ecru', color: '#EFECE6' },
    ],
  },
  {
    id: 'half-zip-breezewear-signore',
    name: 'HALF ZIP BREEZEWEAR SIGNORE',
    area: 'grid2',
    price: 279000,
    comparePrice: 499000,
    soldOut: true,
    sizes: ['S', 'M', 'L', 'XL'],
    swatches: [
      { label: 'Black', color: '#111111' },
      { label: 'Brown', color: '#6B362E' },
      { label: 'Cobalt', color: '#1E2F6B' },
    ],
  },
  {
    id: 'henley-shirt-breezewear-2-34',
    name: 'HENLEY SHIRT BREEZEWEAR 2.0 - 3/4 SLEEVE - WHITE',
    area: 'grid2',
    price: 149000,
    soldOut: true,
    sizes: ['S', 'M', 'L', 'XL'],
    swatches: [{ label: 'White', color: '#F6F5F0' }],
  },
  {
    id: 'layer-cake-polo-knitwear',
    name: 'Layer Cake Polo Knitwear',
    area: 'slider',
    price: 249000,
    comparePrice: 449000,
    saveTag: 'Save 200.000,00',
    sizes: ['S', 'M', 'L', 'XL'],
    swatches: [{ label: 'Black / Pink', color: '#181818' }],
  },
  {
    id: 'overshirt-denim',
    name: 'Overshirt Denim',
    area: 'slider',
    price: 249000,
    comparePrice: 499000,
    saveTag: 'Save 250.000,00',
    sizes: ['S', 'M', 'L', 'XL'],
    swatches: [{ label: 'Washed Black', color: '#19191B' }],
  },
  {
    id: 'minimal-knitwear-half-zip',
    name: 'Minimal Knitwear Half Zip',
    area: 'slider',
    price: 299000,
    comparePrice: 699000,
    saveTag: 'Save 400.000,00',
    sizes: ['S', 'M', 'L', 'XL'],
    swatches: [{ label: 'Brown', color: '#3A281E' }],
  },
  {
    id: 'cotton-rich-half-zip-knitwear',
    name: 'Cotton Rich Half Zip Knitwear',
    area: 'slider',
    price: 249000,
    comparePrice: 699000,
    saveTag: 'Save 450.000,00',
    sizes: ['S', 'M', 'L', 'XL'],
    swatches: [{ label: 'Olive', color: '#3E4B27' }],
  },
];

function formatRupiah(value: number) {
  return (
    'RP ' +
    value.toLocaleString('id-ID', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })
  );
}

function formatAmount(value: number) {
  return value.toLocaleString('id-ID', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

export function App() {
  const [swatchPick, setSwatchPick] = useState<Record<string, number>>({});
  const [modalItem, setModalItem] = useState<ProductItem | null>(null);
  const [modalSwatch, setModalSwatch] = useState(0);
  const [modalSize, setModalSize] = useState('L');

  const [bag, setBag] = useState<BagLine[]>([]);
  const [bagOpen, setBagOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchText, setSearchText] = useState('');

  const [showAllFirst, setShowAllFirst] = useState(false);
  const [showAllSecond, setShowAllSecond] = useState(false);
  const [sliderPos, setSliderPos] = useState(0);

  const firstGridRef = useRef<HTMLElement | null>(null);
  const secondGridRef = useRef<HTMLElement | null>(null);

  const firstItems = CATALOG.filter((p) => p.area === 'grid1');
  const secondItems = CATALOG.filter((p) => p.area === 'grid2');
  const sliderItems = CATALOG.filter((p) => p.area === 'slider');

  const filterBySearch = (p: ProductItem) =>
    !searchText.trim() || p.name.toLowerCase().includes(searchText.toLowerCase());

  const openProductModal = (item: ProductItem, swatchIdx = 0) => {
    setModalItem(item);
    setModalSwatch(swatchIdx);
    setModalSize(item.sizes.includes('L') ? 'L' : item.sizes[0]);
  };

  const addItemToBag = (item: ProductItem, swatch: Swatch, size: string) => {
    if (item.soldOut) return;
    const key = `${item.id}-${swatch.label}-${size}`;
    setBag((prev) => {
      const exists = prev.find((line) => line.key === key);
      if (exists) {
        return prev.map((line) =>
          line.key === key ? { ...line, quantity: line.quantity + 1 } : line
        );
      }
      return [...prev, { key, product: item, swatch, size, quantity: 1 }];
    });
    setModalItem(null);
    setBagOpen(true);
  };

  const updateBagQty = (key: string, delta: number) => {
    setBag((prev) =>
      prev
        .map((line) =>
          line.key === key ? { ...line, quantity: line.quantity + delta } : line
        )
        .filter((line) => line.quantity > 0)
    );
  };

  const bagCount = bag.reduce((total, line) => total + line.quantity, 0);
  const bagTotal = bag.reduce(
    (total, line) => total + line.product.price * line.quantity,
    0
  );

  const renderGridProduct = (item: ProductItem) => {
    const activeIdx = swatchPick[item.id] ?? 0;

    return (
      <div key={item.id} className="flex flex-col bg-white">
        <div
          onClick={() => openProductModal(item, activeIdx)}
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
                openProductModal(item, activeIdx);
              }}
              aria-label={`Quick add ${item.name}`}
              className="absolute bottom-2 right-2 w-7 h-7 bg-white text-[#111111] flex items-center justify-center border border-neutral-200 hover:bg-[#111111] hover:text-white transition cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={() => openProductModal(item, activeIdx)}
          className="text-left text-[10px] uppercase tracking-[0.05em] text-[#111111] font-medium hover:underline cursor-pointer"
        >
          {item.name}
        </button>

        <div className="flex items-center gap-1.5 mt-1 text-[10px] tracking-wide">
          <span
            className={
              item.comparePrice ? 'text-[#C62828] font-medium' : 'text-[#111111]'
            }
          >
            {formatRupiah(item.price)}
          </span>
          {item.comparePrice && (
            <span className="text-neutral-400 line-through">
              {formatRupiah(item.comparePrice)}
            </span>
          )}
        </div>

        <div className="flex items-center gap-1.5 mt-2">
          {item.swatches.map((sw, idx) => (
            <button
              type="button"
              key={sw.label}
              onClick={() =>
                setSwatchPick((prev) => ({ ...prev, [item.id]: idx }))
              }
              title={sw.label}
              style={{ backgroundColor: sw.color }}
              className={`w-3 h-3 rounded-full border cursor-pointer ${
                idx === activeIdx
                  ? 'ring-1 ring-offset-1 ring-[#111111] border-[#111111]'
                  : 'border-neutral-300'
              }`}
            />
          ))}
        </div>
      </div>
    );
  };

  const renderSliderProduct = (item: ProductItem) => {
    const activeIdx = swatchPick[item.id] ?? 0;

    return (
      <div key={item.id} className="flex flex-col bg-white">
        <div
          onClick={() => openProductModal(item, activeIdx)}
          className="relative aspect-square bg-[#F7F7F7] mb-2.5 cursor-pointer"
        >
          {item.saveTag && (
            <span className="absolute top-2.5 left-2.5 bg-[#141414] text-white text-[10px] px-2.5 py-1 rounded-full tracking-wide">
              {item.saveTag}
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={() => openProductModal(item, activeIdx)}
          className="text-center text-[11px] text-[#111111] hover:underline cursor-pointer"
        >
          {item.name}
        </button>

        <div className="flex items-center justify-center gap-1.5 mt-1 text-[11px]">
          <span className="text-[#C62828] font-medium">
            {formatAmount(item.price)}
          </span>
          {item.comparePrice && (
            <span className="text-neutral-400 line-through">
              {formatAmount(item.comparePrice)}
            </span>
          )}
        </div>
      </div>
    );
  };

  const rotatedSlider =
    sliderPos === 0
      ? sliderItems
      : [...sliderItems.slice(sliderPos), ...sliderItems.slice(0, sliderPos)];

  return (
    <div className="min-h-screen bg-white text-[#111111] rounded-none">
      {/* Top Bar */}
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
            type="button"
            onClick={() =>
              firstGridRef.current?.scrollIntoView({ behavior: 'smooth' })
            }
            aria-label="Menu"
            className="p-1 hover:opacity-60 cursor-pointer"
          >
            <Menu className="w-4 h-4 stroke-[1.5]" />
          </button>

          <a
            href="#"
            onClick={() => {
              setSearchText('');
              setShowAllFirst(false);
              setShowAllSecond(false);
            }}
            className="font-serif text-lg sm:text-xl tracking-[0.14em] uppercase font-normal"
          >
            SIGNORE
          </a>

          <div className="flex items-center gap-3.5">
            <button
              type="button"
              onClick={() =>
                secondGridRef.current?.scrollIntoView({ behavior: 'smooth' })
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
              {bagCount > 0 && (
                <span className="text-[9px] font-semibold ml-0.5">
                  {bagCount}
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
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              placeholder="Search products..."
              className="w-full text-xs focus:outline-none bg-white"
            />
            <button
              type="button"
              onClick={() => {
                setSearchText('');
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

      {/* Banner 1 */}
      <section className="h-[42vh] min-h-[250px] w-full bg-white border-b border-neutral-200 flex items-end p-4 sm:p-6">
        <p className="max-w-xl text-[#111111] text-[11px] sm:text-xs font-semibold uppercase tracking-[0.04em] leading-snug">
          TIMELESS KNITWEAR — DESIGNED WITH PREMIUM MATERIALS AND A RELAXED
          SILHOUETTE FOR A SOPHISTICATED EVERYDAY LOOK.
        </p>
      </section>

      {/* First 4-Column Grid */}
      <section ref={firstGridRef} className="px-4 sm:px-6 pt-6 pb-10 bg-white">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-x-4 gap-y-8">
          {(showAllFirst
            ? CATALOG.filter(filterBySearch)
            : firstItems.filter(filterBySearch)
          ).map(renderGridProduct)}
        </div>

        <div className="mt-10 flex justify-center">
          <button
            type="button"
            onClick={() => setShowAllFirst((prev) => !prev)}
            className="bg-[#111111] text-white text-[10px] font-semibold uppercase tracking-[0.16em] px-8 py-3 hover:bg-neutral-800 cursor-pointer"
          >
            {showAllFirst ? 'SHOW LESS' : 'VIEW ALL'}
          </button>
        </div>
      </section>

      {/* Banner 2 */}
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

      {/* Second 4-Column Grid */}
      <section ref={secondGridRef} className="px-4 sm:px-6 pt-6 pb-10 bg-white">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-x-4 gap-y-8">
          {(showAllSecond
            ? CATALOG.filter(filterBySearch)
            : secondItems.filter(filterBySearch)
          ).map(renderGridProduct)}
        </div>

        <div className="mt-10 flex justify-center">
          <button
            type="button"
            onClick={() => setShowAllSecond((prev) => !prev)}
            className="bg-[#111111] text-white text-[10px] font-semibold uppercase tracking-[0.16em] px-8 py-3 hover:bg-neutral-800 cursor-pointer"
          >
            {showAllSecond ? 'SHOW LESS' : 'VIEW ALL'}
          </button>
        </div>
      </section>

      {/* Empty Banner Slot 3 */}
      <section className="h-56 sm:h-72 w-full bg-white border-t border-b border-neutral-200" />

      {/* Slider Section */}
      <section className="px-4 sm:px-6 py-8 bg-white">
        <div className="mb-4">
          <button
            type="button"
            onClick={() => setShowAllFirst(true)}
            className="inline-flex items-center gap-2 text-xs text-[#111111] hover:opacity-65 cursor-pointer"
          >
            <span>View all</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-x-4 gap-y-8">
          {rotatedSlider.filter(filterBySearch).map(renderSliderProduct)}
        </div>

        <div className="mt-6 flex items-center justify-between gap-4">
          <div className="flex-1 h-[3px] bg-neutral-200 overflow-hidden">
            <div
              className="h-full bg-[#333333] transition-all duration-300"
              style={{
                width: '32%',
                marginLeft: `${(sliderPos / Math.max(sliderItems.length, 1)) * 68}%`,
              }}
            />
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() =>
                setSliderPos((prev) =>
                  prev === 0 ? sliderItems.length - 1 : prev - 1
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
                setSliderPos((prev) => (prev + 1) % sliderItems.length)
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
      {modalItem && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-2xl grid grid-cols-1 md:grid-cols-2 border border-neutral-200 relative">
            <button
              type="button"
              onClick={() => setModalItem(null)}
              aria-label="Close modal"
              className="absolute top-2.5 right-2.5 z-10 w-7 h-7 bg-white flex items-center justify-center border border-neutral-200 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>

            <div className="aspect-square bg-[#F7F7F7]" />

            <div className="p-6 flex flex-col justify-between bg-white">
              <div>
                <h3 className="text-xs font-bold uppercase tracking-[0.06em] mb-1.5">
                  {modalItem.name}
                </h3>
                <div className="flex items-center gap-2 text-xs mb-3">
                  <span
                    className={
                      modalItem.comparePrice ? 'text-[#C62828] font-medium' : ''
                    }
                  >
                    {formatRupiah(modalItem.price)}
                  </span>
                  {modalItem.comparePrice && (
                    <span className="text-neutral-400 line-through">
                      {formatRupiah(modalItem.comparePrice)}
                    </span>
                  )}
                </div>

                <p className="text-[10px] uppercase tracking-[0.14em] mb-1.5">
                  COLOR: {modalItem.swatches[modalSwatch].label}
                </p>
                <div className="flex items-center gap-2 mb-4">
                  {modalItem.swatches.map((sw, idx) => (
                    <button
                      type="button"
                      key={sw.label}
                      onClick={() => setModalSwatch(idx)}
                      style={{ backgroundColor: sw.color }}
                      className={`w-4 h-4 rounded-full border cursor-pointer ${
                        idx === modalSwatch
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
                  {modalItem.sizes.map((sz) => (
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
                disabled={modalItem.soldOut}
                onClick={() =>
                  addItemToBag(modalItem, modalItem.swatches[modalSwatch], modalSize)
                }
                className={`w-full py-3 text-[10px] font-bold uppercase tracking-[0.16em] ${
                  modalItem.soldOut
                    ? 'bg-neutral-200 text-neutral-500 cursor-not-allowed'
                    : 'bg-[#111111] text-white hover:bg-neutral-800 cursor-pointer'
                }`}
              >
                {modalItem.soldOut ? 'SOLD OUT' : 'ADD TO BAG'}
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
                  BAG ({bagCount})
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
                  {bag.map((line) => (
                    <div key={line.key} className="py-3 flex gap-3">
                      <div className="w-14 h-16 bg-[#F7F7F7] shrink-0" />
                      <div className="flex-1">
                        <p className="text-[11px] font-medium uppercase">
                          {line.product.name}
                        </p>
                        <p className="text-[10px] text-neutral-500">
                          {line.swatch.label} / {line.size}
                        </p>
                        <p className="text-[11px] mt-1">
                          {formatRupiah(line.product.price * line.quantity)}
                        </p>
                        <div className="flex items-center gap-2 mt-1.5">
                          <button
                            type="button"
                            onClick={() => updateBagQty(line.key, -1)}
                            className="w-5 h-5 border border-neutral-300 flex items-center justify-center cursor-pointer"
                          >
                            <Minus className="w-2.5 h-2.5" />
                          </button>
                          <span className="text-[11px]">{line.quantity}</span>
                          <button
                            type="button"
                            onClick={() => updateBagQty(line.key, 1)}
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
                  <span className="font-semibold">{formatRupiah(bagTotal)}</span>
                </div>
                <button
                  type="button"
                  onClick={() => alert(`Checkout: ${formatRupiah(bagTotal)}`)}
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