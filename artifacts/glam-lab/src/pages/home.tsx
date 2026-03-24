import { Layout } from "@/components/layout";
import { ProductCard } from "@/components/product-card";
import { Link } from "wouter";
import { motion } from "framer-motion";
import useEmblaCarousel from "embla-carousel-react";
import Autoplay from "embla-carousel-autoplay";
import { useListProducts, useListCategories, useListActivePromotions } from "@workspace/api-client-react";
import { LoadingScreen } from "@/components/ui/loading-screen";
import { ArrowLeft, ChevronLeft, ChevronRight } from "lucide-react";
import { useCallback } from "react";

export default function Home() {
  const [heroRef, heroApi] = useEmblaCarousel({ loop: true, direction: 'rtl' }, [Autoplay()]);

  const { data: newProducts, isLoading: newLoading } = useListProducts({ isNew: true });
  const { data: saleProducts, isLoading: saleLoading } = useListProducts({ onSale: true });
  const { data: categories, isLoading: catLoading } = useListCategories();
  const { data: activePromotions } = useListActivePromotions();
  const activePromotion = activePromotions?.[0] ?? null;

  const scrollPrev = useCallback(() => heroApi && heroApi.scrollPrev(), [heroApi]);
  const scrollNext = useCallback(() => heroApi && heroApi.scrollNext(), [heroApi]);

  if (newLoading || saleLoading || catLoading) return <Layout><LoadingScreen /></Layout>;

  // Fallback slides if we don't use dynamic ones
  const slides = [
    { id: 1, img: `${import.meta.env.BASE_URL}images/hero-1.png`, title: "تشكيلة الصيف الجديدة", subtitle: "أناقة لا تضاهى" },
    { id: 2, img: `${import.meta.env.BASE_URL}images/hero-2.png`, title: "الراحة العصرية", subtitle: "تصاميم رياضية فاخرة" },
  ];

  const catImages = {
    'أحذية نسائية': `${import.meta.env.BASE_URL}images/cat-women.png`,
    'أحذية رياضية': `${import.meta.env.BASE_URL}images/cat-sports.png`,
    'أحذية رجالية': `${import.meta.env.BASE_URL}images/cat-men.png`,
  };

  return (
    <Layout>
      {/* Hero Slider */}
      <section className="relative overflow-hidden w-full max-w-7xl mx-auto md:mt-4 md:rounded-3xl md:px-4 sm:px-6 lg:px-8">
        <div className="overflow-hidden md:rounded-3xl" ref={heroRef} dir="rtl">
          <div className="flex">
            {slides.map((slide) => (
              <div key={slide.id} className="flex-[0_0_100%] min-w-0 relative aspect-[4/5] md:aspect-[21/9]">
                <img src={slide.img} alt={slide.title} className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent flex flex-col justify-end p-8 md:p-16">
                  <motion.div 
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5 }}
                  >
                    <p className="text-white/90 text-sm md:text-lg font-medium mb-2">{slide.subtitle}</p>
                    <h2 className="text-3xl md:text-5xl lg:text-6xl font-bold font-heading text-white mb-6 leading-tight">
                      {slide.title}
                    </h2>
                    <Link href="/products" className="inline-flex items-center gap-2 px-8 py-4 bg-white text-foreground font-bold rounded-xl hover:bg-primary hover:text-white transition-all duration-300">
                      تسوقي الآن
                      <ArrowLeft className="w-5 h-5" />
                    </Link>
                  </motion.div>
                </div>
              </div>
            ))}
          </div>
        </div>
        {/* Slider Controls */}
        <button onClick={scrollPrev} className="absolute left-6 md:left-10 top-1/2 -translate-y-1/2 w-10 h-10 bg-white/50 backdrop-blur-md rounded-full flex items-center justify-center text-foreground hover:bg-white transition-all hidden md:flex shadow-lg">
          <ChevronLeft className="w-6 h-6" />
        </button>
        <button onClick={scrollNext} className="absolute right-6 md:right-10 top-1/2 -translate-y-1/2 w-10 h-10 bg-white/50 backdrop-blur-md rounded-full flex items-center justify-center text-foreground hover:bg-white transition-all hidden md:flex shadow-lg">
          <ChevronRight className="w-6 h-6" />
        </button>
      </section>

      {/* Categories Row */}
      <section className="py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h3 className="text-2xl font-bold font-heading mb-8 text-center text-foreground">تسوق حسب الفئة</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-8">
          <Link href="/products" className="group text-center">
            <div className="aspect-square rounded-full bg-secondary overflow-hidden mb-4 p-6 border-4 border-transparent group-hover:border-primary/20 transition-all duration-300">
              <div className="w-full h-full rounded-full bg-primary/10 flex items-center justify-center text-primary group-hover:scale-110 transition-transform">
                <span className="text-2xl font-bold font-heading">الكل</span>
              </div>
            </div>
            <h4 className="font-bold text-foreground group-hover:text-primary transition-colors">كل المنتجات</h4>
          </Link>
          
          {categories?.slice(0,3).map((cat) => (
            <Link key={cat.id} href={`/products?categoryId=${cat.id}`} className="group text-center">
              <div className="aspect-square rounded-full bg-secondary overflow-hidden mb-4 border-4 border-transparent group-hover:border-primary/20 transition-all duration-300">
                <img 
                  src={catImages[cat.name as keyof typeof catImages] || catImages['أحذية نسائية']} 
                  alt={cat.name} 
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                />
              </div>
              <h4 className="font-bold text-foreground group-hover:text-primary transition-colors">{cat.name}</h4>
            </Link>
          ))}
        </div>
      </section>

      {/* New Arrivals */}
      <section className="py-16 bg-secondary/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between mb-10">
            <div>
              <p className="text-primary font-medium mb-2">أحدث الموديلات</p>
              <h3 className="text-3xl font-bold font-heading text-foreground">وصل حديثاً</h3>
            </div>
            <Link href="/products?isNew=true" className="hidden sm:flex items-center gap-2 text-muted-foreground hover:text-primary font-medium transition-colors">
              عرض الكل
              <ArrowLeft className="w-4 h-4" />
            </Link>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {newProducts?.slice(0, 4).map(product => (
              <ProductCard key={product.id} product={product} activePromotion={activePromotion} />
            ))}
          </div>
          
          <Link href="/products?isNew=true" className="sm:hidden flex items-center justify-center gap-2 mt-8 text-primary font-medium border border-primary/20 py-3 rounded-xl">
            عرض الكل
          </Link>
        </div>
      </section>

      {/* Offers Banner */}
      <section className="py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-primary text-white rounded-3xl p-8 md:p-16 relative overflow-hidden flex flex-col md:flex-row items-center justify-between gap-8 shadow-xl shadow-primary/20">
          <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/4"></div>
          <div className="absolute bottom-0 left-0 w-80 h-80 bg-black/10 rounded-full blur-3xl translate-y-1/3 -translate-x-1/4"></div>
          
          <div className="relative z-10 max-w-xl text-center md:text-right">
            <h3 className="text-3xl md:text-5xl font-bold font-heading mb-4 leading-tight">عروض حصرية لفترة محدودة!</h3>
            <p className="text-white/80 text-lg mb-8">خصومات تصل إلى 50% على تشكيلة مختارة من أرقى الأحذية. لا تفوتي الفرصة.</p>
            <Link href="/products?onSale=true" className="inline-flex items-center gap-2 px-8 py-4 bg-white text-primary font-bold rounded-xl hover:bg-foreground hover:text-white transition-all duration-300 shadow-lg hover:-translate-y-1">
              تسوقي العروض الآن
            </Link>
          </div>
          
          <div className="relative z-10 w-full max-w-sm hidden md:block">
            {/* Just a decorative element or image could go here */}
            <div className="aspect-square rounded-full border-2 border-dashed border-white/30 flex items-center justify-center p-4">
               <div className="w-full h-full bg-white/10 backdrop-blur-sm rounded-full flex items-center justify-center font-heading text-4xl font-bold text-white shadow-inner">
                  %خصم
               </div>
            </div>
          </div>
        </div>
      </section>

      {/* Sale Products */}
      {saleProducts && saleProducts.length > 0 && (
        <section className="py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-10">
          <div className="text-center mb-12">
            <h3 className="text-3xl font-bold font-heading text-foreground mb-4">أقوى العروض</h3>
            <div className="w-24 h-1 bg-primary mx-auto rounded-full"></div>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {saleProducts.slice(0, 4).map(product => (
              <ProductCard key={product.id} product={product} activePromotion={activePromotion} />
            ))}
          </div>
        </section>
      )}
    </Layout>
  );
}
