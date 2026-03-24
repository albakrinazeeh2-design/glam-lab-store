import { Layout } from "@/components/layout";
import { useState } from "react";
import { PackageSearch, Clock, Truck, CheckCircle2, XCircle, RotateCcw, Search, Phone, Hash } from "lucide-react";

interface TrackedOrder {
  id: number;
  status: string;
  total: number;
  shippingCost: number;
  createdAt: string;
  itemCount: number;
  customerName: string;
}

const STATUS_MAP: Record<string, { label: string; color: string; icon: React.ComponentType<{ className?: string }> }> = {
  pending:    { label: "قيد الانتظار",   color: "text-yellow-600 bg-yellow-50 border-yellow-200", icon: Clock },
  processing: { label: "جاري التجهيز",   color: "text-blue-600 bg-blue-50 border-blue-200",       icon: RotateCcw },
  shipped:    { label: "تم الشحن",       color: "text-purple-600 bg-purple-50 border-purple-200",   icon: Truck },
  delivered:  { label: "تم التسليم",     color: "text-green-600 bg-green-50 border-green-200",      icon: CheckCircle2 },
  cancelled:  { label: "ملغي",           color: "text-red-600 bg-red-50 border-red-200",            icon: XCircle },
};

const STATUS_STEPS = ["pending", "processing", "shipped", "delivered"];

