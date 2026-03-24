import { ReactNode, useState } from "react";
import { Link, useLocation } from "wouter";
import { ShoppingBag, Heart, Search, User, Menu, X, Phone, LogIn, LogOut, LayoutDashboard, Tag } from "lucide-react";
import { useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useSession } from "@/hooks/use-session";
import { useWishlist } from "@/hooks/use-wishlist";
import { useGetCart, useListActivePromotions, Promotion } from "@workspace/api-client-react";
import { useAuth } from "@/hooks/use-auth";

function PromoBanner({ promo, onDismiss }: { promo: Promotion; onDismiss: () => void }) {
  const bg = promo.bannerColor ?? "#000000";
  // Determine if background is light or dark for text color
  const hex = bg.replace("#", "");
  const r = parseInt(hex.substring(0, 2), 16);
  const g = parseInt(hex.substring(2, 4), 16);
  const b = parseInt(hex.substring(4, 6), 16);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  const textColor = luminance > 0.5 ? "#000000" : "#ffffff";

  return (
    <motion.div
      initial={{ height: 0, opacity: 0 }}
      animate={{ height: "auto", opacity: 1 }}
      exit={{ height: 0, opacity: 0 }}
      transition={{ duration: 0.3 }}
      style={{ backgroundColor: bg, color: textColor }}
      className="relative overflow-hidden"
    >
      <div className="max-w-7xl mx-auto px-4 py-2.5 flex items-center justify-center gap-3 text-sm font-bold">
        <Tag className="w-4 h-4 shrink-0" />
        <span>
          🎉 {promo.nameAr} — خصم {promo.discountPercent}% على المنتجات!{" "}
          <Link href="/products" style={{ color: textColor }} className="underline underline-offset-2 hover:opacity-80">
            تسوّقي الآن ←
          </Link>
        </span>
        <button
          onClick={onDismiss}
          className="absolute left-4 top-1/2 -translate-y-1/2 opacity-70 hover:opacity-100 transition-opacity"
          aria-label="إغلاق"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </motion.div>
  );
}

