import { Link, useSearchParams, useNavigate } from "react-router";
import { trpc } from "@/providers/trpc";
import { useAuth } from "@/hooks/useAuth";
import { Star, ShoppingCart, Loader2, SearchX } from "lucide-react";
import { getProductImage } from "@/lib/product-utils";

export default function SearchPage() {
  const [searchParams] = useSearchParams();
  const query = searchParams.get("q") ?? "";
  const { user } = useAuth();
  const navigate = useNavigate();

  const { data: searchResults, isLoading } = trpc.product.list.useQuery(
    { search: query, limit: 24 },
    { enabled: query.length > 0 }
  );

  const utils = trpc.useUtils();
  const addToCart = trpc.cart.add.useMutation({
    onSuccess: () => utils.cart.get.invalidate(),
  });

  const formatPrice = (price: string | number) => {
    return new Intl.NumberFormat("tr-TR", {
      style: "currency",
      currency: "TRY",
    }).format(Number(price));
  };

  return (
    <div>
      {/* Header */}
      <section className="bg-[var(--parchment)] pt-20 pb-12">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 text-center">
          <h1 className="font-display text-[42px] sm:text-[48px] text-[var(--deep-ink)] mb-3">
            Arama Sonuçları
          </h1>
          <p className="text-[18px] text-[var(--warm-grey)]">
            &quot;{query}&quot; için {searchResults?.total ?? 0} sonuç bulundu
          </p>
        </div>
      </section>

      {/* Results */}
      <section className="max-w-[1200px] mx-auto px-4 sm:px-6 py-10">
        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="animate-spin text-[var(--accent-gold)]" size={32} />
          </div>
        ) : !query ? (
          <div className="text-center py-20">
            <SearchX size={48} className="text-[var(--light-warm-grey)] mx-auto mb-4" />
            <p className="text-[18px] text-[var(--warm-grey)]">
              Arama yapmak için bir kelime girin.
            </p>
          </div>
        ) : searchResults?.items.length === 0 ? (
          <div className="text-center py-20">
            <SearchX size={48} className="text-[var(--light-warm-grey)] mx-auto mb-4" />
            <p className="text-[18px] text-[var(--warm-grey)]">
              &quot;{query}&quot; için sonuç bulunamadı.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-6">
            {searchResults?.items.map((product) => (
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
                        <span className="text-[10px] font-body font-medium bg-[var(--forest-light)] text-[var(--forest)] px-2 py-0.5 rounded-full">
                          YENİ
                        </span>
                      )}
                      {product.originalPrice && (
                        <span className="text-[10px] font-body font-medium bg-[var(--terracotta-light)] text-[var(--terracotta)] px-2 py-0.5 rounded-full">
                          İNDİRİM
                        </span>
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
                        <Star
                          key={s}
                          size={12}
                          className={
                            s <= Math.round(Number(product.rating))
                              ? "fill-[var(--accent-gold)] text-[var(--accent-gold)]"
                              : "text-[var(--light-warm-grey)]"
                          }
                        />
                      ))}
                    </div>
                    <span className="text-[11px] text-[var(--warm-grey)]">
                      ({product.reviewCount})
                    </span>
                  </div>
                  <div className="flex items-center gap-2 mb-3">
                    <span className="text-[16px] font-body font-semibold text-[var(--deep-ink)]">
                      {formatPrice(product.price)}
                    </span>
                    {product.originalPrice && (
                      <span className="text-[13px] text-[var(--light-warm-grey)] line-through">
                        {formatPrice(product.originalPrice)}
                      </span>
                    )}
                  </div>
                  <button
                    onClick={() => {
                      if (!user) {
                        navigate("/login");
                        return;
                      }
                      addToCart.mutate({
                        productId: product.id,
                        quantity: 1,
                      });
                    }}
                    className="w-full py-2.5 text-[13px] font-body font-medium bg-[var(--accent-gold)] hover:bg-[var(--accent-gold-dark)] text-white rounded-lg transition-colors duration-200 flex items-center justify-center gap-2"
                  >
                    <ShoppingCart size={14} /> Sepete Ekle
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
