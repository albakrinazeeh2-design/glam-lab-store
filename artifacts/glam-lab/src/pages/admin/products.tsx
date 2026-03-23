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
import { Plus, Edit2, Trash2, Search, Image as ImageIcon, Package } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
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

const productSchema = z.object({
  name: z.string().min(2, "الاسم مطلوب"),
  description: z.string().optional(),
  price: z.coerce.number().min(0.01, "السعر مطلوب ويجب أن يكون أكبر من 0"),
  originalPrice: z.coerce.number().optional().or(z.literal("").transform(() => undefined)),
  imageUrl: z.string().min(1, "الصورة مطلوبة"),
  categoryId: z.coerce.number().min(1, "الفئة مطلوبة"),
  sizesString: z.string().min(1, "المقاسات مطلوبة"),
  colorsString: z.string().optional(),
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
    defaultValues: {
      isNew: false,
      onSale: false,
      inStock: true,
    }
  });

  const openAddForm = () => {
    setEditingProduct(null);
    setExtraImages([]);
    reset({ 
      name: "", description: "", price: 0, originalPrice: undefined, imageUrl: "", categoryId: 0,
      sizesString: "", colorsString: "", isNew: false, onSale: false, inStock: true
    });
    setIsFormOpen(true);
  };

  const openEditForm = (product: Product) => {
    setEditingProduct(product);
    setExtraImages(product.images?.filter(img => img !== product.imageUrl) ?? []);
    reset({ 
      name: product.name, 
      description: product.description || "", 
      price: product.price, 
      originalPrice: product.originalPrice || undefined, 
      imageUrl: product.imageUrl, 
      categoryId: product.categoryId,
      sizesString: product.sizes.join(", "), 
      colorsString: product.colors ? product.colors.join(", ") : "", 
      isNew: product.isNew, 
      onSale: product.onSale, 
      inStock: product.inStock
    });
    setIsFormOpen(true);
  };

  const onSubmit = (data: ProductFormData) => {
    const allImages = [data.imageUrl, ...extraImages.filter(img => img !== data.imageUrl)];
    const payload = {
      ...data,
      sizes: data.sizesString.split(",").map(s => s.trim()).filter(Boolean),
      colors: data.colorsString ? data.colorsString.split(",").map(s => s.trim()).filter(Boolean) : [],
      originalPrice: data.originalPrice || undefined,
      images: allImages,
    };
    
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { sizesString, colorsString, ...finalData } = payload;

    if (editingProduct) {
      updateMutation.mutate({ id: editingProduct.id, data: finalData as any });
    } else {
      createMutation.mutate({ data: finalData as any });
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
                      <p className="text-muted-foreground text-lg">لا توجد منتجات متطابقة</p>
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
                          {!product.inStock && <Badge variant="outline" className="bg-red-50 text-red-700 border-red-200">نفذت الكمية</Badge>}
                          {product.inStock && <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">متوفر</Badge>}
                          {product.isNew && <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">جديد</Badge>}
                          {product.onSale && <Badge variant="outline" className="bg-purple-50 text-purple-700 border-purple-200">تخفيض</Badge>}
                        </div>
                      </td>
                      <td className="px-6 py-3">
                        <div className="flex items-center gap-2">
                          <Button variant="ghost" size="icon" className="h-8 w-8 text-blue-600 hover:text-blue-700 hover:bg-blue-50" onClick={() => openEditForm(product)}>
                            <Edit2 className="w-4 h-4" />
                          </Button>
                          <Button variant="ghost" size="icon" className="h-8 w-8 text-red-600 hover:text-red-700 hover:bg-red-50" onClick={() => setDeleteId(product.id)}>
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
          <DialogContent dir="rtl" className="sm:max-w-[700px] p-0 overflow-hidden bg-card">
            <div className="px-6 py-4 border-b bg-muted/20">
              <DialogTitle className="text-xl font-bold font-heading">
                {editingProduct ? "تعديل المنتج" : "إضافة منتج جديد"}
              </DialogTitle>
            </div>
            
            <form onSubmit={handleSubmit(onSubmit)}>
              <div className="px-6 py-6 max-h-[70vh] overflow-y-auto space-y-6">
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Basic Info */}
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <label className="text-sm font-bold">اسم المنتج <span className="text-red-500">*</span></label>
                      <Input {...register("name")} placeholder="اسم الحذاء..." className="rounded-xl" />
                      {errors.name && <p className="text-xs text-destructive">{errors.name.message}</p>}
                    </div>
                    
                    <div className="space-y-2">
                      <label className="text-sm font-bold">الفئة <span className="text-red-500">*</span></label>
                      <select 
                        {...register("categoryId")} 
                        className="w-full h-10 px-3 py-2 rounded-xl border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                      >
                        <option value="0" disabled>اختر فئة...</option>
                        {categories?.map(c => (
                          <option key={c.id} value={c.id}>{c.name}</option>
                        ))}
                      </select>
                      {errors.categoryId && <p className="text-xs text-destructive">{errors.categoryId.message}</p>}
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <label className="text-sm font-bold">السعر (₪) <span className="text-red-500">*</span></label>
                        <Input type="number" step="0.01" {...register("price")} placeholder="0.00" className="rounded-xl" dir="ltr" />
                        {errors.price && <p className="text-xs text-destructive">{errors.price.message}</p>}
                      </div>
                      <div className="space-y-2">
                        <label className="text-sm font-bold text-muted-foreground">السعر قبل الخصم</label>
                        <Input type="number" step="0.01" {...register("originalPrice")} placeholder="اختياري" className="rounded-xl" dir="ltr" />
                      </div>
                    </div>
                  </div>

                  {/* Media & Variants */}
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <label className="text-sm font-bold flex items-center gap-2">
                        <ImageIcon className="w-4 h-4" /> الصورة الرئيسية <span className="text-red-500">*</span>
                      </label>
                      {/* Image preview */}
                      {watch("imageUrl") && (
                        <div className="relative w-full h-32 rounded-xl overflow-hidden border bg-muted/20">
                          <img src={watch("imageUrl")} alt="preview" className="w-full h-full object-contain" />
                          <button type="button" onClick={() => setValue("imageUrl", "")} className="absolute top-1 left-1 bg-black/50 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs hover:bg-black/70">×</button>
                        </div>
                      )}
                      {/* Upload button */}
                      <div className="flex gap-2">
                        <label className={`flex-1 flex items-center justify-center gap-2 border-2 border-dashed rounded-xl py-2.5 text-sm cursor-pointer transition-colors ${uploading ? "opacity-50 cursor-not-allowed" : "hover:border-primary hover:text-primary"}`}>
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
                      </div>
                      {/* OR URL input */}
                      <Input {...register("imageUrl")} placeholder="أو أدخل رابط الصورة https://..." className="rounded-xl text-xs" dir="ltr" />
                      {errors.imageUrl && <p className="text-xs text-destructive">{errors.imageUrl.message}</p>}
                    </div>

                    {/* Additional images */}
                    <div className="space-y-2">
                      <label className="text-sm font-bold flex items-center gap-2">
                        <ImageIcon className="w-4 h-4" /> صور إضافية
                        <span className="text-xs font-normal text-muted-foreground">(اختياري - أكثر من صورة)</span>
                      </label>
                      <div className="flex flex-wrap gap-2">
                        {extraImages.map((img, i) => (
                          <div key={i} className="relative w-16 h-16 rounded-lg overflow-hidden border bg-muted/20">
                            <img src={img} alt="" className="w-full h-full object-cover" />
                            <button type="button" onClick={() => setExtraImages(ex => ex.filter((_, idx) => idx !== i))}
                              className="absolute top-0 left-0 bg-black/50 text-white w-4 h-4 flex items-center justify-center text-xs hover:bg-black/70">×</button>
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

                    <div className="space-y-2">
                      <label className="text-sm font-bold">المقاسات المتوفرة <span className="text-red-500">*</span></label>
                      <Input {...register("sizesString")} placeholder="38, 39, 40, 41" className="rounded-xl" dir="ltr" />
                      <p className="text-[10px] text-muted-foreground">افصل بين المقاسات بفاصلة</p>
                      {errors.sizesString && <p className="text-xs text-destructive">{errors.sizesString.message}</p>}
                    </div>

                    <div className="space-y-2">
                      <label className="text-sm font-bold">الألوان المتوفرة</label>
                      <Input {...register("colorsString")} placeholder="أسود, أبيض, وردي" className="rounded-xl" />
                      <p className="text-[10px] text-muted-foreground">افصل بين الألوان بفاصلة (اختياري)</p>
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-bold">الوصف</label>
                  <Textarea {...register("description")} placeholder="وصف تفصيلي للمنتج..." className="rounded-xl min-h-[100px]" />
                </div>

                {/* Status Switches */}
                <div className="bg-secondary/30 rounded-xl p-4 grid grid-cols-1 sm:grid-cols-3 gap-4 border">
                  <div className="flex items-center justify-between">
                    <label className="text-sm font-medium cursor-pointer" htmlFor="inStock">متوفر في المخزون</label>
                    <Controller name="inStock" control={control} render={({ field }) => (
                      <Switch id="inStock" checked={field.value} onCheckedChange={field.onChange} />
                    )} />
                  </div>
                  <div className="flex items-center justify-between">
                    <label className="text-sm font-medium cursor-pointer" htmlFor="isNew">موديل جديد</label>
                    <Controller name="isNew" control={control} render={({ field }) => (
                      <Switch id="isNew" checked={field.value} onCheckedChange={field.onChange} />
                    )} />
                  </div>
                  <div className="flex items-center justify-between">
                    <label className="text-sm font-medium cursor-pointer" htmlFor="onSale">يوجد خصم (Sale)</label>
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
              <AlertDialogDescription>
                هل أنت متأكد من رغبتك في حذف هذا المنتج بشكل نهائي؟ لا يمكن التراجع عن هذا الإجراء.
              </AlertDialogDescription>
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