export default function TrackOrderPage() {
  const [phone, setPhone] = useState("");
  const [orderId, setOrderId] = useState("");
  const [orders, setOrders] = useState<TrackedOrder[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleTrack = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!phone.trim()) return;
    setLoading(true);
    setError(null);
    setOrders(null);
    try {
      const params = new URLSearchParams({ phone: phone.trim() });
      if (orderId.trim()) params.set("id", orderId.trim());
      const res = await fetch(`${import.meta.env.BASE_URL}api/orders/track?${params.toString()}`);
      if (!res.ok) {
        const data = await res.json();
        setError(data.error ?? "حدث خطأ غير متوقع");
      } else {
        const data: TrackedOrder[] = await res.json();
        setOrders(data);
      }
    } catch {
      setError("تعذّر الاتصال بالخادم. تحقق من اتصالك بالإنترنت.");
    } finally {
      setLoading(false);
    }
  };

  const currentStepIndex = (status: string) => STATUS_STEPS.indexOf(status);

  return (
    <Layout>
      {/* Header */}
      <div className="bg-secondary/50 py-14 border-b border-border/50">
        <div className="max-w-3xl mx-auto px-4 text-center">
          <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto mb-5">
            <PackageSearch className="w-8 h-8 text-primary" />
          </div>
          <h1 className="text-3xl md:text-4xl font-bold font-heading text-foreground mb-3">تتبع طلبك</h1>
          <p className="text-muted-foreground">أدخلي رقم هاتفك لعرض حالة طلباتك</p>
        </div>
      </div>

      <div className="max-w-2xl mx-auto px-4 py-12 space-y-8">
        {/* Search Form */}
        <div className="bg-card rounded-2xl border border-border shadow-sm p-6">
          <form onSubmit={handleTrack} className="space-y-4">
            <div className="space-y-2">
              <label className="flex items-center gap-2 text-sm font-bold">
                <Phone className="w-4 h-4 text-primary" />
                رقم الهاتف <span className="text-destructive">*</span>
              </label>
              <input
                type="tel"
                required
                placeholder="05XXXXXXXX"
                value={phone}
                onChange={e => setPhone(e.target.value)}
                dir="ltr"
                className="w-full bg-background border border-border rounded-xl px-4 py-3 text-right focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all"
              />
            </div>
            <div className="space-y-2">
              <label className="flex items-center gap-2 text-sm font-bold">
                <Hash className="w-4 h-4 text-muted-foreground" />
                رقم الطلب <span className="text-muted-foreground font-normal text-xs">(اختياري — للتصفية)</span>
              </label>
              <input
                type="number"
                placeholder="مثال: 12"
                value={orderId}
                onChange={e => setOrderId(e.target.value)}
                dir="ltr"
                className="w-full bg-background border border-border rounded-xl px-4 py-3 text-right focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all"
              />
            </div>
            <button
              type="submit"
              disabled={loading || !phone.trim()}
              className="w-full flex items-center justify-center gap-2 bg-primary text-white py-3.5 rounded-xl font-bold text-base hover:bg-primary/90 transition-colors disabled:opacity-60 shadow-md shadow-primary/20"
            >
              <Search className="w-5 h-5" />
              {loading ? "جاري البحث..." : "تتبع الطلب"}
            </button>
          </form>
        </div>

        {/* Error */}
        {error && (
          <div className="bg-destructive/10 border border-destructive/30 text-destructive rounded-2xl px-5 py-4 flex items-start gap-3">
            <XCircle className="w-5 h-5 shrink-0 mt-0.5" />
            <div>
              <p className="font-bold mb-0.5">لم يتم العثور على طلبات</p>
              <p className="text-sm opacity-80">{error}</p>
            </div>
          </div>
        )}

        {/* Results */}
        {orders && orders.length > 0 && (
          <div className="space-y-5">
            <h2 className="text-xl font-bold font-heading">
              طلباتك ({orders.length})
            </h2>
            {orders.map(order => {
              const statusInfo = STATUS_MAP[order.status] ?? STATUS_MAP.pending;
              const Icon = statusInfo.icon;
              const stepIdx = currentStepIndex(order.status);
              const isCancelled = order.status === "cancelled";
              const productTotal = order.total - order.shippingCost;

              return (
                <div key={order.id} className="bg-card rounded-2xl border border-border shadow-sm overflow-hidden">
                  {/* Order Header */}
                  <div className="px-6 py-4 border-b border-border/50 flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="text-sm text-muted-foreground">رقم الطلب</p>
                      <p className="text-xl font-bold font-heading">#{order.id}</p>
                    </div>
                    <span className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-sm font-bold ${statusInfo.color}`}>
                      <Icon className="w-4 h-4" />
                      {statusInfo.label}
                    </span>
                  </div>

                  {/* Progress Tracker (only for non-cancelled) */}
                  {!isCancelled && (
                    <div className="px-6 py-5 border-b border-border/50">
                      <div className="flex items-center gap-0">
                        {STATUS_STEPS.map((step, idx) => {
                          const s = STATUS_MAP[step];
                          const SIcon = s.icon;
                          const isCompleted = idx <= stepIdx;
                          const isActive = idx === stepIdx;
                          return (
                            <div key={step} className="flex items-center flex-1">
                              <div className={`flex flex-col items-center gap-1 ${idx < STATUS_STEPS.length - 1 ? "flex-1" : ""}`}>
                                <div className={`w-9 h-9 rounded-full border-2 flex items-center justify-center transition-colors ${
                                  isCompleted
                                    ? isActive
                                      ? "bg-primary border-primary text-white"
                                      : "bg-primary/20 border-primary text-primary"
                                    : "bg-background border-border text-muted-foreground"
                                }`}>
                                  <SIcon className="w-4 h-4" />
                                </div>
                                <span className={`text-[10px] font-medium text-center leading-tight ${isCompleted ? "text-primary" : "text-muted-foreground"}`}>
                                  {s.label}
                                </span>
                              </div>
                              {idx < STATUS_STEPS.length - 1 && (
                                <div className={`h-0.5 flex-1 mb-5 mx-1 rounded-full ${idx < stepIdx ? "bg-primary" : "bg-border"}`} />
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* Order Details */}
                  <div className="px-6 py-4 grid grid-cols-2 sm:grid-cols-4 gap-4 text-sm">
                    <div>
                      <p className="text-muted-foreground text-xs mb-0.5">عدد المنتجات</p>
                      <p className="font-bold">{order.itemCount} منتج</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground text-xs mb-0.5">قيمة المنتجات</p>
                      <p className="font-bold">{productTotal.toFixed(0)} ₪</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground text-xs mb-0.5">الشحن</p>
                      <p className="font-bold">{order.shippingCost > 0 ? `${order.shippingCost} ₪` : "مجاني"}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground text-xs mb-0.5">تاريخ الطلب</p>
                      <p className="font-bold">{new Date(order.createdAt).toLocaleDateString('ar-EG', { day: "numeric", month: "long", year: "numeric" })}</p>
                    </div>
                  </div>

                  {/* Total */}
                  <div className="px-6 py-3 bg-secondary/30 border-t border-border/50 flex items-center justify-between">
                    <span className="font-bold text-sm">الإجمالي</span>
                    <span className="text-lg font-bold text-primary font-heading">{order.total.toFixed(0)} ₪</span>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Exchange Policy Note */}
        <div className="bg-amber-50 border border-amber-200 rounded-2xl px-5 py-4 text-sm text-amber-800">
          <p className="font-bold mb-1">⚠️ سياسة التبديل</p>
          <p>نقبل التبديل فقط خلال 7 أيام من تاريخ الاستلام، بشرط أن يكون المنتج في حالته الأصلية. <strong>لا يتم الاسترجاع النقدي.</strong></p>
        </div>
      </div>
    </Layout>
  );
}
