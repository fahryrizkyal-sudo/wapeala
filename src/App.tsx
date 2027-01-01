import { useEffect, useMemo, useState } from 'react';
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
  category: 'kaos' | 'polo-shirt' | 'sticker' | 'lanyard' | 'totebag';
  price: number;
  image: string;
  sizes: string[];
  description: string;
}

interface BagLine {
  product: Product;
  size: string;
  qty: number;
}

const CATEGORY_IMAGE_OVERRIDES: Record<string, string> = {
  'kaos-1': '/merch/kaos-01.jpg',
  'polo-shirt-1': '/merch/kaos-01.jpg',
};

const PRODUCTS: Product[] = [
  {
    id: 'kaos-1',
    name: 'Kaos Danus PH 2026 — WAPEALA UNDIP',
    category: 'kaos',
    price: 85000,
    image: '/merch/kaos-01.jpg',
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    description: 'Kaos resmi dana usaha WAPEALA UNDIP, bahan nyaman untuk kegiatan lapangan dan harian.',
  },
  {
    id: 'polo-shirt-1',
    name: 'Polo Shirt WAPEALA UNDIP',
    category: 'polo-shirt',
    price: 115000,
    image: '/merch/kaos-01.jpg',
    sizes: ['S', 'M', 'L', 'XL'],
    description: 'Polo shirt bordir emblem WAPEALA UNDIP untuk acara resmi dan sekretariat.',
  },
  {
    id: 'sticker-1',
    name: 'Sticker Pack Danus WAPEALA',
    category: 'sticker',
    price: 15000,
    image: '/merch/kaos-01.jpg',
    sizes: ['ALL'],
    description: 'Paket stiker vinyl tahan air bertema gunung, laut, dan identitas WAPEALA.',
  },
  {
    id: 'lanyard-1',
    name: 'Lanyard WAPEALA UNDIP',
    category: 'lanyard',
    price: 25000,
    image: '/merch/kaos-01.jpg',
    sizes: ['ALL'],
    description: 'Tali gantungan ID/kunci dengan cetak dua sisi.',
  },
  {
    id: 'totebag-1',
    name: 'Totebag Kanvas WAPEALA',
    category: 'totebag',
    price: 55000,
    image: '/merch/kaos-01.jpg',
    sizes: ['ALL'],
    description: 'Tas kanvas fungsional untuk kuliah, belanja, dan perlengkapan kampus.',
  },
];

function formatRupiah(amount: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(amount);
}

function getProductImage(product: Product): string {
  return CATEGORY_IMAGE_OVERRIDES[product.id] ?? product.image;
}

