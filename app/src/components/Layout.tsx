import { useState, useEffect, useRef } from "react";
import { Link, useLocation, useNavigate } from "react-router";
import { useAuth } from "@/hooks/useAuth";
import { useCart } from "@/providers/cart";
import {
  Search,
  ShoppingCart,
  User,
  Menu,
  X,
  BookOpen,
  PenTool,
  FileText,
  Gift,
  Home,
  Phone,
  Building2,
  LayoutDashboard,
  LogOut,
  ChevronDown,
} from "lucide-react";

const navLinks = [
  { label: "Anasayfa", path: "/", icon: Home },
  { label: "Okuma Kitapları", path: "/kategori/okuma-kitaplari", icon: BookOpen },
  { label: "Kırtasiye", path: "/kategori/kirtasiye", icon: PenTool },
  { label: "Test Kitapları", path: "/kategori/test-kitaplari", icon: FileText },
  { label: "Hediyelik", path: "/kategori/hediyelik", icon: Gift },
  { label: "İletişim", path: "/iletisim", icon: Phone },
  { label: "Kurumsal", path: "/kurumsal", icon: Building2 },
];

export default function Layout({ children }: { children: React.ReactNode }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [accountOpen, setAccountOpen] = useState(false);
  const { user, isAdmin, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const accountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (accountRef.current && !accountRef.current.contains(e.target as Node)) {
        setAccountOpen(false);
      }
    }
    if (accountOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [accountOpen]);

  // Guest cart (localStorage) + DB cart birleşimi
  const { itemCount: localCartCount } = useCart();
  const cartCount = localCartCount;

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/arama?q=${encodeURIComponent(searchQuery.trim())}`);
      setSearchOpen(false);
      setSearchQuery("");
    }
  };

  return (
    <div className="min-h-screen bg-[var(--cream)]">
      {/* Free Shipping Banner */}
      <div className="fixed top-0 left-0 right-0 z-[51] h-9 flex items-center justify-center bg-[var(--forest)] text-white text-[12px] font-body tracking-[0.02em] px-4">
        <span>🚚 <strong>500₺</strong> üzeri siparişlerde ücretsiz kargo — Türkiye'nin her yerine teslimat</span>
      </div>

      {/* Navigation */}
      <nav className="fixed top-9 left-0 right-0 z-50 bg-[var(--cream)]/92 backdrop-blur-xl border-b border-[rgba(44,36,32,0.06)]">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
          <div className="flex items-center justify-between h-[72px]">
            {/* Logo */}
            <Link to="/" className="flex flex-col items-start">
              <span className="font-display text-[28px] leading-tight text-[var(--deep-ink)] tracking-tight">
                UMUT
              </span>
              <span className="text-[11px] font-body font-medium text-[var(--light-warm-grey)] tracking-[0.08em] -mt-1">
                kitap kırtasiye
              </span>
            </Link>

            {/* Desktop Nav */}
            <div className="hidden lg:flex items-center gap-1">
              {navLinks.map((link) => {
                const isActive = location.pathname === link.path;
                return (
                  <Link
                    key={link.path}
                    to={link.path}
                    className={`relative px-3 py-2 text-[14px] font-body font-medium transition-colors duration-200 ${
                      isActive
                        ? "text-[var(--deep-ink)]"
                        : "text-[var(--warm-grey)] hover:text-[var(--deep-ink)]"
                    }`}
                  >
                    {link.label}
                    {isActive && (
                      <span className="absolute bottom-0 left-3 right-3 h-[2px] bg-[var(--accent-gold)] rounded-full" />
                    )}
                  </Link>
                );
              })}
            </div>

            {/* Right Actions */}
            <div className="flex items-center gap-2">
              <button
                onClick={() => setSearchOpen(true)}
                className="p-2 text-[var(--warm-grey)] hover:text-[var(--deep-ink)] transition-colors"
              >
                <Search size={20} />
              </button>

              <Link
                to="/sepet"
                className="relative p-2 text-[var(--warm-grey)] hover:text-[var(--deep-ink)] transition-colors"
              >
                <ShoppingCart size={22} />
                {cartCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 w-5 h-5 bg-[var(--accent-gold)] text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                    {cartCount}
                  </span>
                )}
              </Link>

              {user ? (
                <div className="relative" ref={accountRef}>
                  <button
                    onClick={() => setAccountOpen(!accountOpen)}
                    className="flex items-center gap-1 p-2 text-[var(--warm-grey)] hover:text-[var(--deep-ink)] transition-colors"
                  >
                    <div className="w-7 h-7 rounded-full bg-[var(--accent-gold)] text-white text-[12px] font-bold flex items-center justify-center">
                      {(user.name ?? "U").charAt(0).toUpperCase()}
                    </div>
                    <ChevronDown size={14} />
                  </button>
                  {accountOpen && (
                    <div className="absolute right-0 top-full mt-1 w-48 bg-white rounded-xl shadow-lg border border-[var(--parchment)] py-2 z-50">
                      <Link
                        to="/profil"
                        className="flex items-center gap-2 px-4 py-2 text-sm text-[var(--deep-ink)] hover:bg-[var(--soft-cream)]"
                        onClick={() => setAccountOpen(false)}
                      >
                        <User size={16} /> Profilim
                      </Link>
                      {isAdmin && (
                        <Link
                          to="/yonetim"
                          className="flex items-center gap-2 px-4 py-2 text-sm text-[var(--deep-ink)] hover:bg-[var(--soft-cream)]"
                          onClick={() => setAccountOpen(false)}
                        >
                          <LayoutDashboard size={16} /> Yönetim Paneli
                        </Link>
                      )}
                      <button
                        onClick={() => {
                          logout();
                          setAccountOpen(false);
                        }}
                        className="flex items-center gap-2 px-4 py-2 text-sm text-[var(--terracotta)] hover:bg-[var(--soft-cream)] w-full text-left"
                      >
                        <LogOut size={16} /> Çıkış Yap
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <Link
                  to="/login"
                  className="p-2 text-[var(--warm-grey)] hover:text-[var(--deep-ink)] transition-colors"
                >
                  <User size={20} />
                </Link>
              )}

              {/* Mobile menu button */}
              <button
                onClick={() => setMobileOpen(true)}
                className="lg:hidden p-2 text-[var(--warm-grey)] hover:text-[var(--deep-ink)]"
              >
                <Menu size={20} />
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Mobile Menu Overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 z-[60] bg-[var(--cream)] animate-fade-in">
          <div className="flex flex-col h-full p-6">
            <div className="flex justify-between items-center mb-8">
              <span className="font-display text-[28px] text-[var(--deep-ink)]">
                UMUT
              </span>
              <button
                onClick={() => setMobileOpen(false)}
                className="p-2 text-[var(--warm-grey)]"
              >
                <X size={24} />
              </button>
            </div>
            <div className="flex flex-col gap-4">
              {navLinks.map((link, i) => (
                <Link
                  key={link.path}
                  to={link.path}
                  onClick={() => setMobileOpen(false)}
                  className="text-[22px] font-heading font-medium text-[var(--deep-ink)] py-2 border-b border-[var(--parchment)]"
                  style={{ animationDelay: `${i * 50}ms` }}
                >
                  {link.label}
                </Link>
              ))}
              {user && isAdmin && (
                <Link
                  to="/yonetim"
                  onClick={() => setMobileOpen(false)}
                  className="text-[22px] font-heading font-medium text-[var(--accent-gold)] py-2 border-b border-[var(--parchment)]"
                >
                  Yönetim Paneli
                </Link>
              )}
              {!user && (
                <Link
                  to="/login"
                  onClick={() => setMobileOpen(false)}
                  className="text-[22px] font-heading font-medium text-[var(--deep-ink)] py-2"
                >
                  Giriş Yap
                </Link>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Search Overlay */}
      {searchOpen && (
        <div className="fixed inset-0 z-[60] bg-[rgba(251,246,238,0.97)] flex items-start justify-center pt-[15vh] animate-fade-in">
          <button
            onClick={() => setSearchOpen(false)}
            className="absolute top-6 right-6 p-2 text-[var(--warm-grey)] hover:text-[var(--deep-ink)]"
          >
            <X size={28} />
          </button>
          <form onSubmit={handleSearch} className="w-full max-w-2xl px-6">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Kitap, yazar veya kategori ara..."
              autoFocus
              className="w-full h-14 px-6 rounded-full border-2 border-[var(--accent-gold)] bg-white text-lg font-body text-[var(--deep-ink)] placeholder:text-[var(--light-warm-grey)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-gold)]/30"
            />
            <p className="text-center text-sm text-[var(--warm-grey)] mt-4">
              Aramak istediğiniz kelimeyi yazın ve Enter'a basın
            </p>
          </form>
        </div>
      )}

      {/* Main Content */}
      <main className="pt-[108px]">{children}</main>

      {/* Footer */}
      <footer className="bg-[var(--deep-ink)] text-white mt-16">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 pt-16 pb-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-12">
            {/* Column 1 - Brand */}
            <div>
              <div className="mb-4">
                <span className="font-display text-[28px] text-white">UMUT</span>
                <span className="block text-[11px] text-[var(--light-warm-grey)] tracking-[0.08em]">
                  kitap kırtasiye
                </span>
              </div>
              <p className="text-[14px] text-[var(--warm-grey)] leading-relaxed">
                1995'ten beri Türk okurlarına ve öğrencilerine hizmet veren aile işletmemiz.
              </p>
            </div>

            {/* Column 2 - Categories */}
            <div>
              <h4 className="text-[12px] font-body font-medium uppercase tracking-[0.08em] text-white mb-4">
                Kategoriler
              </h4>
              <div className="flex flex-col gap-2">
                {[
                  { label: "Okuma Kitapları", path: "/kategori/okuma-kitaplari" },
                  { label: "Kırtasiye Malzemeleri", path: "/kategori/kirtasiye" },
                  { label: "Test Kitapları", path: "/kategori/test-kitaplari" },
                  { label: "Hediyelik Eşyalar", path: "/kategori/hediyelik" },
                ].map((link) => (
                  <Link
                    key={link.path}
                    to={link.path}
                    className="text-[14px] text-[var(--warm-grey)] hover:text-white transition-colors duration-150"
                  >
                    {link.label}
                  </Link>
                ))}
              </div>
            </div>

            {/* Column 3 - Corporate */}
            <div>
              <h4 className="text-[12px] font-body font-medium uppercase tracking-[0.08em] text-white mb-4">
                Kurumsal
              </h4>
              <div className="flex flex-col gap-2">
                {[
                  { label: "Hakkımızda", path: "/kurumsal" },
                  { label: "Vizyon ve Misyon", path: "/kurumsal" },
                  { label: "İletişim", path: "/iletisim" },
                ].map((link) => (
                  <Link
                    key={link.label}
                    to={link.path}
                    className="text-[14px] text-[var(--warm-grey)] hover:text-white transition-colors duration-150"
                  >
                    {link.label}
                  </Link>
                ))}
              </div>
            </div>

            {/* Column 4 - Contact */}
            <div>
              <h4 className="text-[12px] font-body font-medium uppercase tracking-[0.08em] text-white mb-4">
                İletişim
              </h4>
              <div className="flex flex-col gap-2 text-[14px] text-[var(--warm-grey)]">
                <p>Kadıköy, İstanbul</p>
                <p>iletisim@umutkitap.com</p>
              </div>
              <div className="flex gap-3 mt-4">
                <a href="https://instagram.com" target="_blank" rel="noopener noreferrer" className="text-[14px] text-[var(--warm-grey)] hover:text-[var(--accent-gold)] transition-colors">
                  Instagram
                </a>
                <a href="https://facebook.com" target="_blank" rel="noopener noreferrer" className="text-[14px] text-[var(--warm-grey)] hover:text-[var(--accent-gold)] transition-colors">
                  Facebook
                </a>
                <a href="https://twitter.com" target="_blank" rel="noopener noreferrer" className="text-[14px] text-[var(--warm-grey)] hover:text-[var(--accent-gold)] transition-colors">
                  Twitter
                </a>
              </div>
            </div>
          </div>

          {/* Bottom bar */}
          <div className="mt-12 pt-6 border-t border-white/10 flex flex-col sm:flex-row justify-between items-center gap-4">
            <p className="text-[12px] text-[var(--light-warm-grey)] tracking-[0.02em]">
              2026 Umut Kitap Kırtasiye. Tüm hakları saklıdır.
            </p>
            <div className="flex gap-4 text-[12px] text-[var(--light-warm-grey)]">
              <Link to="/yasal" className="hover:text-white transition-colors">
                Gizlilik Politikası
              </Link>
              <Link to="/yasal" className="hover:text-white transition-colors">
                Mesafeli Satış Sözleşmesi
              </Link>
              <Link to="/yasal" className="hover:text-white transition-colors">
                İade Şartları
              </Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
