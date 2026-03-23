import { Layout } from "@/components/layout";
import { Link } from "wouter";

export default function NotFound() {
  return (
    <Layout>
      <div className="min-h-[60vh] flex items-center justify-center px-4">
        <div className="text-center max-w-md">
          <h1 className="text-9xl font-bold text-primary mb-4 font-heading">404</h1>
          <h2 className="text-2xl font-bold text-foreground mb-4">الصفحة غير موجودة</h2>
          <p className="text-muted-foreground mb-8">
            عذراً، لم نتمكن من العثور على الصفحة التي تبحثين عنها. قد تكون حذفت أو تم تغيير رابطها.
          </p>
          <Link href="/" className="inline-block px-8 py-4 bg-foreground text-background font-bold rounded-xl hover:bg-primary transition-colors">
            العودة للرئيسية
          </Link>
        </div>
      </div>
    </Layout>
  );
}
