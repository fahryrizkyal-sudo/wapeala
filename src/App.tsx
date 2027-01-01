import { useState, useRef } from 'react';
import { X, Plus, Minus, ShoppingCart } from 'lucide-react';

interface Product {
  id: string;
  name: string;
  category: string;
  collection: 'nouveautes' | 'archives';
  price: number;
  soldOut?: boolean;
  sizes: string[];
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

const PRODUCTS: Product[] = [
  // Row 1 — HOME / Catalogue Utama
  {
    id: 'dahlen-hoodie-cream',
    name: 'HOODIE DAHLEN ART CLUB',
    category: 'JAKET WINDBREAKER',
    collection: 'nouveautes',
    price: 165,
    sizes: SIZES,
  },
  {
    id: 'visionnaire-tee-obsidian',
    name: 'T-SHIRT VISIONNAIRE® GALLERY',
    category: 'KAOS',
    collection: 'nouveautes',
    price: 75,
    sizes: SIZES,
  },
  {
    id: 'cargo-pant-charcoal',
    name: 'PANTALON CARGO STUDIO',
    category: 'VEST',
    collection: 'nouveautes',
    price: 195,
    soldOut: true,
    sizes: SIZES,
  },
  {
    id: 'knit-sweater-rust',
    name: 'PULL EN MAILLE DAHLEN',
    category: 'BASELAYER / JERSEY',
    collection: 'nouveautes',
    price: 150,
    sizes: SIZES,
  },

  // Row 2 — ARCHIVES / COLLECTIONS
  {
    id: 'jacket-atelier-noir',
    name: 'VESTE ATELIER NOIRE',
    category: 'VEST',
    collection: 'archives',
    price: 260,
    soldOut: true,
    sizes: SIZES,
  },
  {
    id: 'crewneck-vellum',
    name: 'SWEATSHIRT VELLUM ÉDITION',
    category: 'POLO SHIRT',
    collection: 'archives',
    price: 140,
    sizes: SIZES,
  },
  {
    id: 'cap-art-club',
    name: 'CASQUETTE ART CLUB®',
    category: 'TOPI',
    collection: 'archives',
    price: 55,
    sizes: ['UNIQUE'],
  },
  {
    id: 'denim-overshirt-raw',
    name: 'SURCHEMISE DENIM BRUT',
    category: 'TOTEBAG',
    collection: 'archives',
    price: 210,
    sizes: SIZES,
  },
];

function formatEuro(amount: number) {
  return `${amount.toFixed(2).replace('.', ',')} €`;
}

export function App() {
  const [selectedSizes, setSelectedSizes] = useState<Record<string, string>>({
    'dahlen-hoodie-cream': 'M',
    'visionnaire-tee-obsidian': 'L',
    'cargo-pant-charcoal': 'M',
    'knit-sweater-rust': 'L',
    'jacket-atelier-noir': 'M',
    'crewneck-vellum': 'L',
    'cap-art-club': 'UNIQUE',
    'denim-overshirt-raw': 'L',
  });

  const [activeNav, setActiveNav] = useState<string>('HOME');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [shopMenuOpen, setShopMenuOpen] = useState(false);

  const [bag, setBag] = useState<CartLine[]>([]);
  const [bagOpen, setBagOpen] = useState(false);
  const [newsletterOpen, setNewsletterOpen] = useState(false);
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterSubmitted, setNewsletterSubmitted] = useState(false);
  const [previewProduct, setPreviewProduct] = useState<Product | null>(null);

  const shopRef = useRef<HTMLElement | null>(null);
  const collectionsRef = useRef<HTMLElement | null>(null);
  const archivesRef = useRef<HTMLElement | null>(null);

  const nouveautesItems = PRODUCTS.filter((p) => p.collection === 'nouveautes');
  const archiveItems = PRODUCTS.filter((p) => p.collection === 'archives');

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

