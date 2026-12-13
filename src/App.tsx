import React, { useState, useMemo } from 'react';
import {
  Search,
  ShoppingBag,
  User,
  Menu,
  X,
  Plus,
  Minus,
  ChevronDown,
  LayoutGrid,
  Columns2,
} from 'lucide-react';

interface Variant {
  colorName: string;
  colorHex: string;
  image: string;
}

interface Product {
  id: string;
  name: string;
  category: 'Jackets' | 'Tees & Shirts' | 'Bottoms' | 'Knitwear';
  price: number;
  compareAtPrice?: number;
  soldOut?: boolean;
  saveLabel?: string;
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
  {
    id: 'moisur-claps-jacket',
    name: 'MOISUR CLASP JACKET',
    category: 'Jackets',
    price: 449000,
    compareAtPrice: 750000,
    sizes: ['S', 'M', 'L', 'XL'],
    description:
      'Structured plaid clasp jacket with front metal hook closure and relaxed boxy fit.',
    variants: [
      {
        colorName: 'Brown Plaid',
        colorHex: '#8C6239',
        image:
          'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?auto=format&fit=crop&w=900&q=80',
      },
      {
        colorName: 'Slate Grey',
        colorHex: '#5C6672',
        image:
          'https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=900&q=80',
      },
    ],
  },
  {
    id: 'chongsam-suede-jacket',
    name: 'CHONGSAM SUEDE JACKET LIMITED',
    category: 'Jackets',
    price: 399000,
    compareAtPrice: 699000,
    saveLabel: 'Save 250.000,00',
    sizes: ['S', 'M', 'L', 'XL'],
    description:
      'Limited edition suede jacket inspired by classic mandarin collar silhouette with contrast trim.',
    variants: [
      {
        colorName: 'Burgundy',
        colorHex: '#6E1E2A',
        image:
          'https://images.unsplash.com/photo-1520975916090-3105956dac38?auto=format&fit=crop&w=900&q=80',
      },
      {
        colorName: 'Forest Green',
        colorHex: '#254336',
        image:
          'https://images.unsplash.com/photo-1544022613-e87ca75a784a?auto=format&fit=crop&w=900&q=80',
      },
      {
        colorName: 'Charcoal',
        colorHex: '#2B2B2B',
        image:
          'https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=900&q=80',
      },
    ],
  },
  {
    id: 'shadsit-flannel-jacket',
    name: 'SHADSIT FLANNEL JACKET',
    category: 'Jackets',
    price: 399000,
    compareAtPrice: 799000,
    sizes: ['M', 'L', 'XL'],
    description:
      'Heavy brushed flannel overshirt-jacket cut for clean layering across seasons.',
    variants: [
      {
        colorName: 'Navy Check',
        colorHex: '#1D2951',
        image:
          'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=900&q=80',
      },
      {
        colorName: 'Cobalt',
        colorHex: '#1E40AF',
        image:
          'https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?auto=format&fit=crop&w=900&q=80',
      },
    ],
  },
  {
    id: 'monaco-clasp-jacket',
    name: 'MONACO CLASP JACKET',
    category: 'Jackets',
    price: 349000,
    compareAtPrice: 699000,
    sizes: ['S', 'M', 'L'],
    description:
      'Minimalist black clasp jacket with crisp collar and understated hardware.',
    variants: [
      {
        colorName: 'Pitch Black',
        colorHex: '#111111',
        image:
          'https://images.unsplash.com/photo-1516257984-b1b4d707412e?auto=format&fit=crop&w=900&q=80',
      },
      {
        colorName: 'Warm Grey',
        colorHex: '#8E8B82',
        image:
          'https://images.unsplash.com/photo-1542272604-787c3835535d?auto=format&fit=crop&w=900&q=80',
      },
    ],
  },
  {
    id: 'stripes-jacket-mix-corduroy',
    name: 'STRIPES JACKET MIX CORDUROY',
    category: 'Jackets',
    price: 279000,
    compareAtPrice: 399000,
    soldOut: true,
    sizes: ['M', 'L'],
    description:
      'Textured striped body paired with a contrast corduroy collar.',
    variants: [
      {
        colorName: 'Obsidian',
        colorHex: '#141414',
        image:
          'https://images.unsplash.com/photo-1578681994506-b8f463449011?auto=format&fit=crop&w=900&q=80',
      },
      {
        colorName: 'Olive',
        colorHex: '#555E48',
        image:
          'https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?auto=format&fit=crop&w=900&q=80',
      },
    ],
  },
  {
    id: 'minimal-suede-jacket',
    name: 'MINIMAL SUEDE JACKET - TAILORED TUNE EDITION',
    category: 'Jackets',
    price: 499000,
    sizes: ['S', 'M', 'L', 'XL'],
    description:
      'Clean tailored suede jacket with concealed placket and refined drape.',
    variants: [
      {
        colorName: 'Ecru',
        colorHex: '#EAE5D9',
        image:
          'https://images.unsplash.com/photo-1521223890158-f9f7c3d5d504?auto=format&fit=crop&w=900&q=80',
      },
      {
        colorName: 'Espresso',
        colorHex: '#3D2C24',
        image:
          'https://images.unsplash.com/photo-1487222477894-8943e31ef7b2?auto=format&fit=crop&w=900&q=80',
      },
    ],
  },
  {
    id: 'milano-pleat-jacket',
    name: 'MILANO PLEAT JACKET - VINTAGE CAMEL PLAID',
    category: 'Jackets',
    price: 349000,
    sizes: ['M', 'L', 'XL'],
    description:
      'Vintage camel plaid jacket featuring front pleat details and relaxed cut.',
    variants: [
      {
        colorName: 'Vintage Camel',
        colorHex: '#B88B58',
        image:
          'https://images.unsplash.com/photo-1539533018447-63fcce2678e3?auto=format&fit=crop&w=900&q=80',
      },
    ],
  },
  {
    id: 'work-jacket-lightweight',
    name: 'WORK JACKET LIGHTWEIGHT',
    category: 'Jackets',
    price: 249000,
    compareAtPrice: 409000,
    soldOut: true,
    sizes: ['S', 'M', 'L'],
    description:
      'Lightweight everyday work jacket with contrast collar.',
    variants: [
      {
        colorName: 'Slate Blue',
        colorHex: '#5B6E7D',
        image:
          'https://images.unsplash.com/photo-1548126032-079a0fb0099d?auto=format&fit=crop&w=900&q=80',
      },
    ],
  },
  {
    id: 'minimal-button-suede',
    name: 'MINIMAL BUTTON SUEDE',
    category: 'Jackets',
    price: 249000,
    sizes: ['S', 'M', 'L', 'XL'],
    description:
      'Button-front suede overshirt in warm ochre tone.',
    variants: [
      {
        colorName: 'Mustard Ochre',
        colorHex: '#E0A82E',
        image:
          'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=900&q=80',
      },
    ],
  },
  {
    id: 'work-jacket-accent-collar',
    name: 'WORK JACKET ACCENT COLLAR',
    category: 'Jackets',
    price: 349000,
    sizes: ['M', 'L', 'XL'],
    description:
      'Black work jacket with subtle red collar accent and clean chest pocket.',
    variants: [
      {
        colorName: 'Black / Crimson',
        colorHex: '#181818',
        image:
          'https://images.unsplash.com/photo-1509631179647-0177331693ae?auto=format&fit=crop&w=900&q=80',
      },
    ],
  },
  {
    id: 'cheetah-t-shirt-foaming',
    name: 'CHEETAH T-SHIRT FOAMING',
    category: 'Tees & Shirts',
    price: 199000,
    compareAtPrice: 329000,
    sizes: ['S', 'M', 'L', 'XL'],
    description:
      'Heavyweight tee with subtle graphic print and boxy fit.',
    variants: [
      {
        colorName: 'Black',
        colorHex: '#111111',
        image:
          'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=900&q=80',
      },
      {
        colorName: 'White',
        colorHex: '#F5F5F5',
        image:
          'https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?auto=format&fit=crop&w=900&q=80',
      },
    ],
  },
  {
    id: 'relaxed-fit-jeans-washed-charcoal',
    name: 'RELAXED FIT JEANS WASHED CHARCOAL',
    category: 'Bottoms',
    price: 479000,
    compareAtPrice: 699000,
    sizes: ['28', '30', '32', '34'],
    description:
      'Relaxed straight-leg denim in washed charcoal.',
    variants: [
      {
        colorName: 'Washed Charcoal',
        colorHex: '#3B3D40',
        image:
          'https://images.unsplash.com/photo-1541099649105-f69ad21f3246?auto=format&fit=crop&w=900&q=80',
      },
      {
        colorName: 'Midnight Black',
        colorHex: '#151517',
        image:
          'https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?auto=format&fit=crop&w=900&q=80',
      },
    ],
  },
];

