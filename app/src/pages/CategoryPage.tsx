import { useState, useRef, useEffect } from "react";
import { useParams, Link, useNavigate } from "react-router";
import { trpc } from "@/providers/trpc";
import { useAuth } from "@/hooks/useAuth";
import {
  Star,
  ShoppingCart,
  SlidersHorizontal,
  ChevronDown,
  BookOpen,
  Loader2,
  X,
} from "lucide-react";
import { getProductImage } from "@/lib/product-utils";

const sortOptions = [
  { value: "newest", label: "En Yeniler" },
  { value: "bestselling", label: "En Çok Satanlar" },
  { value: "price_asc", label: "Fiyat (Düşükten Yükseğe)" },
  { value: "price_desc", label: "Fiyat (Yüksekten Düşüğe)" },
  { value: "rating", label: "Puan" },
];

const ratingOptions = [
  { value: 4, label: "4 ve üzeri" },
  { value: 3, label: "3 ve üzeri" },
  { value: 2, label: "2 ve üzeri" },
];

export default function CategoryPage() {
  const { slug } = useParams<{ slug: string }>();
  const [page, setPage] = useState(1);
  const [sort, setSort] = useState("newest");
  const [showSort, setShowSort] = useState(false);
  const [filterOpen, setFilterOpen] = useState(false);
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [minRating, setMinRating] = useState<number | null>(null);
  const [appliedMin, setAppliedMin] = useState<number | undefined>();
  const [appliedMax, setAppliedMax] = useState<number | undefined>();
  const sortRef = useRef<HTMLDivElement>(null);
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (sortRef.current && !sortRef.current.contains(e.target as Node)) {
        setShowSort(false);
      }
    }
    if (showSort) document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, [showSort]);

  const { data: category } = trpc.category.getBySlug.useQuery(
    { slug: slug ?? "" },
    { enabled: !!slug }
  );

  const categoryId = category?.id;

  const { data: productsData, isLoading } = trpc.product.list.useQuery({
    categoryId,
    sort: sort as any,
    page,
    limit: 12,
    minPrice: appliedMin,
    maxPrice: appliedMax,
  });

  const utils = trpc.useUtils();
  const addToCart = trpc.cart.add.useMutation({
    onSuccess: () => utils.cart.get.invalidate(),
  });

  const formatPrice = (price: string | number) =>
    new Intl.NumberFormat("tr-TR", { style: "currency", currency: "TRY" }).format(Number(price));

  const categoryNames: Record<string, string> = {
    "okuma-kitaplari": "Okuma Kitapları",
    kirtasiye: "Kırtasiye Malzemeleri",
    "test-kitaplari": "Test Kitapları",
    hediyelik: "Hediyelik Eşyalar",
    roman: "Roman",
    siir: "Şiir",
    defter: "Defter",
    kalem: "Kalem",
    "yks-tyt-ayt": "YKS / TYT-AYT",
    kpss: "KPSS",
  };

  const descriptions: Record<string, string> = {
    "okuma-kitaplari": "Türk ve dünya edebiyatından en seçkili eserler, çağdaş romanlar, klasikler ve daha fazlası.",
    kirtasiye: "Kalem, defter, dosya ve tüm kırtasiye ihtiyaçlarınız için geniş ürün yelpazesi.",
    "test-kitaplari": "Sınav hazırlık kaynakları, soru bankaları ve konu anlatımları.",
    hediyelik: "Kitap severlere özel hediye seçenekleri, kupalar, ayraçlar ve daha fazlası.",
  };

  const catName = category?.name ?? categoryNames[slug ?? ""] ?? slug;
  const catDesc = descriptions[slug ?? ""] ?? "";

  const hasActiveFilters = appliedMin !== undefined || appliedMax !== undefined || minRating !== null;

  function applyFilters() {
    setAppliedMin(minPrice ? Number(minPrice) : undefined);
    setAppliedMax(maxPrice ? Number(maxPrice) : undefined);
    setPage(1);
    setFilterOpen(false);
  }

  function clearFilters() {
    setMinPrice("");
    setMaxPrice("");
    setMinRating(null);
    setAppliedMin(undefined);
    setAppliedMax(undefined);
    setPage(1);
  }

  return (
    <div>
      {/* Filter Sidebar Overlay */}
      {filterOpen && (
        <div className="fixed inset-0 z-[60] flex">
          <div className="w-[300px] sm:w-[340px] bg-white h-full shadow-2xl flex flex-col animate-fade-in">
            <div className="flex justify-between items-center p-6 border-b border-[var(--parchment)]">
              <h3 className="font-heading text-[22px] text-[var(--deep-ink)]">Filtreler</h3>
              <button onClick={() => setFilterOpen(false)} className="p-2 text-[var(--warm-grey)] hover:text-[var(--deep-ink)] transition-colors">
                <X size={22} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-8">
              {/* Price Range */}
              <div>
                <h4 className="text-[13px] font-body font-semibold uppercase tracking-[0.08em] text-[var(--warm-grey)] mb-4">
                  Fiyat Aralığı
                </h4>
                <div className="flex items-center gap-3">
                  <div className="flex-1">
                    <label className="text-[11px] text-[var(--warm-grey)] mb-1 block">Min ₺</label>
                    <input
                      type="number"
                      value={minPrice}
                      onChange={(e) => setMinPrice(e.target.value)}
                      placeholder="0"
                      className="w-full h-10 px-3 rounded-lg border border-[var(--parchment)] text-[14px] focus:outline-none focus:ring-2 focus:ring-[var(--accent-gold)] bg-[var(--soft-cream)]"
                    />
                  </div>
                  <span className="text-[var(--light-warm-grey)] mt-5">—</span>
                  <div className="flex-1">
                    <label className="text-[11px] text-[var(--warm-grey)] mb-1 block">Max ₺</label>
                    <input
                      type="number"
                      value={maxPrice}
                      onChange={(e) => setMaxPrice(e.target.value)}
                      placeholder="1000"
                      className="w-full h-10 px-3 rounded-lg border border-[var(--parchment)] text-[14px] focus:outline-none focus:ring-2 focus:ring-[var(--accent-gold)] bg-[var(--soft-cream)]"
                    />
                  </div>
                </div>
              </div>

              {/* Rating */}
              <div>
                <h4 className="text-[13px] font-body font-semibold uppercase tracking-[0.08em] text-[var(--warm-grey)] mb-4">
                  Minimum Puan
                </h4>
                <div className="space-y-2">
                  {ratingOptions.map((opt) => (
                    <label key={opt.value} className="flex items-center gap-3 cursor-pointer group">
                      <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-colors ${minRating === opt.value ? "border-[var(--accent-gold)] bg-[var(--accent-gold)]" : "border-[var(--light-warm-grey)] group-hover:border-[var(--accent-gold)]"}`}
                        onClick={() => setMinRating(minRating === opt.value ? null : opt.value)}>
                        {minRating === opt.value && <div className="w-2 h-2 rounded-full bg-white" />}
                      </div>
                      <div className="flex items-center gap-1.5">
                        {[1,2,3,4,5].map((s) => (
                          <Star key={s} size={13} className={s <= opt.value ? "fill-[var(--accent-gold)] text-[var(--accent-gold)]" : "text-[var(--light-warm-grey)]"} />
                        ))}
                        <span className="text-[13px] text-[var(--warm-grey)] ml-1">{opt.label}</span>
                      </div>
                    </label>
                  ))}
                </div>
              </div>
            </div>

            <div className="p-6 border-t border-[var(--parchment)] space-y-3">
              <button
                onClick={applyFilters}
                className="w-full h-12 bg-[var(--accent-gold)] hover:bg-[var(--accent-gold-dark)] text-white font-body font-medium rounded-full transition-colors"
              >
                Filtreleri Uygula
              </button>
              {hasActiveFilters && (
                <button
                  onClick={clearFilters}
                  className="w-full h-12 border border-[var(--light-warm-grey)] text-[var(--warm-grey)] hover:text-[var(--deep-ink)] font-body font-medium rounded-full transition-colors"
                >
                  Filtreleri Temizle
                </button>
              )}
            </div>
          </div>
          <div className="flex-1 bg-black/40" onClick={() => setFilterOpen(false)} />
        </div>
      )}

      {/* Page Header */}
      <section className="bg-[var(--parchment)] pt-12 pb-10">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 text-center">
          <div className="flex items-center justify-center gap-2 text-[12px] text-[var(--warm-grey)] mb-4">
            <Link to="/" className="hover:text-[var(--deep-ink)]">Anasayfa</Link>
            <span>/</span>
            <span className="text-[var(--deep-ink)]">{catName}</span>
          </div>
          <h1 className="font-display text-[42px] sm:text-[48px] text-[var(--deep-ink)] mb-3">
            {catName}
          </h1>
          <p className="text-[16px] text-[var(--warm-grey)] max-w-[560px] mx-auto">
            {catDesc}
          </p>
          <div className="flex items-center justify-center gap-2 mt-4">
            <BookOpen size={15} className="text-[var(--warm-grey)]" />
            <span className="text-[14px] text-[var(--warm-grey)]">
              {isLoading ? "Yükleniyor..." : `${productsData?.total ?? 0} ürün listeleniyor`}
            </span>
          </div>
        </div>
      </section>

      {/* Filter Bar */}
      <section className="sticky top-[108px] z-40 bg-[var(--cream)]/95 backdrop-blur border-b border-[var(--parchment)]">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setFilterOpen(true)}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-[14px] transition-colors border ${hasActiveFilters ? "bg-[var(--accent-gold)] text-white border-[var(--accent-gold)]" : "border-[var(--light-warm-grey)] text-[var(--deep-ink)] hover:bg-[var(--soft-cream)]"}`}
            >
              <SlidersHorizontal size={15} />
              Filtrele
              {hasActiveFilters && <span className="w-5 h-5 bg-white text-[var(--accent-gold)] rounded-full text-[11px] font-bold flex items-center justify-center">!</span>}
            </button>
            {hasActiveFilters && (
              <button onClick={clearFilters} className="text-[12px] text-[var(--terracotta)] hover:underline flex items-center gap-1">
                <X size={12} /> Temizle
              </button>
            )}
          </div>

          <div className="relative" ref={sortRef}>
            <button
              onClick={() => setShowSort(!showSort)}
              className="flex items-center gap-2 px-4 py-2 border border-[var(--light-warm-grey)] rounded-lg text-[14px] text-[var(--deep-ink)] hover:bg-[var(--soft-cream)] transition-colors"
            >
              <span className="hidden sm:inline">Sırala: </span>{sortOptions.find((s) => s.value === sort)?.label}
              <ChevronDown size={14} className={`transition-transform ${showSort ? "rotate-180" : ""}`} />
            </button>
            {showSort && (
              <div className="absolute right-0 top-full mt-1 w-56 bg-white rounded-xl shadow-lg border border-[var(--parchment)] py-2 z-50">
                {sortOptions.map((option) => (
                  <button
                    key={option.value}
                    onClick={() => { setSort(option.value); setShowSort(false); setPage(1); }}
                    className={`w-full text-left px-4 py-2 text-[14px] hover:bg-[var(--soft-cream)] transition-colors ${sort === option.value ? "text-[var(--accent-gold)] font-medium" : "text-[var(--deep-ink)]"}`}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Product Grid */}
      <section className="max-w-[1200px] mx-auto px-4 sm:px-6 py-10">
        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="animate-spin text-[var(--accent-gold)]" size={32} />
          </div>
        ) : productsData?.items.length === 0 ? (
          <div className="text-center py-20">
            <p className="text-[18px] text-[var(--warm-grey)] mb-4">
              {hasActiveFilters ? "Filtrelere uyan ürün bulunamadı." : "Bu kategoride henüz ürün bulunmuyor."}
            </p>
            {hasActiveFilters && (
              <button onClick={clearFilters} className="text-[var(--accent-gold)] hover:underline text-[14px] font-medium">
                Filtreleri temizle
              </button>
            )}
          </div>
        ) : (
          <>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-6">
              {productsData?.items.map((product) => (
                <div
                  key={product.id}
                  className="group bg-white rounded-xl border border-[var(--parchment)] overflow-hidden transition-all duration-300 hover:-translate-y-1 hover:shadow-lg"
                >
                  <Link to={`/urun/${product.slug}`} className="block relative">
                    <div className="aspect-[3/4] overflow-hidden bg-[var(--soft-cream)]">
                      <img
                        src={getProductImage(product.images)}
                        alt={product.name}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                        loading="lazy"
                      />
                    </div>
                    {(product.isNew || product.originalPrice) && (
                      <div className="absolute top-3 left-3 flex gap-1">
                        {product.isNew && (
                          <span className="text-[10px] font-body font-medium bg-[var(--forest-light)] text-[var(--forest)] px-2 py-0.5 rounded-full">YENİ</span>
                        )}
                        {product.originalPrice && (
                          <span className="text-[10px] font-body font-medium bg-[var(--terracotta-light)] text-[var(--terracotta)] px-2 py-0.5 rounded-full">İNDİRİM</span>
                        )}
                      </div>
                    )}
                  </Link>
                  <div className="p-4">
                    <span className="text-[11px] font-body font-medium uppercase tracking-[0.08em] text-[var(--accent-gold)]">
                      {product.author ?? "Ürün"}
                    </span>
                    <Link to={`/urun/${product.slug}`}>
                      <h3 className="font-heading text-[16px] font-medium text-[var(--deep-ink)] line-clamp-2 mt-1 mb-1">
                        {product.name}
                      </h3>
                    </Link>
                    <div className="flex items-center gap-1.5 mb-2">
                      <div className="flex">
                        {[1, 2, 3, 4, 5].map((s) => (
                          <Star key={s} size={12} className={s <= Math.round(Number(product.rating)) ? "fill-[var(--accent-gold)] text-[var(--accent-gold)]" : "text-[var(--light-warm-grey)]"} />
                        ))}
                      </div>
                      <span className="text-[11px] text-[var(--warm-grey)]">({product.reviewCount})</span>
                    </div>
                    <div className="flex items-center gap-2 mb-3">
                      <span className="text-[17px] font-body font-bold text-[var(--deep-ink)]">
                        {formatPrice(product.price)}
                      </span>
                      {product.originalPrice && (
                        <span className="text-[13px] text-[var(--light-warm-grey)] line-through">
                          {formatPrice(product.originalPrice)}
                        </span>
                      )}
                    </div>
                    <div className="flex gap-2">
                      <Link
                        to={`/urun/${product.slug}`}
                        className="hidden sm:flex flex-1 py-2.5 text-[13px] font-body font-medium border border-[var(--parchment)] text-[var(--deep-ink)] rounded-lg hover:bg-[var(--soft-cream)] transition-colors duration-200 items-center justify-center"
                      >
                        İncele
                      </Link>
                      <button
                        onClick={() => {
                          if (!user) { navigate("/login"); return; }
                          addToCart.mutate({ productId: product.id, quantity: 1 });
                        }}
                        className="flex-1 py-2.5 text-[13px] font-body font-medium bg-[var(--accent-gold)] hover:bg-[var(--accent-gold-dark)] text-white rounded-lg transition-colors duration-200 flex items-center justify-center gap-2"
                      >
                        <ShoppingCart size={14} />
                        <span className="hidden sm:inline">Sepete Ekle</span>
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Pagination */}
            {productsData && productsData.totalPages > 1 && (
              <div className="flex justify-center items-center gap-2 mt-10">
                <button
                  onClick={() => setPage(Math.max(1, page - 1))}
                  disabled={page === 1}
                  className="w-10 h-10 rounded-full border border-[var(--parchment)] flex items-center justify-center text-[var(--deep-ink)] disabled:opacity-40 hover:bg-[var(--soft-cream)] transition-colors"
                >
                  <ChevronDown size={16} className="rotate-90" />
                </button>
                {Array.from({ length: productsData.totalPages }, (_, i) => i + 1).map((p) => (
                  <button
                    key={p}
                    onClick={() => setPage(p)}
                    className={`w-10 h-10 rounded-full text-[14px] font-medium transition-colors ${p === page ? "bg-[var(--deep-ink)] text-white" : "text-[var(--deep-ink)] hover:bg-[var(--soft-cream)]"}`}
                  >
                    {p}
                  </button>
                ))}
                <button
                  onClick={() => setPage(Math.min(productsData.totalPages, page + 1))}
                  disabled={page === productsData.totalPages}
                  className="w-10 h-10 rounded-full border border-[var(--parchment)] flex items-center justify-center text-[var(--deep-ink)] disabled:opacity-40 hover:bg-[var(--soft-cream)] transition-colors"
                >
                  <ChevronDown size={16} className="-rotate-90" />
                </button>
              </div>
            )}
          </>
        )}
      </section>
    </div>
  );
}
