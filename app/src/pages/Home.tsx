import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router";
import { trpc } from "@/providers/trpc";
import { useAuth } from "@/hooks/useAuth";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Star,
  ShoppingCart,
} from "lucide-react";
import Marquee from "react-fast-marquee";
import { getProductImage } from "@/lib/product-utils";

const heroSlides = [
  {
    label: "YENI SEZON",
    title: "Kitaplarla Dolu Bir Dünya",
    subtitle: "Yeni yayınlanan binlerce kitabı keşfedin.",
    cta: "Keşfet",
    image: "/hero-1.jpg",
    link: "/kategori/okuma-kitaplari",
  },
  {
    label: "KAMPANYA",
    title: "Yüzde 25'e Varan İndirimler",
    subtitle: "Bu ay seçili yayın evlerinde özel fiyatlar.",
    cta: "Alışverişe Başla",
    image: "/hero-2.jpg",
    link: "/kategori/okuma-kitaplari",
  },
  {
    label: "ÖNE ÇIKAN",
    title: "En Çok Satan Kitaplar",
    subtitle: "Okurlarımızın en beğendiği kitaplar sizi bekliyor.",
    cta: "İncele",
    image: "/hero-3.jpg",
    link: "/kategori/okuma-kitaplari",
  },
];

const categoryCards = [
  {
    name: "Okuma Kitapları",
    desc: "Roman, şiir, klasikler",
    image: "/cat-books.jpg",
    slug: "okuma-kitaplari",
  },
  {
    name: "Kırtasiye Malzemeleri",
    desc: "Kalem, defter, ekipman",
    image: "/cat-stationery.jpg",
    slug: "kirtasiye",
  },
  {
    name: "Test Kitapları",
    desc: "TYT, AYT, LGS, KPSS",
    image: "/cat-test.jpg",
    slug: "test-kitaplari",
  },
  {
    name: "Hediyelik Eşyalar",
    desc: "Dekor, aksesuar, hediye",
    image: "/cat-gifts.jpg",
    slug: "hediyelik",
  },
];

const publishers = [
  "Can Yayınları",
  "İletişim",
  "Everest",
  "Pegasus",
  "Remzi",
  "Doğan Kitap",
  "Kronik",
  "Metis",
  "Sel",
  "Yapı Kredi",
  "Türkiye İş Bankası",
  "Panama",
];

