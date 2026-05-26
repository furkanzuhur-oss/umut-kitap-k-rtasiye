import { useState } from "react";
import { useNavigate } from "react-router";
import { trpc } from "@/providers/trpc";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2, Mail, Lock } from "lucide-react";
import { toast } from "sonner";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();
  const utils = trpc.useUtils();

  const loginMutation = trpc.auth.login.useMutation({
    onSuccess: async () => {
      await utils.invalidate();
      toast.success("Başarıyla giriş yapıldı.");
      navigate("/");
    },
    onError: (error) => {
      toast.error(error.message || "Giriş başarısız.");
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    loginMutation.mutate({ email, password });
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4">
      <Card className="w-full max-w-md border-[var(--parchment)] shadow-xl">
        <CardHeader className="text-center space-y-2">
          <CardTitle className="font-heading text-[28px] text-[var(--deep-ink)]">
            Umut Kitap'a Hoş Geldiniz
          </CardTitle>
          <CardDescription className="text-[var(--warm-grey)]">
            Yönetim paneline erişmek veya siparişlerinizi takip etmek için giriş yapın.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email" className="text-[14px]">E-posta Adresi</Label>
              <div className="relative">
                <Mail className="absolute left-3 top-3 text-[var(--light-warm-grey)]" size={18} />
                <Input
                  id="email"
                  type="email"
                  placeholder="admin@umutkitap.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="pl-10 h-11 border-[var(--parchment)] focus:ring-[var(--accent-gold)]"
                  required
                />
              </div>
            </div>
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <Label htmlFor="password text-[14px]">Şifre</Label>
                <button type="button" className="text-[12px] text-[var(--accent-gold)] hover:underline">
                  Şifremi Unuttum
                </button>
              </div>
              <div className="relative">
                <Lock className="absolute left-3 top-3 text-[var(--light-warm-grey)]" size={18} />
                <Input
                  id="password"
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="pl-10 h-11 border-[var(--parchment)] focus:ring-[var(--accent-gold)]"
                  required
                />
              </div>
            </div>
            <Button
              type="submit"
              className="w-full h-12 bg-[var(--deep-ink)] hover:bg-black text-white rounded-full font-medium transition-all"
              disabled={loginMutation.isPending}
            >
              {loginMutation.isPending ? (
                <Loader2 className="animate-spin" size={18} />
              ) : (
                "Giriş Yap"
              )}
            </Button>
          </form>
          
          <div className="mt-8 pt-6 border-t border-[var(--parchment)] text-center">
            <p className="text-[14px] text-[var(--warm-grey)]">
              Henüz bir hesabınız yok mu?{" "}
              <button className="text-[var(--accent-gold)] font-medium hover:underline">
                Kaydolun
              </button>
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
