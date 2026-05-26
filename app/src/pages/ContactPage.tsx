import { useState } from "react";
import { trpc } from "@/providers/trpc";
import {
  MapPin,
  Mail,
  Clock,
  Send,
  CheckCircle,
  Loader2,
} from "lucide-react";

export default function ContactPage() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    subject: "Siparis",
    message: "",
  });
  const [submitted, setSubmitted] = useState(false);

  const submitContact = trpc.contact.submit.useMutation({
    onSuccess: () => {
      setSubmitted(true);
      setForm({ name: "", email: "", phone: "", subject: "Siparis", message: "" });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    submitContact.mutate(form);
  };

  return (
    <div>
      {/* Header */}
      <section className="bg-[var(--parchment)] pt-20 pb-12">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 text-center">
          <h1 className="font-display text-[42px] sm:text-[48px] text-[var(--deep-ink)] mb-3">
            Bize Ulaşın
          </h1>
          <p className="text-[18px] text-[var(--warm-grey)] max-w-[600px] mx-auto">
            Sorularınız, önerileriniz veya iş birliği talepleriniz için aşağıdaki
            formu doldurabilir veya doğrudan iletişim kanallarımızdan bize
            ulaşabilirsiniz.
          </p>
        </div>
      </section>

      {/* Contact Grid */}
      <section className="max-w-[1200px] mx-auto px-4 sm:px-6 py-16">
        <div className="flex flex-col lg:flex-row gap-10">
          {/* Form */}
          <div className="lg:w-1/2">
            <div className="bg-white rounded-xl shadow-sm border border-[var(--parchment)] p-8">
              {submitted ? (
                <div className="text-center py-10">
                  <CheckCircle
                    size={48}
                    className="text-[var(--forest)] mx-auto mb-4"
                  />
                  <h3 className="font-heading text-[22px] text-[var(--deep-ink)] mb-2">
                    Mesaj Gönderildi
                  </h3>
                  <p className="text-[14px] text-[var(--warm-grey)]">
                    En kısa sürede size dönüş yapacağız.
                  </p>
                  <button
                    onClick={() => setSubmitted(false)}
                    className="mt-4 text-[var(--accent-gold)] hover:underline text-[14px]"
                  >
                    Yeni Mesaj Gönder
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <label className="text-[14px] font-medium text-[var(--deep-ink)] mb-1.5 block">
                      Adınız Soyadınız *
                    </label>
                    <input
                      type="text"
                      required
                      value={form.name}
                      onChange={(e) =>
                        setForm({ ...form, name: e.target.value })
                      }
                      className="w-full h-11 px-4 rounded-lg border border-[var(--light-warm-grey)] text-[14px] focus:outline-none focus:ring-2 focus:ring-[var(--accent-gold)] focus:border-transparent"
                    />
                  </div>
                  <div>
                    <label className="text-[13px] font-medium text-[var(--deep-ink)] mb-1.5 block">
                      E-posta *
                    </label>
                    <input
                      type="email"
                      required
                      value={form.email}
                      onChange={(e) =>
                        setForm({ ...form, email: e.target.value })
                      }
                      className="w-full h-11 px-4 rounded-lg border border-[var(--light-warm-grey)] text-[14px] focus:outline-none focus:ring-2 focus:ring-[var(--accent-gold)] focus:border-transparent"
                    />
                  </div>
                  <div>
                    <label className="text-[13px] font-medium text-[var(--deep-ink)] mb-1.5 block">
                      Telefon
                    </label>
                    <input
                      type="tel"
                      value={form.phone}
                      onChange={(e) =>
                        setForm({ ...form, phone: e.target.value })
                      }
                      className="w-full h-11 px-4 rounded-lg border border-[var(--light-warm-grey)] text-[14px] focus:outline-none focus:ring-2 focus:ring-[var(--accent-gold)] focus:border-transparent"
                    />
                  </div>
                  <div>
                    <label className="text-[13px] font-medium text-[var(--deep-ink)] mb-1.5 block">
                      Konu *
                    </label>
                    <select
                      value={form.subject}
                      onChange={(e) =>
                        setForm({ ...form, subject: e.target.value })
                      }
                      className="w-full h-11 px-4 rounded-lg border border-[var(--light-warm-grey)] text-[14px] focus:outline-none focus:ring-2 focus:ring-[var(--accent-gold)] focus:border-transparent"
                    >
                      <option value="Siparis">Sipariş</option>
                      <option value="Urun Bilgisi">Ürün Bilgisi</option>
                      <option value="Iade/Degisim">İade/Değişim</option>
                      <option value="Oneri/Sikayet">Öneri/Şikayet</option>
                      <option value="Diger">Diğer</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-[13px] font-medium text-[var(--deep-ink)] mb-1.5 block">
                      Mesajınız *
                    </label>
                    <textarea
                      required
                      rows={4}
                      placeholder="Size nasıl yardımcı olabiliriz?"
                      value={form.message}
                      onChange={(e) =>
                        setForm({ ...form, message: e.target.value })
                      }
                      className="w-full px-4 py-3 rounded-lg border border-[var(--light-warm-grey)] text-[14px] focus:outline-none focus:ring-2 focus:ring-[var(--accent-gold)] focus:border-transparent resize-none"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={submitContact.isPending}
                    className="w-full h-12 bg-[var(--accent-gold)] hover:bg-[var(--accent-gold-dark)] text-white font-medium rounded-full transition-colors disabled:opacity-60 flex items-center justify-center gap-2"
                  >
                    {submitContact.isPending ? (
                      <Loader2 size={18} className="animate-spin" />
                    ) : (
                      <>
                        <Send size={16} />
                        Mesajı Gönder
                      </>
                    )}
                  </button>
                </form>
              )}
            </div>
          </div>

          {/* Info */}
          <div className="lg:w-1/2 space-y-4">
            <div className="bg-white rounded-xl border border-[var(--parchment)] p-6 flex items-start gap-4">
              <div className="w-10 h-10 rounded-lg bg-[var(--accent-gold-light)] flex items-center justify-center flex-shrink-0">
                <MapPin size={20} className="text-[var(--accent-gold)]" />
              </div>
              <div>
                <p className="text-[14px] text-[var(--warm-grey)]">Adres</p>
                <p className="text-[16px] text-[var(--deep-ink)]">
                  Kadıköy, İstanbul
                </p>
              </div>
            </div>

            <div className="bg-white rounded-xl border border-[var(--parchment)] p-6 flex items-start gap-4">
              <div className="w-10 h-10 rounded-lg bg-[var(--accent-gold-light)] flex items-center justify-center flex-shrink-0">
                <Mail size={20} className="text-[var(--accent-gold)]" />
              </div>
              <div>
                <h3 className="font-heading text-[16px] text-[var(--deep-ink)] mb-1">
                  E-posta
                </h3>
                <p className="text-[14px] text-[var(--warm-grey)]">
                  iletisim@umutkitap.com
                </p>
              </div>
            </div>

            <div className="bg-white rounded-xl border border-[var(--parchment)] p-6 flex items-start gap-4">
              <div className="w-10 h-10 rounded-lg bg-[var(--accent-gold-light)] flex items-center justify-center flex-shrink-0">
                <Clock size={20} className="text-[var(--accent-gold)]" />
              </div>
              <div>
                <h3 className="font-heading text-[16px] text-[var(--deep-ink)] mb-1">
                  İletişim Bilgileri
                </h3>
                <p className="text-[14px] text-[var(--warm-grey)]">
                  Pzt-Cmt: 09:00 - 20:00
                </p>
                <p className="text-[14px] text-[var(--warm-grey)]">
                  Pazar: 10:00 - 18:00
                </p>
              </div>
            </div>

            {/* Map Placeholder */}
            <div className="rounded-xl overflow-hidden border border-[var(--parchment)] aspect-[4/3] bg-[var(--soft-cream)] flex items-center justify-center">
              <div className="text-center">
                <MapPin size={32} className="text-[var(--accent-gold)] mx-auto mb-2" />
                <p className="text-[14px] text-[var(--warm-grey)]">
                  Kadikoy, Istanbul
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