export default function Home() {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [email, setEmail] = useState("");
  const { user } = useAuth();
  const navigate = useNavigate();

  const { data: featuredProducts } = trpc.product.list.useQuery({
    isFeatured: true,
    limit: 8,
  });
  const { data: newProducts } = trpc.product.list.useQuery({
    isNew: true,
    limit: 6,
  });

  const utils = trpc.useUtils();
  const addToCart = trpc.cart.add.useMutation({
    onSuccess: () => utils.cart.get.invalidate(),
  });

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % heroSlides.length);
    }, 6000);
    return () => clearInterval(timer);
  }, []);

  const formatPrice = (price: string | number) => {
    return new Intl.NumberFormat("tr-TR", {
      style: "currency",
      currency: "TRY",
    }).format(Number(price || 0));
  };

  return (
    <div>
      {/* Hero Carousel */}
      <section className="relative w-full h-[55vh] min-h-[380px] max-h-[520px] overflow-hidden">
        {heroSlides.map((slide, index) => (
          <div
            key={index}
            className={`absolute inset-0 transition-opacity duration-700 ${
              index === currentSlide ? "opacity-100" : "opacity-0 pointer-events-none"
            }`}
          >
            {/* Mobile background image */}
            <div className="absolute inset-0 md:hidden">
              <img
                src={slide.image}
                alt=""
                className="w-full h-full object-cover opacity-15"
              />
            </div>
            <div className="flex h-full relative">
              <div className="w-full md:w-[55%] flex flex-col justify-center px-6 sm:px-12 lg:px-16 py-12">
                <span className="text-[11px] font-body font-medium uppercase tracking-[0.12em] text-[var(--accent-gold)] mb-4">
                  {slide.label}
                </span>
                <h1 className="font-display text-[42px] sm:text-[56px] lg:text-[64px] leading-[1.05] tracking-tight text-[var(--deep-ink)] mb-4">
                  {slide.title}
                </h1>
                <p className="text-[16px] sm:text-[18px] text-[var(--warm-grey)] max-w-[440px] mb-8 leading-relaxed">
                  {slide.subtitle}
                </p>
                <Link
                  to={slide.link}
                  className="inline-flex items-center gap-2 bg-[var(--accent-gold)] hover:bg-[var(--accent-gold-dark)] text-white font-body font-medium text-[14px] px-8 py-3.5 rounded-full w-fit transition-all duration-200 hover:scale-[1.02]"
                >
                  {slide.cta} <ArrowRight size={16} />
                </Link>
              </div>
              <div className="hidden md:block w-[45%] h-full">
                <img
                  src={slide.image}
                  alt={slide.title}
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>
        ))}

        {/* Carousel Arrows */}
        <button
          onClick={() => setCurrentSlide((prev) => (prev - 1 + heroSlides.length) % heroSlides.length)}
          className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/80 hover:bg-white flex items-center justify-center text-[var(--deep-ink)] transition-colors z-10 shadow-sm"
        >
          <ChevronLeft size={20} />
        </button>
        <button
          onClick={() => setCurrentSlide((prev) => (prev + 1) % heroSlides.length)}
          className="absolute right-4 md:right-[calc(45%+1rem)] top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/80 hover:bg-white flex items-center justify-center text-[var(--deep-ink)] transition-colors z-10 shadow-sm"
        >
          <ChevronRight size={20} />
        </button>

        {/* Slide Indicators */}
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-2">
          {heroSlides.map((_, index) => (
            <button
              key={index}
              onClick={() => setCurrentSlide(index)}
              className={`w-2 h-2 rounded-full transition-colors ${
                index === currentSlide
                  ? "bg-[var(--accent-gold)]"
                  : "bg-[var(--light-warm-grey)]"
              }`}
            />
          ))}
        </div>
      </section>

      {/* Category Cards */}
      <section className="max-w-[1200px] mx-auto px-4 sm:px-6 py-16 lg:py-20">
        <h2 className="font-heading text-[28px] text-[var(--deep-ink)] text-center mb-10">
          Kategoriler
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {categoryCards.map((cat) => (
            <Link
              key={cat.slug}
              to={`/kategori/${cat.slug}`}
              className="group relative aspect-[4/3] rounded-[20px] overflow-hidden"
            >
              <img
                src={cat.image}
                alt={cat.name}
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[rgba(44,36,32,0.65)] via-transparent to-transparent" />
              <div className="absolute bottom-0 left-0 p-6">
                <h3 className="font-heading text-[22px] font-medium text-white">
                  {cat.name}
                </h3>
                <p className="text-[12px] text-white/80 font-body tracking-[0.02em]">
                  {cat.desc}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Campaign Banner */}
      <section className="bg-[var(--parchment)] py-16 lg:py-20">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
          <div className="flex flex-col lg:flex-row gap-10">
            <div className="lg:w-[60%]">
              <h2 className="font-heading text-[36px] text-[var(--deep-ink)] mb-4">
                Bu Ayın Kampanyaları
              </h2>
              <p className="text-[16px] text-[var(--warm-grey)] leading-relaxed">
                Seçili yayın evlerinde yüzde 25'e varan indirimler, sınav
                hazırlık setlerinde özel fiyatlar, ve hediyelik eşyalarda 2 al 1
                öde fırsatları sizi bekliyor.
              </p>
            </div>
            <div className="lg:w-[40%] flex flex-col gap-4">
              <div className="bg-[var(--soft-cream)] rounded-xl p-6 shadow-sm">
                <span className="inline-block text-[11px] font-body font-medium uppercase tracking-[0.08em] bg-[var(--accent-gold-light)] text-[var(--deep-ink)] px-3 py-1 rounded mb-3">
                  İNDİRİM
                </span>
                <h3 className="font-heading text-[22px] text-[var(--deep-ink)] mb-2">
                  Yayın Evi İndirimleri
                </h3>
                <Link
                  to="/kategori/okuma-kitaplari"
                  className="text-[14px] text-[var(--accent-gold)] font-medium flex items-center gap-1 hover:underline"
                >
                  Detaylar <ArrowRight size={14} />
                </Link>
              </div>
              <div className="bg-[var(--soft-cream)] rounded-xl p-6 shadow-sm">
                <span className="inline-block text-[11px] font-body font-medium uppercase tracking-[0.08em] bg-[var(--accent-gold-light)] text-[var(--deep-ink)] px-3 py-1 rounded mb-3">
                  KAMPANYA
                </span>
                <h3 className="font-heading text-[22px] text-[var(--deep-ink)] mb-2">
                  Sınav Setleri
                </h3>
                <Link
                  to="/kategori/test-kitaplari"
                  className="text-[14px] text-[var(--accent-gold)] font-medium flex items-center gap-1 hover:underline"
                >
                  Detaylar <ArrowRight size={14} />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="max-w-[1200px] mx-auto px-4 sm:px-6 py-16 lg:py-20">
        <div className="flex justify-between items-center mb-10">
          <h2 className="font-heading text-[36px] text-[var(--deep-ink)]">
            Öne Çıkan Ürünler
          </h2>
          <Link
            to="/kategori/okuma-kitaplari"
            className="text-[14px] text-[var(--accent-gold)] font-medium flex items-center gap-1 hover:underline"
          >
            Tümünü Gör <ArrowRight size={14} />
          </Link>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-6">
          {featuredProducts?.items.map((product) => (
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
                <Link to={`/kategori/okuma-kitaplari`}>
                  <span className="text-[11px] font-body font-medium uppercase tracking-[0.08em] text-[var(--accent-gold)]">
                    {product.author ?? "Kitap"}
                  </span>
                </Link>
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
                <div className="flex gap-2">
                  <Link
                    to={`/urun/${product.slug}`}
                    className="hidden sm:flex flex-1 py-2.5 text-[13px] font-body font-medium border border-[var(--parchment)] text-[var(--deep-ink)] rounded-lg hover:bg-[var(--soft-cream)] transition-colors duration-200 items-center justify-center gap-2"
                  >
                    İncele
                  </Link>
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
                    className="flex-1 sm:flex-none py-2.5 text-[13px] font-body font-medium bg-[var(--accent-gold)] hover:bg-[var(--accent-gold-dark)] text-white rounded-lg transition-colors duration-200 flex items-center justify-center gap-2"
                  >
                    <ShoppingCart size={14} />
                    <span className="hidden sm:inline">Sepete Ekle</span>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Brand Ticker */}
      <section className="bg-[var(--soft-cream)] border-y border-[var(--parchment)] py-6">
        <Marquee speed={40} gradient={false}>
          {publishers.map((pub, i) => (
            <span
              key={i}
              className="font-heading text-[20px] text-[var(--light-warm-grey)] mx-8"
            >
              {pub}
            </span>
          ))}
        </Marquee>
      </section>

      {/* New Arrivals */}
      <section className="max-w-[1200px] mx-auto px-4 sm:px-6 py-16 lg:py-20">
        <div className="flex items-center gap-2 mb-10">
          <span className="w-2 h-2 rounded-full bg-[var(--forest)]" />
          <h2 className="font-heading text-[36px] text-[var(--deep-ink)]">
            Yeni Gelenler
          </h2>
        </div>
        <div className="flex gap-4 overflow-x-auto snap-x snap-mandatory scrollbar-hide pb-4">
          {newProducts?.items.map((product) => (
            <div
              key={product.id}
              className="group flex-shrink-0 w-[260px] snap-start bg-white rounded-xl border border-[var(--parchment)] overflow-hidden transition-all duration-300 hover:-translate-y-1 hover:shadow-lg"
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
                <span className="absolute top-3 left-3 text-[10px] font-body font-medium bg-[var(--forest-light)] text-[var(--forest)] px-2 py-0.5 rounded-full">
                  YENI
                </span>
              </Link>
              <div className="p-4">
                <Link to={`/urun/${product.slug}`}>
                  <h3 className="font-heading text-[16px] font-medium text-[var(--deep-ink)] line-clamp-2 mb-1">
                    {product.name}
                  </h3>
                </Link>
                <span className="text-[14px] font-body font-semibold text-[var(--deep-ink)]">
                  {formatPrice(product.price)}
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Newsletter */}
      <section className="max-w-[1200px] mx-auto px-4 sm:px-6 mb-16">
        <div className="bg-[var(--deep-ink)] rounded-[20px] px-8 py-16 lg:py-20 text-center">
          <div className="max-w-[500px] mx-auto">
            <h2 className="font-heading text-[28px] text-white mb-3">
              Yeni Çıkanlardan Haberdar Olun
            </h2>
            <p className="text-[14px] text-[var(--light-warm-grey)] mb-8">
              En yeni kitaplar, özel indirimler ve etkinlikler için e-posta
              listemize katılın.
            </p>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                setEmail("");
              }}
              className="flex gap-2"
            >
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="E-posta adresiniz"
                className="flex-1 h-12 px-5 rounded-full bg-white text-[var(--deep-ink)] text-[14px] font-body placeholder:text-[var(--light-warm-grey)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-gold)]"
              />
              <button
                type="submit"
                className="h-12 px-7 rounded-full bg-[var(--accent-gold)] hover:bg-[var(--accent-gold-dark)] text-white text-[14px] font-body font-medium transition-colors"
              >
                Abone Ol
              </button>
            </form>
            <p className="text-[11px] text-[var(--light-warm-grey)]/60 mt-4 tracking-[0.02em]">
              E-posta adresinizi asla üçüncü taraflarla paylaşmayız.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
