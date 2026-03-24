import { useState } from "react";
import { AdminLayout } from "@/components/admin/admin-layout";
import { 
  useListProducts, 
  useListCategories,
  useCreateProduct, 
  useUpdateProduct, 
  useDeleteProduct,
  getListProductsQueryKey
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { LoadingScreen } from "@/components/ui/loading-screen";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/hooks/use-toast";
import { Plus, Edit2, Trash2, Search, Image as ImageIcon, Package, X } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import type { Product } from "@workspace/api-client-react";

const PRESET_SIZES = ["35", "36", "37", "38", "39", "40", "41", "42", "43", "44", "45", "46"];

const PRESET_COLORS = [
  { name: "أسود", hex: "#1a1a1a" },
  { name: "أبيض", hex: "#f5f5f5" },
  { name: "رمادي", hex: "#9e9e9e" },
  { name: "بيج", hex: "#d4b896" },
  { name: "بني", hex: "#795548" },
  { name: "كحلي", hex: "#1a237e" },
  { name: "وردي", hex: "#e91e8c" },
  { name: "أحمر", hex: "#f44336" },
  { name: "ذهبي", hex: "#ffc107" },
  { name: "فضي", hex: "#bdbdbd" },
];

const productSchema = z.object({
  name: z.string().min(2, "الاسم مطلوب"),
  description: z.string().optional(),
  price: z.coerce.number().min(0).optional().or(z.literal("").transform(() => undefined)),
  originalPrice: z.coerce.number().optional().or(z.literal("").transform(() => undefined)),
  discountPercent: z.coerce.number().min(0).max(100).optional().or(z.literal("").transform(() => undefined)),
  imageUrl: z.string().min(1, "الصورة مطلوبة"),
  categoryId: z.coerce.number().min(1, "الفئة مطلوبة"),
  isNew: z.boolean().default(false),
  onSale: z.boolean().default(false),
  inStock: z.boolean().default(true),
});

type ProductFormData = z.infer<typeof productSchema>;

export default function AdminProducts() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [searchTerm, setSearchTerm] = useState("");
  
  const { data: products, isLoading: productsLoading } = useListProducts({ search: searchTerm || undefined });
  const { data: categories, isLoading: categoriesLoading } = useListCategories();
  
  const createMutation = useCreateProduct({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListProductsQueryKey() });
        toast({ title: "تم إضافة المنتج بنجاح" });
        setIsFormOpen(false);
      }
    }
  });

  const updateMutation = useUpdateProduct({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListProductsQueryKey() });
        toast({ title: "تم تحديث المنتج بنجاح" });
        setIsFormOpen(false);
      }
    }
  });

  const deleteMutation = useDeleteProduct({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListProductsQueryKey() });
        toast({ title: "تم حذف المنتج بنجاح" });
        setDeleteId(null);
      }
    }
  });

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [uploading, setUploading] = useState(false);
  const [extraImages, setExtraImages] = useState<string[]>([]);
  const [selectedSizes, setSelectedSizes] = useState<string[]>([]);
  const [selectedColors, setSelectedColors] = useState<string[]>([]);
  const [customSize, setCustomSize] = useState("");
  const [extraCategoryIds, setExtraCategoryIds] = useState<number[]>([]);

  async function uploadImage(file: File): Promise<string> {
    const res = await fetch(`${import.meta.env.BASE_URL}api/storage/uploads/request-url`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: file.name, size: file.size, contentType: file.type }),
    });
    const { uploadURL, objectPath } = await res.json();
    await fetch(uploadURL, { method: "PUT", headers: { "Content-Type": file.type }, body: file });
    return `${import.meta.env.BASE_URL}api/storage${objectPath}`;
  }

  const { register, handleSubmit, control, reset, setValue, watch, formState: { errors } } = useForm<ProductFormData>({
    resolver: zodResolver(productSchema),
    defaultValues: { isNew: false, onSale: false, inStock: true }
  });

  const watchedPrice = watch("price");
  const watchedOriginalPrice = watch("originalPrice");
  const watchedDiscountPercent = watch("discountPercent");

  function handleDiscountChange(pct: number | string) {
    const pctNum = Number(pct);
    setValue("discountPercent", pctNum as any);
    const orig = Number(watchedOriginalPrice ?? watchedPrice);
    if (orig > 0 && pctNum > 0) {
      const finalPrice = Math.round(orig * (1 - pctNum / 100) * 100) / 100;
      if (!watchedOriginalPrice) setValue("originalPrice", watchedPrice as any);
      setValue("price", finalPrice);
    }
  }

  function handleOriginalPriceChange(orig: number | string) {
    setValue("originalPrice", Number(orig) as any);
    const pct = Number(watchedDiscountPercent);
    if (pct > 0 && Number(orig) > 0) {
      const finalPrice = Math.round(Number(orig) * (1 - pct / 100) * 100) / 100;
      setValue("price", finalPrice);
    }
  }

  const toggleSize = (size: string) => {
    setSelectedSizes(prev => prev.includes(size) ? prev.filter(s => s !== size) : [...prev, size]);
  };

  const addCustomSize = () => {
    const s = customSize.trim();
    if (s && !selectedSizes.includes(s)) {
      setSelectedSizes(prev => [...prev, s]);
    }
    setCustomSize("");
  };

  const toggleColor = (hex: string) => {
    setSelectedColors(prev => prev.includes(hex) ? prev.filter(c => c !== hex) : [...prev, hex]);
  };

  const openAddForm = () => {
    setEditingProduct(null);
    setExtraImages([]);
    setSelectedSizes([]);
    setSelectedColors([]);
    setExtraCategoryIds([]);
    setCustomSize("");
    reset({ name: "", description: "", price: 0, originalPrice: undefined, discountPercent: undefined, imageUrl: "", categoryId: 0, isNew: false, onSale: false, inStock: true });
    setIsFormOpen(true);
  };

  const openEditForm = (product: Product) => {
    setEditingProduct(product);
    setExtraImages(product.images?.filter(img => img !== product.imageUrl) ?? []);
    setSelectedSizes(product.sizes ?? []);
    setSelectedColors(product.colors ?? []);
    setCustomSize("");
    const existingCategoryIds: number[] = (product as any).categoryIds ?? [];
    setExtraCategoryIds(existingCategoryIds.filter((id: number) => id !== product.categoryId));
    reset({ 
      name: product.name, 
      description: product.description || "", 
      price: product.price, 
      originalPrice: product.originalPrice || undefined,
      discountPercent: (product as any).discountPercent || undefined,
      imageUrl: product.imageUrl, 
      categoryId: product.categoryId,
      isNew: product.isNew, 
      onSale: product.onSale, 
      inStock: product.inStock
    });
    setIsFormOpen(true);
  };

  const onSubmit = (data: ProductFormData) => {
    if (selectedSizes.length === 0) {
      toast({ title: "يرجى اختيار مقاس واحد على الأقل", variant: "destructive" });
      return;
    }
    const allImages = [data.imageUrl, ...extraImages.filter(img => img !== data.imageUrl)];
    // Build full categoryIds: primary + extra (no duplicates)
    const allCategoryIds = Array.from(new Set([data.categoryId, ...extraCategoryIds]));
    const payload = {
      name: data.name,
      description: data.description,
      price: data.price ?? 0,
      originalPrice: data.originalPrice || undefined,
      discountPercent: data.discountPercent ?? 0,
      imageUrl: data.imageUrl,
      categoryId: data.categoryId,
      categoryIds: allCategoryIds,
      sizes: selectedSizes,
      colors: selectedColors,
      isNew: data.isNew,
      onSale: data.onSale,
      inStock: data.inStock,
      images: allImages,
    };
    
    if (editingProduct) {
      updateMutation.mutate({ id: editingProduct.id, data: payload as any });
    } else {
      createMutation.mutate({ data: payload as any });
    }
  };

  if (productsLoading || categoriesLoading) {
    return <AdminLayout><LoadingScreen /></AdminLayout>;
  }

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h2 className="text-3xl font-bold font-heading">إدارة المنتجات</h2>
            <p className="text-muted-foreground mt-1">تحكم كامل في كتالوج المنتجات الخاص بك.</p>
          </div>
          <Button onClick={openAddForm} className="rounded-xl px-6 shadow-md shadow-primary/20">
            <Plus className="w-5 h-5 ml-2" />
            إضافة منتج جديد
          </Button>
        </div>

        <div className="bg-card rounded-2xl shadow-sm border border-border/50 p-4">
           <div className="relative max-w-md">
             <Search className="w-5 h-5 absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
             <Input 
               placeholder="ابحث عن منتج بالاسم..." 
               className="pr-10 rounded-xl bg-secondary/50 border-transparent focus:bg-background"
               value={searchTerm}
               onChange={(e) => setSearchTerm(e.target.value)}
             />
           </div>
        </div>

        <div className="bg-card rounded-2xl shadow-sm border border-border/50 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-right text-sm">
              <thead className="bg-secondary/50 text-muted-foreground">
                <tr>
                  <th className="px-6 py-4 font-medium w-20">الصورة</th>
                  <th className="px-6 py-4 font-medium">المنتج</th>
                  <th className="px-6 py-4 font-medium">الفئة</th>
                  <th className="px-6 py-4 font-medium">السعر</th>
                  <th className="px-6 py-4 font-medium">الحالة</th>
                  <th className="px-6 py-4 font-medium w-32">الإجراءات</th>
                </tr>
              </thead>
              <tbody className="divide-y border-t">
                {products?.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-6 py-12 text-center">
                      <Package className="w-12 h-12 text-muted-foreground/30 mx-auto mb-3" />
                      <p className="text-muted-foreground text-lg">لا توجد منتجات</p>
                    </td>
                  </tr>
                ) : (
                  products?.map((product) => (
                    <tr key={product.id} className="hover:bg-muted/30 transition-colors">
                      <td className="px-6 py-3">
                        <div className="w-12 h-12 rounded-lg bg-secondary overflow-hidden border">
                          <img src={product.imageUrl} alt={product.name} className="w-full h-full object-cover" />
                        </div>
                      </td>
                      <td className="px-6 py-3">
                        <p className="font-bold text-foreground">{product.name}</p>
                        <p className="text-xs text-muted-foreground truncate max-w-[200px]">{product.description}</p>
                      </td>
                      <td className="px-6 py-3">
                        <Badge variant="secondary" className="font-normal rounded-md">{product.categoryName}</Badge>
                      </td>
                      <td className="px-6 py-3">
                        <div className="font-bold text-primary">{product.price} ₪</div>
                        {product.originalPrice && (
                          <div className="text-xs text-muted-foreground line-through">{product.originalPrice} ₪</div>
                        )}
                      </td>
                      <td className="px-6 py-3">
                        <div className="flex flex-wrap gap-1">
                          {!product.inStock && <Badge variant="outline" className="bg-red-50 text-red-700 border-red-200">نفذت</Badge>}
                          {product.inStock && <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">متوفر</Badge>}
                          {product.isNew && <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">جديد</Badge>}
                          {product.onSale && <Badge variant="outline" className="bg-purple-50 text-purple-700 border-purple-200">خصم</Badge>}
                        </div>
                      </td>
                      <td className="px-6 py-3">
                        <div className="flex items-center gap-2">
                          <Button variant="ghost" size="icon" className="h-8 w-8 text-blue-600 hover:bg-blue-50" onClick={() => openEditForm(product)}>
                            <Edit2 className="w-4 h-4" />
                          </Button>
                          <Button variant="ghost" size="icon" className="h-8 w-8 text-red-600 hover:bg-red-50" onClick={() => setDeleteId(product.id)}>
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Add/Edit Form Modal */}
        <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
          <DialogContent dir="rtl" className="sm:max-w-[750px] p-0 overflow-hidden bg-card">
            <div className="px-6 py-4 border-b bg-muted/20">
              <DialogTitle className="text-xl font-bold font-heading">
                {editingProduct ? "تعديل المنتج" : "إضافة منتج جديد"}
              </DialogTitle>
            </div>
            
            <form onSubmit={handleSubmit(onSubmit)}>
              <div className="px-6 py-6 max-h-[75vh] overflow-y-auto space-y-6">
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Left column: Basic Info */}
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <label className="text-sm font-bold">اسم المنتج <span className="text-red-500">*</span></label>
                      <Input {...register("name")} placeholder="اسم الحذاء..." className="rounded-xl" />
                      {errors.name && <p className="text-xs text-destructive">{errors.name.message}</p>}
                    </div>
                    
                    {/* Primary Category */}
                    <div className="space-y-2">
                      <label className="text-sm font-bold">الفئة الرئيسية <span className="text-red-500">*</span></label>
                      <Controller
                        name="categoryId"
                        control={control}
                        render={({ field }) => (
                          <select
                            value={field.value}
                            onChange={e => field.onChange(Number(e.target.value))}
                            className="w-full h-10 px-3 py-2 rounded-xl border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                          >
                            <option value={0} disabled>اختر فئة...</option>
                            {categories?.map(c => (
                              <option key={c.id} value={c.id}>{c.icon} {c.name}</option>
                            ))}
                          </select>
                        )}
                      />
                      {errors.categoryId && <p className="text-xs text-destructive">{errors.categoryId.message}</p>}
                    </div>

                    {/* Extra Categories */}
                    <div className="space-y-2">
                      <label className="text-sm font-bold">
                        فئات إضافية
                        <span className="text-xs font-normal text-muted-foreground mr-2">(المنتج يظهر في أكثر من فئة)</span>
                      </label>
                      <div className="flex flex-wrap gap-2 p-3 rounded-xl border border-input bg-background/50">
                        {categories?.map(c => {
                          const primaryId = watch("categoryId");
                          if (c.id === primaryId) return null;
                          const checked = extraCategoryIds.includes(c.id);
                          return (
                            <button
                              key={c.id}
                              type="button"
                              onClick={() => setExtraCategoryIds(prev =>
                                checked ? prev.filter(id => id !== c.id) : [...prev, c.id]
                              )}
                              className={`px-3 py-1 rounded-lg text-xs font-medium border-2 transition-all ${
                                checked
                                  ? "bg-primary/10 border-primary text-primary"
                                  : "bg-background border-border text-muted-foreground hover:border-primary/50"
                              }`}
                            >
                              {c.icon} {c.name}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Prices */}
                    <div className="space-y-2">
                      <label className="text-sm font-bold">السعر الأصلي (₪)</label>
                      <Input type="number" step="0.01" placeholder="السعر قبل الخصم" className="rounded-xl" dir="ltr"
                        {...register("originalPrice")}
                        onChange={e => handleOriginalPriceChange(e.target.value)}
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-bold">نسبة الخصم % <span className="text-muted-foreground font-normal text-xs">(اختياري)</span></label>
                      <div className="flex gap-2 items-center">
                        <Input type="number" min={0} max={100} step={1} placeholder="مثال: 20"
                          className="rounded-xl" dir="ltr"
                          {...register("discountPercent")}
                          onChange={e => handleDiscountChange(e.target.value)}
                        />
                        <span className="text-sm text-muted-foreground whitespace-nowrap">%</span>
                      </div>
                      <p className="text-[10px] text-muted-foreground">أدخل السعر الأصلي ثم نسبة الخصم لحساب السعر النهائي تلقائياً</p>
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-bold">السعر النهائي (₪) <span className="text-muted-foreground font-normal text-xs">(اختياري)</span></label>
                      <Input type="number" step="0.01" {...register("price")} placeholder="0.00" className="rounded-xl" dir="ltr" />
                      {errors.price && <p className="text-xs text-destructive">{errors.price.message}</p>}
                    </div>
                  </div>

                  {/* Right column: Image */}
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <label className="text-sm font-bold flex items-center gap-2">
                        <ImageIcon className="w-4 h-4" /> الصورة الرئيسية <span className="text-red-500">*</span>
                      </label>
                      {watch("imageUrl") && (
                        <div className="relative w-full h-32 rounded-xl overflow-hidden border bg-muted/20">
                          <img src={watch("imageUrl")} alt="preview" className="w-full h-full object-contain" />
                          <button type="button" onClick={() => setValue("imageUrl", "")}
                            className="absolute top-1 left-1 bg-black/50 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs hover:bg-black/70">×</button>
                        </div>
                      )}
                      <label className={`flex items-center justify-center gap-2 border-2 border-dashed rounded-xl py-2.5 text-sm cursor-pointer transition-colors ${uploading ? "opacity-50 cursor-not-allowed" : "hover:border-primary hover:text-primary"}`}>
                        <ImageIcon className="w-4 h-4" />
                        {uploading ? "جاري الرفع..." : "رفع صورة"}
                        <input type="file" accept="image/*" className="hidden" disabled={uploading}
                          onChange={async (e) => {
                            const file = e.target.files?.[0];
                            if (!file) return;
                            setUploading(true);
                            try {
                              const url = await uploadImage(file);
                              setValue("imageUrl", url, { shouldValidate: true });
                            } catch { toast({ title: "فشل رفع الصورة", variant: "destructive" }); }
                            finally { setUploading(false); e.target.value = ""; }
                          }}
                        />
                      </label>
                      <Input {...register("imageUrl")} placeholder="أو أدخل رابط الصورة https://..." className="rounded-xl text-xs" dir="ltr" />
                      {errors.imageUrl && <p className="text-xs text-destructive">{errors.imageUrl.message}</p>}
                    </div>

                    {/* Extra images */}
                    <div className="space-y-2">
                      <label className="text-sm font-bold">صور إضافية</label>
                      <div className="flex flex-wrap gap-2">
                        {extraImages.map((img, i) => (
                          <div key={i} className="relative w-16 h-16 rounded-lg overflow-hidden border bg-muted/20">
                            <img src={img} alt="" className="w-full h-full object-cover" />
                            <button type="button" onClick={() => setExtraImages(ex => ex.filter((_, idx) => idx !== i))}
                              className="absolute top-0 left-0 bg-black/50 text-white w-4 h-4 flex items-center justify-center text-xs">×</button>
                          </div>
                        ))}
                        <label className={`w-16 h-16 border-2 border-dashed rounded-lg flex items-center justify-center cursor-pointer hover:border-primary text-muted-foreground hover:text-primary text-2xl transition-colors ${uploading ? "opacity-50" : ""}`}>
                          +
                          <input type="file" accept="image/*" className="hidden" multiple disabled={uploading}
                            onChange={async (e) => {
                              const files = Array.from(e.target.files ?? []);
                              setUploading(true);
                              try {
                                const urls = await Promise.all(files.map(uploadImage));
                                setExtraImages(ex => [...ex, ...urls]);
                              } catch { toast({ title: "فشل رفع الصور", variant: "destructive" }); }
                              finally { setUploading(false); e.target.value = ""; }
                            }}
                          />
                        </label>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Description */}
                <div className="space-y-2">
                  <label className="text-sm font-bold">الوصف</label>
                  <Textarea {...register("description")} placeholder="وصف تفصيلي للمنتج..." className="rounded-xl min-h-[80px]" />
                </div>

                {/* Sizes as buttons */}
                <div className="space-y-3">
                  <label className="text-sm font-bold">المقاسات المتوفرة <span className="text-red-500">*</span></label>
                  <div className="flex flex-wrap gap-2">
                    {PRESET_SIZES.map(size => (
                      <button
                        key={size}
                        type="button"
                        onClick={() => toggleSize(size)}
                        className={`w-12 h-10 rounded-lg text-sm font-bold border-2 transition-all ${
                          selectedSizes.includes(size)
                            ? "bg-primary text-white border-primary shadow-md"
                            : "bg-background text-foreground border-border hover:border-primary/60"
                        }`}
                      >
                        {size}
                      </button>
                    ))}
                  </div>
                  <div className="flex gap-2 items-center">
                    <Input
                      value={customSize}
                      onChange={e => setCustomSize(e.target.value)}
                      placeholder="مقاس مخصص..."
                      className="rounded-xl max-w-[120px] h-9 text-sm"
                      dir="ltr"
                      onKeyDown={e => e.key === "Enter" && (e.preventDefault(), addCustomSize())}
                    />
                    <Button type="button" variant="outline" size="sm" onClick={addCustomSize} className="rounded-xl h-9">إضافة</Button>
                    {selectedSizes.filter(s => !PRESET_SIZES.includes(s)).map(s => (
                      <span key={s} className="inline-flex items-center gap-1 bg-primary/10 text-primary px-2 py-1 rounded-lg text-xs font-bold">
                        {s}
                        <button type="button" onClick={() => setSelectedSizes(prev => prev.filter(x => x !== s))}>
                          <X className="w-3 h-3" />
                        </button>
                      </span>
                    ))}
                  </div>
                  {selectedSizes.length === 0 && <p className="text-xs text-destructive">يرجى اختيار مقاس واحد على الأقل</p>}
                </div>

                {/* Colors as circles */}
                <div className="space-y-3">
                  <label className="text-sm font-bold">الألوان المتوفرة <span className="text-muted-foreground font-normal text-xs">(اختياري)</span></label>
                  <div className="flex flex-wrap gap-3">
                    {PRESET_COLORS.map(color => (
                      <button
                        key={color.hex}
                        type="button"
                        title={color.name}
                        onClick={() => toggleColor(color.hex)}
                        className={`w-9 h-9 rounded-full border-4 transition-all hover:scale-110 ${
                          selectedColors.includes(color.hex)
                            ? "border-primary shadow-lg scale-110"
                            : "border-transparent shadow"
                        }`}
                        style={{ backgroundColor: color.hex }}
                      />
                    ))}
                  </div>
                  {selectedColors.length > 0 && (
                    <div className="flex flex-wrap gap-2 items-center">
                      <span className="text-xs text-muted-foreground">المحددة:</span>
                      {selectedColors.map(hex => {
                        const c = PRESET_COLORS.find(p => p.hex === hex);
                        return (
                          <span key={hex} className="inline-flex items-center gap-1.5 bg-secondary px-2 py-1 rounded-full text-xs">
                            <span className="w-3 h-3 rounded-full border" style={{ backgroundColor: hex }} />
                            {c?.name ?? hex}
                            <button type="button" onClick={() => setSelectedColors(prev => prev.filter(x => x !== hex))} className="text-muted-foreground hover:text-destructive">
                              <X className="w-3 h-3" />
                            </button>
                          </span>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Status Switches */}
                <div className="bg-secondary/30 rounded-xl p-4 grid grid-cols-1 sm:grid-cols-3 gap-4 border">
                  <div className="flex items-center justify-between">
                    <label className="text-sm font-medium">متوفر في المخزون</label>
                    <Controller name="inStock" control={control} render={({ field }) => (
                      <Switch id="inStock" checked={field.value} onCheckedChange={field.onChange} />
                    )} />
                  </div>
                  <div className="flex items-center justify-between">
                    <label className="text-sm font-medium">موديل جديد</label>
                    <Controller name="isNew" control={control} render={({ field }) => (
                      <Switch id="isNew" checked={field.value} onCheckedChange={field.onChange} />
                    )} />
                  </div>
                  <div className="flex items-center justify-between">
                    <label className="text-sm font-medium">يوجد خصم (Sale)</label>
                    <Controller name="onSale" control={control} render={({ field }) => (
                      <Switch id="onSale" checked={field.value} onCheckedChange={field.onChange} />
                    )} />
                  </div>
                </div>
              </div>

              <div className="px-6 py-4 border-t bg-muted/10 flex justify-end gap-3">
                <Button type="button" variant="outline" onClick={() => setIsFormOpen(false)} className="rounded-xl px-6">إلغاء</Button>
                <Button type="submit" className="rounded-xl px-8 shadow-md shadow-primary/20" disabled={createMutation.isPending || updateMutation.isPending}>
                  {editingProduct ? "حفظ التعديلات" : "إضافة المنتج"}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>

        {/* Delete Confirmation */}
        <AlertDialog open={!!deleteId} onOpenChange={(open) => !open && setDeleteId(null)}>
          <AlertDialogContent dir="rtl">
            <AlertDialogHeader>
              <AlertDialogTitle>حذف المنتج؟</AlertDialogTitle>
              <AlertDialogDescription>هل أنت متأكد؟ لا يمكن التراجع عن هذا الإجراء.</AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter className="gap-2">
              <AlertDialogCancel className="rounded-xl mt-0">إلغاء</AlertDialogCancel>
              <AlertDialogAction 
                className="rounded-xl bg-destructive text-destructive-foreground hover:bg-destructive/90"
                onClick={() => deleteId && deleteMutation.mutate({ id: deleteId })}
              >
                {deleteMutation.isPending ? "جاري الحذف..." : "حذف المنتج"}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>

      </div>
    </AdminLayout>
  );
}
