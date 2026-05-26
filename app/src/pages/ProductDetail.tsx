import { useState } from "react";
import { useParams, Link } from "react-router";
import { trpc } from "@/providers/trpc";
import { useCart } from "@/providers/cart";
import {
  Star,
  ShoppingCart,
  Heart,
  Copy,
  Check,
  Minus,
  Plus,
  Truck,
  RotateCcw,
  Shield,
  CheckCircle,
} from "lucide-react";
import { Loader2 } from "lucide-react";
import { getProductImage } from "@/lib/product-utils";

const tabLabels = [
  { key: "description", label: "Açıklama" },
  { key: "reviews", label: "Yorumlar" },
  { key: "shipping", label: "Teslimat" },
  { key: "return", label: "İade Politikası" },
];

export default function ProductDetail() {
  const { slug } = useParams<{ slug: string }>();
  const [qty, setQty] = useState(1);
  const [activeTab, setActiveTab] = useState("description");
  const [copied, setCopied] = useState(false);
  const [addedToCart, setAddedToCart] = useState(false);
  const { addItem } = useCart();

  const { data: product, isLoading } = trpc.product.getBySlug.useQuery(
    { slug: slug ?? "" },
    { enabled: !!slug }
  );

  const { data: reviewData } = trpc.review.list.useQuery(
    { productId: product?.id ?? 0 },
    { enabled: !!product }
  );

  void trpc.useUtils(); // tRPC context (queries için hazır)

  const { data: relatedProducts } = trpc.product.list.useQuery(
    {
      categoryId: product?.categoryId ?? undefined,
      limit: 4,
    },
    { enabled: !!product }
  );

  const formatPrice = (price: string | number | null) => {
    if (!price) return "";
    return new Intl.NumberFormat("tr-TR", {
      style: "currency",
      currency: "TRY",
    }).format(Number(price));
  };

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-40">
        <Loader2 className="animate-spin text-[var(--accent-gold)]" size={32} />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="text-center py-40">
        <p className="text-[18px] text-[var(--warm-grey)]">
          Ürün bulunamadı.
        </p>
        <Link
          to="/"
          className="text-[var(--accent-gold)] hover:underline mt-2 inline-block"
        >
          Anasayfaya Dön
        </Link>
      </div>
    );
  }

  return (
    <div>
      {/* Product Section */}
      <section className="max-w-[1200px] mx-auto px-4 sm:px-6 pt-10 pb-16">
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-[12px] text-[var(--warm-grey)] mb-8">
          <Link to="/" className="hover:text-[var(--deep-ink)]">
            Anasayfa
          </Link>
          <span>/</span>
          <Link
            to={`/kategori/${product.category?.slug ?? ""}`}
            className="hover:text-[var(--deep-ink)]"
          >
            {product.category?.name ?? "Kategori"}
          </Link>
          <span>/</span>
          <span className="text-[var(--deep-ink)]">{product.name}</span>
        </div>

        <div className="flex flex-col lg:flex-row gap-10">
          {/* Image */}
          <div className="lg:w-[55%]">
            <div className="aspect-[3/4] rounded-[12px] overflow-hidden bg-white border border-[var(--parchment)]">
              <img
                src={getProductImage(product.images)}
                alt={product.name}
                className="w-full h-full object-cover"
              />
            </div>
          </div>

          {/* Info */}
          <div className="lg:w-[45%]">
            <h1 className="font-heading text-[36px] text-[var(--deep-ink)] mb-2">
              {product.name}
            </h1>
            {product.author && (
              <p className="text-[18px] text-[var(--warm-grey)] mb-4">
                Yazar: {product.author}
              </p>
            )}

            <div className="flex items-center gap-2 mb-4">
              <div className="flex">
                {[1, 2, 3, 4, 5].map((s) => (
                  <Star
                    key={s}
                    size={18}
                    className={
                      s <= Math.round(Number(product.rating))
                        ? "fill-[var(--accent-gold)] text-[var(--accent-gold)]"
                        : "text-[var(--light-warm-grey)]"
                    }
                  />
                ))}
              </div>
              <span className="text-[14px] text-[var(--warm-grey)]">
                {product.rating} ({product.reviewCount} değerlendirme)
              </span>
            </div>

            <div className="flex items-center gap-3 mb-6">
              <span className="text-[28px] font-heading font-medium text-[var(--deep-ink)]">
                {formatPrice(product.price)}
              </span>
              {product.originalPrice && (
                <>
                  <span className="text-[18px] text-[var(--light-warm-grey)] line-through">
                    {formatPrice(product.originalPrice)}
                  </span>
                  <span className="text-[12px] font-medium bg-[var(--terracotta-light)] text-[var(--terracotta)] px-2 py-0.5 rounded">
                    İNDİRİM
                  </span>
                </>
              )}
            </div>

            <p className="text-[16px] text-[var(--warm-grey)] leading-relaxed mb-6">
              {product.shortDescription}
            </p>

            {/* Quantity */}
            <div className="flex items-center gap-4 mb-6">
              <span className="text-[14px] font-medium text-[var(--deep-ink)]">
                Adet:
              </span>
              <div className="flex items-center border border-[var(--light-warm-grey)] rounded-lg">
                <button
                  onClick={() => setQty(Math.max(1, qty - 1))}
                  className="px-3 py-2 text-[var(--deep-ink)] hover:bg-[var(--soft-cream)]"
                >
                  <Minus size={16} />
                </button>
                <span className="w-10 text-center text-[16px] font-medium">
                  {qty}
                </span>
                <button
                  onClick={() => setQty(qty + 1)}
                  className="px-3 py-2 text-[var(--deep-ink)] hover:bg-[var(--soft-cream)]"
                >
                  <Plus size={16} />
                </button>
              </div>
            </div>

            {/* Actions */}
            <div className="flex gap-3 mb-8">
              <button
                onClick={() => {
                  addItem(
                    {
                      productId: product.id,
                      name: product.name,
                      slug: product.slug,
                      price: Number(product.price),
                      image: getProductImage(product.images),
                    },
                    qty
                  );
                  setAddedToCart(true);
                  setTimeout(() => setAddedToCart(false), 2000);
                }}
                className="flex-1 h-14 bg-[var(--accent-gold)] hover:bg-[var(--accent-gold-dark)] text-white font-body font-medium rounded-full transition-colors flex items-center justify-center gap-2"
              >
                {addedToCart ? (
                  <><CheckCircle size={18} /> Eklendi!</>
                ) : (
                  <>
                    <ShoppingCart size={18} /> Sepete Ekle
                  </>
                )}
              </button>
              <button className="w-14 h-14 border border-[var(--light-warm-grey)] rounded-xl flex items-center justify-center text-[var(--warm-grey)] hover:text-[var(--terracotta)] hover:border-[var(--terracotta)] transition-colors">
                <Heart size={20} />
              </button>
            </div>

            {/* Meta */}
            <div className="space-y-2 text-[14px] text-[var(--warm-grey)] mb-6">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-[var(--forest)]" />
                <span>
                  Stokta ({product.stock ?? 0} adet)
                </span>
              </div>
              {product.sku && <p>ISBN: {product.sku}</p>}
              {product.pageCount && <p>Sayfa: {product.pageCount}</p>}
              {product.publisher && <p>Yayın Evi: {product.publisher}</p>}
              {product.language && <p>Dil: {product.language}</p>}
            </div>

            {/* Share */}
            <div className="flex items-center gap-3">
              <span className="text-[14px] text-[var(--warm-grey)]">
                Paylaş:
              </span>
              <button
                onClick={handleShare}
                className="flex items-center gap-1 text-[14px] text-[var(--warm-grey)] hover:text-[var(--accent-gold)] transition-colors"
              >
                {copied ? <Check size={16} /> : <Copy size={16} />}
                {copied ? "Kopyalandı" : "Link Kopyala"}
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Tabs */}
      <section className="bg-[var(--soft-cream)] py-12">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
          <div className="flex gap-1 bg-[var(--parchment)]/50 p-1 rounded-full w-fit mx-auto mb-8">
            {tabLabels.map((tab) => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={`px-5 py-2.5 rounded-full text-[14px] font-medium transition-all duration-300 ${
                  activeTab === tab.key
                    ? "bg-white text-[var(--deep-ink)] shadow-sm"
                    : "text-[var(--warm-grey)] hover:text-[var(--deep-ink)]"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="max-w-[640px] mx-auto">
            {activeTab === "description" && (
              <div className="text-[16px] text-[var(--deep-ink)] leading-relaxed">
                <p>{product.description ?? product.shortDescription}</p>
              </div>
            )}
            {activeTab === "reviews" && (
              <div>
                <div className="flex items-center gap-4 mb-6">
                  <div className="flex items-center gap-2">
                    <Star
                      size={24}
                      className="fill-[var(--accent-gold)] text-[var(--accent-gold)]"
                    />
                    <span className="text-[28px] font-heading font-medium">
                      {reviewData?.average ?? product.rating}
                    </span>
                  </div>
                  <span className="text-[14px] text-[var(--warm-grey)]">
                    ({product.reviewCount} değerlendirme)
                  </span>
                </div>
                {reviewData?.items.length === 0 ? (
                  <p className="text-[var(--warm-grey)]">
                    Henüz yorum yapılmamış.
                  </p>
                ) : (
                  <div className="space-y-4">
                    {reviewData?.items.map((review) => (
                      <div
                        key={review.id}
                        className="bg-white rounded-xl p-5 border border-[var(--parchment)]"
                      >
                        <div className="flex items-center gap-3 mb-2">
                          <div className="w-10 h-10 rounded-full bg-[var(--accent-gold)] text-white flex items-center justify-center text-[14px] font-bold">
                            {review.userName.charAt(0)}
                          </div>
                          <div>
                            <p className="text-[14px] font-medium text-[var(--deep-ink)]">
                              {review.userName}
                            </p>
                            <p className="text-[12px] text-[var(--warm-grey)]">
                              {new Date(review.createdAt).toLocaleDateString(
                                "tr-TR"
                              )}
                            </p>
                          </div>
                        </div>
                        <div className="flex mb-2">
                          {[1, 2, 3, 4, 5].map((s) => (
                            <Star
                              key={s}
                              size={14}
                              className={
                                s <= review.rating
                                  ? "fill-[var(--accent-gold)] text-[var(--accent-gold)]"
                                  : "text-[var(--light-warm-grey)]"
                              }
                            />
                          ))}
                        </div>
                        <p className="text-[14px] text-[var(--deep-ink)]">
                          {review.comment}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
            {activeTab === "shipping" && (
              <div className="space-y-4 text-[16px] text-[var(--deep-ink)]">
                <div className="flex items-start gap-3">
                  <Truck className="text-[var(--accent-gold)] mt-1" size={20} />
                  <div>
                    <p className="font-medium">Kargo Bilgisi</p>
                    <p className="text-[var(--warm-grey)]">
                      500 TL üzeri siparişlerde kargo bedava! Standart teslimat
                      süresi 2-4 iş günüdür.
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Shield className="text-[var(--forest)] mt-1" size={20} />
                  <div>
                    <p className="font-medium">Güvenli Paketleme</p>
                    <p className="text-[var(--warm-grey)]">
                      Tüm siparişleriniz özel koruyucu malzemelerle paketlenir.
                    </p>
                  </div>
                </div>
              </div>
            )}
            {activeTab === "return" && (
              <div className="flex items-start gap-3 text-[16px] text-[var(--deep-ink)]">
                <RotateCcw
                  className="text-[var(--terracotta)] mt-1"
                  size={20}
                />
                <div>
                  <p className="font-medium">14 Gün İade Hakkı</p>
                  <p className="text-[var(--warm-grey)]">
                    Satın aldığınız ürünleri, teslim aldığınız tarihten itibaren
                    14 gün içinde iade edebilirsiniz. Ürünler kullanılmamış ve
                    orijinal ambalajında olmalıdır.
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Related Products */}
      {relatedProducts && relatedProducts.items.length > 0 && (
        <section className="max-w-[1200px] mx-auto px-4 sm:px-6 py-16">
          <h2 className="font-heading text-[28px] text-[var(--deep-ink)] mb-8">
            Benzer Ürünler
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-6">
            {relatedProducts.items
              .filter((p) => p.id !== product.id)
              .slice(0, 4)
              .map((p) => (
                <Link
                  key={p.id}
                  to={`/urun/${p.slug}`}
                  className="group bg-white rounded-xl border border-[var(--parchment)] overflow-hidden transition-all duration-300 hover:-translate-y-1 hover:shadow-lg"
                >
                  <div className="aspect-[3/4] overflow-hidden bg-[var(--soft-cream)]">
                    <img
                      src={getProductImage(p.images)}
                      alt={p.name}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                    loading="lazy"
                    />
                  </div>
                  <div className="p-4">
                    <h3 className="font-heading text-[15px] text-[var(--deep-ink)] line-clamp-2 mb-1">
                      {p.name}
                    </h3>
                    <span className="text-[15px] font-body font-semibold text-[var(--deep-ink)]">
                      {formatPrice(p.price)}
                    </span>
                  </div>
                </Link>
              ))}
          </div>
        </section>
      )}
    </div>
  );
}
