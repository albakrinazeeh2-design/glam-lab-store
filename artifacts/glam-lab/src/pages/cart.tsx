import { Layout } from "@/components/layout";
import { useGetCart, useRemoveFromCart, useCreateOrder } from "@workspace/api-client-react";
import { useSession } from "@/hooks/use-session";
import { LoadingScreen } from "@/components/ui/loading-screen";
import { Trash2, ArrowRight, CheckCircle2, MapPin } from "lucide-react";
import { Link } from "wouter";
import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";

const SHIPPING_ZONES = [
  { label: "مناطق الضفة الغربية", price: 20 },
  { label: "ضواحي القدس", price: 20 },
  { label: "القدس", price: 30 },
  { label: "مناطق الداخل (48)", price: 70 },
];

export default function CartPage() {
  const sessionId = useSession();
  const { data: cart, isLoading } = useGetCart({ sessionId });
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const [formData, setFormData] = useState({
    customerName: "",
    phone: "",
    address: "",
    notes: ""
  });
  const [shippingZone, setShippingZone] = useState<typeof SHIPPING_ZONES[0] | null>(null);
  const [isSuccess, setIsSuccess] = useState(false);

  const { mutate: remove } = useRemoveFromCart({
    mutation: {
      onSuccess: () => queryClient.invalidateQueries({ queryKey: [`/api/cart`] })
    }
  });

  const { mutate: placeOrder, isPending: isOrdering } = useCreateOrder({
    mutation: {
      onSuccess: () => {
        setIsSuccess(true);
        queryClient.invalidateQueries({ queryKey: [`/api/cart`] });
        window.scrollTo(0, 0);
      },
      onError: () => {
        toast({ title: "حدث خطأ", description: "فشل إتمام الطلب", variant: "destructive" });
      }
    }
  });

  if (isLoading) return <Layout><LoadingScreen /></Layout>;

  if (isSuccess) {
    return (
      <Layout>
        <div className="max-w-2xl mx-auto px-4 py-24 text-center">
          <div className="w-24 h-24 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-8">
            <CheckCircle2 className="w-12 h-12" />
          </div>
          <h1 className="text-4xl font-bold font-heading mb-4">شكراً لك!</h1>
          <p className="text-xl text-muted-foreground mb-8">تم استلام طلبك بنجاح. سنتواصل معك قريباً لتأكيد الطلب والتوصيل.</p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/track-order" className="inline-block px-8 py-4 bg-secondary text-foreground font-bold rounded-xl border border-border hover:-translate-y-1 transition-all">
              تتبع طلبك
            </Link>
            <Link href="/" className="inline-block px-8 py-4 bg-primary text-white font-bold rounded-xl shadow-lg hover:-translate-y-1 transition-all">
              العودة للرئيسية
            </Link>
          </div>
        </div>
      </Layout>
    );
  }

  if (!cart || cart.items.length === 0) {
    return (
      <Layout>
        <div className="max-w-2xl mx-auto px-4 py-24 text-center">
          <div className="w-24 h-24 bg-secondary text-muted-foreground rounded-full flex items-center justify-center mx-auto mb-8">
            <svg className="w-10 h-10" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
            </svg>
          </div>
          <h2 className="text-3xl font-bold font-heading mb-4">سلة المشتريات فارغة</h2>
          <p className="text-muted-foreground mb-8">لم تقومي بإضافة أي منتجات للسلة بعد.</p>
          <Link href="/products" className="inline-block px-8 py-4 bg-primary text-white font-bold rounded-xl shadow-lg hover:-translate-y-1 transition-all">
            ابدئي التسوق الآن
          </Link>
        </div>
      </Layout>
    );
  }

  const FREE_SHIPPING_THRESHOLD = 600;
  const isFreeShipping = cart.total >= FREE_SHIPPING_THRESHOLD;
  const shippingCost = isFreeShipping ? 0 : (shippingZone?.price ?? 0);
  const grandTotal = cart.total + shippingCost;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!shippingZone) {
      toast({ title: "يرجى اختيار منطقة التوصيل", variant: "destructive" });
      return;
    }
    const notesWithShipping = `${formData.notes ? formData.notes + "\n" : ""}منطقة التوصيل: ${shippingZone.label}`;
    placeOrder({
      data: {
        sessionId,
        ...formData,
        notes: notesWithShipping,
        shippingCost,
      }
    });
  };

  return (
    <Layout>
      <div className="bg-secondary/30 py-8 border-b border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-3xl font-bold font-heading text-foreground">سلة المشتريات</h1>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          
          {/* Cart Items */}
          <div className="lg:col-span-2 space-y-6">
            {cart.items.map(item => (
              <div key={item.id} className="flex gap-4 sm:gap-6 bg-card p-4 sm:p-6 rounded-2xl border border-border shadow-sm">
                <Link href={`/products/${item.productId}`} className="w-24 h-24 sm:w-32 sm:h-32 rounded-xl overflow-hidden shrink-0 bg-secondary">
                  <img src={item.productImage || "https://images.unsplash.com/photo-1543163521-1bf539c55dd2?w=800&q=80"} alt={item.productName} className="w-full h-full object-cover" />
                </Link>
                
                <div className="flex-1 flex flex-col justify-between">
                  <div className="flex justify-between items-start">
                    <div>
                      <Link href={`/products/${item.productId}`}>
                        <h3 className="font-bold text-lg text-foreground hover:text-primary transition-colors line-clamp-1">{item.productName}</h3>
                      </Link>
                      <p className="text-muted-foreground text-sm mt-1">
                        المقاس: <strong className="text-foreground">{item.size}</strong>
                        {item.color && <> | اللون: <span className="inline-flex items-center gap-1"><span className="w-3 h-3 rounded-full border inline-block" style={{ backgroundColor: item.color }} /><strong className="text-foreground">{item.color}</strong></span></>}
                        {" "}| الكمية: <strong className="text-foreground">{item.quantity}</strong>
                      </p>
                    </div>
                    <button 
                      onClick={() => remove({ itemId: item.id, params: { sessionId } })}
                      className="p-2 text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded-lg transition-colors"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </div>
                  
                  <div className="text-xl font-bold text-primary font-heading mt-4">
                    {item.price * item.quantity} ₪
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Checkout Form & Summary */}
          <div className="lg:col-span-1">
            <div className="bg-card rounded-2xl border border-border p-6 shadow-xl shadow-black/5 sticky top-24">
              <h3 className="text-xl font-bold font-heading border-b border-border pb-4 mb-6">ملخص الطلب</h3>
              
              <div className="flex justify-between items-center mb-4 text-muted-foreground">
                <span>المجموع الفرعي ({cart.itemCount} منتج)</span>
                <span>{cart.total} ₪</span>
              </div>

              {/* Free shipping notice */}
              {isFreeShipping ? (
                <div className="mb-4 bg-green-50 border border-green-200 text-green-700 rounded-xl px-4 py-3 text-sm font-bold flex items-center gap-2">
                  🎉 مبروك! طلبك يستحق شحناً مجانياً
                </div>
              ) : (
                <div className="mb-2 text-xs text-muted-foreground bg-secondary/50 rounded-lg px-3 py-2">
                  أضيفي منتجات بقيمة <strong>{600 - cart.total} ₪</strong> إضافية للحصول على شحن مجاني
                </div>
              )}

              {/* Shipping zone selector */}
              <div className="mb-4">
                <div className="flex items-center gap-2 mb-2">
                  <MapPin className="w-4 h-4 text-primary" />
                  <span className="text-sm font-bold">منطقة التوصيل <span className="text-red-500">*</span></span>
                </div>
                <div className="space-y-2">
                  {SHIPPING_ZONES.map(zone => (
                    <button
                      key={zone.label}
                      type="button"
                      onClick={() => setShippingZone(zone)}
                      className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl border text-sm transition-all ${
                        shippingZone?.label === zone.label
                          ? "border-primary bg-primary/5 text-primary font-semibold"
                          : "border-border bg-background hover:border-primary/50"
                      }`}
                    >
                      <span>{zone.label}</span>
                      {isFreeShipping ? (
                        <span className="font-bold text-green-600">مجاني 🎉</span>
                      ) : (
                        <span className="font-bold">{zone.price} ₪</span>
                      )}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex justify-between items-center mb-2 text-muted-foreground text-sm">
                <span>رسوم التوصيل</span>
                <span className={shippingZone ? "font-bold text-foreground" : "text-muted-foreground"}>
                  {!shippingZone ? "اختر المنطقة" : isFreeShipping ? <span className="text-green-600 font-bold">مجاني</span> : `${shippingCost} ₪`}
                </span>
              </div>
              
              <div className="flex justify-between items-center border-t border-border pt-4 mb-8 mt-4">
                <span className="font-bold text-lg">الإجمالي</span>
                <span className="text-2xl font-bold text-primary font-heading">{grandTotal} ₪</span>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                <h4 className="font-bold mb-4">معلومات التوصيل</h4>
                
                <input 
                  required 
                  placeholder="الاسم الكامل" 
                  value={formData.customerName}
                  onChange={e => setFormData({...formData, customerName: e.target.value})}
                  className="w-full bg-background border border-border rounded-xl px-4 py-3 focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all"
                />
                <input 
                  required 
                  type="tel"
                  placeholder="رقم الهاتف" 
                  value={formData.phone}
                  onChange={e => setFormData({...formData, phone: e.target.value})}
                  className="w-full bg-background border border-border rounded-xl px-4 py-3 focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all"
                />
                <textarea 
                  required 
                  placeholder="العنوان بالتفصيل (المدينة، الحي، الشارع...)" 
                  rows={3}
                  value={formData.address}
                  onChange={e => setFormData({...formData, address: e.target.value})}
                  className="w-full bg-background border border-border rounded-xl px-4 py-3 focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all resize-none"
                />
                <textarea 
                  placeholder="ملاحظات إضافية للطلب (اختياري)" 
                  rows={2}
                  value={formData.notes}
                  onChange={e => setFormData({...formData, notes: e.target.value})}
                  className="w-full bg-background border border-border rounded-xl px-4 py-3 focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all resize-none"
                />
                
                <button 
                  type="submit" 
                  disabled={isOrdering}
                  className="w-full bg-primary text-white py-4 rounded-xl font-bold text-lg flex items-center justify-center gap-2 hover:bg-foreground transition-colors mt-6 shadow-lg shadow-primary/25 disabled:opacity-70"
                >
                  {isOrdering ? "جاري التأكيد..." : "تأكيد الطلب"}
                  <ArrowRight className="w-5 h-5 rotate-180" />
                </button>
              </form>
            </div>
          </div>

        </div>
      </div>
    </Layout>
  );
}
