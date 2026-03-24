import { useState } from "react";
import { AdminLayout } from "@/components/admin/admin-layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/use-auth";
import { User, Lock, Save } from "lucide-react";

export default function AdminProfile() {
  const { user, token, updateUser } = useAuth();
  const { toast } = useToast();
  const [saving, setSaving] = useState(false);

  const [name, setName] = useState(user?.name ?? "");
  const [email, setEmail] = useState(user?.email ?? "");
  const [phone, setPhone] = useState(user?.phone ?? "");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const handleSaveInfo = async () => {
    setSaving(true);
    try {
      const res = await fetch(`${import.meta.env.BASE_URL}api/auth/profile`, {
        method: "PUT",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ name, email, phone }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "فشل الحفظ");
      updateUser(data);
      toast({ title: "تم تحديث البيانات بنجاح" });
    } catch (e: any) {
      toast({ title: e.message, variant: "destructive" });
    } finally { setSaving(false); }
  };

  const handleChangePassword = async () => {
    if (newPassword !== confirmPassword) {
      toast({ title: "كلمتا المرور غير متطابقتين", variant: "destructive" });
      return;
    }
    if (newPassword.length < 6) {
      toast({ title: "كلمة المرور يجب أن تكون 6 أحرف على الأقل", variant: "destructive" });
      return;
    }
    setSaving(true);
    try {
      const res = await fetch(`${import.meta.env.BASE_URL}api/auth/profile`, {
        method: "PUT",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "فشل التغيير");
      toast({ title: "تم تغيير كلمة المرور بنجاح" });
      setCurrentPassword(""); setNewPassword(""); setConfirmPassword("");
    } catch (e: any) {
      toast({ title: e.message, variant: "destructive" });
    } finally { setSaving(false); }
  };

  return (
    <AdminLayout>
      <div className="max-w-xl mx-auto space-y-8">
        <div>
          <h2 className="text-3xl font-bold font-heading">الملف الشخصي</h2>
          <p className="text-muted-foreground mt-1">تعديل بياناتك الشخصية وكلمة المرور.</p>
        </div>

        {/* Personal Info */}
        <div className="bg-card rounded-2xl shadow-sm border border-border/50 p-6 space-y-5">
          <div className="flex items-center gap-2 mb-2">
            <User className="w-5 h-5 text-primary" />
            <h3 className="font-bold text-lg">البيانات الشخصية</h3>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">الاسم</label>
            <Input value={name} onChange={e => setName(e.target.value)} className="rounded-xl" placeholder="اسمك" />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium">البريد الإلكتروني</label>
            <Input value={email} onChange={e => setEmail(e.target.value)} className="rounded-xl" placeholder="email@example.com" dir="ltr" />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium">رقم الهاتف</label>
            <Input value={phone} onChange={e => setPhone(e.target.value)} className="rounded-xl" placeholder="05xxxxxxxx" dir="ltr" />
          </div>
          <Button onClick={handleSaveInfo} disabled={saving} className="w-full rounded-xl">
            <Save className="w-4 h-4 ml-2" />
            {saving ? "جاري الحفظ..." : "حفظ البيانات"}
          </Button>
        </div>

        {/* Change Password */}
        <div className="bg-card rounded-2xl shadow-sm border border-border/50 p-6 space-y-5">
          <div className="flex items-center gap-2 mb-2">
            <Lock className="w-5 h-5 text-primary" />
            <h3 className="font-bold text-lg">تغيير كلمة المرور</h3>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">كلمة المرور الحالية</label>
            <Input type="password" value={currentPassword} onChange={e => setCurrentPassword(e.target.value)} className="rounded-xl" placeholder="••••••••" dir="ltr" />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium">كلمة المرور الجديدة</label>
            <Input type="password" value={newPassword} onChange={e => setNewPassword(e.target.value)} className="rounded-xl" placeholder="••••••••" dir="ltr" />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium">تأكيد كلمة المرور الجديدة</label>
            <Input type="password" value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} className="rounded-xl" placeholder="••••••••" dir="ltr" />
          </div>
          <Button onClick={handleChangePassword} disabled={saving} variant="outline" className="w-full rounded-xl border-primary text-primary hover:bg-primary hover:text-white">
            <Lock className="w-4 h-4 ml-2" />
            {saving ? "جاري التغيير..." : "تغيير كلمة المرور"}
          </Button>
        </div>
      </div>
    </AdminLayout>
  );
}
