import { Link } from "wouter";
import { Heart, ShoppingCart } from "lucide-react";
import { useWishlist } from "@/hooks/use-wishlist";
import { Product, Promotion } from "@workspace/api-client-react";

interface ProductCardProps {
  product: Product;
  activePromotion?: Promotion | null;
}

const PROMO_STYLE: Record<string, { emoji: string; gradient: string; text: string }> = {
  black_friday:   { emoji: "🖤", gradient: "linear-gradient(90deg,#111 0%,#333 100%)", text: "#fff" },
  eid_al_fitr:    { emoji: "🌙", gradient: "linear-gradient(90deg,#10b981 0%,#14b8a6 100%)", text: "#fff" },
  eid_al_adha:    { emoji: "🐑", gradient: "linear-gradient(90deg,#14b8a6 0%,#10b981 100%)", text: "#fff" },
  national_day:   { emoji: "🇵🇸", gradient: "linear-gradient(90deg,#15803d 0%,#166534 100%)", text: "#fff" },
  new_year:       { emoji: "🎆", gradient: "linear-gradient(90deg,#7c3aed 0%,#4f46e5 100%)", text: "#fff" },
  back_to_school: { emoji: "🎒", gradient: "linear-gradient(90deg,#3b82f6 0%,#4f46e5 100%)", text: "#fff" },
  summer_sale:    { emoji: "☀️", gradient: "linear-gradient(90deg,#fbbf24 0%,#f97316 100%)", text: "#1a1a1a" },
  custom:         { emoji: "🎁", gradient: "linear-gradient(90deg,#e11d48 0%,#db2777 100%)", text: "#fff" },
};

export function ProductCard({ product, activePromotion }: ProductCardProps) {
  const { toggleWishlist, isInWishlist } = useWishlist();
  const isFav = isInWishlist(product.id);

  const imgSrc = product.imageUrl && product.imageUrl.trim() !== ""
    ? product.imageUrl
    : "https://images.unsplash.com/photo-1543163521-1bf539c55dd2?w=800&q=80";

  // Promo applies only if product is explicitly listed in the promotion's productIds
  const promoProductIds: number[] = (activePromotion as any)?.productIds ?? [];
  const promoApplies = activePromotion && promoProductIds.length > 0 && promoProductIds.includes(product.id);

  // When promo applies, always use the original price as the base (promo replaces any existing discount)
  const baseForPromo = product.originalPrice ? Number(product.originalPrice) : Number(product.price);
  const promoDiscountedPrice = promoApplies
    ? Math.round(baseForPromo * (1 - (activePromotion!.discountPercent) / 100))
    : null;

  // Product's own discount percent (only relevant when no promo applies)
  const ownDiscountPct = product.discountPercent ?? 0;

  const displayPrice = promoDiscountedPrice ?? Number(product.price);
  // When promo applies show baseForPromo crossed-out; otherwise show product's own originalPrice if any
  const displayOriginal = promoDiscountedPrice
    ? (baseForPromo !== promoDiscountedPrice ? baseForPromo : null)
    : (product.originalPrice ?? null);
  // Product's own deal only counts when no promo overrides it
  const isOnAnyDeal = (!promoApplies && product.onSale && !!product.originalPrice) || !!promoDiscountedPrice;

  // Promo style for the ribbon
  const promoStyle = promoApplies
    ? (PROMO_STYLE[(activePromotion as any)?.type] ?? PROMO_STYLE.custom)
    : null;

  return (
    <div className="group relative bg-card rounded-2xl border border-border/50 shadow-sm hover:shadow-xl transition-all duration-300 overflow-hidden flex flex-col h-full">

      {/* Top-right badges */}
      <div className="absolute top-3 right-3 z-10 flex flex-col gap-1.5">
        {product.isNew && (
          <span className="bg-accent text-accent-foreground text-xs font-bold px-2.5 py-1 rounded-full shadow-sm">
            جديد
          </span>
        )}
        {/* Promo discount badge */}
        {promoDiscountedPrice && (
          <span
            style={{ background: promoStyle?.gradient ?? "#e11d48", color: promoStyle?.text ?? "#fff" }}
            className="text-xs font-black px-2.5 py-1 rounded-full shadow-md tracking-wide"
          >
            -{activePromotion!.discountPercent}%
          </span>
        )}
        {/* Product's own discount badge */}
        {!promoDiscountedPrice && product.onSale && ownDiscountPct > 0 && (
          <span className="bg-destructive text-white text-xs font-black px-2.5 py-1 rounded-full shadow-md tracking-wide">
            -{ownDiscountPct}%
          </span>
        )}
        {!promoDiscountedPrice && product.onSale && ownDiscountPct === 0 && !!product.originalPrice && (
          <span className="bg-destructive text-white text-xs font-bold px-2.5 py-1 rounded-full shadow-sm">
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
        <Heart className={`w-4 h-4 transition-transform group-hover/btn:scale-110 ${isFav ? "fill-primary text-primary" : ""}`} />
      </button>

      {/* Image Area */}
      <Link href={`/products/${product.id}`} className="block relative aspect-[4/5] overflow-hidden bg-secondary/50">
        <img
          src={imgSrc}
          alt={product.name}
          className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700 ease-out"
          loading="lazy"
        />

        {/* Promo ribbon at bottom of image */}
        {promoApplies && promoStyle && (
          <div
            className="absolute bottom-0 left-0 right-0 flex items-center justify-center gap-1.5 py-2 px-3"
            style={{ background: promoStyle.gradient, color: promoStyle.text }}
          >
            <span className="text-sm leading-none">{promoStyle.emoji}</span>
            <span className="text-xs font-bold truncate">{(activePromotion as any)?.nameAr}</span>
            <span className="text-xs font-black opacity-90 mr-auto">
              خصم {activePromotion!.discountPercent}%
            </span>
          </div>
        )}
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
