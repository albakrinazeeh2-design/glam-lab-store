import { Link } from "wouter";
import { Heart, ShoppingCart } from "lucide-react";
import { useWishlist } from "@/hooks/use-wishlist";
import { Product, Promotion } from "@workspace/api-client-react";

interface ProductCardProps {
  product: Product;
  activePromotion?: Promotion | null;
}

export function ProductCard({ product, activePromotion }: ProductCardProps) {
  const { toggleWishlist, isInWishlist } = useWishlist();
  const isFav = isInWishlist(product.id);

  const imgSrc = product.imageUrl && product.imageUrl.trim() !== ""
    ? product.imageUrl 
    : "https://images.unsplash.com/photo-1543163521-1bf539c55dd2?w=800&q=80";

  // Promo applies only if product is explicitly listed in the promotion's productIds
  const promoProductIds: number[] = (activePromotion as any)?.productIds ?? [];
  const promoApplies = activePromotion && promoProductIds.length > 0 && promoProductIds.includes(product.id);
  const promoDiscountedPrice = promoApplies
    ? Math.round(product.price * (1 - (activePromotion!.discountPercent) / 100))
    : null;

  const displayPrice = promoDiscountedPrice ?? product.price;
  const displayOriginal = promoDiscountedPrice ? product.price : (product.originalPrice ?? null);
  const isOnAnyDeal = (product.onSale && !!product.originalPrice) || !!promoDiscountedPrice;

  return (
    <div className="group relative bg-card rounded-2xl border border-border/50 shadow-sm hover:shadow-xl transition-all duration-300 overflow-hidden flex flex-col h-full">
      {/* Badges */}
      <div className="absolute top-3 right-3 z-10 flex flex-col gap-2">
        {product.isNew && (
          <span className="bg-accent text-accent-foreground text-xs font-bold px-3 py-1 rounded-full shadow-sm">
            جديد
          </span>
        )}
        {promoDiscountedPrice && (
          <span
            style={{ backgroundColor: (activePromotion as any)?.bannerColor ?? "#e11d48" }}
            className="text-white text-xs font-bold px-3 py-1 rounded-full shadow-sm"
          >
            {activePromotion!.discountPercent}% خصم
          </span>
        )}
        {!promoDiscountedPrice && product.onSale && !!product.originalPrice && (
          <span className="bg-destructive text-white text-xs font-bold px-3 py-1 rounded-full shadow-sm">
            خصم
          </span>
        )}
      </div>

      {/* Favorite Button */}
      <button 
        onClick={(e) => {
          e.preventDefault();
          toggleWishlist(product.id, product.name);
        }}
        className="absolute top-3 left-3 z-10 p-2.5 bg-white/80 backdrop-blur-sm rounded-full text-muted-foreground hover:text-primary hover:bg-white transition-all shadow-sm group/btn"
      >
        <Heart className={`w-4 h-4 transition-transform group-hover/btn:scale-110 ${isFav ? 'fill-primary text-primary' : ''}`} />
      </button>

      {/* Image Area */}
      <Link href={`/products/${product.id}`} className="block relative aspect-[4/5] overflow-hidden bg-secondary/50">
        <img 
          src={imgSrc} 
          alt={product.name}
          className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700 ease-out"
          loading="lazy"
        />
      </Link>

      {/* Content Area */}
      <div className="p-5 flex flex-col flex-1">
        <div className="text-xs text-muted-foreground mb-1 font-medium">{product.categoryName}</div>
        <Link href={`/products/${product.id}`} className="block">
          <h3 className="font-bold text-foreground mb-2 line-clamp-2 leading-tight group-hover:text-primary transition-colors">
            {product.name}
          </h3>
        </Link>
        
        <div className="mt-auto pt-4 flex items-end justify-between">
          <div className="flex flex-col">
            <span className={`text-lg font-bold font-heading ${isOnAnyDeal ? "text-destructive" : "text-primary"}`}>
              {displayPrice} ₪
            </span>
            {isOnAnyDeal && displayOriginal && (
              <span className="text-sm text-muted-foreground line-through">
                {displayOriginal} ₪
              </span>
            )}
          </div>
          
          <Link href={`/products/${product.id}`}>
            <button className="w-10 h-10 rounded-full bg-secondary text-foreground flex items-center justify-center hover:bg-primary hover:text-primary-foreground hover:-translate-y-1 transition-all shadow-sm">
              <ShoppingCart className="w-4 h-4" />
            </button>
          </Link>
        </div>
      </div>
    </div>
  );
}
