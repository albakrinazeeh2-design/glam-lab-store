import { Layout } from "@/components/layout";
import { ProductCard } from "@/components/product-card";
import { useListProducts } from "@workspace/api-client-react";
import { useWishlist } from "@/hooks/use-wishlist";
import { LoadingScreen } from "@/components/ui/loading-screen";
import { Heart } from "lucide-react";
import { Link } from "wouter";

export default function WishlistPage() {
  const { wishlist } = useWishlist();
  // Fetch all products and filter locally for wishlist. 
  // In a real app with many products, the backend would support ?ids=1,2,3
  const { data: products, isLoading } = useListProducts();

  if (isLoading) return <Layout><LoadingScreen /></Layout>;

  const wishlistProducts = products?.filter(p => wishlist.includes(p.id)) || [];

  return (
    <Layout>
      <div className="bg-secondary/30 py-8 border-b border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center gap-3">
          <Heart className="w-8 h-8 text-primary fill-primary/20" />
          <h1 className="text-3xl font-bold font-heading text-foreground">قائمة رغباتي</h1>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {wishlistProducts.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {wishlistProducts.map(product => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        ) : (
          <div className="text-center py-24 bg-card rounded-3xl border border-border shadow-sm">
            <div className="w-24 h-24 bg-secondary rounded-full flex items-center justify-center mx-auto mb-6">
              <Heart className="w-10 h-10 text-muted-foreground" />
            </div>
            <h2 className="text-2xl font-bold mb-4">قائمة رغباتك فارغة</h2>
            <p className="text-muted-foreground mb-8">احفظي المنتجات التي تعجبك لسهولة العودة إليها لاحقاً.</p>
            <Link href="/products" className="inline-block px-8 py-4 bg-foreground text-background font-bold rounded-xl hover:bg-primary transition-colors">
              استكشاف المنتجات
            </Link>
          </div>
        )}
      </div>
    </Layout>
  );
}
