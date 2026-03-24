import { useState } from "react";
import { AdminLayout } from "@/components/admin/admin-layout";
import { useListPromotions, useCreatePromotion, useUpdatePromotion, useDeletePromotion, useListProducts } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Plus, Pencil, Trash2, Sparkles, X, Package, Search } from "lucide-react";

type PromotionType = "black_friday" | "eid_al_fitr" | "eid_al_adha" | "national_day" | "new_year" | "back_to_school" | "summer_sale" | "custom";

const PROMO_CONFIG: Record<PromotionType, { label: string; emoji: string; color: string; bg: string; border: string }> = {
  black_friday: { label: "بلاك فرايداي", emoji: "🖤", color: "text-white", bg: "bg-black", border: "border-gray-700" },
  eid_al_fitr:  { label: "عيد الفطر", emoji: "🌙", color: "text-yellow-800", bg: "bg-gradient-to-r from-emerald-400 to-teal-500", border: "border-emerald-600" },
  eid_al_adha:  { label: "عيد الأضحى", emoji: "🐑", color: "text-white", bg: "bg-gradient-to-r from-teal-500 to-emerald-600", border: "border-teal-700" },
  national_day: { label: "اليوم الوطني", emoji: "🇵🇸", color: "text-white", bg: "bg-gradient-to-r from-green-700 to-green-900", border: "border-green-800" },
  new_year:     { label: "رأس السنة", emoji: "🎆", color: "text-white", bg: "bg-gradient-to-r from-purple-600 to-indigo-700", border: "border-purple-700" },
  back_to_school: { label: "العودة للمدرسة", emoji: "🎒", color: "text-white", bg: "bg-gradient-to-r from-blue-500 to-indigo-600", border: "border-blue-700" },
  summer_sale:  { label: "تخفيضات الصيف", emoji: "☀️", color: "text-gray-800", bg: "bg-gradient-to-r from-yellow-300 to-orange-400", border: "border-orange-500" },
  custom:       { label: "عرض مخصص", emoji: "🎁", color: "text-white", bg: "bg-gradient-to-r from-rose-500 to-pink-600", border: "border-rose-600" },
};

const EMPTY_FORM = {
  name: "", nameAr: "", type: "custom" as PromotionType,
  discountPercent: 10, description: "", descriptionAr: "",
  bannerColor: "#000000", active: false, startDate: "", endDate: "",
};

