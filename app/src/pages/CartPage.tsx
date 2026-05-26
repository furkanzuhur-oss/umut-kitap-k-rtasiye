import { Link, useNavigate } from "react-router";
import { useCart } from "@/providers/cart";
import {
  Minus, Plus, Trash2, ShoppingBag, Lock, RotateCcw, ArrowRight,
} from "lucide-react";
import { getProductImage } from "@/lib/product-utils";

export default function CartPage() {
  const navigate = useNavigate();
  const { items, itemCount, subtotal, updateQty, removeItem } = useCart();

  const shippingCost = subtotal > 500 ? 0 : 45;
  const total = subtotal + shippingCost;

  const formatPrice = (n: number) =>
    new Intl.NumberFormat("tr-TR", { style: "currency", currency: "TRY" }).format(n);

  if (!items.length) {
    return (
      <div className="max-w-[600px] mx-auto px-4 py-20 text-center">
        <ShoppingBag size={80} className="text-[var(--light-warm-grey)] mx-auto mb-6" />
        <h2 className="font-heading text-[28px] text-[var(--deep-ink)] mb-2">Sepetiniz Boş</h2>
        <p className="text-[16px] text-[var(--warm-grey)] mb-8">
          Alışverişe başlamak için kategorilerimize göz atın.
        </p>
        <Link
          to="/"
          className="inline-flex items-center gap-2 bg-[var(--accent-gold)] text-white px-8 py-3 rounded-full font-medium hover:bg-[var(--accent-gold-dark)] transition-colors"
        >
          Alışverişe Başla <ArrowRight size={16} />
        </Link>
      </div>
    );
  }

  return (
    <div>
      {/* Header */}
      <section className="max-w-[1200px] mx-auto px-4 sm:px-6 pt-10 pb-6">
        <h1 className="font-display text-[42px] text-[var(--deep-ink)] text-center mb-2">
          Alışveriş Sepetiniz
        </h1>
        <p className="text-[16px] text-[var(--warm-grey)] text-center">{itemCount} ürün</p>

        {/* Progress */}
        <div className="flex items-center justify-center gap-4 mt-8 max-w-[400px] mx-auto">
          {[
            { label: "Sepet", active: true },
            { label: "Teslimat", active: false },
            { label: "Ödeme", active: false },
          ].map((s, i) => (
            <div key={s.label} className="flex items-center gap-4">
              {i > 0 && <div className="flex-1 h-[2px] bg-[var(--parchment)] w-10" />}
              <div className="flex flex-col items-center">
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-[12px] font-bold
                    ${s.active ? "bg-[var(--accent-gold)] text-white" : "border-2 border-[var(--light-warm-grey)] text-[var(--light-warm-grey)]"}`}
                >
                  {i + 1}
                </div>
                <span className={`text-[12px] mt-1 font-medium ${s.active ? "text-[var(--accent-gold)]" : "text-[var(--light-warm-grey)]"}`}>
                  {s.label}
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="max-w-[1200px] mx-auto px-4 sm:px-6 pb-16">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Cart items */}
          <div className="lg:w-[65%] space-y-4">
            {items.map((item) => (
              <div
                key={item.productId}
                className="flex gap-4 bg-white rounded-xl p-4 border border-[var(--parchment)]"
              >
                <Link
                  to={`/urun/${item.slug}`}
                  className="w-24 h-24 flex-shrink-0 rounded-lg overflow-hidden bg-[var(--soft-cream)]"
                >
                  <img
                    src={getProductImage(item.image)}
                    alt={item.name}
                    className="w-full h-full object-cover"
                  />
                </Link>
                <div className="flex-1 min-w-0">
                  <Link to={`/urun/${item.slug}`}>
                    <h3 className="font-heading text-[16px] text-[var(--deep-ink)] line-clamp-1 hover:text-[var(--accent-gold)] transition-colors">
                      {item.name}
                    </h3>
                  </Link>
                  <p className="text-[15px] text-[var(--deep-ink)] font-semibold mt-1">
                    {formatPrice(item.price)}
                  </p>
                  <div className="flex items-center justify-between mt-3">
                    <div className="flex items-center border border-[var(--light-warm-grey)] rounded-lg">
                      <button
                        onClick={() => item.quantity > 1 && updateQty(item.productId, item.quantity - 1)}
                        className="px-2.5 py-1.5 hover:bg-[var(--soft-cream)] transition-colors"
                      >
                        <Minus size={14} />
                      </button>
                      <span className="w-8 text-center text-[14px] font-medium">{item.quantity}</span>
                      <button
                        onClick={() => updateQty(item.productId, item.quantity + 1)}
                        className="px-2.5 py-1.5 hover:bg-[var(--soft-cream)] transition-colors"
                      >
                        <Plus size={14} />
                      </button>
                    </div>
                    <button
                      onClick={() => removeItem(item.productId)}
                      className="p-2 text-red-400 hover:bg-red-50 rounded-lg transition-colors"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
                <div className="text-right flex-shrink-0">
                  <p className="font-semibold text-[var(--deep-ink)]">
                    {formatPrice(item.price * item.quantity)}
                  </p>
                </div>
              </div>
            ))}
          </div>

          {/* Order summary */}
          <div className="lg:w-[35%]">
            <div className="sticky top-[100px] bg-[var(--soft-cream)] rounded-xl p-6">
              <h2 className="font-heading text-[22px] text-[var(--deep-ink)] mb-6">Sipariş Özeti</h2>
              <div className="space-y-3 text-[14px]">
                <div className="flex justify-between">
                  <span className="text-[var(--warm-grey)]">Ara Toplam</span>
                  <span className="text-[var(--deep-ink)]">{formatPrice(subtotal)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[var(--warm-grey)]">Kargo</span>
                  <span className={shippingCost === 0 ? "text-[var(--forest)] font-medium" : "text-[var(--deep-ink)]"}>
                    {shippingCost === 0 ? "Ücretsiz" : formatPrice(shippingCost)}
                  </span>
                </div>
                {subtotal < 500 && (
                  <p className="text-[12px] text-[var(--warm-grey)] bg-white rounded-lg p-2.5">
                    {formatPrice(500 - subtotal)} daha alın, kargo ücretsiz olsun!
                  </p>
                )}
                <div className="border-t border-[var(--parchment)] pt-3 mt-3 flex justify-between">
                  <span className="font-heading text-[20px] text-[var(--deep-ink)]">Toplam</span>
                  <span className="font-heading text-[20px] text-[var(--deep-ink)]">{formatPrice(total)}</span>
                </div>
              </div>

              <button
                onClick={() => navigate("/odeme")}
                className="w-full h-14 mt-6 bg-[var(--accent-gold)] hover:bg-[var(--accent-gold-dark)] text-white font-medium rounded-full flex items-center justify-center gap-2 transition-colors"
              >
                Ödeme Adımına Geç <ArrowRight size={16} />
              </button>

              <div className="flex items-center justify-center gap-4 mt-4 text-[12px] text-[var(--warm-grey)]">
                <span className="flex items-center gap-1"><Lock size={12} /> Güvenli Ödeme</span>
                <span className="flex items-center gap-1"><RotateCcw size={12} /> 14 Gün İade</span>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
