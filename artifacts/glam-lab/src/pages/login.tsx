import { useState } from "react";
import { useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { Eye, EyeOff, LogIn, UserPlus, Store, ShieldCheck, Briefcase } from "lucide-react";

const BASE = import.meta.env.BASE_URL;

export default function LoginPage() {
  const [mode, setMode] = useState<"login" | "register">("login");
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const { login } = useAuth();
  const [, navigate] = useLocation();

  const [form, setForm] = useState({ name: "", email: "", phone: "", password: "" });

  function set(field: string, val: string) {
    setForm(f => ({ ...f, [field]: val }));
    setError("");
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const url = mode === "login" ? `${BASE}api/auth/login` : `${BASE}api/auth/register`;
      const body = mode === "login"
        ? { email: form.email, password: form.password }
        : { name: form.name, email: form.email, phone: form.phone, password: form.password };

      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "حدث خطأ، حاول مجدداً");
        return;
      }
      login(data.token, data.user);
      if (data.user.role === "admin" || data.user.role === "employee") {
        navigate("/admin");
      } else {
        navigate("/");
      }
    } catch {
      setError("تعذر الاتصال بالخادم");
    } finally {
      setLoading(false);
    }
  }

  const roleFeatures = [
    { icon: Store, label: "عميل", desc: "تسوق وتتبع طلباتك" },
    { icon: Briefcase, label: "موظف", desc: "إدارة الطلبات والمتابعة" },
    { icon: ShieldCheck, label: "أدمن", desc: "تحكم كامل بالمتجر" },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-rose-50 via-pink-50 to-amber-50 flex flex-col items-center justify-center p-4" dir="rtl">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <img
            src={`${BASE}images/brand-logo.jpeg`}
            alt="Glam Lab"
            className="h-28 w-auto mx-auto rounded-2xl shadow-lg object-contain mb-4"
          />
        </div>

        <div className="bg-white rounded-3xl shadow-xl overflow-hidden">
          {/* Tabs */}
          <div className="flex">
            <button
              onClick={() => { setMode("login"); setError(""); }}
              className={`flex-1 py-4 text-sm font-semibold transition-all ${mode === "login" ? "bg-rose-500 text-white" : "bg-gray-50 text-gray-500 hover:bg-gray-100"}`}
            >
              <LogIn className="inline w-4 h-4 ml-2" />
              تسجيل الدخول
            </button>
            <button
              onClick={() => { setMode("register"); setError(""); }}
              className={`flex-1 py-4 text-sm font-semibold transition-all ${mode === "register" ? "bg-rose-500 text-white" : "bg-gray-50 text-gray-500 hover:bg-gray-100"}`}
            >
              <UserPlus className="inline w-4 h-4 ml-2" />
              حساب جديد
            </button>
          </div>

          <form onSubmit={handleSubmit} className="p-6 space-y-4">
            {mode === "register" && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">الاسم الكامل</label>
                <input
                  type="text" required value={form.name}
                  onChange={e => set("name", e.target.value)}
                  className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-rose-300 bg-gray-50"
                  placeholder="محمد أحمد"
                />
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">البريد الإلكتروني</label>
              <input
                type="email" required value={form.email}
                onChange={e => set("email", e.target.value)}
                className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-rose-300 bg-gray-50"
                placeholder="example@email.com"
                dir="ltr"
              />
            </div>

            {mode === "register" && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">رقم الهاتف (اختياري)</label>
                <input
                  type="tel" value={form.phone}
                  onChange={e => set("phone", e.target.value)}
                  className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-rose-300 bg-gray-50"
                  placeholder="05xxxxxxxx"
                />
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">كلمة المرور</label>
              <div className="relative">
                <input
                  type={showPass ? "text" : "password"} required value={form.password}
                  onChange={e => set("password", e.target.value)}
                  className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-rose-300 bg-gray-50 pl-10"
                  placeholder="••••••••"
                />
                <button type="button" onClick={() => setShowPass(!showPass)}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {error && (
              <div className="bg-red-50 border border-red-200 rounded-xl px-4 py-3 text-sm text-red-600">
                {error}
              </div>
            )}

            <button
              type="submit" disabled={loading}
              className="w-full bg-rose-500 hover:bg-rose-600 disabled:opacity-50 text-white font-semibold py-3 rounded-xl transition-all shadow-md hover:shadow-lg"
            >
              {loading ? "جاري التحميل..." : mode === "login" ? "دخول" : "إنشاء حساب"}
            </button>

            <a href={`${BASE}`} className="block text-center text-sm text-gray-400 hover:text-rose-500 mt-2">
              ← العودة للمتجر
            </a>
          </form>
        </div>

        {/* Role info */}
        <div className="mt-6 grid grid-cols-3 gap-3">
          {roleFeatures.map(({ icon: Icon, label, desc }) => (
            <div key={label} className="bg-white/70 backdrop-blur rounded-2xl p-3 text-center shadow-sm">
              <Icon className="w-5 h-5 text-rose-400 mx-auto mb-1" />
              <p className="text-xs font-semibold text-gray-700">{label}</p>
              <p className="text-xs text-gray-400">{desc}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
