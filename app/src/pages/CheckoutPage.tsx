import { useState, useEffect, useRef } from "react";
import { useNavigate, useSearchParams } from "react-router";
import { trpc } from "@/providers/trpc";
import { useCart } from "@/providers/cart";
import {
  MapPin, CreditCard, Lock, Loader2, ChevronRight,
  AlertCircle, CheckCircle, ShoppingBag, ArrowLeft,
} from "lucide-react";

type Step = "shipping" | "payment" | "processing";

function formatPrice(n: number) {
  return new Intl.NumberFormat("tr-TR", { style: "currency", currency: "TRY" }).format(n);
}

// ─── Adım göstergesi ─────────────────────────────────────────
function Steps({ current }: { current: Step }) {
  const steps = [
    { key: "shipping", label: "Teslimat", icon: MapPin },
    { key: "payment", label: "Ödeme", icon: CreditCard },
    { key: "processing", label: "Onay", icon: CheckCircle },
  ] as const;
  const idx = { shipping: 0, payment: 1, processing: 2 }[current];
  return (
    <div className="flex items-center justify-center gap-3 mb-10">
      {steps.map((s, i) => {
        const done = i < idx;
        const active = i === idx;
        return (
          <div key={s.key} className="flex items-center gap-3">
            <div className="flex flex-col items-center">
              <div
                className={`w-9 h-9 rounded-full flex items-center justify-center text-[13px] font-bold transition-colors
                  ${done ? "bg-[var(--forest)] text-white" :
                    active ? "bg-[var(--accent-gold)] text-white" :
                    "border-2 border-[var(--light-warm-grey)] text-[var(--light-warm-grey)]"}`}
              >
                {done ? <CheckCircle size={16} /> : i + 1}
              </div>
              <span className={`text-[11px] mt-1 font-medium ${active ? "text-[var(--accent-gold)]" : done ? "text-[var(--forest)]" : "text-[var(--light-warm-grey)]"}`}>
                {s.label}
              </span>
            </div>
            {i < steps.length - 1 && (
              <div className={`w-16 h-[2px] mb-3 ${i < idx ? "bg-[var(--forest)]" : "bg-[var(--parchment)]"}`} />
            )}
          </div>
        );
      })}
    </div>
  );
}

// ─── Kart girişi formatlayıcı ────────────────────────────────
function formatCardNumber(v: string) {
  return v.replace(/\D/g, "").slice(0, 16).replace(/(.{4})/g, "$1 ").trim();
}
function formatExpiry(v: string) {
  const d = v.replace(/\D/g, "").slice(0, 4);
  return d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d;
}