export function Layout({ children }: { children: ReactNode }) {
  const [location] = useLocation();
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [dismissedPromos, setDismissedPromos] = useState<Set<string>>(new Set());
  const userMenuRef = useRef<HTMLDivElement>(null);
  
  const sessionId = useSession();
  const { wishlist } = useWishlist();
  const { user, logout } = useAuth();
  
  const { data: cartData } = useGetCart({ sessionId });
  const { data: activePromotions } = useListActivePromotions();

  const visiblePromos = (activePromotions ?? []).filter(p => !dismissedPromos.has(p.id));

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node)) {
        setUserMenuOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const navLinks = [
    { name: "الرئيسية", path: "/" },
    { name: "كل المنتجات", path: "/products" },
    { name: "وصل حديثاً", path: "/products?isNew=true" },
    { name: "عروض لفترة محدودة", path: "/products?onSale=true" },
    { name: "اتصل بنا", path: "/contact" },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-background font-sans" dir="rtl">
      {/* Static Top Bar */}
      <div className="bg-foreground text-background py-1.5 text-center text-sm font-medium">
        شحن مجاني للطلبات فوق 600 ₪ ✨
      </div>

      {/* Active Promotion Banners */}
      <AnimatePresence>
        {visiblePromos.map(promo => (
          <PromoBanner
            key={promo.id}
            promo={promo}
            onDismiss={() => setDismissedPromos(prev => new Set([...prev, promo.id]))}
          />
        ))}
      </AnimatePresence>

      {/* Header */}
      <header 
        className={`sticky top-0 z-50 transition-all duration-300 ${
          isScrolled 
            ? "bg-background/90 backdrop-blur-md shadow-sm py-3" 
            : "bg-background py-5"
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between">
          
          {/* Mobile Menu Button */}
          <button 
            className="lg:hidden p-2 text-foreground"
            onClick={() => setMobileMenuOpen(true)}
          >
            <Menu className="w-6 h-6" />
          </button>

          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 group">
            <img 
              src={`${import.meta.env.BASE_URL}images/brand-logo.jpeg`} 
              alt="Glam Lab" 
              className="h-12 w-auto object-contain group-hover:scale-105 transition-transform rounded-lg"
            />
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden lg:flex items-center gap-8">
            {navLinks.map((link) => (
              <Link 
                key={link.path} 
                href={link.path}
                className={`text-base font-medium hover:text-primary transition-colors relative ${
                  location === link.path ? "text-primary" : "text-foreground/80"
                }`}
              >
                {link.name}
                {location === link.path && (
                  <motion.div 
                    layoutId="underline" 
                    className="absolute -bottom-1 left-0 right-0 h-0.5 bg-primary rounded-full"
                  />
                )}
              </Link>
            ))}
          </nav>

          {/* Icons */}
          <div className="flex items-center gap-4 sm:gap-6">
            <button className="text-foreground hover:text-primary transition-colors hidden sm:block">
              <Search className="w-5 h-5" />
            </button>
            
            <Link href="/wishlist" className="text-foreground hover:text-primary transition-colors relative">
              <Heart className="w-5 h-5" />
              {wishlist.length > 0 && (
                <span className="absolute -top-2 -right-2 bg-primary text-white text-[10px] w-4 h-4 flex items-center justify-center rounded-full">
                  {wishlist.length}
                </span>
              )}
            </Link>
            
            <Link href="/cart" className="text-foreground hover:text-primary transition-colors relative group">
              <div className="p-2 bg-secondary rounded-full group-hover:bg-primary/10 transition-colors">
                <ShoppingBag className="w-5 h-5" />
              </div>
              {cartData && cartData.itemCount > 0 && (
                <span className="absolute top-0 -right-1 bg-destructive text-white text-[10px] w-5 h-5 flex items-center justify-center rounded-full border-2 border-background shadow-sm">
                  {cartData.itemCount}
                </span>
              )}
            </Link>

            {/* Login / User Menu */}
            {user ? (
              <div className="relative" ref={userMenuRef}>
                <button
                  onClick={() => setUserMenuOpen(v => !v)}
                  className="flex items-center gap-2 bg-primary/10 hover:bg-primary/20 text-primary rounded-full px-3 py-1.5 transition-colors"
                >
                  <User className="w-4 h-4" />
                  <span className="text-xs font-semibold hidden sm:block max-w-[80px] truncate">{user.name}</span>
                </button>
                <AnimatePresence>
                  {userMenuOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: -8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      className="absolute left-0 top-full mt-2 w-48 bg-card border rounded-2xl shadow-lg shadow-black/10 overflow-hidden z-50"
                    >
                      <div className="px-4 py-3 border-b bg-muted/30">
                        <p className="text-xs font-bold text-foreground truncate">{user.name}</p>
                        <p className="text-[10px] text-muted-foreground">{user.email}</p>
                      </div>
                      {(user.role === "admin" || user.role === "employee") && (
                        <Link href="/admin" onClick={() => setUserMenuOpen(false)}
                          className="flex items-center gap-2 px-4 py-2.5 text-sm hover:bg-muted/50 transition-colors">
                          <LayoutDashboard className="w-4 h-4 text-primary" />
                          لوحة الإدارة
                        </Link>
                      )}
                      <button
                        onClick={() => { logout(); setUserMenuOpen(false); }}
                        className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-destructive hover:bg-destructive/10 transition-colors"
                      >
                        <LogOut className="w-4 h-4" />
                        تسجيل الخروج
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ) : (
              <Link href="/login"
                className="flex items-center gap-1.5 bg-primary hover:bg-primary/90 text-white text-xs font-semibold px-3 py-1.5 rounded-full transition-colors shadow-sm"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span className="hidden sm:block">دخول</span>
              </Link>
            )}
          </div>
        </div>
      </header>

      {/* Mobile Menu Overlay */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/50 z-50 lg:hidden backdrop-blur-sm"
              onClick={() => setMobileMenuOpen(false)}
            />
            <motion.div 
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", bounce: 0, duration: 0.4 }}
              className="fixed top-0 right-0 bottom-0 w-[80vw] max-w-sm bg-background z-50 lg:hidden shadow-2xl p-6 flex flex-col"
            >
              <div className="flex items-center justify-between mb-8">
                <span className="text-xl font-bold font-heading">القائمة</span>
                <button onClick={() => setMobileMenuOpen(false)} className="p-2 bg-secondary rounded-full">
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Active promos in mobile menu */}
              {visiblePromos.length > 0 && (
                <div className="mb-4 space-y-2">
                  {visiblePromos.map(promo => (
                    <div
                      key={promo.id}
                      style={{ backgroundColor: promo.bannerColor ?? "#000" }}
                      className="rounded-xl px-3 py-2 text-white text-xs font-bold text-center"
                    >
                      🎉 {promo.nameAr} — خصم {promo.discountPercent}%
                    </div>
                  ))}
                </div>
              )}

              <nav className="flex flex-col gap-4 flex-1">
                {navLinks.map((link) => (
                  <Link 
                    key={link.path} 
                    href={link.path}
                    className={`text-lg font-medium p-3 rounded-xl transition-colors ${
                      location === link.path ? "bg-primary/10 text-primary" : "hover:bg-secondary text-foreground"
                    }`}
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    {link.name}
                  </Link>
                ))}
              </nav>
              <div className="mt-auto pt-6 border-t border-border space-y-3">
                {user ? (
                  <div className="bg-primary/5 rounded-xl p-3">
                    <p className="text-sm font-bold text-foreground">{user.name}</p>
                    <p className="text-xs text-muted-foreground mb-2">{user.email}</p>
                    {(user.role === "admin" || user.role === "employee") && (
                      <Link href="/admin" onClick={() => setMobileMenuOpen(false)}
                        className="flex items-center gap-2 text-sm text-primary font-medium mb-2">
                        <LayoutDashboard className="w-4 h-4" />
                        لوحة الإدارة
                      </Link>
                    )}
                    <button onClick={() => { logout(); setMobileMenuOpen(false); }}
                      className="w-full flex items-center justify-center gap-2 text-sm text-destructive border border-destructive/30 py-2 rounded-lg hover:bg-destructive/10 transition-colors">
                      <LogOut className="w-4 h-4" />
                      تسجيل الخروج
                    </button>
                  </div>
                ) : (
                  <Link href="/login" onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center justify-center gap-2 bg-primary text-white py-3 rounded-xl font-bold">
                    <LogIn className="w-5 h-5" />
                    تسجيل الدخول
                  </Link>
                )}
                <a href="https://wa.me/970597118273" target="_blank" rel="noreferrer" className="flex items-center justify-center gap-2 bg-[#25D366] text-white py-3 rounded-xl font-bold">
                  <Phone className="w-5 h-5" />
                  تحدث إلينا - واتساب
                </a>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <main className="flex-1">
        {children}
      </main>

      {/* Floating WhatsApp Button */}
      <a 
        href="https://wa.me/970597118273" 
        target="_blank" 
        rel="noreferrer"
        className="fixed bottom-6 left-6 z-40 bg-[#25D366] text-white p-4 rounded-full shadow-lg hover:shadow-xl hover:-translate-y-1 transition-all duration-300"
        aria-label="Contact on WhatsApp"
      >
        <Phone className="w-6 h-6" />
      </a>

      {/* Footer */}
      <footer className="bg-secondary pt-16 pb-8 mt-20 border-t border-border/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-10">
            <div className="md:col-span-1">
              <Link href="/" className="text-3xl font-bold font-heading text-foreground mb-4 block">
                Glam<span className="text-primary">Lab</span>
              </Link>
              <p className="text-muted-foreground leading-relaxed mb-6">
                خطواتك الأنيقة تبدأ من هنا. نقدم لكِ أحدث صيحات الموضة في عالم الأحذية الفاخرة بجودة لا تضاهى.
              </p>
            </div>
            
            <div>
              <h4 className="font-bold text-lg mb-6 relative inline-block">
                روابط سريعة
                <span className="absolute -bottom-2 right-0 w-1/2 h-1 bg-primary rounded-full"></span>
              </h4>
              <ul className="space-y-3">
                {navLinks.slice(0, 4).map(link => (
                  <li key={link.path}>
                    <Link href={link.path} className="text-muted-foreground hover:text-primary transition-colors">
                      {link.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
            
            <div>
              <h4 className="font-bold text-lg mb-6 relative inline-block">
                خدمة العملاء
                <span className="absolute -bottom-2 right-0 w-1/2 h-1 bg-primary rounded-full"></span>
              </h4>
              <ul className="space-y-3">
                <li><Link href="/contact" className="text-muted-foreground hover:text-primary transition-colors">اتصل بنا</Link></li>
                <li><a href="#" className="text-muted-foreground hover:text-primary transition-colors">سياسة التبديل (لا استرجاع)</a></li>
                <li><a href="#" className="text-muted-foreground hover:text-primary transition-colors">الأسئلة الشائعة</a></li>
                <li><Link href="/track-order" className="text-muted-foreground hover:text-primary transition-colors">تتبع الطلب</Link></li>
              </ul>
            </div>

            <div>
              <h4 className="font-bold text-lg mb-6 relative inline-block">
                لنبقى على تواصل
                <span className="absolute -bottom-2 right-0 w-1/2 h-1 bg-primary rounded-full"></span>
              </h4>
              <div className="flex gap-4 mb-6">
                <a href="https://www.facebook.com/share/p/18BeFZ6ADu/" target="_blank" rel="noopener noreferrer" className="w-10 h-10 rounded-full bg-white flex items-center justify-center text-foreground hover:text-primary hover:shadow-md transition-all">
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.469h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.469h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/></svg>
                </a>
                <a href="https://www.instagram.com/glam.lab.ps?igsh=MXdveHJtZnZpbndheg==" target="_blank" rel="noopener noreferrer" className="w-10 h-10 rounded-full bg-white flex items-center justify-center text-foreground hover:text-primary hover:shadow-md transition-all">
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z"/></svg>
                </a>
              </div>
            </div>
          </div>
          <div className="border-t border-border/50 mt-12 pt-8 text-center text-muted-foreground text-sm flex flex-col md:flex-row justify-between items-center">
            <p>© {new Date().getFullYear()} Glam Lab. جميع الحقوق محفوظة.</p>
            <div className="flex gap-2 mt-4 md:mt-0">
              <span className="bg-white px-2 py-1 rounded border border-border shadow-sm text-xs font-bold">VISA</span>
              <span className="bg-white px-2 py-1 rounded border border-border shadow-sm text-xs font-bold">MasterCard</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
