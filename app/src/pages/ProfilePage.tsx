import { useState } from "react";
import { Link } from "react-router";
import { useAuth } from "@/hooks/useAuth";
import { trpc } from "@/providers/trpc";
import {
  User,
  ShoppingBag,
  Loader2,
  Package,
  CheckCircle,
  XCircle,
  Clock,
  Truck,
} from "lucide-react";

const tabs = [
  { key: "orders", label: "Siparişlerim", icon: ShoppingBag },
  { key: "info", label: "Hesap Bilgileri", icon: User },
];

const statusConfig: Record<string, { label: string; color: string; icon: any }> = {
  pending: { label: "Beklemede", color: "bg-yellow-100 text-yellow-700", icon: Clock },
  processing: { label: "Hazırlanıyor", color: "bg-blue-100 text-blue-700", icon: Package },
  shipped: { label: "Kargoya Verildi", color: "bg-indigo-100 text-indigo-700", icon: Truck },
  delivered: { label: "Teslim Edildi", color: "bg-green-100 text-green-700", icon: CheckCircle },
  cancelled: { label: "İptal Edildi", color: "bg-red-100 text-red-700", icon: XCircle },
};

export default function ProfilePage() {
  const { user, isLoading: authLoading } = useAuth();
  const [activeTab, setActiveTab] = useState("orders");

  const { data: ordersData, isLoading: ordersLoading } =
    trpc.order.getMyOrders.useQuery({ page: 1, limit: 10 }, { enabled: !!user });

  if (authLoading) {
    return (
      <div className="flex items-center justify-center py-40">
        <Loader2 className="animate-spin text-[var(--accent-gold)]" size={32} />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="max-w-[400px] mx-auto px-4 py-20 text-center">
        <User size={64} className="text-[var(--light-warm-grey)] mx-auto mb-6" />
        <h1 className="font-display text-[36px] text-[var(--deep-ink)] mb-3">
          Giriş Yapın
        </h1>
        <p className="text-[16px] text-[var(--warm-grey)] mb-8">
          Profilinizi görüntülemek için lütfen giriş yapın.
        </p>
        <Link
          to="/login"
          className="inline-flex items-center gap-2 bg-[var(--accent-gold)] text-white px-8 py-3 rounded-full font-medium hover:bg-[var(--accent-gold-dark)] transition-colors"
        >
          Giriş Yap
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-[1000px] mx-auto px-4 sm:px-6 pt-10 pb-16">
      {/* Profile Header */}
      <div className="text-center mb-10">
        <div className="w-20 h-20 rounded-full bg-[var(--accent-gold)] text-white text-[28px] font-display flex items-center justify-center mx-auto mb-4">
          {(user.name ?? "U").charAt(0).toUpperCase()}
        </div>
        <h1 className="font-display text-[36px] text-[var(--deep-ink)]">
          {user.name ?? "Kullanıcı"}
        </h1>
        <p className="text-[16px] text-[var(--warm-grey)]">{user.email}</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-[var(--parchment)]/50 p-1 rounded-full w-fit mx-auto mb-10">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-full text-[14px] font-medium transition-all duration-300 ${
              activeTab === tab.key
                ? "bg-white text-[var(--deep-ink)] shadow-sm"
                : "text-[var(--warm-grey)] hover:text-[var(--deep-ink)]"
            }`}
          >
            <tab.icon size={16} />
            {tab.label}
          </button>
        ))}
      </div>

      {/* Orders Tab */}
      {activeTab === "orders" && (
        <div>
          {ordersLoading ? (
            <div className="flex justify-center py-10">
              <Loader2 className="animate-spin text-[var(--accent-gold)]" size={24} />
            </div>
          ) : !ordersData?.items.length ? (
            <div className="text-center py-10">
              <p className="text-[16px] text-[var(--warm-grey)]">
                Henüz siparişiniz bulunmuyor.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {ordersData.items.map((order) => {
                const status = statusConfig[order.status] ?? statusConfig.pending;
                const StatusIcon = status.icon;
                return (
                  <div
                    key={order.id}
                    className="bg-white rounded-xl border border-[var(--parchment)] p-5"
                  >
                    <div className="flex items-start justify-between mb-4">
                      <div>
                        <p className="text-[14px] font-medium text-[var(--deep-ink)]">
                          Sipariş No: {order.orderNumber}
                        </p>
                        <p className="text-[12px] text-[var(--warm-grey)]">
                          {new Date(order.createdAt).toLocaleDateString("tr-TR")}
                        </p>
                      </div>
                      <span
                        className={`flex items-center gap-1 text-[12px] font-medium px-3 py-1 rounded-full ${status.color}`}
                      >
                        <StatusIcon size={14} />
                        {status.label}
                      </span>
                    </div>
                    <div className="flex items-center justify-between border-t border-[var(--parchment)] pt-4">
                      <span className="text-[14px] text-[var(--warm-grey)]">
                        Ödeme: {" "}
                        {order.paymentMethod === "cash_on_delivery"
                          ? "Kapıda Ödeme"
                          : order.paymentMethod === "credit_card"
                          ? "Kredi Kartı"
                          : "Havale/EFT"}
                      </span>
                      <span className="text-[18px] font-heading font-medium text-[var(--deep-ink)]">
                        {new Intl.NumberFormat("tr-TR", {
                          style: "currency",
                          currency: "TRY",
                        }).format(Number(order.total))}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Info Tab */}
      {activeTab === "info" && (
        <div className="max-w-[500px] mx-auto">
          <div className="bg-white rounded-xl border border-[var(--parchment)] p-6 space-y-4">
            <div>
              <label className="text-[12px] text-[var(--warm-grey)] uppercase tracking-wider">
                Ad Soyad
              </label>
              <p className="text-[16px] text-[var(--deep-ink)] mt-1">
                {user.name ?? "-"}
              </p>
            </div>
            <div>
              <label className="text-[12px] text-[var(--warm-grey)] uppercase tracking-wider">
                E-posta
              </label>
              <p className="text-[16px] text-[var(--deep-ink)] mt-1">
                {user.email ?? "-"}
              </p>
            </div>
            <div>
              <label className="text-[12px] text-[var(--warm-grey)] uppercase tracking-wider">
                Telefon
              </label>
              <p className="text-[16px] text-[var(--deep-ink)] mt-1">
                {user.phone ?? "-"}
              </p>
            </div>
            <div>
              <label className="text-[12px] text-[var(--warm-grey)] uppercase tracking-wider">
                Üyelik Tarihi
              </label>
              <p className="text-[16px] text-[var(--deep-ink)] mt-1">
                {new Date(user.createdAt).toLocaleDateString("tr-TR")}
              </p>
            </div>
            <div>
              <label className="text-[12px] text-[var(--warm-grey)] uppercase tracking-wider">
                Rol
              </label>
              <p className="text-[16px] text-[var(--deep-ink)] mt-1 capitalize">
                {user.role === "admin" ? "Yönetici" : "Üye"}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
