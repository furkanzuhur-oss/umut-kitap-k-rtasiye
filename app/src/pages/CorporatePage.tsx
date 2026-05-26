import { BookOpen, Target, Users, Truck, Shield } from "lucide-react";

export default function CorporatePage() {
  return (
    <div>
      {/* Header */}
      <section className="bg-[var(--parchment)] pt-20 pb-12">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 text-center">
          <h1 className="font-display text-[42px] sm:text-[48px] text-[var(--deep-ink)] mb-3">
            Hakkımızda
          </h1>
          <p className="text-[18px] text-[var(--warm-grey)] max-w-[560px] mx-auto">
            1995'ten beri okurlarımıza ve öğrencilerimize hizmet veriyoruz.
          </p>
        </div>
      </section>

      {/* Our Story */}
      <section className="max-w-[1200px] mx-auto px-4 sm:px-6 py-16">
        <div className="flex flex-col lg:flex-row gap-10 items-center">
          <div className="lg:w-[45%]">
            <div className="aspect-video rounded-[12px] overflow-hidden bg-[var(--soft-cream)]">
              <img
                src="/cat-books.jpg"
              alt="Umut Kitap Kirtasiye"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
        <div className="lg:w-[55%]">
          <h2 className="font-heading text-[36px] text-[var(--deep-ink)] mb-6">
            1995'ten Beri Hikayelerinize Eşlik Ediyoruz
          </h2>
          <div className="space-y-4 text-[16px] text-[var(--deep-ink)] leading-relaxed">
            <p>
              Umut Kitap Kırtasiye, Kadıköy'ün kalbinde, "her eve bir kitap"
              vizyonuyla küçük bir kitapçı dükkanı olarak yola çıktı. Yıllar
              içinde büyüyen bu yolculuk, bugün İstanbul'un en sevilen kitap
              kırtasiyelerinden biri olmamızı sağladı.
            </p>
            <p>
              Geniş ürün yelpazemizle okuma kültürünü yaymak ve öğrencilere
              en iyi kaynakları sunmak misyonuyla çalışmaya devam ediyoruz.
              Türk ve dünya edebiyatından klasiklerden çağdaş eserlere, sınav
              hazırlık kaynaklarından kaliteli kırtasiye malzemelerine kadar
              her ihtiyaca cevap veriyoruz.
            </p>
            <p>
              Müşteri memnuniyetini her zaman ön planda tutarak, güvenilir
              hizmet anlayışımızı sürdürüyoruz. Her yaş grubundan okura hitap
              eden seçkimizle, kitaplarla dolu bir dünya yaratmayı hedefliyoruz.
            </p>
          </div>
        </div>
      </div>
    </section>

    {/* Vision & Mission */}
    <section className="bg-[var(--soft-cream)] py-16">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
        <div className="grid md:grid-cols-2 gap-6">
          <div className="bg-white rounded-xl p-8">
            <BookOpen
              size={32}
              className="text-[var(--accent-gold)] mb-4"
            />
            <h2 className="font-heading text-[28px] text-[var(--deep-ink)] mb-3">
              Vizyonumuz
            </h2>
            <p className="text-[16px] text-[var(--warm-grey)] leading-relaxed">
              Türkiye'nin en güvenilir ve sevilen kitap kırtasiye zinciri
              olmak, okuma ve öğrenme tutkusunu her yaşta insana aşılamak.
              Teknolojiyi geleneksel kitapçı kültürüyle birleştirerek, modern
              ama samimi bir alışveriş deneyimi sunmak.
            </p>
          </div>
          <div className="bg-white rounded-xl p-8">
            <Target size={32} className="text-[var(--accent-gold)] mb-4" />
            <h2 className="font-heading text-[28px] text-[var(--deep-ink)] mb-3">
              Misyonumuz
            </h2>
            <p className="text-[16px] text-[var(--warm-grey)] leading-relaxed">
              Müşterilerimize en kaliteli ürünleri, en iyi hizmetle ve en uygun
              fiyatlarla sunmak; öğrencilerin başarısına ve okurların
              hikayelerine katkıda bulunmak. Her bireyin okuma ve öğrenme
              yolculuğunda güvenilir bir dost olmak.
            </p>
          </div>
        </div>
      </div>
    </section>

    {/* Values */}
    <section className="max-w-[1200px] mx-auto px-4 sm:px-6 py-16">
      <h2 className="font-heading text-[28px] text-[var(--deep-ink)] text-center mb-10">
        Değerlerimiz
      </h2>
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          {
            icon: Users,
            title: "Müşteri Memnuniyeti",
            desc: "Her müşterimiz özeldir. Birebir ilgi ve çözüm odaklı hizmet anlayışı.",
          },
          {
            icon: BookOpen,
            title: "Geniş Ürün Yelpazesi",
            desc: "Binlerce tinden arasından ihtiyacınıza en uygununu bulun.",
          },
          {
            icon: Truck,
            title: "Hızlı Teslimat",
            desc: "Siparişleriniz aynı gün kargoya verilir. 500 TL üzeri ücretsiz kargo.",
          },
          {
            icon: Shield,
            title: "Güvenli Alışveriş",
            desc: "SSL şifreleme ile %100 güvenli ödeme. 14 gün iade garantisi.",
          },
        ].map((value) => (
          <div
            key={value.title}
            className="bg-white rounded-xl border border-[var(--parchment)] p-6 text-center"
          >
            <value.icon
              size={32}
              className="text-[var(--forest)] mx-auto mb-4"
            />
            <h3 className="font-heading text-[18px] text-[var(--deep-ink)] mb-2">
              {value.title}
            </h3>
            <p className="text-[14px] text-[var(--warm-grey)]">{value.desc}</p>
          </div>
        ))}
      </div>
    </section>
    </div>
  );
}
