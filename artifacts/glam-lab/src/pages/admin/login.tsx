import { useState } from "react";
import { useLocation } from "wouter";
import { Store, Lock, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { useAdminLogin } from "@workspace/api-client-react";

export default function AdminLogin() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [password, setPassword] = useState("");

  const loginMutation = useAdminLogin({
    mutation: {
      onSuccess: (data) => {
        if (data.success && data.token) {
          localStorage.setItem("glamlab_admin_token", data.token);
          toast({
            title: "تم تسجيل الدخول بنجاح",
            description: "مرحباً بك في لوحة الإدارة",
          });
          setLocation("/admin");
        }
      },
      onError: () => {
        toast({
          title: "خطأ في تسجيل الدخول",
          description: "كلمة المرور غير صحيحة",
          variant: "destructive",
        });
      }
    }
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!password) return;
    
    loginMutation.mutate({
      data: { password }
    });
  };

  return (
    <div dir="rtl" className="min-h-screen flex items-center justify-center bg-muted/30 p-4 font-sans">
      <div className="w-full max-w-md bg-card rounded-3xl shadow-xl shadow-black/5 border border-border/50 overflow-hidden">
        <div className="p-8 text-center bg-primary/5 border-b border-border/50">
          <div className="w-16 h-16 bg-primary text-white rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg shadow-primary/25">
            <Store className="w-8 h-8" />
          </div>
          <h1 className="text-2xl font-bold font-heading text-foreground">Glam Lab Admin</h1>
          <p className="text-muted-foreground mt-2">قم بتسجيل الدخول للوصول إلى لوحة التحكم</p>
        </div>
        
        <form onSubmit={handleSubmit} className="p-8 space-y-6">
          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground">كلمة المرور</label>
            <div className="relative">
              <Lock className="w-5 h-5 absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <Input 
                type="password" 
                placeholder="أدخل كلمة المرور (admin123)"
                className="pr-10 h-12 rounded-xl bg-secondary/50 border-transparent focus:bg-background focus:border-primary focus:ring-primary/20 transition-all"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
          </div>

          <Button 
            type="submit" 
            className="w-full h-12 rounded-xl font-bold text-lg group"
            disabled={loginMutation.isPending}
          >
            {loginMutation.isPending ? "جاري التحقق..." : (
              <>
                تسجيل الدخول
                <ArrowLeft className="w-5 h-5 mr-2 group-hover:-translate-x-1 transition-transform" />
              </>
            )}
          </Button>
        </form>
      </div>
    </div>
  );
}
