import { Layout } from "@/components/layout";
import { useGetProduct, useAddToCart } from "@workspace/api-client-react";
import { useParams } from "wouter";
import { LoadingScreen } from "@/components/ui/loading-screen";
import { useState } from "react";
import { ShoppingCart, Heart, ShieldCheck, Truck, RotateCcw } from "lucide-react";
import { useSession } from "@/hooks/use-session";
import { useToast } from "@/hooks/use-toast";
import { useWishlist } from "@/hooks/use-wishlist";
import { useQueryClient } from "@tanstack/react-query";

export default function ProductDetail() {
  const { id } = useParams();
  const { data: product, isLoading } = useGetProduct(Number(id));
  const sessionId = useSession();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { toggleWishlist, isInWishlist } = useWishlist();

  const [selectedSize, setSelectedSize] = useState<string>("");
  const [selectedColor, setSelectedColor] = useState<string>("");
  const [quantity, setQuantity] = useState(1);

  const { mutate: addToCart, isPending: adding } = useAddToCart({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: [`/api/cart`] });
        toast({
          title: "تم بنجاح",
          description: "تم إضافة المنتج إلى السلة",
          duration: 3000,
        });
      },
      onError: () => {
        toast({
          title: "حدث خطأ",
          description: "لم نتمكن من إضافة المنتج للسلة",
          variant: "destructive",
        });
      }
    }
  });

  if (isLoading) return <Layout><LoadingScreen /></Layout>;
  if (!product) return <Layout><div className="py-20 text-center text-2xl font-bold">المنتج غير موجود</div></Layout>;

  const handleAddToCart = () => {
    if (!selectedSize) {
      toast({
        title: "تنبيه",
        description: "الرجاء اختيار المقاس أولاً",
        variant: "destructive"
      });
      return;
    }
    if (product.colors && product.colors.length > 0 && !selectedColor) {
      toast({
        title: "تنبيه",
        description: "الرجاء اختيار اللون أولاً",
        variant: "destructive"
      });
      return;
    }
    addToCart({
      data: {
        sessionId,
        productId: product.id,
        size: selectedSize,
        ...(selectedColor ? { color: selectedColor } : {}),
        quantity
      }
    });
  };

  const isFav = isInWishlist(product.id);
  const imgSrc = product.imageUrl && product.imageUrl.trim() !== ""
    ? product.imageUrl 
    : "https://images.unsplash.com/photo-1543163521-1bf539c55dd2?w=800&q=80";

  return (
    <Layout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="bg-card rounded-3xl p-6 md:p-10 shadow-xl shadow-black/5 border border-border/50">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
            
            {/* Image Section */}
            <div className="relative aspect-[4/5] rounded-2xl overflow-hidden bg-secondary">
              <img 
                src={imgSrc} 
                alt={product.name} 
                className="w-full h-full object-cover object-center"
              />
              <div className="absolute top-4 right-4 flex flex-col gap-2">
                {product.isNew && (
                  <span className="bg-accent text-accent-foreground text-sm font-bold px-4 py-1.5 rounded-full shadow-md">
                    جديد
                  </span>
                )}
                {product.onSale && (
                  <span className="bg-destructive text-white text-sm font-bold px-4 py-1.5 rounded-full shadow-md">
                    خصم {product.originalPrice ? Math.round((1 - product.price/product.originalPrice)*100) : ''}%
                  </span>
                )}
              </div>
            </div>

            {/* Details Section */}
            <div className="flex flex-col">
              <div className="mb-2 text-primary font-medium">{product.categoryName}</div>
              <h1 className="text-3xl md:text-4xl font-bold font-heading text-foreground mb-4 leading-tight">
                {product.name}
              </h1>
              
              <div className="flex items-baseline gap-4 mb-6 pb-6 border-b border-border">
                <span className="text-4xl font-bold text-primary font-heading">
                  {product.price} ₪
                </span>
                {product.originalPrice && (
                  <span className="text-xl text-muted-foreground line-through decoration-destructive/50">
                    {product.originalPrice} ₪
                  </span>
                )}
              </div>

              {product.description && (
                <p className="text-muted-foreground leading-relaxed mb-8">
                  {product.description}
                </p>
              )}

              {/* Sizes */}
              <div className="mb-6">
                <div className="flex justify-between items-center mb-4">
                  <span className="font-bold text-lg">المقاس:</span>
                  <a href="#" className="text-sm text-primary underline underline-offset-4">دليل المقاسات</a>
                </div>
                <div className="flex flex-wrap gap-3">
                  {product.sizes.map(size => (
                    <button
                      key={size}
                      onClick={() => setSelectedSize(size)}
                      className={`min-w-[48px] h-12 px-3 rounded-xl text-base font-bold flex items-center justify-center transition-all duration-200 border-2 ${
                        selectedSize === size 
                          ? 'border-primary bg-primary text-white shadow-md shadow-primary/20 scale-110' 
                          : 'border-border bg-card text-foreground hover:border-primary/50 hover:bg-secondary'
                      }`}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>

              {/* Colors */}
              {product.colors && product.colors.length > 0 && (
                <div className="mb-8">
                  <span className="font-bold text-lg block mb-4">اللون:</span>
                  <div className="flex flex-wrap gap-3">
                    {product.colors.map(color => (
                      <button
                        key={color}
                        title={color}
                        onClick={() => setSelectedColor(color)}
                        className={`w-10 h-10 rounded-full transition-all shadow-md hover:shadow-lg hover:scale-110 ${
                          selectedColor === color
                            ? 'ring-2 ring-offset-2 ring-primary scale-110 border-4 border-white'
                            : 'border-4 border-transparent'
                        }`}
                        style={{ backgroundColor: color }}
                      />
                    ))}
                  </div>
                </div>
              )}

              {/* Quantity */}
              <div className="mb-8 flex items-center gap-4">
                <span className="font-bold text-lg">الكمية:</span>
                <div className="flex items-center bg-secondary rounded-xl p-1 border border-border">
                  <button 
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="w-10 h-10 flex items-center justify-center text-foreground hover:bg-background rounded-lg transition-colors"
                  >-</button>
                  <span className="w-12 text-center font-bold text-lg">{quantity}</span>
                  <button 
                    onClick={() => setQuantity(quantity + 1)}
                    className="w-10 h-10 flex items-center justify-center text-foreground hover:bg-background rounded-lg transition-colors"
                  >+</button>
                </div>
              </div>

              {/* Actions */}
              <div className="flex gap-4 mb-8">
                <button
                  onClick={handleAddToCart}
                  disabled={adding}
                  className="flex-1 bg-foreground text-background py-4 rounded-xl font-bold text-lg flex items-center justify-center gap-2 hover:bg-primary transition-colors disabled:opacity-70 shadow-lg"
                >
                  <ShoppingCart className="w-5 h-5" />
                  {adding ? "جاري الإضافة..." : "أضف إلى السلة"}
                </button>
                <button
                  onClick={() => toggleWishlist(product.id, product.name)}
                  className={`w-16 flex items-center justify-center rounded-xl border-2 transition-all duration-300 ${
                    isFav 
                      ? 'border-primary bg-primary/10 text-primary' 
                      : 'border-border bg-card text-muted-foreground hover:border-primary/50 hover:text-primary'
                  }`}
                >
                  <Heart className={`w-6 h-6 ${isFav ? 'fill-primary' : ''}`} />
                </button>
              </div>

              {/* Features list */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-auto pt-8 border-t border-border">
                <div className="flex flex-col items-center text-center gap-2">
                  <div className="w-12 h-12 bg-secondary rounded-full flex items-center justify-center text-primary">
                    <ShieldCheck className="w-6 h-6" />
                  </div>
                  <span className="text-sm font-bold text-foreground">جودة مضمونة</span>
                </div>
                <div className="flex flex-col items-center text-center gap-2">
                  <div className="w-12 h-12 bg-secondary rounded-full flex items-center justify-center text-primary">
                    <Truck className="w-6 h-6" />
                  </div>
                  <span className="text-sm font-bold text-foreground">توصيل سريع</span>
                </div>
                <div className="flex flex-col items-center text-center gap-2">
                  <div className="w-12 h-12 bg-secondary rounded-full flex items-center justify-center text-primary">
                    <RotateCcw className="w-6 h-6" />
                  </div>
                  <span className="text-sm font-bold text-foreground">استرجاع سهل</span>
                </div>
              </div>

            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