export default function CheckoutPage() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const { items, subtotal } = useCart();

  const [step, setStep] = useState<Step>("shipping");
  const [error, setError] = useState<string | null>(null);

  // Iyzico 3DS HTML içeriği
  const [htmlContent, setHtmlContent] = useState<string | null>(null);
  const iframeRef = useRef<HTMLIFrameElement>(null);

  // URL'den hata parametresi
  useEffect(() => {
    const errParam = params.get("error");
    if (errParam) {
      const msgs: Record<string, string> = {
        "3ds_failed": "3D Secure doğrulaması başarısız oldu.",
        "payment_failed": "Ödeme işlemi başarısız. Kartınızı kontrol edin.",
        "order_not_found": "Sipariş bulunamadı. Lütfen tekrar deneyin.",
        "callback_error": "Ödeme sonucu alınamadı. Lütfen tekrar deneyin.",
      };
      setError(msgs[errParam] ?? "Bir hata oluştu. Lütfen tekrar deneyin.");
    }
  }, [params]);

  // ─── Teslimat formu ──────────────────────────────────────────
  const [shipping, setShipping] = useState({
    fullName: "",
    email: "",
    phone: "",
    city: "",
    district: "",
    address: "",
    postalCode: "",
    identityNumber: "",
  });

  // ─── Ödeme formu ─────────────────────────────────────────────
  const [card, setCard] = useState({
    cardHolderName: "",
    cardNumber: "",
    expireMonth: "",
    expireYear: "",
    cvc: "",
  });
  const [rawCardNumber, setRawCardNumber] = useState("");
  const [rawExpiry, setRawExpiry] = useState("");

  const initPayment = trpc.payment.initialize.useMutation({
    onSuccess: (data) => {
      if (data.htmlContent) {
        setHtmlContent(data.htmlContent);
        setStep("processing");
      }
    },
    onError: (err) => {
      setError(err.message);
      setStep("payment");
    },
  });

  // Sepet boşsa ana sayfaya yönlendir
  if (items.length === 0 && step !== "processing") {
    return (
      <div className="max-w-[500px] mx-auto px-4 py-24 text-center">
        <ShoppingBag size={64} className="text-[var(--light-warm-grey)] mx-auto mb-6" />
        <h2 className="font-heading text-[24px] text-[var(--deep-ink)] mb-4">Sepetiniz Boş</h2>
        <button
          onClick={() => navigate("/")}
          className="inline-flex items-center gap-2 bg-[var(--accent-gold)] text-white px-8 py-3 rounded-full font-medium"
        >
          Alışverişe Devam Et
        </button>
      </div>
    );
  }

  const shippingCost = subtotal > 500 ? 0 : 45;
  const total = subtotal + shippingCost;

  // ─── Sipariş özeti (sağ panel) ───────────────────────────────
  const Summary = () => (
    <div className="bg-[var(--soft-cream)] rounded-xl p-6 sticky top-[90px]">
      <h3 className="font-heading text-[18px] text-[var(--deep-ink)] mb-4">Sipariş Özeti</h3>
      <div className="space-y-3 mb-4">
        {items.map((item) => (
          <div key={item.productId} className="flex gap-3 items-center">
            <img
              src={item.image}
              alt={item.name}
              className="w-12 h-12 rounded-lg object-cover bg-white flex-shrink-0"
            />
            <div className="flex-1 min-w-0">
              <p className="text-[13px] text-[var(--deep-ink)] line-clamp-1 font-medium">{item.name}</p>
              <p className="text-[12px] text-[var(--warm-grey)]">x{item.quantity}</p>
            </div>
            <span className="text-[13px] font-medium text-[var(--deep-ink)] flex-shrink-0">
              {formatPrice(item.price * item.quantity)}
            </span>
          </div>
        ))}
      </div>
      <div className="border-t border-[var(--parchment)] pt-3 space-y-2 text-[14px]">
        <div className="flex justify-between text-[var(--warm-grey)]">
          <span>Ara toplam</span><span>{formatPrice(subtotal)}</span>
        </div>
        <div className="flex justify-between text-[var(--warm-grey)]">
          <span>Kargo</span>
          <span className={shippingCost === 0 ? "text-[var(--forest)] font-medium" : ""}>
            {shippingCost === 0 ? "Ücretsiz" : formatPrice(shippingCost)}
          </span>
        </div>
        <div className="flex justify-between font-heading text-[16px] text-[var(--deep-ink)] pt-2 border-t border-[var(--parchment)]">
          <span>Toplam</span><span>{formatPrice(total)}</span>
        </div>
      </div>
      <div className="mt-4 flex items-center gap-2 text-[11px] text-[var(--warm-grey)]">
        <Lock size={11} /> Tüm ödemeler Iyzico güvencesiyle korunmaktadır.
      </div>
    </div>
  );

  return (
    <div className="max-w-[1100px] mx-auto px-4 sm:px-6 py-10">
      <button
        onClick={() => step === "shipping" ? navigate("/sepet") : setStep("shipping")}
        className="flex items-center gap-1 text-[14px] text-[var(--warm-grey)] hover:text-[var(--deep-ink)] mb-6 transition-colors"
      >
        <ArrowLeft size={16} /> {step === "shipping" ? "Sepete Dön" : "Teslimat Bilgilerine Dön"}
      </button>

      <Steps current={step} />

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4 mb-6 flex items-start gap-3">
          <AlertCircle size={18} className="text-red-500 flex-shrink-0 mt-0.5" />
          <p className="text-[14px] text-red-700">{error}</p>
        </div>
      )}

      {/* 3DS iframe overlay */}
      {step === "processing" && htmlContent && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-[480px] overflow-hidden">
            <div className="bg-[var(--deep-ink)] px-6 py-4 flex items-center gap-3">
              <Lock size={18} className="text-[var(--accent-gold)]" />
              <span className="text-white font-heading text-[16px]">3D Secure Doğrulama</span>
            </div>
            <iframe
              ref={iframeRef}
              srcDoc={htmlContent}
              className="w-full h-[480px] border-0"
              title="3D Secure"
              sandbox="allow-forms allow-scripts allow-same-origin allow-top-navigation allow-popups"
            />
          </div>
        </div>
      )}

      <div className="flex flex-col lg:flex-row gap-8">
        {/* Sol: form */}
        <div className="flex-1">

          {/* ── Adım 1: Teslimat ─────────────────────────── */}
          {step === "shipping" && (
            <div className="bg-white rounded-xl border border-[var(--parchment)] p-6 md:p-8">
              <h2 className="font-heading text-[22px] text-[var(--deep-ink)] mb-6 flex items-center gap-2">
                <MapPin size={20} className="text-[var(--accent-gold)]" /> Teslimat Bilgileri
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="text-[13px] font-medium text-[var(--deep-ink)] mb-1.5 block">Ad Soyad *</label>
                  <input type="text" required value={shipping.fullName}
                    onChange={e => setShipping(p => ({ ...p, fullName: e.target.value }))}
                    className="w-full h-11 px-4 rounded-lg border border-[var(--light-warm-grey)] text-[14px] focus:outline-none focus:ring-2 focus:ring-[var(--accent-gold)]" />
                </div>
                <div>
                  <label className="text-[13px] font-medium text-[var(--deep-ink)] mb-1.5 block">E-posta *</label>
                  <input type="email" required value={shipping.email}
                    onChange={e => setShipping(p => ({ ...p, email: e.target.value }))}
                    className="w-full h-11 px-4 rounded-lg border border-[var(--light-warm-grey)] text-[14px] focus:outline-none focus:ring-2 focus:ring-[var(--accent-gold)]" />
                </div>
                <div>
                  <label className="text-[13px] font-medium text-[var(--deep-ink)] mb-1.5 block">Telefon *</label>
                  <input type="tel" required placeholder="05XX XXX XX XX" value={shipping.phone}
                    onChange={e => setShipping(p => ({ ...p, phone: e.target.value }))}
                    className="w-full h-11 px-4 rounded-lg border border-[var(--light-warm-grey)] text-[14px] focus:outline-none focus:ring-2 focus:ring-[var(--accent-gold)]" />
                </div>
                <div>
                  <label className="text-[13px] font-medium text-[var(--deep-ink)] mb-1.5 block">İl *</label>
                  <input type="text" required value={shipping.city}
                    onChange={e => setShipping(p => ({ ...p, city: e.target.value }))}
                    className="w-full h-11 px-4 rounded-lg border border-[var(--light-warm-grey)] text-[14px] focus:outline-none focus:ring-2 focus:ring-[var(--accent-gold)]" />
                </div>
                <div>
                  <label className="text-[13px] font-medium text-[var(--deep-ink)] mb-1.5 block">İlçe *</label>
                  <input type="text" required value={shipping.district}
                    onChange={e => setShipping(p => ({ ...p, district: e.target.value }))}
                    className="w-full h-11 px-4 rounded-lg border border-[var(--light-warm-grey)] text-[14px] focus:outline-none focus:ring-2 focus:ring-[var(--accent-gold)]" />
                </div>
                <div className="sm:col-span-2">
                  <label className="text-[13px] font-medium text-[var(--deep-ink)] mb-1.5 block">Adres *</label>
                  <textarea required rows={3} value={shipping.address}
                    onChange={e => setShipping(p => ({ ...p, address: e.target.value }))}
                    className="w-full px-4 py-3 rounded-lg border border-[var(--light-warm-grey)] text-[14px] focus:outline-none focus:ring-2 focus:ring-[var(--accent-gold)] resize-none" />
                </div>
                <div>
                  <label className="text-[13px] font-medium text-[var(--deep-ink)] mb-1.5 block">Posta Kodu</label>
                  <input type="text" value={shipping.postalCode}
                    onChange={e => setShipping(p => ({ ...p, postalCode: e.target.value }))}
                    className="w-full h-11 px-4 rounded-lg border border-[var(--light-warm-grey)] text-[14px] focus:outline-none focus:ring-2 focus:ring-[var(--accent-gold)]" />
                </div>
                <div>
                  <label className="text-[13px] font-medium text-[var(--deep-ink)] mb-1.5 block">TC Kimlik No <span className="text-[var(--warm-grey)] font-normal">(ödeme için gerekli)</span></label>
                  <input type="text" maxLength={11} placeholder="Zorunlu — Iyzico gereksinimi" value={shipping.identityNumber}
                    onChange={e => setShipping(p => ({ ...p, identityNumber: e.target.value.replace(/\D/g, "") }))}
                    className="w-full h-11 px-4 rounded-lg border border-[var(--light-warm-grey)] text-[14px] focus:outline-none focus:ring-2 focus:ring-[var(--accent-gold)]" />
                </div>
              </div>
              <button
                onClick={() => {
                  setError(null);
                  if (!shipping.fullName || !shipping.email || !shipping.phone || !shipping.city || !shipping.district || !shipping.address) {
                    setError("Lütfen zorunlu alanları doldurun.");
                    return;
                  }
                  setStep("payment");
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }}
                className="w-full h-13 mt-8 bg-[var(--accent-gold)] hover:bg-[var(--accent-gold-dark)] text-white font-medium rounded-full flex items-center justify-center gap-2 py-3 transition-colors"
              >
                Ödeme Adımına Geç <ChevronRight size={18} />
              </button>
            </div>
          )}

          {/* ── Adım 2: Kart bilgileri ──────────────────── */}
          {step === "payment" && (
            <div className="bg-white rounded-xl border border-[var(--parchment)] p-6 md:p-8">
              <h2 className="font-heading text-[22px] text-[var(--deep-ink)] mb-2 flex items-center gap-2">
                <CreditCard size={20} className="text-[var(--accent-gold)]" /> Kart Bilgileri
              </h2>
              <p className="text-[13px] text-[var(--warm-grey)] mb-6">
                Kart bilgileriniz şifreli olarak Iyzico'ya iletilir; sistemimizde saklanmaz.
              </p>

              {/* Kart görseli */}
              <div className="bg-gradient-to-br from-[var(--deep-ink)] to-[#3d2b1f] rounded-2xl p-5 mb-6 text-white shadow-lg">
                <div className="text-[18px] tracking-[0.15em] font-mono mb-4 min-h-[27px]">
                  {rawCardNumber || "•••• •••• •••• ••••"}
                </div>
                <div className="flex justify-between items-end">
                  <div>
                    <div className="text-[10px] opacity-60 uppercase mb-0.5">Kart Sahibi</div>
                    <div className="text-[14px] font-medium uppercase tracking-wide">
                      {card.cardHolderName || "AD SOYAD"}
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] opacity-60 uppercase mb-0.5">Son. Tarih</div>
                    <div className="text-[14px] font-mono">{rawExpiry || "MM/YY"}</div>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="text-[13px] font-medium text-[var(--deep-ink)] mb-1.5 block">Kart Üzerindeki Ad Soyad *</label>
                  <input type="text" required value={card.cardHolderName}
                    onChange={e => setCard(p => ({ ...p, cardHolderName: e.target.value.toUpperCase() }))}
                    className="w-full h-11 px-4 rounded-lg border border-[var(--light-warm-grey)] text-[14px] focus:outline-none focus:ring-2 focus:ring-[var(--accent-gold)] uppercase" />
                </div>
                <div>
                  <label className="text-[13px] font-medium text-[var(--deep-ink)] mb-1.5 block">Kart Numarası *</label>
                  <input type="text" required inputMode="numeric" value={rawCardNumber}
                    onChange={e => {
                      const fmt = formatCardNumber(e.target.value);
                      setRawCardNumber(fmt);
                      setCard(p => ({ ...p, cardNumber: fmt.replace(/\s/g, "") }));
                    }}
                    placeholder="0000 0000 0000 0000"
                    className="w-full h-11 px-4 rounded-lg border border-[var(--light-warm-grey)] text-[14px] font-mono focus:outline-none focus:ring-2 focus:ring-[var(--accent-gold)]" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-[13px] font-medium text-[var(--deep-ink)] mb-1.5 block">Son Kullanma Tarihi *</label>
                    <input type="text" required inputMode="numeric" value={rawExpiry} placeholder="MM/YY"
                      onChange={e => {
                        const fmt = formatExpiry(e.target.value);
                        setRawExpiry(fmt);
                        const parts = fmt.split("/");
                        setCard(p => ({
                          ...p,
                          expireMonth: parts[0] ?? "",
                          expireYear: parts[1] ? `20${parts[1]}` : "",
                        }));
                      }}
                      className="w-full h-11 px-4 rounded-lg border border-[var(--light-warm-grey)] text-[14px] font-mono focus:outline-none focus:ring-2 focus:ring-[var(--accent-gold)]" />
                  </div>
                  <div>
                    <label className="text-[13px] font-medium text-[var(--deep-ink)] mb-1.5 block">CVV/CVC *</label>
                    <input type="text" required inputMode="numeric" maxLength={4} value={card.cvc} placeholder="•••"
                      onChange={e => setCard(p => ({ ...p, cvc: e.target.value.replace(/\D/g, "") }))}
                      className="w-full h-11 px-4 rounded-lg border border-[var(--light-warm-grey)] text-[14px] font-mono focus:outline-none focus:ring-2 focus:ring-[var(--accent-gold)]" />
                  </div>
                </div>
              </div>

              <button
                onClick={() => {
                  setError(null);
                  if (!card.cardHolderName || card.cardNumber.length < 16 || !card.expireMonth || card.expireYear.length < 4 || card.cvc.length < 3) {
                    setError("Lütfen kart bilgilerini eksiksiz girin.");
                    return;
                  }
                  initPayment.mutate({
                    items: items.map(i => ({ productId: i.productId, quantity: i.quantity })),
                    shipping: {
                      ...shipping,
                      identityNumber: shipping.identityNumber || "74300864791",
                    },
                    card,
                    ip: "127.0.0.1",
                  });
                }}
                disabled={initPayment.isPending}
                className="w-full h-13 mt-8 bg-[var(--accent-gold)] hover:bg-[var(--accent-gold-dark)] text-white font-medium rounded-full flex items-center justify-center gap-2 py-3.5 transition-colors disabled:opacity-60"
              >
                {initPayment.isPending ? (
                  <><Loader2 size={18} className="animate-spin" /> İşleniyor...</>
                ) : (
                  <><Lock size={16} /> {formatPrice(total)} Güvenli Öde</>
                )}
              </button>

              <p className="text-center text-[11px] text-[var(--warm-grey)] mt-3 flex items-center justify-center gap-1.5">
                <Lock size={10} /> Tüm işlemler Iyzico 3D Secure ile korunmaktadır.
              </p>
            </div>
          )}

        </div>

        {/* Sağ: özet */}
        <div className="lg:w-[340px]">
          <Summary />
        </div>
      </div>
    </div>
  );
}
