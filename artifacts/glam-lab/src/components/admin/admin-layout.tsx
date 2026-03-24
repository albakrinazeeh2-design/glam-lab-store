import { useEffect } from "react";
import { useLocation, Link } from "wouter";
import { 
  LayoutDashboard, 
  Package, 
  ShoppingCart, 
  Tags, 
  LogOut, 
  Menu,
  X,
  Store,
  Sparkles,
  User,
  Users,
  Settings
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import { useAuth } from "@/hooks/use-auth";

export function AdminLayout({ children }: { children: React.ReactNode }) {
  const [location, setLocation] = useLocation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const { user, logout, token } = useAuth();

  const oldToken = typeof window !== "undefined" ? localStorage.getItem("glamlab_admin_token") : null;
  const hasOldAuth = oldToken === "glamlab-admin-authenticated";
  const isAuthenticated = !!token || hasOldAuth;

  useEffect(() => {
    if (!isAuthenticated) {
      setLocation("/login");
    }
  }, [isAuthenticated, setLocation]);

  const handleLogout = () => {
    logout();
    localStorage.removeItem("glamlab_admin_token");
    setLocation("/login");
  };

  const isAdminOrOldToken = user?.role === "admin" || (!token && hasOldAuth);
  const isEmployee = user?.role === "employee";

  const navItems = [
    { href: "/admin", icon: LayoutDashboard, label: "لوحة التحكم", adminOnly: false },
    { href: "/admin/products", icon: Package, label: "المنتجات", adminOnly: false },
    { href: "/admin/orders", icon: ShoppingCart, label: "الطلبات", adminOnly: false },
    { href: "/admin/categories", icon: Tags, label: "الفئات", adminOnly: true },
    { href: "/admin/promotions", icon: Sparkles, label: "العروض الخاصة", adminOnly: true },
    { href: "/admin/users", icon: Users, label: "الموظفون", adminOnly: true },
    { href: "/admin/profile", icon: Settings, label: "الإعدادات الشخصية", adminOnly: false },
  ];

  const visibleItems = navItems.filter(item => !item.adminOnly || isAdminOrOldToken);

  return (
    <div dir="rtl" className="min-h-screen bg-muted/20 font-sans text-foreground flex">
      {isMobileMenuOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 lg:hidden backdrop-blur-sm"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`
        fixed top-0 right-0 z-50 h-screen w-64 bg-card border-l flex flex-col transition-transform duration-300 ease-in-out lg:translate-x-0
        ${isMobileMenuOpen ? "translate-x-0" : "translate-x-full"}
      `}>
        <div className="h-16 flex items-center justify-between px-4 border-b">
          <Link href="/admin" className="flex items-center gap-2">
            <img 
              src={`${import.meta.env.BASE_URL}images/brand-logo.jpeg`}
              alt="Glam Lab"
              className="h-10 w-auto object-contain rounded-md"
            />
          </Link>
          <Button variant="ghost" size="icon" className="lg:hidden" onClick={() => setIsMobileMenuOpen(false)}>
            <X className="w-5 h-5" />
          </Button>
        </div>

        {/* User info */}
        <div className="px-4 py-3 border-b bg-muted/30">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center">
              <User className="w-4 h-4 text-primary" />
            </div>
            <div>
              <p className="text-sm font-semibold text-foreground">
                {user?.name ?? "المدير"}
              </p>
              <p className="text-xs text-muted-foreground">
                {user?.role === "admin" ? "مدير" : user?.role === "employee" ? "موظف" : "مدير"}
              </p>
            </div>
          </div>
        </div>

        <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-1">
          {visibleItems.map((item) => {
            const isActive = location === item.href;
            return (
              <Link 
                key={item.href} 
                href={item.href}
                onClick={() => setIsMobileMenuOpen(false)}
                className={`
                  flex items-center gap-3 px-3 py-2.5 rounded-lg font-medium transition-colors
                  ${isActive 
                    ? "bg-primary/10 text-primary" 
                    : "text-muted-foreground hover:bg-secondary hover:text-foreground"
                  }
                `}
              >
                <item.icon className={`w-5 h-5 ${isActive ? "text-primary" : "text-muted-foreground"}`} />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t">
          <Button 
            variant="ghost" 
            className="w-full justify-start text-destructive hover:text-destructive hover:bg-destructive/10"
            onClick={handleLogout}
          >
            <LogOut className="w-5 h-5 ml-2" />
            تسجيل الخروج
          </Button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 lg:mr-64 flex flex-col min-w-0 transition-all duration-300">
        <header className="h-16 bg-card border-b flex items-center justify-between px-4 lg:px-8 sticky top-0 z-30">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" className="lg:hidden" onClick={() => setIsMobileMenuOpen(true)}>
              <Menu className="w-5 h-5" />
            </Button>
            <h1 className="font-heading font-bold text-lg hidden sm:block">
              {navItems.find(item => item.href === location)?.label || "لوحة الإدارة"}
            </h1>
          </div>
          
          <div className="flex items-center gap-4">
            <Link href="/" className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors flex items-center gap-2">
              زيارة المتجر
              <Store className="w-4 h-4" />
            </Link>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