  const handleNavClick = (label: string) => {
    setActiveNav(label);
    setShopMenuOpen(false);
    if (label === 'HOME') {
      setSelectedCategory(null);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (label === 'SHOP') {
      shopRef.current?.scrollIntoView({ behavior: 'smooth' });
    } else if (label === 'COLLECTIONS') {
      collectionsRef.current?.scrollIntoView({ behavior: 'smooth' });
    } else if (label === 'ARCHIVES') {
      archivesRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleSelectCategory = (category: string) => {
    setActiveNav('SHOP');
    setSelectedCategory((prev) => (prev === category ? null : category));
    setShopMenuOpen(false);
    shopRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const renderProductCard = (product: Product) => {
    const activeSize = selectedSizes[product.id] || product.sizes[0];
    const isHighlighted =
      selectedCategory !== null && product.category === selectedCategory;

    return (
      <article
        key={product.id}
        className={`bg-[#ffffff] p-[20px] flex flex-col ${
          isHighlighted ? 'outline outline-1 outline-[#000000]' : ''
        }`}
      >
        <div
          onClick={() => setPreviewProduct(product)}
          className="relative aspect-square w-full rounded-[15px] bg-[#f4f4f2] overflow-hidden cursor-pointer flex items-center justify-center"
        >
          {product.soldOut && (
            <span className="bg-[#ffffff] text-[#000000] rounded-[50px] px-[20px] py-[10px] text-[12px] font-medium uppercase tracking-[0.047em]">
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

  return (
    <div className="min-h-screen bg-[#ffffff] text-[#000000] flex flex-col">
      {/* 1. Announcement Marquee Bar */}
      <div className="w-full bg-[#000000] text-[#ffffff] py-[2px] overflow-hidden">
        <div className="animate-marquee">
          {Array.from({ length: 8 }).map((_, i) => (
            <span
              key={i}
              className="mx-10 text-[12px] font-medium uppercase tracking-[0.023em] whitespace-nowrap"
            >
              {i % 2 === 0
                ? 'LIVRAISON OFFERTE EN FRANCE DÈS 150€'
                : 'VISIONNAIRE® — COLLECTION DAHLEN ART CLUB DISPONIBLE'}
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
            className="text-[14px] font-bold uppercase tracking-[0.064em] text-[#000000]"
          >
            VISIONNAIRE®
          </a>

          <nav className="hidden md:flex items-center gap-[25px]">
            {(['HOME', 'SHOP', 'COLLECTIONS', 'ARCHIVES'] as const).map((label) => {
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
                      className={`text-[14px] font-medium uppercase tracking-[0.058em] rounded-[40px] py-1 cursor-pointer transition-opacity ${
                        activeNav === 'SHOP' || shopMenuOpen
                          ? 'text-[#000000] underline underline-offset-4'
                          : 'text-[#000000] hover:opacity-60'
                      }`}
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
                  className={`text-[14px] font-medium uppercase tracking-[0.058em] rounded-[40px] py-1 cursor-pointer transition-opacity ${
                    activeNav === label
                      ? 'text-[#000000] underline underline-offset-4'
                      : 'text-[#000000] hover:opacity-60'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </nav>

          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={() => {
                setNewsletterSubmitted(false);
                setNewsletterOpen(true);
              }}
              className="hidden sm:inline-block text-[12px] font-medium uppercase tracking-[0.058em] text-[#000000] hover:underline cursor-pointer"
            >
              CLUB®
            </button>
            <button
              type="button"
              onClick={() => setBagOpen(true)}
              aria-label="Keranjang belanja"
              className="inline-flex items-center gap-1.5 text-[14px] font-medium uppercase tracking-[0.058em] text-[#000000] cursor-pointer"
            >
              <ShoppingCart className="w-4 h-4 stroke-[1.75]" />
              <span className="text-[12px]">{bagCount}</span>
            </button>
          </div>
        </div>

        {/* Hover Dropdown Menu untuk SHOP */}
        {shopMenuOpen && (
          <div className="w-full bg-[#ffffff] border-t border-b border-[#000000] px-6 py-6">
            <div className="max-w-[1400px] mx-auto">
              <div className="flex items-center justify-between mb-4">
                <span className="text-[11px] font-bold uppercase tracking-[0.08em] text-[#000000]">
                  CATÉGORIES SHOP
                </span>
                {selectedCategory && (
                  <button
                    type="button"
                    onClick={() => setSelectedCategory(null)}
                    className="text-[10px] font-medium uppercase tracking-[0.06em] text-[#b94e3a] underline cursor-pointer"
                  >
                    RESET ({selectedCategory})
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

      {/* 3. Split Editorial Hero (50/50 Hard Split) */}
      <section className="w-full grid grid-cols-1 md:grid-cols-2 min-h-[72vh] border-b border-[#000000]">
        <div className="bg-[#ededeb] min-h-[360px] flex items-center justify-center border-b md:border-b-0 md:border-r border-[#000000]">
          <span className="text-[10px] font-medium uppercase tracking-[0.10em] text-[#888888]">
            VISUEL ÉDITORIAL
          </span>
        </div>

        <div className="relative bg-[#f7f5e8] min-h-[360px] flex flex-col items-center justify-center p-8 text-center">
          <p className="text-[21px] font-medium uppercase tracking-[0.016em] text-[#000000] leading-[1.2]">
            VISIONNAIRE®
          </p>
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

      {/* 4. Product Grid Row 1 (HOME / SHOP) */}
      <section
        ref={shopRef}
        className="w-full max-w-[1400px] mx-auto px-4 sm:px-6 pt-[35px] pb-[35px]"
      >
        {selectedCategory && (
          <div className="mb-4 flex items-center justify-between border-b border-[#000000] pb-2">
            <span className="text-[11px] font-medium uppercase tracking-[0.06em]">
              FILTRE : {selectedCategory}
            </span>
            <button
              type="button"
              onClick={() => setSelectedCategory(null)}
              className="text-[10px] font-medium uppercase tracking-[0.06em] underline cursor-pointer"
            >
              TAMPILKAN SEMUA
            </button>
          </div>
        )}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-[30px]">
          {nouveautesItems.map(renderProductCard)}
        </div>
      </section>

      {/* 5. Collection Banner */}
      <section
        ref={collectionsRef}
        className="w-full bg-[#f7f5e8] py-14 px-6 border-t border-b border-[#000000] flex flex-col items-center justify-center text-center"
      >
        <h2 className="text-[24px] sm:text-[33px] font-bold uppercase tracking-[0.053em] text-[#000000] leading-[1.15]">
          COLLECTION ARCHIVES — ÉDITION LIMITÉE
        </h2>
        <button
          type="button"
          onClick={() =>
            archivesRef.current?.scrollIntoView({ behavior: 'smooth' })
          }
          className="mt-6 rounded-[50px] bg-[#000000] text-[#ffffff] px-[20px] py-[10px] text-[14px] font-medium uppercase tracking-[0.058em] hover:bg-[#231f20] transition-colors cursor-pointer"
        >
          VOIR
        </button>
      </section>

      {/* 6. Product Grid Row 2 (ARCHIVES) */}
      <section
        ref={archivesRef}
        className="w-full max-w-[1400px] mx-auto px-4 sm:px-6 pt-[35px] pb-[35px]"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-[30px]">
          {archiveItems.map(renderProductCard)}
        </div>
      </section>

      {/* 7. Vellum Cream Newsletter Module */}
      <section className="w-full bg-[#f7f5e8] border-t border-[#000000] py-12 px-6">
        <div className="max-w-[1400px] mx-auto flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div>
            <p className="text-[14px] font-bold uppercase tracking-[0.064em] text-[#b94e3a]">
              VISIONNAIRE CLUB®
            </p>
            <p className="mt-1 text-[18px] font-medium uppercase tracking-[0.028em] text-[#000000]">
              ABONNEZ-VOUS À NOTRE NEWSLETTER
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              setNewsletterSubmitted(false);
              setNewsletterOpen(true);
            }}
            className="rounded-[50px] border border-[#000000] px-[20px] py-[10px] text-[14px] font-medium uppercase tracking-[0.058em] text-[#000000] hover:bg-[#000000] hover:text-[#ffffff] transition-colors cursor-pointer"
          >
            S&apos;INSCRIRE
          </button>
        </div>
      </section>

      {/* 8. Cookie Consent Bar */}
      <footer className="mt-auto w-full bg-[#000000] text-[#ffffff] px-6 py-3">
        <p className="max-w-[1400px] mx-auto text-[11px] font-medium uppercase tracking-[0.033em] text-left">
          EN POURSUIVANT VOTRE NAVIGATION SUR CE SITE, VOUS ACCEPTEZ L&apos;UTILISATION DE COOKIES AFIN D&apos;AMÉLIORER VOTRE EXPÉRIENCE.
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
              <div className="aspect-square w-full rounded-[15px] bg-[#f4f4f2] flex items-center justify-center">
                {previewProduct.soldOut && (
                  <span className="bg-[#ffffff] text-[#000000] rounded-[50px] px-[20px] py-[10px] text-[12px] font-medium uppercase tracking-[0.047em]">
                    ÉPUISÉ
                  </span>
                )}
              </div>
            </div>

            <div className="p-6 flex flex-col justify-between border-t md:border-t-0 md:border-l border-[#000000]">
              <div>
                <p className="text-[10px] font-medium uppercase tracking-[0.10em] text-[#888888]">
                  VISIONNAIRE® — {previewProduct.category}
                </p>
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

      {/* Newsletter Modal */}
      {newsletterOpen && (
        <div className="fixed inset-0 z-50 bg-[#000000]/40 flex items-center justify-center p-4">
          <div className="bg-[#ffffff] w-full max-w-md border border-[#000000]">
            <div className="px-6 py-4 border-b border-[#000000] flex items-center justify-between">
              <span className="text-[14px] font-bold uppercase tracking-[0.064em] text-[#b94e3a]">
                VISIONNAIRE CLUB®
              </span>
              <button
                type="button"
                onClick={() => setNewsletterOpen(false)}
                aria-label="Fermer"
                className="text-[14px] text-[#000000] cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="p-6">
              <h3 className="text-[18px] font-medium uppercase tracking-[0.028em] text-[#000000]">
                ABONNEZ-VOUS À NOTRE NEWSLETTER
              </h3>

              {newsletterSubmitted ? (
                <p className="mt-4 text-[12px] font-medium uppercase tracking-[0.047em] text-[#231f20]">
                  MERCI POUR VOTRE INSCRIPTION AU VISIONNAIRE CLUB®.
                </p>
              ) : (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (newsletterEmail.trim()) setNewsletterSubmitted(true);
                  }}
                  className="mt-6 flex items-center justify-between border-b border-[#000000] pb-2"
                >
                  <input
                    type="email"
                    required
                    value={newsletterEmail}
                    onChange={(e) => setNewsletterEmail(e.target.value)}
                    placeholder="VOTRE ADRESSE E-MAIL"
                    className="w-full bg-transparent px-[15px] text-[12px] font-medium uppercase tracking-[0.047em] text-[#000000] placeholder:text-[#888888] focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="text-[12px] font-medium uppercase tracking-[0.047em] text-[#000000] hover:underline cursor-pointer shrink-0"
                  >
                    VALIDER
                  </button>
                </form>
              )}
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
                      <div className="w-16 h-16 rounded-[15px] bg-[#f4f4f2] shrink-0" />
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
                  onClick={() =>
                    alert(`COMMANDE VALIDÉE : ${formatEuro(bagSubtotal)}`)
                  }
                  className="w-full rounded-[50px] bg-[#000000] text-[#ffffff] px-[20px] py-[10px] text-[14px] font-medium uppercase tracking-[0.058em] hover:bg-[#231f20] cursor-pointer"
                >
                  COMMANDER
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