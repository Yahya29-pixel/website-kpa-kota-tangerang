import { useMemo, useState } from 'react';
import {
  Check,
  Copy,
  ExternalLink,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  X,
  ZoomIn,
} from 'lucide-react';
import { BsiLogo } from '../components/BsiLogo.tsx';
import { MediaFrame } from '../components/MediaFrame.tsx';
import { submitVisitorContact } from '../lib/api.ts';
import { buildWhatsAppUrl, formatRupiah } from '../lib/format.ts';

const STORE_ADMIN_NAME = 'Bu Hesti';
const STORE_WHATSAPP_NUMBER = '08561753511';
const STORE_BANK_NAME = 'BSI';
const STORE_ACCOUNT_NUMBER = '7239764082';
const STORE_ACCOUNT_HOLDER = 'Siti Masyita';

type StoreCategory = 'Semua' | 'Buku' | 'Tumbler & Merchandise';

interface ProductVariant {
  id: string;
  label: string;
  price: number;
  normalPrice?: number;
}

interface StoreProduct {
  id: string;
  name: string;
  subtitle: string;
  category: Exclude<StoreCategory, 'Semua'>;
  availability: string;
  image: string;
  description: string;
  specs: string[];
  variants: ProductVariant[];
}

interface CartItem {
  key: string;
  productId: string;
  name: string;
  variantLabel: string;
  price: number;
  image: string;
  qty: number;
}

const STORE_PRODUCTS: StoreProduct[] = [
  {
    id: 'store-almanak-qudsi',
    name: 'Buku Almanak Qudsi',
    subtitle: 'Catatan Perjalanan Dakwah dan Perjuangan Maqdisi untuk Al-Quds',
    category: 'Buku',
    availability: 'Pre-Order · Tersedia 2 Edisi',
    image: '/assets/aistudio/buku_kpa_abb431bf.jpg',
    description:
      'Setiap halaman adalah doa, setiap kisah adalah perjuangan. Mari ambil bagian dalam jejak pena yang menghidupkan cinta untuk Al-Quds bersama KPA Kota Tangerang dan Adara Relief International.',
    specs: [
      'Cover: Art Carton 260 gsm, laminasi glossy',
      'Pilihan Isi: Black & White atau Mix (Black & White + Colour)',
      'Kertas Isi: Book paper 72 gsm',
      'Tebal ± 380 halaman · Ukuran 14,5 × 20,5 cm',
      'Penerbit: Dandelion Publisher',
    ],
    variants: [
      {
        id: 'bw',
        label: 'Black & White',
        price: 90000,
        normalPrice: 100000,
      },
      {
        id: 'mix-colour',
        label: 'Mix Colour',
        price: 220000,
        normalPrice: 250000,
      },
    ],
  },
  {
    id: 'store-tumbler-palestina',
    name: 'Donasi Tumbler Palestina',
    subtitle: 'Cinta Rasul, Cinta Al Aqsha — Setiap Tumbler = Dukungan untuk Al Aqsha',
    category: 'Tumbler & Merchandise',
    availability: 'Tersedia · Desain Eksklusif',
    image: '/assets/aistudio/tumblr_d51c42cf.jpg',
    description:
      'Tumbler edisi kolaborasi KPA Kota Tangerang & Adara Relief International. Donasi Anda membantu perjuangan serta pemeliharaan Masjid Al-Aqsha dan saudara kita di Palestina.',
    specs: [
      'Tumbler Stainless Steel kapasitas 900 ml',
      'Tahan panas dan dingin lebih lama',
      'Desain eksklusif bertema Cinta Rasul, Cinta Al Aqsha',
      'Dilengkapi pegangan praktis & tutup rapat',
      'Setiap pembelian bernilai donasi untuk Palestina & Al-Aqsha',
    ],
    variants: [
      {
        id: 'standard-900ml',
        label: 'Stainless 900ml (Edisi Eksklusif)',
        price: 250000,
      },
    ],
  },
  {
    id: 'store-emoney-sumur-bor',
    name: 'E-money KPA tema Sumur Bor',
    subtitle: 'Sumur Gaza — Air Bersih, Harapan yang Mengalir',
    category: 'Tumbler & Merchandise',
    availability: 'Harga Spesial · Edisi Khusus',
    image: '/assets/aistudio/emoney_sumur_bor.jpg',
    description:
      'Kartu e-money eksklusif tema Sumur Gaza hasil kolaborasi KPA Kota Tangerang, Adara Relief International, dan Bank Syariah Indonesia (BSI). Setiap pembelian mendukung gerakan penyediaan air bersih dan kemanusiaan.',
    specs: [
      'Desain resmi tema Sumur Gaza — Air Bersih, Harapan yang Mengalir',
      'Kolaborasi KPA Kota Tangerang · Adara Relief International · BSI',
      'Seri desain edisi khusus KPA-SG-012-2026',
      'Harga spesial Rp100.000 · Praktis untuk transaksi harian & koleksi amal',
    ],
    variants: [
      {
        id: 'edisi-sumur-bor',
        label: 'Harga Spesial (Tema Sumur Bor)',
        price: 100000,
      },
    ],
  },
];

