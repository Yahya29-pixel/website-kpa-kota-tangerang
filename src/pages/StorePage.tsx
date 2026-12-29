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
import { useLanguage, type Language } from '../lib/i18n.tsx';

const STORE_ADMIN_NAME = 'Bu Hesti';
const STORE_WHATSAPP_NUMBER = '08561753511';
const STORE_BANK_NAME = 'BSI';
const STORE_ACCOUNT_NUMBER = '7239764082';
const STORE_ACCOUNT_HOLDER = 'Siti Masyita';

type StoreCategory = 'Semua' | 'Buku' | 'Tumbler & Merchandise';

interface ProductVariant {
  id: string;
  label: string;
  labelMap: Record<Language, string>;
  price: number;
  normalPrice?: number;
}

interface StoreProduct {
  id: string;
  name: string;
  subtitle: string;
  category: Exclude<StoreCategory, 'Semua'>;
  availability: Record<Language, string>;
  image: string;
  description: Record<Language, string>;
  specs: Record<Language, string[]>;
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
    availability: {
      id: 'Pre-Order · Tersedia 2 Edisi',
      en: 'Pre-Order · 2 Editions Available',
      ar: 'طلب مسبق · متوفر بنسختين',
    },
    image: '/assets/aistudio/buku_kpa_abb431bf.jpg',
    description: {
      id: 'Setiap halaman adalah doa, setiap kisah adalah perjuangan. Mari ambil bagian dalam jejak pena yang menghidupkan cinta untuk Al-Quds bersama KPA Kota Tangerang dan Adara Relief International.',
      en: 'Every page is a prayer, every story is a struggle. Be part of this written journey keeping love for Al-Quds alive with KPA Kota Tangerang and Adara Relief International.',
      ar: 'كل صفحة دعاء، وكل قصة نضال. شارك في هذه المسيرة المكتوبة التي تحيي محبة القدس مع KPA مدينة تانغيرانغ ومؤسسة أدارا للإغاثة الدولية.',
    },
    specs: {
      id: [
        'Cover: Art Carton 260 gsm, laminasi glossy',
        'Pilihan Isi: Black & White atau Mix (Black & White + Colour)',
        'Kertas Isi: Book paper 72 gsm',
        'Tebal ± 380 halaman · Ukuran 14,5 × 20,5 cm',
        'Penerbit: Dandelion Publisher',
      ],
      en: [
        'Cover: Art Carton 260 gsm, glossy lamination',
        'Interior Options: Black & White or Mix (B&W + Color)',
        'Paper: 72 gsm book paper',
        'Length: ± 380 pages · Size 14.5 × 20.5 cm',
        'Publisher: Dandelion Publisher',
      ],
      ar: [
        'الغلاف: كرتون فني 260 جم مع طبقة لامعة',
        'خيارات الطباعة: أبيض وأسود أو مختلط (ملوّن + أبيض وأسود)',
        'الورق الداخلي: ورق كتب 72 جم',
        'نحو 380 صفحة · المقاس 14.5 × 20.5 سم',
        'الناشر: Dandelion Publisher',
      ],
    },
    variants: [
      {
        id: 'bw',
        label: 'Black & White',
        labelMap: { id: 'Black & White', en: 'Black & White', ar: 'أبيض وأسود' },
        price: 90000,
        normalPrice: 100000,
      },
      {
        id: 'mix-colour',
        label: 'Mix Colour',
        labelMap: { id: 'Mix Colour', en: 'Mix Color', ar: 'مختلط ملوّن' },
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
    availability: {
      id: 'Tersedia · Desain Eksklusif',
      en: 'Available · Exclusive Design',
      ar: 'متوفر · تصميم حصري',
    },
    image: '/assets/aistudio/tumblr_d51c42cf.jpg',
    description: {
      id: 'Tumbler edisi kolaborasi KPA Kota Tangerang & Adara Relief International. Donasi Anda membantu perjuangan serta pemeliharaan Masjid Al-Aqsha dan saudara kita di Palestina.',
      en: 'Exclusive collaboration tumbler by KPA Kota Tangerang & Adara Relief International. Your purchase supports the care of Al-Aqsha Mosque and our brothers and sisters in Palestine.',
      ar: 'ترمس إصدار خاص بالتعاون بين KPA مدينة تانغيرانغ ومؤسسة أدارا للإغاثة الدولية. مساهمتك تدعم المسجد الأقصى وإخواننا في فلسطين.',
    },
    specs: {
      id: [
        'Tumbler Stainless Steel kapasitas 900 ml',
        'Tahan panas dan dingin lebih lama',
        'Desain eksklusif bertema Cinta Rasul, Cinta Al Aqsha',
        'Dilengkapi pegangan praktis & tutup rapat',
        'Setiap pembelian bernilai donasi untuk Palestina & Al-Aqsha',
      ],
      en: [
        '900 ml stainless steel tumbler',
        'Keeps beverages hot or cold longer',
        'Exclusive "Love the Prophet, Love Al-Aqsha" design',
        'Convenient handle and leak-resistant lid',
        'Every purchase contributes a donation for Palestine & Al-Aqsha',
      ],
      ar: [
        'ترمس ستانلس ستيل سعة 900 مل',
        'يحافظ على الحرارة والبرودة لفترة أطول',
        'تصميم حصري بعنوان «حب الرسول، حب الأقصى»',
        'مقبض عملي وغطاء محكم الإغلاق',
        'كل عملية شراء تسهم كتبرع لفلسطين والأقصى',
      ],
    },
    variants: [
      {
        id: 'standard-900ml',
        label: 'Stainless 900ml (Edisi Eksklusif)',
        labelMap: {
          id: 'Stainless 900ml (Edisi Eksklusif)',
          en: 'Stainless 900ml (Exclusive Edition)',
          ar: 'ستانلس 900 مل (إصدار حصري)',
        },
        price: 250000,
      },
    ],
  },
  {
    id: 'store-emoney-sumur-bor',
    name: 'E-money KPA tema Sumur Bor',
    subtitle: 'Sumur Gaza — Air Bersih, Harapan yang Mengalir',
    category: 'Tumbler & Merchandise',
    availability: {
      id: 'Harga Spesial · Edisi Khusus',
      en: 'Special Price · Limited Edition',
      ar: 'سعر خاص · إصدار محدود',
    },
    image: '/assets/aistudio/emoney_sumur_bor.jpg',
    description: {
      id: 'Kartu e-money eksklusif tema Sumur Gaza hasil kolaborasi KPA Kota Tangerang, Adara Relief International, dan Bank Syariah Indonesia (BSI). Setiap pembelian mendukung gerakan penyediaan air bersih dan kemanusiaan.',
      en: 'Exclusive Gaza Well edition e-money card created by KPA Kota Tangerang, Adara Relief International, and Bank Syariah Indonesia (BSI). Every purchase supports clean water and humanitarian aid.',
      ar: 'بطاقة دفع إلكتروني حصرية بإصدار «آبار غزة» بالتعاون بين KPA مدينة تانغيرانغ ومؤسسة أدارا للإغاثة الدولية وبنك BSI. كل عملية شراء تدعم مشاريع المياه النظيفة والإغاثة.',
    },
    specs: {
      id: [
        'Desain resmi tema Sumur Gaza — Air Bersih, Harapan yang Mengalir',
        'Kolaborasi KPA Kota Tangerang · Adara Relief International · BSI',
        'Seri desain edisi khusus KPA-SG-012-2026',
        'Harga spesial Rp100.000 · Praktis untuk transaksi harian & koleksi amal',
      ],
      en: [
        'Official design: Gaza Wells — Clean Water, Flowing Hope',
        'Collaboration: KPA Kota Tangerang · Adara Relief International · BSI',
        'Special edition series code KPA-SG-012-2026',
        'Special price Rp100,000 · Practical for daily transactions & charity collection',
      ],
      ar: [
        'التصميم الرسمي: آبار غزة — ماء نظيف وأمل يتدفق',
        'بالتعاون بين KPA مدينة تانغيرانغ · أدارا للإغاثة الدولية · BSI',
        'سلسلة الإصدار الخاص KPA-SG-012-2026',
        'سعر خاص 100,000 روبية · عملية للمعاملات اليومية والمقتنيات الخيرية',
      ],
    },
    variants: [
      {
        id: 'edisi-sumur-bor',
        label: 'Harga Spesial (Tema Sumur Bor)',
        labelMap: {
          id: 'Harga Spesial (Tema Sumur Bor)',
          en: 'Special Price (Clean Water Well Edition)',
          ar: 'سعر خاص (إصدار بئر المياه)',
        },
        price: 100000,
      },
    ],
  },
];

export function StorePage() {
  const { lang, tx } = useLanguage();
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

  const l = {
    eyebrow: {
      id: 'Merchandise & Publikasi Kemanusiaan',
      en: 'Humanitarian Merchandise & Publications',
      ar: 'المنتجات والإصدارات الخيرية',
    },
    title: {
      id: 'Store KPA Kota Tangerang',
      en: 'KPA Kota Tangerang Store',
      ar: 'متجر KPA مدينة تانغيرانغ',
    },
    subtitle: {
      id: 'Dukung perjuangan Al-Aqsha dan misi kemanusiaan Palestina melalui karya literasi serta merchandise resmi KPA Kota Tangerang bersama Adara Relief International.',
      en: 'Support Al-Aqsha and humanitarian relief in Palestine through official publications and merchandise by KPA Kota Tangerang and Adara Relief International.',
      ar: 'ادعم المسجد الأقصى والعمل الإنساني في فلسطين عبر الإصدارات والمنتجات الرسمية لمجتمع KPA مدينة تانغيرانغ وأدارا للإغاثة الدولية.',
    },
    orderService: {
      id: 'Layanan Pemesanan Store ·',
      en: 'Store Order Service ·',
      ar: 'خدمة طلبات المتجر ·',
    },
    rekLabel: {
      id: 'Norek KPA Kota Tangerang (Khusus Store)',
      en: 'KPA Kota Tangerang Account (Store Only)',
      ar: 'حساب متجر KPA مدينة تانغيرانغ',
    },
    rekShort: {
      id: 'Norek KPA Kota Tangerang',
      en: 'KPA Store Account',
      ar: 'حساب متجر KPA',
    },
    holderPrefix: { id: 'a.n.', en: 'Account of', ar: 'باسم' },
    copied: { id: 'Tersalin', en: 'Copied', ar: 'تم النسخ' },
    copyRek: { id: 'Salin Norek', en: 'Copy Account', ar: 'نسخ الحساب' },
    copyShort: { id: 'Salin', en: 'Copy', ar: 'نسخ' },
    allProducts: { id: 'Semua Produk', en: 'All Products', ar: 'جميع المنتجات' },
    cart: { id: 'Keranjang', en: 'Cart', ar: 'السلة' },
    viewPoster: { id: 'Lihat Poster Penuh', en: 'View Full Poster', ar: 'عرض الصورة كاملة' },
    zoomAria: (name: string) =>
      lang === 'ar'
        ? `تكبير صورة ${tx(name)}`
        : lang === 'en'
          ? `Zoom poster of ${tx(name)}`
          : `Perbesar gambar ${name}`,
    normal: { id: 'Normal', en: 'Regular', ar: 'السعر الأصلي' },
    chooseEdition: {
      id: 'Pilih Edisi Buku:',
      en: 'Choose Book Edition:',
      ar: 'اختر إصدار الكتاب:',
    },
    variant: { id: 'Varian:', en: 'Variant:', ar: 'الخيار:' },
    specsTitle: {
      id: 'Spesifikasi & Detail',
      en: 'Specifications & Details',
      ar: 'المواصفات والتفاصيل',
    },
    added: { id: 'Masuk Keranjang', en: 'Added to Cart', ar: 'تمت الإضافة' },
    addToCart: { id: 'Tambah ke Keranjang', en: 'Add to Cart', ar: 'أضف إلى السلة' },
    orderWa: { id: 'Pesan via WhatsApp', en: 'Order via WhatsApp', ar: 'اطلب عبر واتساب' },
    cartTitle: (n: number) =>
      lang === 'ar'
        ? `سلة الطلبات (${n})`
        : lang === 'en'
          ? `Order Cart (${n})`
          : `Keranjang Pesanan (${n})`,
    closeCart: { id: 'Tutup keranjang', en: 'Close cart', ar: 'إغلاق السلة' },
    emptyCart: { id: 'Keranjang masih kosong', en: 'Your cart is empty', ar: 'سلتك فارغة حاليًا' },
    emptyCartHint: {
      id: 'Pilih produk Buku Almanak Qudsi, Donasi Tumbler Palestina, atau E-money tema Sumur Bor untuk memesan.',
      en: 'Choose Almanak Qudsi Book, Palestine Charity Tumbler, or Clean Water Well E-money to order.',
      ar: 'اختر كتاب تقويم القدس أو ترمس فلسطين أو بطاقة الدفع الإلكتروني للطلب.',
    },
    removeAria: (name: string) =>
      lang === 'ar' ? `حذف ${tx(name)}` : lang === 'en' ? `Remove ${tx(name)}` : `Hapus ${name}`,
    decAria: { id: 'Kurangi jumlah', en: 'Decrease quantity', ar: 'إنقاص الكمية' },
    incAria: { id: 'Tambah jumlah', en: 'Increase quantity', ar: 'زيادة الكمية' },
    buyerNameLabel: {
      id: 'Nama Pemesan (Opsional)',
      en: 'Buyer Name (Optional)',
      ar: 'الاسم (اختياري)',
    },
    buyerNamePh: {
      id: 'Contoh: Ahmad / Majelis Taklim...',
      en: 'e.g., Ahmad / Study Group...',
      ar: 'مثال: أحمد / مجموعة...',
    },
    buyerWaLabel: {
      id: 'No. WhatsApp Pemesan (Opsional)',
      en: 'Buyer WhatsApp Number (Optional)',
      ar: 'رقم واتساب (اختياري)',
    },
    totalLabel: {
      id: 'Total Donasi / Pesanan',
      en: 'Total Order / Donation',
      ar: 'إجمالي الطلب / التبرع',
    },
    sendWa: (admin: string) =>
      lang === 'ar'
        ? `إرسال الطلب إلى ${admin} (واتساب)`
        : lang === 'en'
          ? `Send Order to ${admin} (WA)`
          : `Kirim Pesanan ke ${admin} (WA)`,
    storeContact: { id: 'Kontak Store:', en: 'Store Contact:', ar: 'تواصل المتجر:' },
    closePreview: { id: 'Tutup pratinjau', en: 'Close preview', ar: 'إغلاق المعاينة' },
  };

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
            {l.eyebrow[lang]}
          </p>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-balance">
            {l.title[lang]}
          </h1>
          <p className="text-sm sm:text-base text-neutral-300 max-w-2xl">
            {l.subtitle[lang]}
          </p>
          <p className="text-xs text-neutral-400">
            {l.orderService[lang]} <span className="text-white font-semibold">{STORE_ADMIN_NAME}</span>{' '}
            <span className="font-mono tabular-nums text-[#F9C928]" dir="ltr">({STORE_WHATSAPP_NUMBER})</span>
          </p>

          <div className="pt-2">
            <div className="inline-flex flex-wrap items-center gap-4 rounded-xl bg-white/10 border border-white/15 px-4 py-3">
              <BsiLogo />
              <div className="space-y-0.5">
                <p className="text-[11px] font-semibold tracking-wider uppercase text-[#F9C928]">
                  {l.rekLabel[lang]}
                </p>
                <p className="font-mono text-lg sm:text-xl font-extrabold text-white tabular-nums tracking-tight" dir="ltr">
                  {STORE_ACCOUNT_NUMBER}
                </p>
                <p className="text-xs text-neutral-200">
                  {STORE_BANK_NAME} {l.holderPrefix[lang]}{' '}
                  <strong className="text-white">{STORE_ACCOUNT_HOLDER}</strong>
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
                    <span>{l.copied[lang]}</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>{l.copyRek[lang]}</span>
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
                {category === 'Semua' ? l.allProducts[lang] : tx(category)}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setCartOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-md bg-[#171717] hover:bg-neutral-800 text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ShoppingBag className="w-4 h-4 text-[#F9C928]" />
            <span>{l.cart[lang]}</span>
            <span className="font-mono tabular-nums text-[#F9C928]" dir="ltr">({totalItems})</span>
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
                      aria-label={l.zoomAria(product.name)}
                    >
                      <MediaFrame
                        src={product.image}
                        alt={tx(product.name)}
                        className="w-full h-full bg-neutral-100"
                        imgClassName="w-full h-full object-contain transition-transform duration-200 group-hover:scale-[1.01]"
                      />
                      <span className="absolute right-3 bottom-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[#171717]/85 text-white text-[11px] font-medium opacity-90 group-hover:opacity-100">
                        <ZoomIn className="w-3.5 h-3.5" />
                        <span>{l.viewPoster[lang]}</span>
                      </span>
                    </button>

                    {/* Content Block */}
                    <div className="p-6 sm:p-8 space-y-5">
                      <div className="space-y-2">
                        <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-neutral-500">
                          <span className="uppercase tracking-wider text-[#E5242B] font-semibold">
                            {tx(product.category)}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{product.availability[lang]}</span>
                        </div>
                        <h2 className="text-xl sm:text-2xl font-bold text-[#171717]">
                          {tx(product.name)}
                        </h2>
                        <p className="text-sm font-medium text-neutral-600">{tx(product.subtitle)}</p>
                      </div>

                      {/* Price & Variant Module */}
                      <div className="pt-4 border-t border-neutral-100 space-y-3">
                        <div className="flex flex-wrap items-baseline gap-3">
                          <span className="text-2xl font-extrabold text-[#171717] tabular-nums" dir="ltr">
                            {formatRupiah(activeVariant.price)}
                          </span>
                          {activeVariant.normalPrice && (
                            <span className="text-sm text-neutral-400 line-through tabular-nums" dir="ltr">
                              {l.normal[lang]} {formatRupiah(activeVariant.normalPrice)}
                            </span>
                          )}
                        </div>

                        {product.variants.length > 1 ? (
                          <div className="space-y-2">
                            <p className="text-xs font-semibold text-neutral-600">
                              {l.chooseEdition[lang]}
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
                                    {variant.labelMap[lang]} · <span dir="ltr">{formatRupiah(variant.price)}</span>
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        ) : (
                          <p className="text-xs font-medium text-neutral-600">
                            {l.variant[lang]} {activeVariant.labelMap[lang]}
                          </p>
                        )}
                      </div>

                      <p className="text-sm text-neutral-600 leading-relaxed">
                        {product.description[lang]}
                      </p>

                      {/* Clean Specification List */}
                      <div className="pt-4 border-t border-neutral-100 space-y-2">
                        <p className="text-xs font-semibold tracking-wider uppercase text-neutral-500">
                          {l.specsTitle[lang]}
                        </p>
                        <ul className="space-y-1.5 text-sm text-neutral-700">
                          {product.specs[lang].map((spec) => (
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
                          <span>{l.added[lang]}</span>
                        </>
                      ) : (
                        <>
                          <ShoppingBag className="w-4 h-4" />
                          <span>{l.addToCart[lang]}</span>
                        </>
                      )}
                    </button>
                    <a
                      href={directOrderUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-3 rounded-md bg-[#16A34A] hover:bg-[#15803D] text-white text-xs font-bold transition-colors whitespace-nowrap"
                    >
                      <span>{l.orderWa[lang]}</span>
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
            aria-label={l.cartTitle(totalItems)}
          >
            <div className="px-6 py-5 border-b border-neutral-200 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ShoppingBag className="w-5 h-5 text-[#171717]" />
                <h2 className="text-base font-bold text-[#171717]">
                  {l.cartTitle(totalItems)}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setCartOpen(false)}
                aria-label={l.closeCart[lang]}
                className="p-2 rounded-md text-neutral-500 hover:text-[#171717] hover:bg-neutral-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
              {cart.length === 0 ? (
                <div className="py-16 text-center space-y-2">
                  <p className="text-sm font-semibold text-[#171717]">
                    {l.emptyCart[lang]}
                  </p>
                  <p className="text-xs text-neutral-500">
                    {l.emptyCartHint[lang]}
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
                      alt={tx(item.name)}
                      className="w-16 h-20 rounded-md border border-neutral-200 bg-neutral-50 shrink-0"
                      imgClassName="w-full h-full object-contain"
                    />
                    <div className="flex-1 min-w-0 space-y-1.5">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="text-sm font-bold text-[#171717] leading-snug">
                            {tx(item.name)}
                          </p>
                          <p className="text-xs text-neutral-500">{item.variantLabel}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeFromCart(item.key)}
                          aria-label={l.removeAria(item.name)}
                          className="text-neutral-400 hover:text-[#E5242B] p-1 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                      <div className="flex items-center justify-between pt-1">
                        <div className="inline-flex items-center border border-neutral-200 rounded-md" dir="ltr">
                          <button
                            type="button"
                            onClick={() => updateCartQty(item.key, -1)}
                            aria-label={l.decAria[lang]}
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
                            aria-label={l.incAria[lang]}
                            className="p-1.5 text-neutral-600 hover:bg-neutral-50 cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <span className="text-sm font-bold text-[#171717] tabular-nums" dir="ltr">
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
                      {l.rekShort[lang]}
                    </p>
                    <p className="font-mono text-sm font-extrabold text-[#171717] tabular-nums" dir="ltr">
                      {STORE_ACCOUNT_NUMBER}
                    </p>
                    <p className="text-[11px] text-neutral-600">
                      {STORE_BANK_NAME} {l.holderPrefix[lang]} {STORE_ACCOUNT_HOLDER}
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
                        <span>{l.copied[lang]}</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3 h-3" />
                        <span>{l.copyShort[lang]}</span>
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
                      {l.buyerNameLabel[lang]}
                    </label>
                    <input
                      id="store-buyer-name"
                      type="text"
                      value={buyerName}
                      onChange={(e) => setBuyerName(e.target.value)}
                      placeholder={l.buyerNamePh[lang]}
                      className="w-full px-3 py-2 rounded-md border border-neutral-300 bg-white text-sm text-[#171717] focus:outline-none focus:ring-2 focus:ring-[#171717]"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="store-buyer-wa"
                      className="block text-xs font-semibold text-neutral-600 mb-1"
                    >
                      {l.buyerWaLabel[lang]}
                    </label>
                    <input
                      id="store-buyer-wa"
                      type="tel"
                      dir="ltr"
                      value={buyerWa}
                      onChange={(e) => setBuyerWa(e.target.value)}
                      placeholder="08xxxxxxxxxx"
                      className="w-full px-3 py-2 rounded-md border border-neutral-300 bg-white text-sm font-mono text-[#171717] focus:outline-none focus:ring-2 focus:ring-[#171717]"
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium text-neutral-600">{l.totalLabel[lang]}</span>
                  <span className="text-lg font-extrabold text-[#171717] tabular-nums" dir="ltr">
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
                  <span>{l.sendWa(STORE_ADMIN_NAME)}</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
                <p className="text-[11px] text-center text-neutral-500 tabular-nums">
                  {l.storeContact[lang]} {STORE_ADMIN_NAME}{' '}
                  <span dir="ltr">({STORE_WHATSAPP_NUMBER})</span>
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
                <h3 className="text-base font-bold text-[#171717]">{tx(previewProduct.name)}</h3>
                <p className="text-xs text-neutral-500">{tx(previewProduct.subtitle)}</p>
              </div>
              <button
                type="button"
                onClick={() => setPreviewProduct(null)}
                aria-label={l.closePreview[lang]}
                className="p-2 rounded-md text-neutral-500 hover:text-[#171717] hover:bg-neutral-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="bg-neutral-100 p-4 flex items-center justify-center max-h-[80vh]">
              <img
                src={previewProduct.image}
                alt={tx(previewProduct.name)}
                className="max-h-[72vh] w-auto object-contain rounded"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
