import { Layout } from "@/components/layout";
import { Phone, Mail, MapPin, Send, Instagram, Facebook } from "lucide-react";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";

export default function ContactPage() {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      toast({
        title: "تم الإرسال",
        description: "شكراً لتواصلك معنا، سنقوم بالرد عليك في أقرب وقت.",
      });
      (e.target as HTMLFormElement).reset();
    }, 1000);
  };

  return (
    <Layout>
      <div className="bg-secondary/30 py-12 border-b border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-4xl font-bold font-heading text-foreground mb-4">اتصل بنا</h1>
          <p className="text-muted-foreground max-w-2xl mx-auto">نحن هنا للإجابة على استفساراتكم ومساعدتكم في أي وقت.</p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 lg:gap-24">
          
          {/* Contact Info */}
          <div>
            <h2 className="text-2xl font-bold font-heading mb-8">معلومات التواصل</h2>
            
            <div className="space-y-6 mb-12">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 bg-primary/10 text-primary rounded-full flex items-center justify-center shrink-0">
                  <Phone className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-bold text-lg mb-1">رقم الهاتف / واتساب</h4>
                  <a href="https://wa.me/970595306986" dir="ltr" className="text-muted-foreground hover:text-primary transition-colors">+970 595 306 986</a>
                </div>
              </div>
              
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 bg-primary/10 text-primary rounded-full flex items-center justify-center shrink-0">
                  <Mail className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-bold text-lg mb-1">البريد الإلكتروني</h4>
                  <a href="mailto:info@glamlab.com" className="text-muted-foreground hover:text-primary transition-colors">info@glamlab.com</a>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="w-12 h-12 bg-primary/10 text-primary rounded-full flex items-center justify-center shrink-0">
                  <MapPin className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-bold text-lg mb-1">العنوان</h4>
                  <p className="text-muted-foreground">فلسطين، الخليل<br />شارع السلام، عمارة الأندلس</p>
                </div>
              </div>
            </div>

            <h2 className="text-xl font-bold font-heading mb-6">تابعنا على الشبكات الاجتماعية</h2>
            <div className="flex gap-4">
              <a href="https://www.facebook.com/share/p/18BeFZ6ADu/" target="_blank" rel="noopener noreferrer" className="w-12 h-12 bg-card border border-border rounded-full flex items-center justify-center text-foreground hover:bg-primary hover:text-white hover:border-primary transition-all shadow-sm">
                <Facebook className="w-5 h-5" />
              </a>
              <a href="https://www.instagram.com/glam.lab.ps?igsh=MXdveHJtZnZpbndheg==" target="_blank" rel="noopener noreferrer" className="w-12 h-12 bg-card border border-border rounded-full flex items-center justify-center text-foreground hover:bg-primary hover:text-white hover:border-primary transition-all shadow-sm">
                <Instagram className="w-5 h-5" />
              </a>
            </div>
          </div>

          {/* Contact Form */}
          <div className="bg-card border border-border shadow-xl shadow-black/5 rounded-3xl p-8">
            <h2 className="text-2xl font-bold font-heading mb-6">أرسل رسالة</h2>
            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="block text-sm font-bold mb-2">الاسم</label>
                <input required className="w-full bg-background border border-border rounded-xl px-4 py-3 focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all" />
              </div>
              <div>
                <label className="block text-sm font-bold mb-2">رقم الهاتف</label>
                <input required type="tel" className="w-full bg-background border border-border rounded-xl px-4 py-3 focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all" />
              </div>
              <div>
                <label className="block text-sm font-bold mb-2">الرسالة</label>
                <textarea required rows={4} className="w-full bg-background border border-border rounded-xl px-4 py-3 focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all resize-none"></textarea>
              </div>
              <button 
                type="submit"
                disabled={loading}
                className="w-full bg-primary text-white py-4 rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-foreground transition-colors shadow-lg shadow-primary/20 disabled:opacity-70"
              >
                <Send className="w-5 h-5 rotate-180" />
                {loading ? "جاري الإرسال..." : "إرسال الرسالة"}
              </button>
            </form>
          </div>

        </div>
      </div>
    </Layout>
  );
}
