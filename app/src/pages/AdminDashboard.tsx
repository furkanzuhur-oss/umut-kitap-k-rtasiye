import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router";
import { useAuth } from "@/hooks/useAuth";
import { trpc } from "@/providers/trpc";
import {
  LayoutDashboard,
  Package,
  ShoppingBag,
  Users,
  Mail,
  ChevronLeft,
  ChevronRight,
  Plus,
  Pencil,
  Trash2,
  Eye,
  X,
  Loader2,
  DollarSign,
  PackageCheck,
} from "lucide-react";

const adminNav = [
  { key: "dashboard", label: "Panel", icon: LayoutDashboard },
  { key: "products", label: "Ürünler", icon: Package },
  { key: "orders", label: "Siparişler", icon: ShoppingBag },
  { key: "contacts", label: "Mesajlar", icon: Mail },
];

const statusConfig: Record<string, { label: string; color: string }> = {
  pending: { label: "Beklemede", color: "bg-yellow-100 text-yellow-700" },
  processing: { label: "Hazırlanıyor", color: "bg-blue-100 text-blue-700" },
  shipped: { label: "Kargoya Verildi", color: "bg-indigo-100 text-indigo-700" },
  delivered: { label: "Teslim Edildi", color: "bg-green-100 text-green-700" },
  cancelled: { label: "İptal Edildi", color: "bg-red-100 text-red-700" },
};