export default function AdminPromotions() {
  const { data: promotions = [], refetch } = useListPromotions();
  const { data: allProducts = [] } = useListProducts({});
  const createPromotion = useCreatePromotion();
  const updatePromotion = useUpdatePromotion();
  const deletePromotion = useDeletePromotion();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [selectedProductIds, setSelectedProductIds] = useState<number[]>([]);
  const [productSearch, setProductSearch] = useState("");

  function set(k: string, v: any) { setForm(f => ({ ...f, [k]: v })); }

  function openNew() {
    setEditId(null);
    setForm(EMPTY_FORM);
    setSelectedProductIds([]);
    setProductSearch("");
    setShowForm(true);
  }

  function openEdit(p: any) {
    setEditId(p.id);
    setForm({
      name: p.name, nameAr: p.nameAr, type: p.type,
      discountPercent: p.discountPercent, description: p.description ?? "", descriptionAr: p.descriptionAr ?? "",
      bannerColor: p.bannerColor ?? "#000000", active: p.active,
      startDate: p.startDate ? p.startDate.slice(0, 10) : "",
      endDate: p.endDate ? p.endDate.slice(0, 10) : "",
    });
    setSelectedProductIds(p.productIds ?? []);
    setProductSearch("");
    setShowForm(true);
  }

  function toggleProduct(id: number) {
    setSelectedProductIds(prev =>
      prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
    );
  }

  function selectAll() {
    const filtered = filteredProducts.map((p: any) => p.id);
    setSelectedProductIds(prev => {
      const merged = [...new Set([...prev, ...filtered])];
      return merged;
    });
  }

  function clearAll() {
    setSelectedProductIds([]);
  }

  const filteredProducts = allProducts.filter((p: any) =>
    !productSearch || p.name.toLowerCase().includes(productSearch.toLowerCase())
  );

  async function handleSave() {
    const payload = {
      ...form,
      discountPercent: Number(form.discountPercent),
      startDate: form.startDate || undefined,
      endDate: form.endDate || undefined,
      productIds: selectedProductIds,
    };
    try {
      if (editId) {
        await updatePromotion.mutateAsync({ id: editId, data: payload as any });
        toast({ title: "تم التحديث" });
      } else {
        await createPromotion.mutateAsync({ data: payload as any });
        toast({ title: "تم إنشاء العرض" });
      }
      queryClient.invalidateQueries();
      setShowForm(false);
    } catch {
      toast({ title: "حدث خطأ", variant: "destructive" });
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("هل تريد حذف هذا العرض؟")) return;
    await deletePromotion.mutateAsync({ id });
    toast({ title: "تم الحذف" });
    queryClient.invalidateQueries();
  }

  const cfg = (type: string) => PROMO_CONFIG[type as PromotionType] ?? PROMO_CONFIG.custom;

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold">العروض الخاصة</h2>
            <p className="text-muted-foreground text-sm mt-1">إدارة عروض البلاك فرايداي والأعياد والمناسبات</p>
          </div>
          <Button onClick={openNew} className="gap-2">
            <Plus className="w-4 h-4" /> عرض جديد
          </Button>
        </div>

        {/* Promo type showcase */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {Object.entries(PROMO_CONFIG).map(([key, c]) => (
            <div key={key} className={`${c.bg} ${c.border} border rounded-xl p-3 text-center cursor-pointer hover:scale-105 transition-transform`}
              onClick={() => { openNew(); set("type", key); }}
            >
              <div className="text-2xl mb-1">{c.emoji}</div>
              <p className={`text-xs font-semibold ${c.color}`}>{c.label}</p>
            </div>
          ))}
        </div>

        {/* Promotions list */}
        <div className="space-y-3">
          {promotions.length === 0 && (
            <div className="text-center py-16 text-muted-foreground">
              <Sparkles className="w-12 h-12 mx-auto mb-3 text-muted-foreground/40" />
              <p>لا توجد عروض بعد. أنشئ أول عرض!</p>
            </div>
          )}
          {promotions.map((p: any) => {
            const c = cfg(p.type);
            const count = p.productIds?.length ?? 0;
            return (
              <div key={p.id} className="bg-card border rounded-xl overflow-hidden flex flex-col sm:flex-row">
                <div className={`${c.bg} w-full sm:w-2 flex-shrink-0 h-2 sm:h-auto`} />
                <div className="flex-1 p-4 flex flex-col sm:flex-row sm:items-center gap-3">
                  <div className="flex items-center gap-3 flex-1">
                    <span className="text-3xl">{c.emoji}</span>
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className="font-semibold">{p.nameAr}</p>
                        <Badge variant={p.active ? "default" : "secondary"}>
                          {p.active ? "نشط" : "متوقف"}
                        </Badge>
                        <Badge variant="outline" className="gap-1">
                          <Package className="w-3 h-3" />
                          {count === 0 ? "لا منتجات" : `${count} منتج`}
                        </Badge>
                      </div>
                      <p className="text-xs text-muted-foreground">{c.label} · خصم {p.discountPercent}%</p>
                      {p.startDate && <p className="text-xs text-muted-foreground mt-0.5">{p.startDate.slice(0,10)} → {p.endDate?.slice(0,10) ?? "—"}</p>}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button variant="outline" size="sm" onClick={() => openEdit(p)}>
                      <Pencil className="w-3 h-3 ml-1" /> تعديل
                    </Button>
                    <Button variant="ghost" size="sm" className="text-destructive hover:text-destructive" onClick={() => handleDelete(p.id)}>
                      <Trash2 className="w-3 h-3" />
                    </Button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Form Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={e => e.target === e.currentTarget && setShowForm(false)}>
          <div className="bg-card rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto" dir="rtl">
            <div className="flex items-center justify-between p-5 border-b sticky top-0 bg-card z-10">
              <h3 className="font-bold text-lg">{editId ? "تعديل العرض" : "عرض جديد"}</h3>
              <Button variant="ghost" size="icon" onClick={() => setShowForm(false)}><X className="w-4 h-4" /></Button>
            </div>
            <div className="p-5 space-y-4">
              {/* Type selector */}
              <div>
                <label className="block text-sm font-medium mb-2">نوع العرض</label>
                <div className="grid grid-cols-4 gap-2">
                  {Object.entries(PROMO_CONFIG).map(([key, c]) => (
                    <button key={key} type="button"
                      onClick={() => set("type", key)}
                      className={`${c.bg} ${c.border} border rounded-lg p-2 text-center transition-all ${form.type === key ? "ring-2 ring-primary scale-105" : "opacity-70 hover:opacity-100"}`}
                    >
                      <div className="text-lg">{c.emoji}</div>
                      <p className={`text-[10px] font-medium ${c.color}`}>{c.label}</p>
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium mb-1">الاسم (EN)</label>
                  <input value={form.name} onChange={e => set("name", e.target.value)}
                    className="w-full border rounded-lg px-3 py-2 text-sm bg-muted/30 focus:outline-none focus:ring-2 focus:ring-primary/30" dir="ltr" />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">الاسم (AR)</label>
                  <input value={form.nameAr} onChange={e => set("nameAr", e.target.value)}
                    className="w-full border rounded-lg px-3 py-2 text-sm bg-muted/30 focus:outline-none focus:ring-2 focus:ring-primary/30" />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium mb-1">نسبة الخصم %</label>
                <input type="number" min={1} max={100} value={form.discountPercent} onChange={e => set("discountPercent", e.target.value)}
                  className="w-full border rounded-lg px-3 py-2 text-sm bg-muted/30 focus:outline-none focus:ring-2 focus:ring-primary/30" />
              </div>

              <div>
                <label className="block text-xs font-medium mb-1">الوصف (اختياري)</label>
                <textarea value={form.descriptionAr} onChange={e => set("descriptionAr", e.target.value)} rows={2}
                  className="w-full border rounded-lg px-3 py-2 text-sm bg-muted/30 focus:outline-none focus:ring-2 focus:ring-primary/30 resize-none" />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium mb-1">تاريخ البداية</label>
                  <input type="date" value={form.startDate} onChange={e => set("startDate", e.target.value)}
                    className="w-full border rounded-lg px-3 py-2 text-sm bg-muted/30 focus:outline-none focus:ring-2 focus:ring-primary/30" />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">تاريخ الانتهاء</label>
                  <input type="date" value={form.endDate} onChange={e => set("endDate", e.target.value)}
                    className="w-full border rounded-lg px-3 py-2 text-sm bg-muted/30 focus:outline-none focus:ring-2 focus:ring-primary/30" />
                </div>
              </div>

              {/* Product Selector */}
              <div className="border rounded-xl overflow-hidden">
                <div className="bg-muted/40 px-4 py-3 flex items-center justify-between border-b">
                  <div className="flex items-center gap-2">
                    <Package className="w-4 h-4 text-primary" />
                    <span className="text-sm font-semibold">المنتجات المشمولة بالخصم</span>
                    {selectedProductIds.length > 0 && (
                      <Badge className="text-xs">{selectedProductIds.length} محدد</Badge>
                    )}
                  </div>
                  <div className="flex gap-2">
                    <button type="button" onClick={selectAll} className="text-xs text-primary hover:underline">تحديد الكل</button>
                    <span className="text-muted-foreground">|</span>
                    <button type="button" onClick={clearAll} className="text-xs text-destructive hover:underline">إلغاء الكل</button>
                  </div>
                </div>

                {/* Search */}
                <div className="px-3 py-2 border-b bg-background">
                  <div className="relative">
                    <Search className="absolute right-2 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
                    <input
                      value={productSearch}
                      onChange={e => setProductSearch(e.target.value)}
                      placeholder="ابحث عن منتج..."
                      className="w-full text-xs border rounded-lg pr-8 pl-3 py-1.5 bg-muted/30 focus:outline-none focus:ring-1 focus:ring-primary/30"
                    />
                  </div>
                </div>

                {/* Products list */}
                <div className="max-h-52 overflow-y-auto divide-y">
                  {filteredProducts.length === 0 ? (
                    <p className="text-center text-xs text-muted-foreground py-6">لا توجد منتجات</p>
                  ) : filteredProducts.map((p: any) => {
                    const checked = selectedProductIds.includes(p.id);
                    return (
                      <label key={p.id} className={`flex items-center gap-3 px-4 py-2.5 cursor-pointer hover:bg-muted/30 transition-colors ${checked ? "bg-primary/5" : ""}`}>
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleProduct(p.id)}
                          className="accent-pink-500 w-4 h-4 rounded"
                        />
                        <div className="w-8 h-8 rounded-lg overflow-hidden bg-secondary flex-shrink-0">
                          {p.imageUrl ? (
                            <img src={p.imageUrl} alt={p.name} className="w-full h-full object-cover" />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-muted-foreground">
                              <Package className="w-4 h-4" />
                            </div>
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium truncate">{p.name}</p>
                          <p className="text-xs text-muted-foreground">{p.price} ₪</p>
                        </div>
                        {checked && (
                          <span className="text-xs text-primary font-semibold flex-shrink-0">
                            → {Math.round(p.price * (1 - form.discountPercent / 100))} ₪
                          </span>
                        )}
                      </label>
                    );
                  })}
                </div>

                {selectedProductIds.length > 0 && (
                  <div className="px-4 py-2 bg-primary/5 border-t text-xs text-primary font-medium">
                    ✓ سيُطبَّق خصم {form.discountPercent}% على {selectedProductIds.length} منتج عند تفعيل العرض
                  </div>
                )}
              </div>

              <div className="flex items-center gap-3">
                <label className="text-sm font-medium">تفعيل العرض</label>
                <button type="button" onClick={() => set("active", !form.active)}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${form.active ? "bg-primary" : "bg-gray-200"}`}>
                  <span className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${form.active ? "translate-x-6" : "translate-x-1"}`} />
                </button>
                <span className={`text-xs font-semibold ${form.active ? "text-primary" : "text-muted-foreground"}`}>
                  {form.active ? "نشط" : "متوقف"}
                </span>
              </div>

              <div className="flex gap-3 pt-2">
                <Button onClick={handleSave} className="flex-1" disabled={!form.name || !form.nameAr}>
                  {editId ? "تحديث" : "إنشاء العرض"}
                </Button>
                <Button variant="outline" onClick={() => setShowForm(false)}>إلغاء</Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