const formatPriceID = (value: number) => {
  return (
    'RP ' +
    value.toLocaleString('id-ID', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })
  );
};

export function App() {
  const [cols, setCols] = useState<4 | 2>(4);
  const [availabilityFilter, setAvailabilityFilter] = useState<'all' | 'in-stock' | 'sold-out'>('all');
  const [maxPriceFilter, setMaxPriceFilter] = useState<number>(1000000);
  const [sortBy, setSortBy] = useState<'featured' | 'price-asc' | 'price-desc'>('featured');
  const [showAvailability, setShowAvailability] = useState(true);
  const [showPrice, setShowPrice] = useState(false);

  const [activeSwatches, setActiveSwatches] = useState<Record<string, number>>({});
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [modalSwatchIdx, setModalSwatchIdx] = useState(0);
  const [modalSize, setModalSize] = useState('L');

  const [cart, setCart] = useState<CartItem[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [newsletterOpen, setNewsletterOpen] = useState(true);
  const [emailInput, setEmailInput] = useState('');
  const [subscribedMsg, setSubscribedMsg] = useState(false);

  const visibleProducts = useMemo(() => {
    const filtered = PRODUCTS.filter((item) => {
      if (availabilityFilter === 'in-stock' && item.soldOut) return false;
      if (availabilityFilter === 'sold-out' && !item.soldOut) return false;
      if (item.price > maxPriceFilter) return false;
      if (
        searchQuery.trim() &&
        !item.name.toLowerCase().includes(searchQuery.toLowerCase())
      ) {
        return false;
      }
      return true;
    });

    if (sortBy === 'price-asc') {
      return [...filtered].sort((a, b) => a.price - b.price);
    }
    if (sortBy === 'price-desc') {
      return [...filtered].sort((a, b) => b.price - a.price);
    }
    return filtered;
  }, [availabilityFilter, maxPriceFilter, searchQuery, sortBy]);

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

  const featuredSplitProduct = PRODUCTS[0];
  const featuredSplitVariant =
    featuredSplitProduct.variants[activeSwatches[featuredSplitProduct.id] ?? 0];

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!emailInput.trim()) return;
    setSubscribedMsg(true);
    setEmailInput('');
  };

  const renderProductCard = (product: Product, showSaveTag = false) => {
    const idx = activeSwatches[product.id] ?? 0;
    const currentVariant = product.variants[idx] || product.variants[0];

    return (
      <div key={product.id} className="flex flex-col">
        <div className="relative aspect-square bg-[#F4F4F4] overflow-hidden mb-2.5 group">
          <img
            src={currentVariant.image}
            alt={product.name}
            onClick={() => openModal(product, idx)}
            className="w-full h-full object-cover object-center group-hover:scale-[1.02] transition duration-300 cursor-pointer"
          />

          {showSaveTag && product.saveLabel && !product.soldOut && (
            <span className="absolute top-2 left-2 bg-[#111111] text-white text-[10px] px-2 py-0.5 tracking-wide">
              {product.saveLabel}
            </span>
          )}

          {product.soldOut && (
            <span className="absolute top-2 left-2 bg-white/95 text-[#111111] text-[10px] uppercase tracking-wider px-2 py-0.5">
              SOLD OUT
            </span>
          )}

          {!product.soldOut && (
            <button
              onClick={() => openModal(product, idx)}
              aria-label={`Quick add ${product.name}`}
              className="absolute bottom-2 right-2 w-7 h-7 bg-white text-[#111111] flex items-center justify-center border border-neutral-200 hover:bg-[#111111] hover:text-white transition cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        <button
          onClick={() => openModal(product, idx)}
          className="text-left text-[10px] uppercase tracking-[0.06em] text-[#111111] font-medium hover:underline cursor-pointer"
        >
          {product.name}
        </button>

        <div className="flex items-center gap-1.5 mt-1 text-[10px] tracking-wide">
          <span
            className={
              product.compareAtPrice ? 'text-[#C62828] font-medium' : 'text-[#111111]'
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

        {/* Color Swatch Circles */}
        <div className="flex items-center gap-1.5 mt-2">
          {product.variants.map((variant, sIdx) => (
            <button
              key={variant.colorName}
              onClick={() =>
                setActiveSwatches((prev) => ({ ...prev, [product.id]: sIdx }))
              }
              title={variant.colorName}
              style={{ backgroundColor: variant.colorHex }}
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

      {/* Main Header */}
      <header className="sticky top-0 z-30 bg-white border-b border-neutral-200">
        <div className="px-4 sm:px-6 h-12 flex items-center justify-between">
          <button
            onClick={() => {
              document
                .getElementById('catalog-section')
                ?.scrollIntoView({ behavior: 'smooth' });
            }}
            aria-label="Menu"
            className="p-1 hover:opacity-60 cursor-pointer"
          >
            <Menu className="w-4 h-4 stroke-[1.5]" />
          </button>

          <a
            href="#"
            onClick={() => {
              setAvailabilityFilter('all');
              setSearchQuery('');
            }}
            className="font-serif text-lg sm:text-xl tracking-[0.14em] uppercase font-normal"
          >
            SIGNORE
          </a>

          <div className="flex items-center gap-3.5">
            <button
              onClick={() => setNewsletterOpen(true)}
              aria-label="Account / Newsletter"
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
                <span className="text-[9px] font-semibold ml-0.5">{cartCount}</span>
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
              className="w-full text-xs focus:outline-none"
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

      {/* Hero Banner */}
      <section className="relative h-[76vh] min-h-[480px] w-full bg-[#3A4D39] overflow-hidden">
        <img
          src="https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=1800&q=85"
          alt="Limited Release Jacket"
          className="w-full h-full object-cover object-top"
        />
        <div className="absolute inset-0 bg-black/20" />
        <div className="absolute bottom-6 left-4 sm:left-6 text-white">
          <p className="text-[10px] uppercase tracking-[0.14em] mb-1">
            LIMITED RELEASE
          </p>
          <h1 className="text-xl sm:text-2xl font-bold uppercase tracking-[0.04em] mb-3">
            MOISUR CLAPS JACKET
          </h1>
          <a
            href="#catalog-section"
            className="inline-block bg-white text-[#111111] text-[10px] font-semibold uppercase tracking-[0.16em] px-5 py-2.5 hover:bg-neutral-200 transition"
          >
            SHOP NOW
          </a>
        </div>
      </section>

      {/* Split Editorial + Featured Product Card */}
      <section className="grid grid-cols-1 md:grid-cols-2 border-b border-neutral-200">
        <div className="aspect-square md:aspect-auto md:h-[540px] bg-neutral-200 overflow-hidden">
          <img
            src="https://images.unsplash.com/photo-1529139574466-a303027c1d8b?auto=format&fit=crop&w=1200&q=80"
            alt="Lookbook editorial"
            className="w-full h-full object-cover object-top"
          />
        </div>

        <div className="p-6 sm:p-10 flex flex-col justify-center items-center bg-white">
          <div className="w-full max-w-[270px]">
            <div className="relative aspect-square bg-[#F4F4F4] mb-3">
              <img
                src={featuredSplitVariant.image}
                alt={featuredSplitProduct.name}
                className="w-full h-full object-cover cursor-pointer"
                onClick={() =>
                  openModal(
                    featuredSplitProduct,
                    activeSwatches[featuredSplitProduct.id] ?? 0
                  )
                }
              />
              <button
                onClick={() =>
                  openModal(
                    featuredSplitProduct,
                    activeSwatches[featuredSplitProduct.id] ?? 0
                  )
                }
                aria-label="Add featured product"
                className="absolute bottom-2 right-2 w-7 h-7 bg-white border border-neutral-200 flex items-center justify-center hover:bg-[#111111] hover:text-white cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>

            <p className="text-[10px] uppercase tracking-[0.08em] font-medium">
              {featuredSplitProduct.name}
            </p>
            <div className="flex items-center gap-1.5 mt-1 text-[10px]">
              <span className="text-[#C62828] font-medium">
                {formatPriceID(featuredSplitProduct.price)}
              </span>
              {featuredSplitProduct.compareAtPrice && (
                <span className="text-neutral-400 line-through">
                  {formatPriceID(featuredSplitProduct.compareAtPrice)}
                </span>
              )}
            </div>

            <div className="flex items-center gap-1.5 mt-2 mb-4">
              {featuredSplitProduct.variants.map((v, idx) => (
                <button
                  key={v.colorName}
                  onClick={() =>
                    setActiveSwatches((prev) => ({
                      ...prev,
                      [featuredSplitProduct.id]: idx,
                    }))
                  }
                  style={{ backgroundColor: v.colorHex }}
                  className={`w-3 h-3 rounded-full border cursor-pointer ${
                    (activeSwatches[featuredSplitProduct.id] ?? 0) === idx
                      ? 'ring-1 ring-offset-1 ring-[#111111]'
                      : 'border-neutral-300'
                  }`}
                />
              ))}
            </div>

            <button
              onClick={() =>
                openModal(
                  featuredSplitProduct,
                  activeSwatches[featuredSplitProduct.id] ?? 0
                )
              }
              className="w-full bg-[#111111] text-white text-[10px] font-semibold uppercase tracking-[0.16em] py-3 hover:bg-neutral-800 cursor-pointer"
            >
              VIEW PRODUCT
            </button>
          </div>
        </div>
      </section>

      {/* Catalog Toolbar + Filter Sidebar + 4-Column Grid */}
      <section id="catalog-section" className="px-4 sm:px-6 py-10">
        {/* Top Bar: Grid Switcher | Product Count | Sort By */}
        <div className="flex items-center justify-between pb-4 border-b border-neutral-200 text-[10px] uppercase tracking-[0.14em]">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setCols(4)}
              aria-label="4 columns"
              className={`p-1 cursor-pointer ${
                cols === 4 ? 'text-[#111111]' : 'text-neutral-400'
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => setCols(2)}
              aria-label="2 columns"
              className={`p-1 cursor-pointer ${
                cols === 2 ? 'text-[#111111]' : 'text-neutral-400'
              }`}
            >
              <Columns2 className="w-3.5 h-3.5" />
            </button>
          </div>

          <span className="text-neutral-600">{visibleProducts.length} PRODUCTS</span>

          <div className="relative flex items-center gap-1">
            <select
              value={sortBy}
              onChange={(e) =>
                setSortBy(e.target.value as 'featured' | 'price-asc' | 'price-desc')
              }
              className="appearance-none bg-transparent pr-4 text-[10px] uppercase tracking-[0.14em] focus:outline-none cursor-pointer"
            >
              <option value="featured">SORT BY</option>
              <option value="price-asc">PRICE: LOW - HIGH</option>
              <option value="price-desc">PRICE: HIGH - LOW</option>
            </select>
            <ChevronDown className="w-3 h-3 pointer-events-none" />
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mt-6">
          {/* Left Filter Sidebar (Availability & Price) */}
          <aside className="lg:col-span-2 space-y-4">
            <div className="border-b border-neutral-200 pb-3">
              <button
                onClick={() => setShowAvailability((s) => !s)}
                className="w-full flex items-center justify-between text-[10px] uppercase tracking-[0.14em] py-1 cursor-pointer"
              >
                <span>AVAILABILITY</span>
                <ChevronDown
                  className={`w-3 h-3 transition-transform ${
                    showAvailability ? 'rotate-180' : ''
                  }`}
                />
              </button>
              {showAvailability && (
                <div className="mt-2 space-y-1.5 text-[11px]">
                  {[
                    { id: 'all', label: 'All' },
                    { id: 'in-stock', label: 'In Stock' },
                    { id: 'sold-out', label: 'Sold Out' },
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      onClick={() =>
                        setAvailabilityFilter(
                          opt.id as 'all' | 'in-stock' | 'sold-out'
                        )
                      }
                      className={`block text-left cursor-pointer ${
                        availabilityFilter === opt.id
                          ? 'font-semibold underline'
                          : 'text-neutral-600 hover:text-black'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="border-b border-neutral-200 pb-3">
              <button
                onClick={() => setShowPrice((s) => !s)}
                className="w-full flex items-center justify-between text-[10px] uppercase tracking-[0.14em] py-1 cursor-pointer"
              >
                <span>PRICE</span>
                <ChevronDown
                  className={`w-3 h-3 transition-transform ${
                    showPrice ? 'rotate-180' : ''
                  }`}
                />
              </button>
              {showPrice && (
                <div className="mt-2">
                  <input
                    type="range"
                    min={150000}
                    max={1000000}
                    step={50000}
                    value={maxPriceFilter}
                    onChange={(e) => setMaxPriceFilter(Number(e.target.value))}
                    className="w-full accent-[#111111]"
                  />
                  <p className="text-[10px] text-neutral-600 mt-1">
                    Up to {formatPriceID(maxPriceFilter)}
                  </p>
                </div>
              )}
            </div>
          </aside>

          {/* Right Product Grid */}
          <div className="lg:col-span-10">
            <div
              className={`grid gap-x-4 gap-y-8 ${
                cols === 4
                  ? 'grid-cols-2 md:grid-cols-4'
                  : 'grid-cols-1 sm:grid-cols-2'
              }`}
            >
              {visibleProducts.map((p) => renderProductCard(p, true))}
            </div>

            <div className="mt-10 flex justify-center">
              <button
                onClick={() => {
                  setAvailabilityFilter('all');
                  setMaxPriceFilter(1000000);
                  setSearchQuery('');
                }}
                className="bg-[#111111] text-white text-[10px] font-semibold uppercase tracking-[0.16em] px-8 py-3 hover:bg-neutral-800 cursor-pointer"
              >
                VIEW ALL
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Fabric Feature Banner: BREEZEWEAR 2.0 */}
      <section className="relative h-64 sm:h-72 w-full bg-neutral-800 overflow-hidden mt-4">
        <img
          src="https://images.unsplash.com/photo-1558171813-4c088753af8f?auto=format&fit=crop&w=1600&q=80"
          alt="Breezewear 2.0 Fabric"
          className="w-full h-full object-cover opacity-55"
        />
        <div className="relative z-10 h-full flex flex-col items-center justify-center text-center text-white px-4">
          <h2 className="text-lg sm:text-xl font-bold uppercase tracking-[0.08em] mb-2">
            BREEZEWEAR 2.0
          </h2>
          <p className="text-xs sm:text-sm max-w-md leading-relaxed text-neutral-100">
            Represents a new standard of comfort. With a refined 210 GSM, this
            fabric feels lighter against the skin while delivering the premium
            drape and timeless look Signore stands for.
          </p>
        </div>
      </section>

      {/* Order Confirmation & Shipping Info Block */}
      <section className="max-w-3xl mx-auto px-4 sm:px-6 py-14 text-[11px] leading-relaxed text-neutral-700 space-y-4">
        <p className="font-bold uppercase tracking-[0.06em] text-[#111111]">
          SHIPPING & ORDER CONFIRMATION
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
        <p className="italic text-neutral-600 pt-1">
          During the launch of collections, due to the high demand concentrated
          in a few days, it is possible that deliveries may be delayed.
        </p>
    <div className="pt-2">
  <a
    href="#catalog-section"
    aria-label="Instagram"
    className="inline-block text-[#111111] hover:opacity-60"
  >
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      className="w-4 h-4"
    >
      <rect x="2.5" y="2.5" width="19" height="19" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
    </svg>
  </a>
</div>
      </section>

      {/* Footer */}
      <footer className="border-t border-neutral-200 py-5 px-4 sm:px-6 text-[10px] text-neutral-500">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <span>© 2026 - SIGNORE</span>
          <span>ARCHIVE STOREFRONT</span>
        </div>
      </footer>

      {/* Floating Newsletter Modal (Bottom Right) */}
      {newsletterOpen && (
        <div className="fixed bottom-4 right-4 z-40 w-[290px] bg-[#141414] text-white p-4 shadow-xl border border-neutral-800">
          <button
            onClick={() => setNewsletterOpen(false)}
            aria-label="Close newsletter"
            className="absolute top-2.5 right-2.5 text-neutral-400 hover:text-white cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>

          {subscribedMsg ? (
            <p className="text-xs py-3">
              Terima kasih, email kamu sudah terdaftar untuk update rilis Signore.
            </p>
          ) : (
            <form onSubmit={handleSubscribe} className="space-y-2.5">
              <input
                type="email"
                required
                value={emailInput}
                onChange={(e) => setEmailInput(e.target.value)}
                placeholder="E-mail"
                className="w-full bg-white text-[#111111] text-xs px-3 py-2 focus:outline-none"
              />
              <button
                type="submit"
                className="w-full bg-white text-[#111111] text-[10px] font-bold uppercase tracking-[0.18em] py-2 hover:bg-neutral-200 cursor-pointer"
              >
                SUBSCRIBE
              </button>
            </form>
          )}
        </div>
      )}

      {/* Product Detail Modal */}
      {selectedProduct && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-2xl grid grid-cols-1 md:grid-cols-2 border border-neutral-200 relative">
            <button
              onClick={() => setSelectedProduct(null)}
              className="absolute top-2.5 right-2.5 z-10 w-7 h-7 bg-white flex items-center justify-center border border-neutral-200 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>

            <div className="aspect-square bg-[#F4F4F4]">
              <img
                src={selectedProduct.variants[modalSwatchIdx].image}
                alt={selectedProduct.name}
                className="w-full h-full object-cover"
              />
            </div>

            <div className="p-6 flex flex-col justify-between">
              <div>
                <h3 className="text-xs font-bold uppercase tracking-[0.08em] mb-1.5">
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
                      <img
                        src={item.variant.image}
                        alt={item.product.name}
                        className="w-14 h-16 object-cover bg-[#F4F4F4]"
                      />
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