export default function AdminDashboard() {
  const { user, isAdmin, isLoading } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [productPage, setProductPage] = useState(1);
  const [orderPage, setOrderPage] = useState(1);
  const [contactPage] = useState(1);
  const [orderStatusFilter, setOrderStatusFilter] = useState("");
  const [showProductModal, setShowProductModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState<any>(null);
  const [productForm, setProductForm] = useState({
    name: "", slug: "", shortDescription: "", categoryId: 1, price: "", originalPrice: "", stock: "", author: "", publisher: "",
  });

  useEffect(() => {
    if (!isLoading && (!user || !isAdmin)) {
      navigate("/");
    }
  }, [user, isAdmin, isLoading, navigate]);

  const { data: analytics } = trpc.analytics.dashboard.useQuery(
    { period: "month" },
    { enabled: isAdmin }
  );
  const { data: productsData } = trpc.product.list.useQuery(
    { page: productPage, limit: 15 },
    { enabled: isAdmin && activeTab === "products" }
  );
  const { data: ordersData } = trpc.order.adminList.useQuery(
    { page: orderPage, limit: 15, status: orderStatusFilter || undefined },
    { enabled: isAdmin && activeTab === "orders" }
  );
  const { data: contactsData } = trpc.contact.adminList.useQuery(
    { page: contactPage, limit: 15 },
    { enabled: isAdmin && activeTab === "contacts" }
  );

  const utils = trpc.useUtils();

  const deleteProduct = trpc.product.delete.useMutation({
    onSuccess: () => {
      utils.product.list.invalidate();
    },
  });

  const toggleProduct = trpc.product.toggleActive.useMutation({
    onSuccess: () => {
      utils.product.list.invalidate();
    },
  });

  const updateOrderStatus = trpc.order.updateStatus.useMutation({
    onSuccess: () => {
      utils.order.adminList.invalidate();
    },
  });

  const markContactRead = trpc.contact.markRead.useMutation({
    onSuccess: () => {
      utils.contact.adminList.invalidate();
    },
  });

  const saveProduct = trpc.product[editingProduct ? "update" : "create"].useMutation({
    onSuccess: () => {
      utils.product.list.invalidate();
      setShowProductModal(false);
      setEditingProduct(null);
      setProductForm({ name: "", slug: "", shortDescription: "", categoryId: 1, price: "", originalPrice: "", stock: "", author: "", publisher: "" });
    },
  });

  const formatPrice = (price: string | number) => {
    return new Intl.NumberFormat("tr-TR", {
      style: "currency",
      currency: "TRY",
    }).format(Number(price));
  };

  const handleEditProduct = (product: any) => {
    setEditingProduct(product);
    setProductForm({
      name: product.name,
      slug: product.slug,
      shortDescription: product.shortDescription ?? "",
      categoryId: product.categoryId,
      price: String(product.price),
      originalPrice: product.originalPrice ? String(product.originalPrice) : "",
      stock: String(product.stock ?? 0),
      author: product.author ?? "",
      publisher: product.publisher ?? "",
    });
    setShowProductModal(true);
  };

  const handleSaveProduct = () => {
    const data = {
      ...productForm,
      price: productForm.price,
      originalPrice: productForm.originalPrice || undefined,
      stock: Number(productForm.stock),
      categoryId: Number(productForm.categoryId),
    };
    if (editingProduct) {
      saveProduct.mutate({ id: editingProduct.id, ...data });
    } else {
      saveProduct.mutate(data as any);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <Loader2 className="animate-spin text-[var(--accent-gold)]" size={32} />
      </div>
    );
  }

  if (!isAdmin) return null;

  return (
    <div className="flex min-h-screen">
      {/* Sidebar */}
      <aside
        className={`fixed left-0 top-0 h-full bg-[var(--deep-ink)] z-40 transition-all duration-300 ${
          sidebarOpen ? "w-[260px]" : "w-[72px]"
        }`}
      >
        <div className="p-6">
          <Link to="/" className="flex flex-col items-start">
            <span className="font-display text-[22px] text-white">UMUT</span>
            {sidebarOpen && (
              <span className="text-[10px] text-[var(--light-warm-grey)] tracking-[0.08em]">
                Yönetim Paneli
              </span>
            )}
          </Link>
        </div>
        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="absolute -right-3 top-20 w-6 h-6 bg-[var(--accent-gold)] rounded-full flex items-center justify-center"
        >
          {sidebarOpen ? <ChevronLeft size={14} /> : <ChevronRight size={14} />}
        </button>
        <nav className="mt-6 px-3 space-y-1">
          {adminNav.map((item) => (
            <button
              key={item.key}
              onClick={() => setActiveTab(item.key)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-[14px] font-medium transition-colors ${
                activeTab === item.key
                  ? "bg-[rgba(212,165,116,0.1)] text-white border-l-2 border-[var(--accent-gold)]"
                  : "text-[var(--warm-grey)] hover:bg-[rgba(255,255,255,0.05)] hover:text-white"
              }`}
            >
              <item.icon size={20} />
              {sidebarOpen && <span>{item.label}</span>}
            </button>
          ))}
        </nav>
      </aside>

      {/* Main Content */}
      <main
        className="flex-1 transition-all duration-300 bg-[var(--cream)] min-h-screen"
        style={{ marginLeft: sidebarOpen ? "260px" : "72px" }}
      >
        {/* Dashboard */}
        {activeTab === "dashboard" && (
          <div className="p-8">
            <h1 className="font-heading text-[32px] text-[var(--deep-ink)] mb-8">
              Dashboard
            </h1>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
              {[
                { label: "Toplam Sipariş",
                  value: analytics?.totalOrders ?? 0,
                  icon: ShoppingBag,
                  color: "bg-[var(--accent-gold)]",
                },
                {
                  label: "Toplam Gelir",
                  value: formatPrice(analytics?.totalRevenue ?? 0),
                  icon: DollarSign,
                  color: "bg-[var(--forest)]",
                },
                {
                  label: "Toplam Ürün",
                  value: analytics?.totalProducts ?? 0,
                  icon: PackageCheck,
                  color: "bg-[var(--terracotta)]",
                },
                {
                  label: "Toplam Kullanıcı",
                  value: analytics?.totalUsers ?? 0,
                  icon: Users,
                  color: "bg-blue-500",
                },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="bg-white rounded-xl p-6 shadow-sm border border-[var(--parchment)]"
                >
                  <div className="flex items-center gap-4">
                    <div
                      className={`w-12 h-12 ${stat.color} rounded-xl flex items-center justify-center text-white`}
                    >
                      <stat.icon size={24} />
                    </div>
                    <div>
                      <p className="text-[12px] text-[var(--warm-grey)] uppercase tracking-wider">
                        {stat.label}
                      </p>
                      <p className="text-[24px] font-heading font-medium text-[var(--deep-ink)]">
                        {stat.value}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Products */}
        {activeTab === "products" && (
          <div className="p-8">
            <div className="flex items-center justify-between mb-8">
              <h1 className="font-heading text-[32px] text-[var(--deep-ink)]">
                Ürünler
              </h1>
              <button
                onClick={() => {
                  setEditingProduct(null);
                  setProductForm({ name: "", slug: "", shortDescription: "", categoryId: 1, price: "", originalPrice: "", stock: "", author: "", publisher: "" });
                  setShowProductModal(true);
                }}
                className="flex items-center gap-2 bg-[var(--accent-gold)] text-white px-5 py-2.5 rounded-full text-[14px] font-medium hover:bg-[var(--accent-gold-dark)] transition-colors"
              >
                <Plus size={16} /> Yeni Ürün
              </button>
            </div>
            <div className="bg-white rounded-xl shadow-sm border border-[var(--parchment)] overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-[var(--soft-cream)]">
                    <tr>
                      <th className="text-left px-4 py-3 text-[12px] font-medium uppercase tracking-wider text-[var(--warm-grey)]">
                        Ürün
                      </th>
                      <th className="text-left px-4 py-3 text-[12px] font-medium uppercase tracking-wider text-[var(--warm-grey)]">
                        Kategori
                      </th>
                      <th className="text-left px-4 py-3 text-[12px] font-medium uppercase tracking-wider text-[var(--warm-grey)]">
                        Fiyat
                      </th>
                      <th className="text-left px-4 py-3 text-[12px] font-medium uppercase tracking-wider text-[var(--warm-grey)]">
                        Stok
                      </th>
                      <th className="text-left px-4 py-3 text-[12px] font-medium uppercase tracking-wider text-[var(--warm-grey)]">
                        Durum
                      </th>
                      <th className="text-right px-4 py-3 text-[12px] font-medium uppercase tracking-wider text-[var(--warm-grey)]">
                        İşlemler
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {productsData?.items.map((product) => (
                      <tr
                        key={product.id}
                        className="border-t border-[var(--parchment)] hover:bg-[var(--soft-cream)] transition-colors"
                      >
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-lg bg-[var(--soft-cream)] overflow-hidden">
                              <img
                                src={
                                  product.images
                                    ? JSON.parse(
                                        typeof product.images === "string"
                                          ? product.images
                                          : JSON.stringify(product.images)
                                      )?.[0] ?? "/products/book-1.jpg"
                                    : "/products/book-1.jpg"
                                }
                                alt={product.name}
                                className="w-full h-full object-cover"
                              />
                            </div>
                            <span className="text-[14px] text-[var(--deep-ink)] font-medium">
                              {product.name}
                            </span>
                          </div>
                        </td>
                        <td className="px-4 py-3 text-[14px] text-[var(--warm-grey)]">
                          {product.categoryId}
                        </td>
                        <td className="px-4 py-3 text-[14px] font-medium text-[var(--deep-ink)]">
                          {formatPrice(product.price)}
                        </td>
                        <td className="px-4 py-3 text-[14px] text-[var(--warm-grey)]">
                          {product.stock ?? 0}
                        </td>
                        <td className="px-4 py-3">
                          <button
                            onClick={() =>
                              toggleProduct.mutate({ id: product.id })
                            }
                            className={`text-[11px] font-medium px-2.5 py-1 rounded-full ${
                              product.isActive
                                ? "bg-[var(--forest-light)] text-[var(--forest)]"
                                : "bg-gray-100 text-gray-500"
                            }`}
                          >
                            {product.isActive ? "Aktif" : "Pasif"}
                          </button>
                        </td>
                        <td className="px-4 py-3 text-right">
                          <div className="flex items-center justify-end gap-1">
                            <button
                              onClick={() => handleEditProduct(product)}
                              className="p-1.5 text-[var(--warm-grey)] hover:text-[var(--accent-gold)] rounded-lg hover:bg-[var(--soft-cream)] transition-colors"
                            >
                              <Pencil size={16} />
                            </button>
                            <button
                              onClick={() => {
                                if (confirm("Ürünü silmek istediğinize emin misiniz?")) {
                                  deleteProduct.mutate({ id: product.id });
                                }
                              }}
                              className="p-1.5 text-[var(--warm-grey)] hover:text-[var(--terracotta)] rounded-lg hover:bg-[var(--terracotta-light)] transition-colors"
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {productsData && productsData.totalPages > 1 && (
                <div className="flex justify-center items-center gap-2 p-4 border-t border-[var(--parchment)]">
                  <button
                    onClick={() => setProductPage(Math.max(1, productPage - 1))}
                    disabled={productPage === 1}
                    className="p-2 rounded-lg hover:bg-[var(--soft-cream)] disabled:opacity-40"
                  >
                    <ChevronLeft size={16} />
                  </button>
                  <span className="text-[14px] text-[var(--deep-ink)]">
                    {productPage} / {productsData.totalPages}
                  </span>
                  <button
                    onClick={() =>
                      setProductPage(
                        Math.min(productsData.totalPages, productPage + 1)
                      )
                    }
                    disabled={productPage === productsData.totalPages}
                    className="p-2 rounded-lg hover:bg-[var(--soft-cream)] disabled:opacity-40"
                  >
                    <ChevronRight size={16} />
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Orders */}
        {activeTab === "orders" && (
          <div className="p-8">
            <div className="flex items-center justify-between mb-8">
              <h1 className="font-heading text-[32px] text-[var(--deep-ink)]">
                Siparişler
              </h1>
              <select
                value={orderStatusFilter}
                onChange={(e) => {
                  setOrderStatusFilter(e.target.value);
                  setOrderPage(1);
                }}
                className="h-10 px-4 rounded-lg border border-[var(--parchment)] bg-white text-[14px] focus:outline-none focus:ring-2 focus:ring-[var(--accent-gold)]"
              >
                <option value="">Tüm Durumlar</option>
                <option value="pending">Beklemede</option>
                <option value="processing">Hazırlanıyor</option>
                <option value="shipped">Kargoya Verildi</option>
                <option value="delivered">Teslim Edildi</option>
                <option value="cancelled">İptal Edildi</option>
              </select>
            </div>
            <div className="bg-white rounded-xl shadow-sm border border-[var(--parchment)] overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-[var(--soft-cream)]">
                    <tr>
                      <th className="text-left px-4 py-3 text-[12px] font-medium uppercase tracking-wider text-[var(--warm-grey)]">
                        Sipariş No
                      </th>
                      <th className="text-left px-4 py-3 text-[12px] font-medium uppercase tracking-wider text-[var(--warm-grey)]">
                        Tarih
                      </th>
                      <th className="text-left px-4 py-3 text-[12px] font-medium uppercase tracking-wider text-[var(--warm-grey)]">
                        Tutar
                      </th>
                      <th className="text-left px-4 py-3 text-[12px] font-medium uppercase tracking-wider text-[var(--warm-grey)]">
                        Odeme
                      </th>
                      <th className="text-left px-4 py-3 text-[12px] font-medium uppercase tracking-wider text-[var(--warm-grey)]">
                        Durum
                      </th>
                      <th className="text-right px-4 py-3 text-[12px] font-medium uppercase tracking-wider text-[var(--warm-grey)]">
                        İşlemler
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {ordersData?.items.map((order) => {
                      const status =
                        statusConfig[order.status] ?? statusConfig.pending;
                      return (
                        <tr
                          key={order.id}
                          className="border-t border-[var(--parchment)] hover:bg-[var(--soft-cream)] transition-colors"
                        >
                          <td className="px-4 py-3 text-[14px] font-medium text-[var(--deep-ink)]">
                            {order.orderNumber}
                          </td>
                          <td className="px-4 py-3 text-[14px] text-[var(--warm-grey)]">
                            {new Date(order.createdAt).toLocaleDateString("tr-TR")}
                          </td>
                          <td className="px-4 py-3 text-[14px] font-medium text-[var(--deep-ink)]">
                            {formatPrice(order.total)}
                          </td>
                          <td className="px-4 py-3 text-[14px] text-[var(--warm-grey)]">
                            {order.paymentMethod === "cash_on_delivery"
                              ? "Kapıda Ödeme"
                              : order.paymentMethod === "credit_card"
                              ? "Kredi Kartı"
                              : "Havale/EFT"}
                          </td>
                          <td className="px-4 py-3">
                            <select
                              value={order.status}
                              onChange={(e) =>
                                updateOrderStatus.mutate({
                                  id: order.id,
                                  status: e.target.value as any,
                                })
                              }
                              className={`text-[11px] font-medium px-2.5 py-1 rounded-full border-0 ${status.color}`}
                            >
                              <option value="pending">Beklemede</option>
                              <option value="processing">Hazırlanıyor</option>
                              <option value="shipped">Kargoya Verildi</option>
                              <option value="delivered">Teslim Edildi</option>
                              <option value="cancelled">İptal Edildi</option>
                            </select>
                          </td>
                          <td className="px-4 py-3 text-right">
                            <button className="p-1.5 text-[var(--warm-grey)] hover:text-[var(--deep-ink)] rounded-lg hover:bg-[var(--soft-cream)] transition-colors">
                              <Eye size={16} />
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
              {ordersData && ordersData.totalPages > 1 && (
                <div className="flex justify-center items-center gap-2 p-4 border-t border-[var(--parchment)]">
                  <button
                    onClick={() => setOrderPage(Math.max(1, orderPage - 1))}
                    disabled={orderPage === 1}
                    className="p-2 rounded-lg hover:bg-[var(--soft-cream)] disabled:opacity-40"
                  >
                    <ChevronLeft size={16} />
                  </button>
                  <span className="text-[14px] text-[var(--deep-ink)]">
                    {orderPage} / {ordersData.totalPages}
                  </span>
                  <button
                    onClick={() =>
                      setOrderPage(
                        Math.min(ordersData.totalPages, orderPage + 1)
                      )
                    }
                    disabled={orderPage === ordersData.totalPages}
                    className="p-2 rounded-lg hover:bg-[var(--soft-cream)] disabled:opacity-40"
                  >
                    <ChevronRight size={16} />
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Contacts */}
        {activeTab === "contacts" && (
          <div className="p-8">
            <h1 className="font-heading text-[32px] text-[var(--deep-ink)] mb-8">
              Mesajlar
            </h1>
            <div className="bg-white rounded-xl shadow-sm border border-[var(--parchment)] overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-[var(--soft-cream)]">
                    <tr>
                      <th className="text-left px-4 py-3 text-[12px] font-medium uppercase tracking-wider text-[var(--warm-grey)]">
                        Gönderen
                      </th>
                      <th className="text-left px-4 py-3 text-[12px] font-medium uppercase tracking-wider text-[var(--warm-grey)]">
                        Konu
                      </th>
                      <th className="text-left px-4 py-3 text-[12px] font-medium uppercase tracking-wider text-[var(--warm-grey)]">
                        Mesaj
                      </th>
                      <th className="text-left px-4 py-3 text-[12px] font-medium uppercase tracking-wider text-[var(--warm-grey)]">
                        Tarih
                      </th>
                      <th className="text-left px-4 py-3 text-[12px] font-medium uppercase tracking-wider text-[var(--warm-grey)]">
                        Durum
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {contactsData?.items.map((contact) => (
                      <tr
                        key={contact.id}
                        className={`border-t border-[var(--parchment)] transition-colors ${
                          !contact.isRead ? "bg-blue-50/30" : ""
                        }`}
                      >
                        <td className="px-4 py-3">
                          <p className="text-[14px] font-medium text-[var(--deep-ink)]">
                            {contact.name}
                          </p>
                          <p className="text-[12px] text-[var(--warm-grey)]">
                            {contact.email}
                          </p>
                        </td>
                        <td className="px-4 py-3 text-[14px] text-[var(--deep-ink)]">
                          {contact.subject}
                        </td>
                        <td className="px-4 py-3 text-[14px] text-[var(--warm-grey)] max-w-[300px] truncate">
                          {contact.message}
                        </td>
                        <td className="px-4 py-3 text-[14px] text-[var(--warm-grey)]">
                          {new Date(contact.createdAt).toLocaleDateString("tr-TR")}
                        </td>
                        <td className="px-4 py-3">
                          {!contact.isRead ? (
                            <button
                              onClick={() =>
                                markContactRead.mutate({ id: contact.id })
                              }
                              className="text-[11px] font-medium bg-blue-100 text-blue-700 px-2.5 py-1 rounded-full hover:bg-blue-200 transition-colors"
                            >
                              Okundu İşaretle
                            </button>
                          ) : (
                            <span className="text-[11px] font-medium bg-[var(--forest-light)] text-[var(--forest)] px-2.5 py-1 rounded-full">
                              Okundu
                            </span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Product Modal */}
      {showProductModal && (
        <div className="fixed inset-0 z-[70] bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-[600px] w-full max-h-[90vh] overflow-y-auto p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="font-heading text-[22px] text-[var(--deep-ink)]">
                {editingProduct ? "Ürün Düzenle" : "Yeni Ürün"}
              </h2>
              <button
                onClick={() => {
                  setShowProductModal(false);
                  setEditingProduct(null);
                }}
                className="p-2 hover:bg-[var(--soft-cream)] rounded-lg"
              >
                <X size={20} />
              </button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="text-[13px] font-medium text-[var(--deep-ink)] mb-1.5 block">
                  Ürün Adı *
                </label>
                <input
                  type="text"
                  value={productForm.name}
                  onChange={(e) => setProductForm({ ...productForm, name: e.target.value })}
                  className="w-full h-10 px-4 rounded-lg border border-[var(--light-warm-grey)] text-[14px] focus:outline-none focus:ring-2 focus:ring-[var(--accent-gold)]"
                />
              </div>
              <div>
                <label className="text-[13px] font-medium text-[var(--deep-ink)] mb-1.5 block">
                  Slug *
                </label>
                <input
                  type="text"
                  value={productForm.slug}
                  onChange={(e) => setProductForm({ ...productForm, slug: e.target.value })}
                  className="w-full h-10 px-4 rounded-lg border border-[var(--light-warm-grey)] text-[14px] focus:outline-none focus:ring-2 focus:ring-[var(--accent-gold)]"
                />
              </div>
              <div>
                <label className="text-[13px] font-medium text-[var(--deep-ink)] mb-1.5 block">
                  Kısa Açıklama
                </label>
                <input
                  type="text"
                  value={productForm.shortDescription}
                  onChange={(e) => setProductForm({ ...productForm, shortDescription: e.target.value })}
                  className="w-full h-10 px-4 rounded-lg border border-[var(--light-warm-grey)] text-[14px] focus:outline-none focus:ring-2 focus:ring-[var(--accent-gold)]"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-[13px] font-medium text-[var(--deep-ink)] mb-1.5 block">
                    Kategori ID *
                  </label>
                  <input
                    type="number"
                    value={productForm.categoryId}
                    onChange={(e) => setProductForm({ ...productForm, categoryId: Number(e.target.value) })}
                    className="w-full h-10 px-4 rounded-lg border border-[var(--light-warm-grey)] text-[14px] focus:outline-none focus:ring-2 focus:ring-[var(--accent-gold)]"
                  />
                </div>
                <div>
                  <label className="text-[13px] font-medium text-[var(--deep-ink)] mb-1.5 block">
                    Stok *
                  </label>
                  <input
                    type="number"
                    value={productForm.stock}
                    onChange={(e) => setProductForm({ ...productForm, stock: e.target.value })}
                    className="w-full h-10 px-4 rounded-lg border border-[var(--light-warm-grey)] text-[14px] focus:outline-none focus:ring-2 focus:ring-[var(--accent-gold)]"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-[13px] font-medium text-[var(--deep-ink)] mb-1.5 block">
                    Fiyat *
                  </label>
                  <input
                    type="text"
                    value={productForm.price}
                    onChange={(e) => setProductForm({ ...productForm, price: e.target.value })}
                    className="w-full h-10 px-4 rounded-lg border border-[var(--light-warm-grey)] text-[14px] focus:outline-none focus:ring-2 focus:ring-[var(--accent-gold)]"
                  />
                </div>
                <div>
                  <label className="text-[13px] font-medium text-[var(--deep-ink)] mb-1.5 block">
                    Indirimli Fiyat
                  </label>
                  <input
                    type="text"
                    value={productForm.originalPrice}
                    onChange={(e) => setProductForm({ ...productForm, originalPrice: e.target.value })}
                    className="w-full h-10 px-4 rounded-lg border border-[var(--light-warm-grey)] text-[14px] focus:outline-none focus:ring-2 focus:ring-[var(--accent-gold)]"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-[13px] font-medium text-[var(--deep-ink)] mb-1.5 block">
                    Yazar
                  </label>
                  <input
                    type="text"
                    value={productForm.author}
                    onChange={(e) => setProductForm({ ...productForm, author: e.target.value })}
                    className="w-full h-10 px-4 rounded-lg border border-[var(--light-warm-grey)] text-[14px] focus:outline-none focus:ring-2 focus:ring-[var(--accent-gold)]"
                  />
                </div>
                <div>
                  <label className="text-[13px] font-medium text-[var(--deep-ink)] mb-1.5 block">
                    Yayın Evi
                  </label>
                  <input
                    type="text"
                    value={productForm.publisher}
                    onChange={(e) => setProductForm({ ...productForm, publisher: e.target.value })}
                    className="w-full h-10 px-4 rounded-lg border border-[var(--light-warm-grey)] text-[14px] focus:outline-none focus:ring-2 focus:ring-[var(--accent-gold)]"
                  />
                </div>
              </div>
              <button
                onClick={handleSaveProduct}
                disabled={saveProduct.isPending}
                className="w-full h-12 bg-[var(--accent-gold)] hover:bg-[var(--accent-gold-dark)] text-white font-medium rounded-full transition-colors disabled:opacity-60 mt-4"
              >
                {saveProduct.isPending ? "Kaydediliyor..." : editingProduct ? "Güncelle" : "Kaydet"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
