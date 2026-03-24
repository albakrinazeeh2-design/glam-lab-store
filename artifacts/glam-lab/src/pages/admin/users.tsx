import { useState } from "react";
import { AdminLayout } from "@/components/admin/admin-layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/use-auth";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Plus, Edit2, Trash2, Users, Shield, User } from "lucide-react";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from "@/components/ui/dialog";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { LoadingScreen } from "@/components/ui/loading-screen";

interface StaffUser {
  id: string;
  name: string;
  email: string;
  phone?: string;
  role: "admin" | "employee";
  createdAt: string;
}

function useStaffUsers(token: string | null) {
  return useQuery<StaffUser[]>({
    queryKey: ["admin-users"],
    queryFn: async () => {
      const res = await fetch(`${import.meta.env.BASE_URL}api/admin/users`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error("Failed to fetch users");
      return res.json();
    },
    enabled: !!token,
  });
}

export default function AdminUsers() {
  const { token, user: me } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: users, isLoading } = useStaffUsers(token);

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<StaffUser | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const [formName, setFormName] = useState("");
  const [formEmail, setFormEmail] = useState("");
  const [formPhone, setFormPhone] = useState("");
  const [formPassword, setFormPassword] = useState("");
  const [formRole, setFormRole] = useState<"admin" | "employee">("employee");

  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  function openAdd() {
    setEditingUser(null);
    setFormName(""); setFormEmail(""); setFormPhone(""); setFormPassword(""); setFormRole("employee");
    setIsFormOpen(true);
  }

  function openEdit(u: StaffUser) {
    setEditingUser(u);
    setFormName(u.name); setFormEmail(u.email); setFormPhone(u.phone ?? ""); setFormPassword(""); setFormRole(u.role);
    setIsFormOpen(true);
  }

  async function handleSave() {
    if (!formName || !formEmail) {
      toast({ title: "الاسم والبريد الإلكتروني مطلوبان", variant: "destructive" });
      return;
    }
    if (!editingUser && !formPassword) {
      toast({ title: "كلمة المرور مطلوبة للمستخدم الجديد", variant: "destructive" });
      return;
    }
    setSaving(true);
    try {
      const body: any = { name: formName, email: formEmail, phone: formPhone, role: formRole };
      if (formPassword) body.password = formPassword;

      const url = editingUser
        ? `${import.meta.env.BASE_URL}api/admin/users/${editingUser.id}`
        : `${import.meta.env.BASE_URL}api/admin/users`;
      const method = editingUser ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "فشل الحفظ");
      queryClient.invalidateQueries({ queryKey: ["admin-users"] });
      toast({ title: editingUser ? "تم تحديث المستخدم" : "تم إضافة المستخدم بنجاح" });
      setIsFormOpen(false);
    } catch (e: any) {
      toast({ title: e.message, variant: "destructive" });
    } finally { setSaving(false); }
  }

  async function handleDelete() {
    if (!deleteId) return;
    setDeleting(true);
    try {
      const res = await fetch(`${import.meta.env.BASE_URL}api/admin/users/${deleteId}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "فشل الحذف");
      queryClient.invalidateQueries({ queryKey: ["admin-users"] });
      toast({ title: "تم حذف المستخدم" });
      setDeleteId(null);
    } catch (e: any) {
      toast({ title: e.message, variant: "destructive" });
    } finally { setDeleting(false); }
  }

  if (isLoading) return <AdminLayout><LoadingScreen /></AdminLayout>;

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h2 className="text-3xl font-bold font-heading">إدارة الموظفين</h2>
            <p className="text-muted-foreground mt-1">إضافة وتعديل وحذف المديرين والموظفين.</p>
          </div>
          <Button onClick={openAdd} className="rounded-xl px-6">
            <Plus className="w-5 h-5 ml-2" />
            إضافة موظف جديد
          </Button>
        </div>

        <div className="bg-card rounded-2xl shadow-sm border border-border/50 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-right text-sm">
              <thead className="bg-secondary/50 text-muted-foreground">
                <tr>
                  <th className="px-6 py-4 font-medium">الاسم</th>
                  <th className="px-6 py-4 font-medium">البريد الإلكتروني</th>
                  <th className="px-6 py-4 font-medium">رقم الهاتف</th>
                  <th className="px-6 py-4 font-medium">الصلاحية</th>
                  <th className="px-6 py-4 font-medium w-32">الإجراءات</th>
                </tr>
              </thead>
              <tbody className="divide-y border-t">
                {!users || users.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-6 py-10 text-center">
                      <Users className="w-10 h-10 text-muted-foreground/30 mx-auto mb-2" />
                      <p className="text-muted-foreground">لا يوجد موظفون بعد</p>
                    </td>
                  </tr>
                ) : users.map(u => (
                  <tr key={u.id} className="hover:bg-muted/30 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                          {u.role === "admin" ? <Shield className="w-4 h-4 text-primary" /> : <User className="w-4 h-4 text-primary" />}
                        </div>
                        <span className="font-medium">{u.name}</span>
                        {u.id === me?.id && <Badge variant="outline" className="text-xs">أنت</Badge>}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-muted-foreground font-mono text-xs">{u.email}</td>
                    <td className="px-6 py-4 text-muted-foreground">{u.phone || "—"}</td>
                    <td className="px-6 py-4">
                      {u.role === "admin"
                        ? <Badge className="bg-primary/10 text-primary border-primary/20">مدير</Badge>
                        : <Badge variant="secondary">موظف</Badge>}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <Button variant="ghost" size="icon" className="h-8 w-8 text-blue-600 hover:bg-blue-50" onClick={() => openEdit(u)}>
                          <Edit2 className="w-4 h-4" />
                        </Button>
                        {u.id !== me?.id && (
                          <Button variant="ghost" size="icon" className="h-8 w-8 text-red-600 hover:bg-red-50" onClick={() => setDeleteId(u.id)}>
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Add/Edit Dialog */}
        <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
          <DialogContent dir="rtl" className="sm:max-w-[440px]">
            <DialogHeader>
              <DialogTitle>{editingUser ? "تعديل بيانات الموظف" : "إضافة موظف جديد"}</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">الاسم <span className="text-red-500">*</span></label>
                <Input value={formName} onChange={e => setFormName(e.target.value)} placeholder="اسم الموظف" className="rounded-xl" />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">البريد الإلكتروني <span className="text-red-500">*</span></label>
                <Input value={formEmail} onChange={e => setFormEmail(e.target.value)} placeholder="email@example.com" className="rounded-xl" dir="ltr" />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">رقم الهاتف</label>
                <Input value={formPhone} onChange={e => setFormPhone(e.target.value)} placeholder="05xxxxxxxx" className="rounded-xl" dir="ltr" />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">
                  كلمة المرور {editingUser && <span className="text-muted-foreground font-normal text-xs">(اتركها فارغة لعدم التغيير)</span>}
                  {!editingUser && <span className="text-red-500">*</span>}
                </label>
                <Input type="password" value={formPassword} onChange={e => setFormPassword(e.target.value)} placeholder="••••••••" className="rounded-xl" dir="ltr" />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">الصلاحية <span className="text-red-500">*</span></label>
                <select
                  value={formRole}
                  onChange={e => setFormRole(e.target.value as any)}
                  className="w-full h-10 px-3 rounded-xl border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
                >
                  <option value="employee">موظف</option>
                  <option value="admin">مدير</option>
                </select>
              </div>
            </div>
            <DialogFooter className="gap-2">
              <Button variant="outline" onClick={() => setIsFormOpen(false)} className="rounded-xl">إلغاء</Button>
              <Button onClick={handleSave} disabled={saving} className="rounded-xl">
                {saving ? "جاري الحفظ..." : editingUser ? "حفظ التعديلات" : "إضافة"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Delete Confirmation */}
        <AlertDialog open={!!deleteId} onOpenChange={open => !open && setDeleteId(null)}>
          <AlertDialogContent dir="rtl">
            <AlertDialogHeader>
              <AlertDialogTitle>هل أنت متأكد من الحذف؟</AlertDialogTitle>
              <AlertDialogDescription>سيتم حذف الموظف بشكل نهائي ولن يتمكن من الدخول للوحة التحكم.</AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter className="gap-2">
              <AlertDialogCancel className="rounded-xl mt-0">إلغاء</AlertDialogCancel>
              <AlertDialogAction
                className="rounded-xl bg-destructive text-destructive-foreground hover:bg-destructive/90"
                onClick={handleDelete}
              >
                {deleting ? "جاري الحذف..." : "نعم، احذف"}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </AdminLayout>
  );
}
