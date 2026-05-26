import { useSearchParams, Link } from "react-router";
import { CheckCircle, Package, Home } from "lucide-react";

export default function OrderSuccessPage() {
  const [params] = useSearchParams();
  const orderNo = params.get("no") ?? "";

  return (
    <div className="max-w-[560px] mx-auto px-4 py-24 text-center">
      <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
        <CheckCircle size={42} className="text-green-500" />
      </div>
      <h1 className="font-display text-[36px] text-[var(--deep-ink)] mb-3">
        Siparişiniz Alındı!
      </h1>
      {orderNo && (
        <div className="inline-flex items-center gap-2 bg-[var(--soft-cream)] px-5 py-2.5 rounded-full mb-4">
          <Package size={16} className="text-[var(--accent-gold)]" />
          <span className="font-mono font-semibold text-[var(--deep-ink)] text-[15px]">{orderNo}</span>
        </div>
      )}
      <p className="text-[16px] text-[var(--warm-grey)] mb-2">
        Ödemeniz başarıyla alındı. Siparişiniz en kısa sürede hazırlanacak ve kargoya verilecektir.
      </p>
      <p className="text-[13px] text-[var(--warm-grey)] mb-8">
        Sipariş takibi için <strong>Profilim → Siparişlerim</strong> bölümünü kontrol edebilirsiniz.
      </p>
      <div className="flex flex-col sm:flex-row gap-3 justify-center">
        <Link
          to="/"
          className="inline-flex items-center justify-center gap-2 bg-[var(--accent-gold)] text-white px-8 py-3 rounded-full font-medium hover:bg-[var(--accent-gold-dark)] transition-colors"
        >
          <Home size={16} /> Alışverişe Devam Et
        </Link>
        <Link
          to="/profil"
          className="inline-flex items-center justify-center gap-2 border-2 border-[var(--deep-ink)] text-[var(--deep-ink)] px-8 py-3 rounded-full font-medium hover:bg-[var(--deep-ink)] hover:text-white transition-colors"
        >
          <Package size={16} /> Siparişlerimi Gör
        </Link>
      </div>
    </div>
  );
}
