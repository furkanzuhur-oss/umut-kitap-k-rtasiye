import { useState } from "react";

const sections = [
  {
    key: "privacy",
    title: "Gizlilik Politikası",
    content: `
      <h3 class="font-heading text-[18px] mb-3">1. Veri Sorumlusu</h3>
      <p class="mb-4">Umut Kitap Kırtasiye olarak, kişisel verilerinizin güvenliği bizim için önemlidir. Bu gizlilik politikası, hangi verileri topladığımızı, nasıl kullandığımızı ve haklarınızı açıklar.</p>
      
      <h3 class="font-heading text-[18px] mb-3">2. Toplanan Veriler</h3>
      <p class="mb-4">Ad, soyad, e-posta adresi, telefon numarası, adres bilgileri, sipariş geçmişi ve ödeme bilgileri gibi veriler toplanabilir.</p>
      
      <h3 class="font-heading text-[18px] mb-3">3. Veri Kullanım Amaçları</h3>
      <p class="mb-4">Verileriniz sipariş işlemleri, müşteri hizmetleri, kampanya bildirimleri ve yasal yükümlülükler için kullanılır.</p>
      
      <h3 class="font-heading text-[18px] mb-3">4. Haklarınız</h3>
      <p>KVKK kapsamında verilerinize erişme, düzeltme, silme ve işleme karşı itiraz etme haklarınız bulunmaktadır.</p>
    `,
  },
  {
    key: "distance",
    title: "Mesafeli Satış Sözleşmesi",
    content: `
      <h3 class="font-heading text-[18px] mb-3">1. Taraflar</h3>
      <p class="mb-4">Bu sözleşme, Umut Kitap Kırtasiye (Satıcı) ile internet sitesi üzerinden alışveriş yapan müşteri (Alıcı) arasında akdedilmiştir.</p>
      
      <h3 class="font-heading text-[18px] mb-3">2. Ürün Bilgileri</h3>
      <p class="mb-4">Satın alınan ürünlerin adı, fiyatı, özellikleri ve teslimat koşulları sipariş sırasında belirtilmektedir.</p>
      
      <h3 class="font-heading text-[18px] mb-3">3. Ödeme</h3>
      <p class="mb-4">Ödeme kredi kartı, havale/EFT veya kapıda ödeme şeklinde gerçekleştirilebilir.</p>
      
      <h3 class="font-heading text-[18px] mb-3">4. Teslimat</h3>
      <p>Ürünler, sipariş onayından sonra 2-5 iş günü içinde teslim edilir. 500 TL üzeri siparişlerde kargo ücretsizdir.</p>
    `,
  },
  {
    key: "return",
    title: "İade ve Değişim Şartları",
    content: `
      <h3 class="font-heading text-[18px] mb-3">1. Cayma Hakkı</h3>
      <p class="mb-4">Tüketici, ürünü teslim aldığı tarihten itibaren 14 gün içinde herhangi bir gerekçe göstermeden cayma hakkına sahiptir.</p>
      
      <h3 class="font-heading text-[18px] mb-3">2. İade Koşulları</h3>
      <p class="mb-4">İade edilecek ürünler kullanılmamış, ambalajı bozulmamış ve orijinal durumunda olmalıdır.</p>
      
      <h3 class="font-heading text-[18px] mb-3">3. İade Süreci</h3>
      <p class="mb-4">İade talebi müşteri hizmetleri üzerinden iletilmelidir. İade kargo ücreti 500 TL altı siparişlerde müşteriye aittir.</p>
      
      <h3 class="font-heading text-[18px] mb-3">4. Geri Ödeme</h3>
      <p>İade edilen ürün tarafımıza ulaştıktan sonra 14 gün içinde geri ödeme yapılır.</p>
    `,
  },
  {
    key: "kvkk",
    title: "KVKK Aydınlatma Metni",
    content: `
      <h3 class="font-heading text-[18px] mb-3">1. Aydınlatma Metni</h3>
      <p class="mb-4">6698 sayılı Kişisel Verilerin Korunması Kanunu (KVKK) uyarınca, kişisel verilerinizin işlenmesi hakkında sizi bilgilendirmek istiyoruz.</p>
      
      <h3 class="font-heading text-[18px] mb-3">2. İşlenen Veriler</h3>
      <p class="mb-4">Kimlik bilgileri, iletişim bilgileri, finansal bilgiler ve ticari faaliyet bilgileri işlenebilir.</p>
      
      <h3 class="font-heading text-[18px] mb-3">3. Haklarınız</h3>
      <p>KVKK'nın 11. maddesi uyarınca; kişisel verilerinizin işlenip işlenmediğini öğrenme, işlenmişse bilgi talep etme, işlenme amacını öğrenme gibi haklara sahipsiniz.</p>
    `,
  },
];

export default function LegalPage() {
  const [activeKey, setActiveKey] = useState("privacy");
  const activeSection = sections.find((s) => s.key === activeKey);

  return (
    <div>
      {/* Header */}
      <section className="bg-[var(--parchment)] pt-20 pb-12">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 text-center">
          <h1 className="font-display text-[42px] sm:text-[48px] text-[var(--deep-ink)]">
            Yasal Bilgiler
          </h1>
        </div>
      </section>

      {/* Content */}
      <section className="max-w-[1200px] mx-auto px-4 sm:px-6 py-16">
        <div className="flex flex-col lg:flex-row gap-10">
          {/* Sidebar */}
          <div className="lg:w-1/4">
            <div className="lg:sticky lg:top-[100px] space-y-1">
              {sections.map((section) => (
                <button
                  key={section.key}
                  onClick={() => setActiveKey(section.key)}
                  className={`w-full text-left px-4 py-3 rounded-lg text-[14px] font-medium transition-all duration-200 ${
                    activeKey === section.key
                      ? "bg-white text-[var(--deep-ink)] border-l-2 border-[var(--accent-gold)] shadow-sm"
                      : "text-[var(--warm-grey)] hover:bg-[var(--soft-cream)] hover:text-[var(--deep-ink)]"
                  }`}
                >
                  {section.title}
                </button>
              ))}
            </div>
          </div>

          {/* Content */}
          <div className="lg:w-3/4">
            <div className="bg-white rounded-xl border border-[var(--parchment)] p-8">
              <h2 className="font-heading text-[28px] text-[var(--deep-ink)] mb-6">
                {activeSection?.title}
              </h2>
              <div
                className="prose prose-sm max-w-none text-[15px] text-[var(--deep-ink)] leading-relaxed"
                dangerouslySetInnerHTML={{ __html: activeSection?.content ?? "" }}
              />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