export function StorePage() {
  const [selectedCategory, setSelectedCategory] = useState<StoreCategory>('Semua');
  const [selectedVariantByProduct, setSelectedVariantByProduct] = useState<Record<string, string>>({
    'store-almanak-qudsi': 'bw',
    'store-tumbler-palestina': 'standard-900ml',
    'store-emoney-sumur-bor': 'edisi-sumur-bor',
  });
  const [cart, setCart] = useState<CartItem[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [addedKey, setAddedKey] = useState('');
  const [buyerName, setBuyerName] = useState('');
  const [buyerWa, setBuyerWa] = useState('');
  const [copiedStoreRek, setCopiedStoreRek] = useState(false);
  const [previewProduct, setPreviewProduct] = useState<StoreProduct | null>(null);

  const handleCopyStoreRek = () => {
    navigator.clipboard?.writeText(STORE_ACCOUNT_NUMBER).catch(() => undefined);
    setCopiedStoreRek(true);
    window.setTimeout(() => setCopiedStoreRek(false), 1800);
  };

  const handleLogStoreBuyerWa = () => {
    const trimmed = buyerWa.trim();
    if (!trimmed || !/^[0-9+\-\s()]{8,25}$/.test(trimmed)) return;
    const summary = cart.map((i) => `${i.name} × ${i.qty}`).join(', ');
    void submitVisitorContact({
      name: buyerName.trim() || 'Pembeli Store KPA',
      whatsapp: trimmed,
      source: 'Store KPA',
      message: `${summary} (${formatRupiah(subtotal)})`,
    }).catch(() => undefined);
  };

  const filteredProducts = useMemo(() => {
    if (selectedCategory === 'Semua') return STORE_PRODUCTS;
    return STORE_PRODUCTS.filter((item) => item.category === selectedCategory);
  }, [selectedCategory]);

  const totalItems = useMemo(
    () => cart.reduce((acc, item) => acc + item.qty, 0),
    [cart]
  );

  const subtotal = useMemo(
    () => cart.reduce((acc, item) => acc + item.price * item.qty, 0),
    [cart]
  );

  const getActiveVariant = (product: StoreProduct): ProductVariant => {
    const chosenId = selectedVariantByProduct[product.id];
    return product.variants.find((v) => v.id === chosenId) || product.variants[0];
  };

  const handleAddToCart = (product: StoreProduct) => {
    const variant = getActiveVariant(product);
    const key = `${product.id}:${variant.id}`;

    setCart((prev) => {
      const existing = prev.find((item) => item.key === key);
      if (existing) {
        return prev.map((item) =>
          item.key === key ? { ...item, qty: item.qty + 1 } : item
        );
      }
      return [
        ...prev,
        {
          key,
          productId: product.id,
          name: product.name,
          variantLabel: variant.label,
          price: variant.price,
          image: product.image,
          qty: 1,
        },
      ];
    });

    setAddedKey(key);
    window.setTimeout(() => {
      setAddedKey((curr) => (curr === key ? '' : curr));
    }, 1500);
  };

  const updateCartQty = (key: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.key === key ? { ...item, qty: Math.max(0, item.qty + delta) } : item
        )
        .filter((item) => item.qty > 0)
    );
  };

  const removeFromCart = (key: string) => {
    setCart((prev) => prev.filter((item) => item.key !== key));
  };

  const cartCheckoutUrl = useMemo(() => {
    const lines = cart.map(
      (item, idx) =>
        `${idx + 1}. ${item.name} (${item.variantLabel}) × ${item.qty} = ${formatRupiah(
          item.price * item.qty
        )}`
    );
    const sender = buyerName.trim() ? `Nama Pemesan: ${buyerName.trim()}\n` : '';
    const waInfo = buyerWa.trim() ? `No. WA Pemesan: ${buyerWa.trim()}\n` : '';
    const msg = `Assalamu'alaikum ${STORE_ADMIN_NAME} (Admin Store KPA Kota Tangerang), saya ingin memesan:\n${sender}${waInfo}${lines.join(
      '\n'
    )}\nTotal: ${formatRupiah(
      subtotal
    )}\n\nPembayaran ke Norek KPA Kota Tangerang:\n${STORE_BANK_NAME} ${STORE_ACCOUNT_NUMBER} a.n. ${STORE_ACCOUNT_HOLDER}\nMohon informasi ongkir & konfirmasi pengiriman.`;
    return buildWhatsAppUrl(STORE_WHATSAPP_NUMBER, msg);
  }, [cart, buyerName, buyerWa, subtotal]);

  return (
    <div className="bg-white min-h-screen">
      {/* Header Banner */}
      <section className="bg-[#171717] text-white py-14 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-3">
          <p className="text-xs font-semibold tracking-widest uppercase text-[#F9C928]">
            Merchandise & Publikasi Kemanusiaan
          </p>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-balance">
            Store KPA Kota Tangerang
          </h1>
          <p className="text-sm sm:text-base text-neutral-300 max-w-2xl">
            Dukung perjuangan Al-Aqsha dan misi kemanusiaan Palestina melalui karya literasi serta
            merchandise resmi KPA Kota Tangerang bersama Adara Relief International.
          </p>
          <p className="text-xs text-neutral-400">
            Layanan Pemesanan Store · <span className="text-white font-semibold">{STORE_ADMIN_NAME}</span>{' '}
            <span className="font-mono tabular-nums text-[#F9C928]">({STORE_WHATSAPP_NUMBER})</span>
          </p>

          <div className="pt-2">
            <div className="inline-flex flex-wrap items-center gap-4 rounded-xl bg-white/10 border border-white/15 px-4 py-3">
              <BsiLogo />
              <div className="space-y-0.5">
                <p className="text-[11px] font-semibold tracking-wider uppercase text-[#F9C928]">
                  Norek KPA Kota Tangerang (Khusus Store)
                </p>
                <p className="font-mono text-lg sm:text-xl font-extrabold text-white tabular-nums tracking-tight">
                  {STORE_ACCOUNT_NUMBER}
                </p>
                <p className="text-xs text-neutral-200">
                  {STORE_BANK_NAME} a.n. <strong className="text-white">{STORE_ACCOUNT_HOLDER}</strong>
                </p>
              </div>
              <button
                type="button"
                onClick={handleCopyStoreRek}
                className="px-3.5 py-2 rounded-md bg-white text-[#171717] hover:bg-[#F9C928] text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                {copiedStoreRek ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-[#009B50]" />
                    <span>Tersalin</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>Salin Norek</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Filter & Cart Bar */}
      <section className="border-b border-neutral-200 bg-neutral-50 sm:sticky sm:top-16 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-1.5">
            {(['Semua', 'Buku', 'Tumbler & Merchandise'] as StoreCategory[]).map((category) => (
              <button
                key={category}
                type="button"
                onClick={() => setSelectedCategory(category)}
                className={`px-3.5 py-2 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  selectedCategory === category
                    ? 'bg-[#171717] text-white'
                    : 'bg-white border border-neutral-200 text-neutral-700 hover:border-neutral-400'
                }`}
              >
                {category === 'Semua' ? 'Semua Produk' : category}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setCartOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-md bg-[#171717] hover:bg-neutral-800 text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ShoppingBag className="w-4 h-4 text-[#F9C928]" />
            <span>Keranjang</span>
            <span className="font-mono tabular-nums text-[#F9C928]">({totalItems})</span>
          </button>
        </div>
      </section>

      {/* Featured Catalog Grid */}
      <section className="py-12 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-7 items-stretch">
            {filteredProducts.map((product) => {
              const activeVariant = getActiveVariant(product);
              const itemKey = `${product.id}:${activeVariant.id}`;
              const isJustAdded = addedKey === itemKey;
              const directOrderUrl = buildWhatsAppUrl(
                STORE_WHATSAPP_NUMBER,
                `Assalamu'alaikum ${STORE_ADMIN_NAME} (Admin Store KPA Kota Tangerang), saya ingin memesan "${product.name}" (${activeVariant.label}) seharga ${formatRupiah(
                  activeVariant.price
                )}.\n\nPembayaran ke Norek KPA Kota Tangerang:\n${STORE_BANK_NAME} ${STORE_ACCOUNT_NUMBER} a.n. ${STORE_ACCOUNT_HOLDER}`
              );

              return (
                <article
                  key={product.id}
                  className="bg-white rounded-xl border border-neutral-200 overflow-hidden flex flex-col justify-between transition-transform duration-150 hover:-translate-y-0.5 hover:shadow-md"
                >
                  <div>
                    {/* Uniform Poster Showcase */}
                    <button
                      type="button"
                      onClick={() => setPreviewProduct(product)}
                      className="group relative w-full aspect-[4/5] bg-neutral-100 border-b border-neutral-200 overflow-hidden block cursor-pointer text-left"
                      aria-label={`Perbesar gambar ${product.name}`}
                    >
                      <MediaFrame
                        src={product.image}
                        alt={product.name}
                        className="w-full h-full bg-neutral-100"
                        imgClassName="w-full h-full object-contain transition-transform duration-200 group-hover:scale-[1.01]"
                      />
                      <span className="absolute right-3 bottom-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[#171717]/85 text-white text-[11px] font-medium opacity-90 group-hover:opacity-100">
                        <ZoomIn className="w-3.5 h-3.5" />
                        <span>Lihat Poster Penuh</span>
                      </span>
                    </button>

                    {/* Content Block */}
                    <div className="p-6 sm:p-8 space-y-5">
                      <div className="space-y-2">
                        <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-neutral-500">
                          <span className="uppercase tracking-wider text-[#E5242B] font-semibold">
                            {product.category}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{product.availability}</span>
                        </div>
                        <h2 className="text-xl sm:text-2xl font-bold text-[#171717]">
                          {product.name}
                        </h2>
                        <p className="text-sm font-medium text-neutral-600">{product.subtitle}</p>
                      </div>

                      {/* Price & Variant Module */}
                      <div className="pt-4 border-t border-neutral-100 space-y-3">
                        <div className="flex flex-wrap items-baseline gap-3">
                          <span className="text-2xl font-extrabold text-[#171717] tabular-nums">
                            {formatRupiah(activeVariant.price)}
                          </span>
                          {activeVariant.normalPrice && (
                            <span className="text-sm text-neutral-400 line-through tabular-nums">
                              Normal {formatRupiah(activeVariant.normalPrice)}
                            </span>
                          )}
                        </div>

                        {product.variants.length > 1 ? (
                          <div className="space-y-2">
                            <p className="text-xs font-semibold text-neutral-600">
                              Pilih Edisi Buku:
                            </p>
                            <div className="flex flex-wrap gap-2">
                              {product.variants.map((variant) => {
                                const selected = variant.id === activeVariant.id;
                                return (
                                  <button
                                    key={variant.id}
                                    type="button"
                                    onClick={() =>
                                      setSelectedVariantByProduct((prev) => ({
                                        ...prev,
                                        [product.id]: variant.id,
                                      }))
                                    }
                                    className={`px-3.5 py-2 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                                      selected
                                        ? 'bg-[#171717] text-white'
                                        : 'bg-neutral-50 border border-neutral-200 text-neutral-700 hover:border-neutral-400'
                                    }`}
                                  >
                                    {variant.label} · {formatRupiah(variant.price)}
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        ) : (
                          <p className="text-xs font-medium text-neutral-600">
                            Varian: {activeVariant.label}
                          </p>
                        )}
                      </div>

                      <p className="text-sm text-neutral-600 leading-relaxed">
                        {product.description}
                      </p>

                      {/* Clean Specification List */}
                      <div className="pt-4 border-t border-neutral-100 space-y-2">
                        <p className="text-xs font-semibold tracking-wider uppercase text-neutral-500">
                          Spesifikasi & Detail
                        </p>
                        <ul className="space-y-1.5 text-sm text-neutral-700">
                          {product.specs.map((spec) => (
                            <li key={spec} className="flex items-start gap-2">
                              <span className="text-[#009B50] font-bold shrink-0">•</span>
                              <span>{spec}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </div>

                  {/* Contiguous Purchase Actions */}
                  <div className="px-6 sm:px-8 pb-6 sm:pb-8 pt-2 flex flex-col sm:flex-row gap-3">
                    <button
                      type="button"
                      onClick={() => handleAddToCart(product)}
                      className={`flex-1 inline-flex items-center justify-center gap-2 px-4 py-3 rounded-md text-xs font-bold transition-colors whitespace-nowrap cursor-pointer ${
                        isJustAdded
                          ? 'bg-[#009B50] text-white'
                          : 'bg-[#171717] hover:bg-neutral-800 text-white'
                      }`}
                    >
                      {isJustAdded ? (
                        <>
                          <Check className="w-4 h-4" />
                          <span>Masuk Keranjang</span>
                        </>
                      ) : (
                        <>
                          <ShoppingBag className="w-4 h-4" />
                          <span>Tambah ke Keranjang</span>
                        </>
                      )}
                    </button>
                    <a
                      href={directOrderUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-3 rounded-md bg-[#16A34A] hover:bg-[#15803D] text-white text-xs font-bold transition-colors whitespace-nowrap"
                    >
                      <span>Pesan via WhatsApp</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* Slide-Over Cart Drawer */}
      {cartOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/50 flex justify-end"
          onClick={() => setCartOpen(false)}
        >
          <aside
            className="w-full max-w-md bg-white h-full flex flex-col justify-between shadow-xl"
            onClick={(e) => e.stopPropagation()}
            aria-label="Keranjang Belanja Store KPA"
          >
            <div className="px-6 py-5 border-b border-neutral-200 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ShoppingBag className="w-5 h-5 text-[#171717]" />
                <h2 className="text-base font-bold text-[#171717]">
                  Keranjang Pesanan ({totalItems})
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setCartOpen(false)}
                aria-label="Tutup keranjang"
                className="p-2 rounded-md text-neutral-500 hover:text-[#171717] hover:bg-neutral-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
              {cart.length === 0 ? (
                <div className="py-16 text-center space-y-2">
                  <p className="text-sm font-semibold text-[#171717]">
                    Keranjang masih kosong
                  </p>
                  <p className="text-xs text-neutral-500">
                    Pilih produk Buku Almanak Qudsi atau Donasi Tumbler Palestina untuk memesan.
                  </p>
                </div>
              ) : (
                cart.map((item) => (
                  <div
                    key={item.key}
                    className="flex gap-3.5 pb-4 border-b border-neutral-100 last:border-b-0"
                  >
                    <MediaFrame
                      src={item.image}
                      alt={item.name}
                      className="w-16 h-20 rounded-md border border-neutral-200 bg-neutral-50 shrink-0"
                      imgClassName="w-full h-full object-contain"
                    />
                    <div className="flex-1 min-w-0 space-y-1.5">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="text-sm font-bold text-[#171717] leading-snug">
                            {item.name}
                          </p>
                          <p className="text-xs text-neutral-500">{item.variantLabel}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeFromCart(item.key)}
                          aria-label={`Hapus ${item.name}`}
                          className="text-neutral-400 hover:text-[#E5242B] p-1 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                      <div className="flex items-center justify-between pt-1">
                        <div className="inline-flex items-center border border-neutral-200 rounded-md">
                          <button
                            type="button"
                            onClick={() => updateCartQty(item.key, -1)}
                            aria-label="Kurangi jumlah"
                            className="p-1.5 text-neutral-600 hover:bg-neutral-50 cursor-pointer"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="px-2.5 text-xs font-semibold tabular-nums">
                            {item.qty}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateCartQty(item.key, 1)}
                            aria-label="Tambah jumlah"
                            className="p-1.5 text-neutral-600 hover:bg-neutral-50 cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <span className="text-sm font-bold text-[#171717] tabular-nums">
                          {formatRupiah(item.price * item.qty)}
                        </span>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {cart.length > 0 && (
              <div className="p-6 border-t border-neutral-200 bg-neutral-50 space-y-3.5">
                <div className="p-3 rounded-lg bg-white border border-neutral-200 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-[#009B50]">
                      Norek KPA Kota Tangerang
                    </p>
                    <p className="font-mono text-sm font-extrabold text-[#171717] tabular-nums">
                      {STORE_ACCOUNT_NUMBER}
                    </p>
                    <p className="text-[11px] text-neutral-600">
                      {STORE_BANK_NAME} a.n. {STORE_ACCOUNT_HOLDER}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleCopyStoreRek}
                    className="px-2.5 py-1.5 rounded border border-neutral-300 hover:border-[#171717] text-[11px] font-semibold text-[#171717] inline-flex items-center gap-1 cursor-pointer shrink-0"
                  >
                    {copiedStoreRek ? (
                      <>
                        <Check className="w-3 h-3 text-[#009B50]" />
                        <span>Tersalin</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3 h-3" />
                        <span>Salin</span>
                      </>
                    )}
                  </button>
                </div>

                <div className="grid grid-cols-1 gap-2.5">
                  <div>
                    <label
                      htmlFor="store-buyer-name"
                      className="block text-xs font-semibold text-neutral-600 mb-1"
                    >
                      Nama Pemesan (Opsional)
                    </label>
                    <input
                      id="store-buyer-name"
                      type="text"
                      value={buyerName}
                      onChange={(e) => setBuyerName(e.target.value)}
                      placeholder="Contoh: Ahmad / Majelis Taklim..."
                      className="w-full px-3 py-2 rounded-md border border-neutral-300 bg-white text-sm text-[#171717] focus:outline-none focus:ring-2 focus:ring-[#171717]"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="store-buyer-wa"
                      className="block text-xs font-semibold text-neutral-600 mb-1"
                    >
                      No. WhatsApp Pemesan (Opsional)
                    </label>
                    <input
                      id="store-buyer-wa"
                      type="tel"
                      value={buyerWa}
                      onChange={(e) => setBuyerWa(e.target.value)}
                      placeholder="08xxxxxxxxxx"
                      className="w-full px-3 py-2 rounded-md border border-neutral-300 bg-white text-sm font-mono text-[#171717] focus:outline-none focus:ring-2 focus:ring-[#171717]"
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium text-neutral-600">Total Donasi / Pesanan</span>
                  <span className="text-lg font-extrabold text-[#171717] tabular-nums">
                    {formatRupiah(subtotal)}
                  </span>
                </div>

                <a
                  href={cartCheckoutUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={handleLogStoreBuyerWa}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-md bg-[#16A34A] hover:bg-[#15803D] text-white text-xs font-bold transition-colors"
                >
                  <span>Kirim Pesanan ke {STORE_ADMIN_NAME} (WA)</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
                <p className="text-[11px] text-center text-neutral-500 tabular-nums">
                  Kontak Store: {STORE_ADMIN_NAME} ({STORE_WHATSAPP_NUMBER})
                </p>
              </div>
            )}
          </aside>
        </div>
      )}

      {/* Full Poster Lightbox Modal */}
      {previewProduct && (
        <div
          className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4"
          onClick={() => setPreviewProduct(null)}
        >
          <div
            className="bg-white rounded-xl max-w-2xl w-full overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 border-b border-neutral-200 flex items-center justify-between gap-4">
              <div>
                <h3 className="text-base font-bold text-[#171717]">{previewProduct.name}</h3>
                <p className="text-xs text-neutral-500">{previewProduct.subtitle}</p>
              </div>
              <button
                type="button"
                onClick={() => setPreviewProduct(null)}
                aria-label="Tutup pratinjau"
                className="p-2 rounded-md text-neutral-500 hover:text-[#171717] hover:bg-neutral-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="bg-neutral-100 p-4 flex items-center justify-center max-h-[80vh]">
              <img
                src={previewProduct.image}
                alt={previewProduct.name}
                className="max-h-[72vh] w-auto object-contain rounded"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
