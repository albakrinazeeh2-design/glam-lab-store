import { Layout } from "@/components/layout";
import { ProductCard } from "@/components/product-card";
import { useListProducts, useListCategories, useListActivePromotions } from "@workspace/api-client-react";
import { useSearch } from "wouter";
import { LoadingScreen } from "@/components/ui/loading-screen";
import { Filter, Search, X } from "lucide-react";
import { useState, useMemo } from "react";

export default function Products() {
  const searchString = useSearch();
  const searchParams = useMemo(() => new URLSearchParams(searchString), [searchString]);
  
  const categoryId = searchParams.get('categoryId') ? Number(searchParams.get('categoryId')) : undefined;
  const isNew = searchParams.get('isNew') === 'true';
  const onSale = searchParams.get('onSale') === 'true';

  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const { data: products, isLoading } = useListProducts({ 
    categoryId, 
    isNew, 
    onSale,
    search: searchQuery || undefined 
  });
  
  const { data: categories } = useListCategories();
  const { data: activePromotions } = useListActivePromotions();
  const activePromotion = activePromotions?.[0] ?? null;

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    // In a real app, we'd update the URL search param, but local state works for this demo
  };

  const clearFilters = () => {
    window.history.pushState({}, '', '/products');
    window.dispatchEvent(new Event('popstate')); // Wouter hack to re-render
  };

  return (
    <Layout>
      {/* Page Header */}
      <div className="bg-secondary/50 py-12 border-b border-border/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-3xl md:text-5xl font-bold font-heading text-foreground mb-4">
            {isNew ? "وصل حديثاً" : onSale ? "عروض حصرية" : categoryId ? categories?.find(c => c.id === categoryId)?.name : "كل المنتجات"}
          </h1>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            تصفحي تشكيلتنا الواسعة من أرقى الأحذية المصممة خصيصاً لتناسب ذوقك الرفيع وتمنحك الراحة المطلقة طوال اليوم.
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 flex flex-col md:flex-row gap-8">
        
        {/* Mobile Filter Toggle */}
        <div className="md:hidden flex items-center justify-between mb-4">
          <button 
            onClick={() => setMobileFiltersOpen(!mobileFiltersOpen)}
            className="flex items-center gap-2 bg-secondary px-4 py-2 rounded-xl font-bold"
          >
            <Filter className="w-5 h-5" />
            تصفية النتائج
          </button>
          <span className="text-muted-foreground font-medium">{products?.length || 0} منتج</span>
        </div>

        {/* Sidebar Filters */}
        <aside className={`w-full md:w-64 shrink-0 space-y-8 ${mobileFiltersOpen ? 'block' : 'hidden md:block'}`}>
          {/* Search */}
          <form onSubmit={handleSearch} className="relative">
            <input 
              type="text" 
              placeholder="ابحثي عن منتج..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-card border border-border rounded-xl py-3 px-4 pr-11 text-foreground focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all"
            />
            <Search className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
          </form>

          {/* Categories */}
          <div className="bg-card border border-border/50 rounded-2xl p-6 shadow-sm">
            <h3 className="font-bold font-heading text-lg mb-4 border-b border-border pb-3">الفئات</h3>
            <ul className="space-y-3">
              <li>
                <a 
                  href="/products"
                  className={`flex items-center justify-between group ${!categoryId && !isNew && !onSale ? 'text-primary font-bold' : 'text-muted-foreground hover:text-foreground'}`}
                >
                  <span>الكل</span>
                </a>
              </li>
              {categories?.map(cat => (
                <li key={cat.id}>
                  <a 
                    href={`/products?categoryId=${cat.id}`}
                    className={`flex items-center justify-between group ${categoryId === cat.id ? 'text-primary font-bold' : 'text-muted-foreground hover:text-foreground'}`}
                  >
                    <span>{cat.name}</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Quick Filters */}
          <div className="bg-card border border-border/50 rounded-2xl p-6 shadow-sm">
            <h3 className="font-bold font-heading text-lg mb-4 border-b border-border pb-3">تصنيفات سريعة</h3>
            <ul className="space-y-3">
              <li>
                <a 
                  href="/products?isNew=true"
                  className={`flex items-center gap-2 ${isNew ? 'text-primary font-bold' : 'text-muted-foreground hover:text-foreground'}`}
                >
                  <div className={`w-4 h-4 rounded border flex items-center justify-center ${isNew ? 'bg-primary border-primary' : 'border-muted-foreground'}`}>
                    {isNew && <div className="w-2 h-2 bg-white rounded-sm" />}
                  </div>
                  وصل حديثاً
                </a>
              </li>
              <li>
                <a 
                  href="/products?onSale=true"
                  className={`flex items-center gap-2 ${onSale ? 'text-primary font-bold' : 'text-muted-foreground hover:text-foreground'}`}
                >
                  <div className={`w-4 h-4 rounded border flex items-center justify-center ${onSale ? 'bg-primary border-primary' : 'border-muted-foreground'}`}>
                    {onSale && <div className="w-2 h-2 bg-white rounded-sm" />}
                  </div>
                  عروض وخصومات
                </a>
              </li>
            </ul>
          </div>

          {(categoryId || isNew || onSale || searchQuery) && (
            <button 
              onClick={clearFilters}
              className="w-full flex items-center justify-center gap-2 text-destructive border border-destructive/30 bg-destructive/5 hover:bg-destructive hover:text-white py-3 rounded-xl font-bold transition-colors"
            >
              <X className="w-4 h-4" />
              مسح الفلاتر
            </button>
          )}
        </aside>

        {/* Product Grid */}
        <div className="flex-1">
          <div className="hidden md:flex justify-between items-center mb-8 pb-4 border-b border-border">
            <span className="text-muted-foreground font-medium text-lg">
              إجمالي المنتجات: <strong className="text-foreground">{products?.length || 0}</strong>
            </span>
          </div>

          {isLoading ? (
            <LoadingScreen />
          ) : products && products.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {products.map(product => (
                <ProductCard key={product.id} product={product} activePromotion={activePromotion} />
              ))}
            </div>
          ) : (
            <div className="text-center py-20 bg-secondary/30 rounded-3xl border border-dashed border-border">
              <div className="w-20 h-20 bg-background rounded-full flex items-center justify-center mx-auto mb-6 shadow-sm">
                <Search className="w-10 h-10 text-muted-foreground/50" />
              </div>
              <h3 className="text-xl font-bold mb-2">لا توجد نتائج</h3>
              <p className="text-muted-foreground">جربي تغيير خيارات البحث أو الفلترة</p>
              <button onClick={clearFilters} className="mt-6 px-6 py-2 bg-primary text-white rounded-xl font-bold">
                عرض كل المنتجات
              </button>
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}
