import { useState } from "react";
import { AdminLayout } from "@/components/admin/admin-layout";
import { 
  useListCategories, 
  useCreateCategory, 
  useUpdateCategory, 
  useDeleteCategory,
  getListCategoriesQueryKey
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { LoadingScreen } from "@/components/ui/loading-screen";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { Plus, Edit2, Trash2, Image as ImageIcon } from "lucide-react";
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
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import type { Category } from "@workspace/api-client-react";
import { useAuth } from "@/hooks/use-auth";

const categorySchema = z.object({
  name: z.string().min(2, "الاسم مطلوب"),
  slug: z.string().min(2, "الرابط مطلوب"),
  icon: z.string().optional(),
  imageUrl: z.string().optional(),
});

type CategoryFormData = z.infer<typeof categorySchema>;

export default function AdminCategories() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const { token } = useAuth();
  const { data: categories, isLoading } = useListCategories();
  const [uploading, setUploading] = useState(false);
  const [previewImage, setPreviewImage] = useState<string>("");
  
  const createMutation = useCreateCategory({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListCategoriesQueryKey() });
        toast({ title: "تم إضافة الفئة بنجاح" });
        setIsFormOpen(false);
      }
    }
  });

  const updateMutation = useUpdateCategory({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListCategoriesQueryKey() });
        toast({ title: "تم تحديث الفئة بنجاح" });
        setIsFormOpen(false);
      }
    }
  });

  const deleteMutation = useDeleteCategory({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListCategoriesQueryKey() });
        toast({ title: "تم حذف الفئة بنجاح" });
        setDeleteId(null);
      }
    }
  });

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [deleteId, setDeleteId] = useState<number | null>(null);

  const { register, handleSubmit, reset, setValue, watch, formState: { errors } } = useForm<CategoryFormData>({
    resolver: zodResolver(categorySchema)
  });

  const watchedImageUrl = watch("imageUrl");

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

  const openAddForm = () => {
    setEditingCategory(null);
    setPreviewImage("");
    reset({ name: "", slug: "", icon: "", imageUrl: "" });
    setIsFormOpen(true);
  };

  const openEditForm = (category: Category) => {
    setEditingCategory(category);
    const imgUrl = (category as any).imageUrl ?? "";
    setPreviewImage(imgUrl);
    reset({ name: category.name, slug: category.slug, icon: category.icon || "", imageUrl: imgUrl });
    setIsFormOpen(true);
  };

  const onSubmit = (data: CategoryFormData) => {
    const payload: any = { name: data.name, slug: data.slug, icon: data.icon ?? null, imageUrl: data.imageUrl ?? null };
    if (editingCategory) {
      updateMutation.mutate({ id: editingCategory.id, data: payload });
    } else {
      createMutation.mutate({ data: payload });
    }
  };

  if (isLoading) {
    return <AdminLayout><LoadingScreen /></AdminLayout>;
  }

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h2 className="text-3xl font-bold font-heading">إدارة الفئات</h2>
            <p className="text-muted-foreground mt-1">إضافة وتعديل وحذف فئات المنتجات مع صور وأيقونات مخصصة.</p>
          </div>
          <Button onClick={openAddForm} className="rounded-xl px-6">
            <Plus className="w-5 h-5 ml-2" />
            إضافة فئة جديدة
          </Button>
        </div>

        <div className="bg-card rounded-2xl shadow-sm border border-border/50 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-right text-sm">
              <thead className="bg-secondary/50 text-muted-foreground">
                <tr>
                  <th className="px-6 py-4 font-medium w-24">الصورة/الأيقونة</th>
                  <th className="px-6 py-4 font-medium">الاسم</th>
                  <th className="px-6 py-4 font-medium">الرابط (Slug)</th>
                  <th className="px-6 py-4 font-medium w-32">الإجراءات</th>
                </tr>
              </thead>
              <tbody className="divide-y border-t">
                {categories?.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-6 py-8 text-center text-muted-foreground">
                      لا توجد فئات حالياً
                    </td>
                  </tr>
                ) : (
                  categories?.map((cat) => (
                    <tr key={cat.id} className="hover:bg-muted/30 transition-colors">
                      <td className="px-6 py-4">
                        {(cat as any).imageUrl ? (
                          <div className="w-12 h-12 rounded-xl overflow-hidden border bg-muted/20">
                            <img src={(cat as any).imageUrl} alt={cat.name} className="w-full h-full object-cover" />
                          </div>
                        ) : (
                          <span className="text-3xl">{cat.icon}</span>
                        )}
                      </td>
                      <td className="px-6 py-4 font-medium">{cat.name}</td>
                      <td className="px-6 py-4 font-mono text-muted-foreground">{cat.slug}</td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <Button variant="ghost" size="icon" className="h-8 w-8 text-blue-600 hover:text-blue-700 hover:bg-blue-50" onClick={() => openEditForm(cat)}>
                            <Edit2 className="w-4 h-4" />
                          </Button>
                          <Button variant="ghost" size="icon" className="h-8 w-8 text-red-600 hover:text-red-700 hover:bg-red-50" onClick={() => setDeleteId(cat.id)}>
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

        {/* Add/Edit Modal */}
        <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
          <DialogContent dir="rtl" className="sm:max-w-[480px]">
            <DialogHeader>
              <DialogTitle>{editingCategory ? "تعديل الفئة" : "إضافة فئة جديدة"}</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 py-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">اسم الفئة <span className="text-red-500">*</span></label>
                <Input {...register("name")} placeholder="مثال: أحذية نسائية" className="rounded-xl" />
                {errors.name && <p className="text-sm text-destructive">{errors.name.message}</p>}
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">الرابط (Slug - إنجليزي فقط) <span className="text-red-500">*</span></label>
                <Input {...register("slug")} placeholder="مثال: women" className="rounded-xl font-mono text-left" dir="ltr" />
                {errors.slug && <p className="text-sm text-destructive">{errors.slug.message}</p>}
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">الأيقونة (إيموجي)</label>
                <Input {...register("icon")} placeholder="مثال: 👠" className="rounded-xl text-2xl" />
                <p className="text-xs text-muted-foreground">ستظهر الأيقونة إذا لم تكن هناك صورة</p>
              </div>
              
              {/* Image Upload */}
              <div className="space-y-2">
                <label className="text-sm font-medium flex items-center gap-2">
                  <ImageIcon className="w-4 h-4" /> صورة الفئة
                </label>
                {(watchedImageUrl || previewImage) && (
                  <div className="relative w-full h-32 rounded-xl overflow-hidden border bg-muted/20">
                    <img src={watchedImageUrl || previewImage} alt="preview" className="w-full h-full object-cover" />
                    <button type="button" onClick={() => { setValue("imageUrl", ""); setPreviewImage(""); }}
                      className="absolute top-1 left-1 bg-black/50 text-white rounded-full w-6 h-6 flex items-center justify-center text-sm hover:bg-black/70">×</button>
                  </div>
                )}
                <label className={`flex items-center justify-center gap-2 border-2 border-dashed rounded-xl py-3 text-sm cursor-pointer transition-colors ${uploading ? "opacity-50 cursor-not-allowed" : "hover:border-primary hover:text-primary"}`}>
                  <ImageIcon className="w-4 h-4" />
                  {uploading ? "جاري الرفع..." : "رفع صورة للفئة"}
                  <input type="file" accept="image/*" className="hidden" disabled={uploading}
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      setUploading(true);
                      try {
                        const url = await uploadImage(file);
                        setValue("imageUrl", url);
                        setPreviewImage(url);
                      } catch { toast({ title: "فشل رفع الصورة", variant: "destructive" }); }
                      finally { setUploading(false); e.target.value = ""; }
                    }}
                  />
                </label>
                <Input {...register("imageUrl")} placeholder="أو أدخل رابط الصورة https://..." className="rounded-xl text-xs" dir="ltr" />
              </div>

              <DialogFooter className="pt-4 gap-2">
                <Button type="button" variant="outline" onClick={() => setIsFormOpen(false)} className="rounded-xl">إلغاء</Button>
                <Button type="submit" className="rounded-xl" disabled={createMutation.isPending || updateMutation.isPending || uploading}>
                  {editingCategory ? "حفظ التعديلات" : "إضافة"}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>

        {/* Delete Confirmation */}
        <AlertDialog open={!!deleteId} onOpenChange={(open) => !open && setDeleteId(null)}>
          <AlertDialogContent dir="rtl">
            <AlertDialogHeader>
              <AlertDialogTitle>هل أنت متأكد من الحذف؟</AlertDialogTitle>
              <AlertDialogDescription>
                هذا الإجراء لا يمكن التراجع عنه. سيتم حذف الفئة بشكل نهائي.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter className="gap-2">
              <AlertDialogCancel className="rounded-xl mt-0">إلغاء</AlertDialogCancel>
              <AlertDialogAction 
                className="rounded-xl bg-destructive text-destructive-foreground hover:bg-destructive/90"
                onClick={() => deleteId && deleteMutation.mutate({ id: deleteId })}
              >
                {deleteMutation.isPending ? "جاري الحذف..." : "نعم، احذف الفئة"}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>

      </div>
    </AdminLayout>
  );
}