export function App() {
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(false);
  const [activeCategory, setActiveCategory] = useState<'all' | Product['category']>('all');
  const [selectedSizes, setSelectedSizes] = useState<Record<string, string>>({
    'kaos-1': 'L',
    'polo-shirt-1': 'L',
    'sticker-1': 'ALL',
    'lanyard-1': 'ALL',
    'totebag-1': 'ALL',
  });
  const [bag, setBag] = useState<BagLine[]>([]);
  const [bagOpen, setBagOpen] = useState(false);
  const [checkoutLoading, setCheckoutLoading] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!auth) return;
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
    });
    return () => unsubscribe();
  }, []);

  const visibleProducts = useMemo(() => {
    if (activeCategory === 'all') return PRODUCTS;
    return PRODUCTS.filter((p) => p.category === activeCategory);
  }, [activeCategory]);

  const bagCount = useMemo(
    () => bag.reduce((sum, line) => sum + line.qty, 0),
    [bag]
  );

  const bagSubtotal = useMemo(
    () => bag.reduce((sum, line) => sum + line.product.price * line.qty, 0),
    [bag]
  );

  const handleGoogleLogin = async () => {
    if (!auth) {
      setStatusMessage('Konfigurasi Firebase Auth belum aktif di environment ini.');
      return;
    }
    try {
      setAuthLoading(true);
      setStatusMessage(null);
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      console.error('Login Google gagal:', err);
      setStatusMessage('Login Google gagal. Cek Authorized Domains di Firebase & popup browser.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = async () => {
    if (!auth) return;
    try {
      await signOut(auth);
      setStatusMessage('Berhasil logout.');
    } catch (err) {
      console.error('Logout gagal:', err);
    }
  };

  const handleAddToBag = (product: Product) => {
    const size = selectedSizes[product.id] ?? product.sizes[0] ?? 'ALL';
    setBag((prev) => {
      const existingIndex = prev.findIndex(
        (item) => item.product.id === product.id && item.size === size
      );
      if (existingIndex >= 0) {
        const next = [...prev];
        next[existingIndex] = {
          ...next[existingIndex],
          qty: next[existingIndex].qty + 1,
        };
        return next;
      }
      return [...prev, { product, size, qty: 1 }];
    });
    setBagOpen(true);
  };

  const handleUpdateQty = (productId: string, size: string, delta: number) => {
    setBag((prev) =>
      prev
        .map((item) =>
          item.product.id === productId && item.size === size
            ? { ...item, qty: item.qty + delta }
            : item
        )
        .filter((item) => item.qty > 0)
    );
  };

  const handleCheckout = async () => {
    if (!user || !user.email) {
      alert('Silakan LOGIN GOOGLE terlebih dahulu agar nota bisa dikirim ke email kamu.');
      return;
    }
    if (bag.length === 0) return;

    try {
      setCheckoutLoading(true);
      setStatusMessage(null);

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
            harga: formatRupiah(line.product.price),
            jumlah: formatRupiah(line.product.price * line.qty),
          })),
          total: formatRupiah(bagSubtotal),
        }),
      });

      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(data?.error || 'Endpoint /api/send-receipt gagal');
      }

      alert(`Pesanan ${orderId} berhasil! File nota .docx sudah dikirim ke ${user.email}`);
      setStatusMessage(`Nota ${orderId} terkirim ke ${user.email}.`);
      setBag([]);
      setBagOpen(false);
    } catch (err) {
      console.error('Gagal kirim nota:', err);
      const message = err instanceof Error ? err.message : 'Gagal mengirim nota ke email.';
      setStatusMessage(message);
      alert(`Pesanan gagal diproses: ${message}`);
    } finally {
      setCheckoutLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f5f5f3] text-[#111111]">
      {/* Header */}
      <header className="sticky top-0 z-30 border-b border-black/15 bg-[#f5f5f3]/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-black/60">
              DANUS PH 2026 — WAPEALA UNDIP
            </p>
            <h1 className="text-xl font-bold tracking-tight">WAPEALA MERCHANDISE</h1>
          </div>

          <div className="flex items-center gap-3">
            {user ? (
              <>
                <span className="hidden text-xs font-medium text-black/75 sm:inline">
                  {user.displayName ?? user.email}
                </span>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="rounded-full border border-black px-4 py-2 text-xs font-semibold uppercase tracking-wider hover:bg-black hover:text-white cursor-pointer"
                >
                  LOGOUT
                </button>
              </>
            ) : (
              <button
                type="button"
                disabled={authLoading}
                onClick={handleGoogleLogin}
                className="rounded-full border border-black px-4 py-2 text-xs font-semibold uppercase tracking-wider hover:bg-black hover:text-white cursor-pointer disabled:opacity-50"
              >
                {authLoading ? 'MEMPROSES...' : 'LOGIN GOOGLE'}
              </button>
            )}

            <button
              type="button"
              onClick={() => setBagOpen(true)}
              className="rounded-full bg-black px-4 py-2 text-xs font-semibold uppercase tracking-wider text-white hover:bg-[#231f20] cursor-pointer"
            >
              KERANJANG ({bagCount})
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-6xl px-4 py-8">
        {statusMessage && (
          <div className="mb-6 rounded-xl border border-black/20 bg-white px-4 py-3 text-sm">
            {statusMessage}
          </div>
        )}

        {/* Filter Kategori */}
        <div className="mb-8 flex flex-wrap gap-2">
          {(
            [
              ['all', 'Semua'],
              ['kaos', 'Kaos'],
              ['polo-shirt', 'Polo Shirt'],
              ['sticker', 'Sticker'],
              ['lanyard', 'Lanyard'],
              ['totebag', 'Totebag'],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setActiveCategory(key)}
              className={`rounded-full px-4 py-1.5 text-xs font-semibold uppercase tracking-wider cursor-pointer ${
                activeCategory === key
                  ? 'bg-black text-white'
                  : 'border border-black/25 bg-white text-black hover:border-black'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {/* Grid Produk */}
        <section className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {visibleProducts.map((product) => {
            const activeSize = selectedSizes[product.id] ?? product.sizes[0];
            return (
              <article
                key={product.id}
                className="flex flex-col justify-between rounded-2xl border border-black/15 bg-white p-4"
              >
                <div>
                  <div className="mb-4 aspect-square overflow-hidden rounded-xl bg-[#ecece8]">
                    <img
                      src={getProductImage(product)}
                      alt={product.name}
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <h2 className="text-base font-bold">{product.name}</h2>
                  <p className="mt-1 text-sm text-black/70">{product.description}</p>
                </div>

                <div className="mt-4 space-y-3 border-t border-black/10 pt-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-bold">{formatRupiah(product.price)}</span>
                    <div className="flex flex-wrap gap-1">
                      {product.sizes.map((size) => (
                        <button
                          key={size}
                          type="button"
                          onClick={() =>
                            setSelectedSizes((prev) => ({ ...prev, [product.id]: size }))
                          }
                          className={`rounded px-2 py-0.5 text-[11px] font-semibold cursor-pointer ${
                            activeSize === size
                              ? 'bg-black text-white'
                              : 'border border-black/20 text-black'
                          }`}
                        >
                          {size}
                        </button>
                      ))}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleAddToBag(product)}
                    className="w-full rounded-full bg-black px-4 py-2 text-xs font-semibold uppercase tracking-wider text-white hover:bg-[#231f20] cursor-pointer"
                  >
                    TAMBAH KE KERANJANG
                  </button>
                </div>
              </article>
            );
          })}
        </section>
      </main>

      {/* Cart Drawer */}
      {bagOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/50">
          <div className="flex h-full w-full max-w-md flex-col justify-between bg-white p-6">
            <div className="overflow-y-auto">
              <div className="mb-4 flex items-center justify-between border-b border-black/15 pb-3">
                <h2 className="text-base font-bold uppercase tracking-wider">Keranjang</h2>
                <button
                  type="button"
                  onClick={() => setBagOpen(false)}
                  className="text-sm font-semibold cursor-pointer"
                >
                  Tutup
                </button>
              </div>

              {bag.length === 0 ? (
                <p className="py-10 text-center text-sm text-black/60">
                  Keranjang masih kosong.
                </p>
              ) : (
                <ul className="space-y-4">
                  {bag.map((line) => (
                    <li
                      key={`${line.product.id}-${line.size}`}
                      className="flex items-center justify-between gap-3 border-b border-black/10 pb-3"
                    >
                      <div>
                        <p className="text-sm font-semibold">{line.product.name}</p>
                        <p className="text-xs text-black/60">
                          Ukuran: {line.size} · {formatRupiah(line.product.price)}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleUpdateQty(line.product.id, line.size, -1)}
                          className="h-7 w-7 rounded-full border border-black text-xs font-bold cursor-pointer"
                        >
                          -
                        </button>
                        <span className="w-5 text-center text-xs font-semibold">
                          {line.qty}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleUpdateQty(line.product.id, line.size, 1)}
                          className="h-7 w-7 rounded-full border border-black text-xs font-bold cursor-pointer"
                        >
                          +
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="space-y-3 border-t border-black/15 pt-4">
              <div className="flex items-center justify-between text-sm font-bold">
                <span>Subtotal</span>
                <span>{formatRupiah(bagSubtotal)}</span>
              </div>

              <p className="text-[11px] text-black/65">
                {user?.email
                  ? `Nota .docx akan dikirim ke ${user.email}`
                  : 'Login Google dulu untuk menerima nota .docx di email.'}
              </p>

              <button
                type="button"
                disabled={checkoutLoading || bag.length === 0}
                onClick={handleCheckout}
                className="w-full rounded-[50px] bg-[#000000] px-[20px] py-[10px] text-[14px] font-medium uppercase tracking-[0.058em] text-[#ffffff] hover:bg-[#231f20] cursor-pointer disabled:opacity-50"
              >
                {checkoutLoading ? 'MENGIRIM NOTA...' : 'COMMANDER'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;