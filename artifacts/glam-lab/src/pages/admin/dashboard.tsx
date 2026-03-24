import { useState } from "react";
import { AdminLayout } from "@/components/admin/admin-layout";
import { useGetAdminStats, useResetAdminStats, getGetAdminStatsQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { LoadingScreen } from "@/components/ui/loading-screen";
import { ShoppingBag, Clock, Package, DollarSign, Download, RotateCcw, AlertTriangle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/use-auth";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";

export default function AdminDashboard() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const { user } = useAuth();
  const isAdmin = user?.role === "admin";
  const { data: stats, isLoading } = useGetAdminStats();
  const [resetTarget, setResetTarget] = useState<"orders" | "revenue" | null>(null);

  const resetMutation = useResetAdminStats({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetAdminStatsQueryKey() });
        setResetTarget(null);
        toast({ title: "تم التصفير بنجاح", description: "سيُحسب الإجمالي من لحظة التصفير." });
      },
      onError: () => {
        toast({ title: "فشل التصفير", variant: "destructive" });
      }
    }
  });

  if (isLoading) {
    return (
      <AdminLayout>
        <LoadingScreen />
      </AdminLayout>
    );
  }

  const resetDateText = stats?.statsResetAt
    ? `منذ ${new Date(stats.statsResetAt).toLocaleDateString('ar-EG', { year: 'numeric', month: 'long', day: 'numeric' })}`
    : null;

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'pending': return <Badge variant="outline" className="bg-yellow-50 text-yellow-700 border-yellow-200">قيد الانتظار</Badge>;
      case 'processing': return <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">جاري التجهيز</Badge>;
      case 'shipped': return <Badge variant="outline" className="bg-purple-50 text-purple-700 border-purple-200">تم الشحن</Badge>;
      case 'delivered': return <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">تم التسليم</Badge>;
      case 'cancelled': return <Badge variant="outline" className="bg-red-50 text-red-700 border-red-200">ملغي</Badge>;
      default: return <Badge variant="outline">{status}</Badge>;
    }
  };

  const exportRevenues = () => {
    const orders = stats?.recentOrders ?? [];
    const rows = [
      ["رقم الطلب", "العميل", "الهاتف", "العنوان", "قيمة المنتجات (₪)", "التاريخ", "الحالة"],
      ...orders.map(o => [
        `#${o.id}`,
        o.customerName,
        o.phone,
        o.address,
        ((o.total ?? 0) - (o.shippingCost ?? 0)).toFixed(2),
        new Date(o.createdAt).toLocaleDateString('ar-EG'),
        o.status,
      ])
    ];
    const csvContent = "\uFEFF" + rows.map(r => r.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(",")).join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `glamlab-revenues-${new Date().toISOString().split("T")[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <AdminLayout>
      <div className="space-y-8">
        <div>
          <h2 className="text-3xl font-bold font-heading">نظرة عامة</h2>
          <p className="text-muted-foreground mt-1">مرحباً بك في لوحة تحكم Glam Lab. إليك ملخص لأداء متجرك.</p>
          {resetDateText && (
            <p className="text-xs text-muted-foreground mt-2 bg-secondary/50 inline-block px-3 py-1 rounded-full">
              📅 الإحصائيات محسوبة {resetDateText}
            </p>
          )}
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">

          {/* Total Orders */}
          <div className="bg-card rounded-2xl p-6 shadow-sm border border-border/50 hover:shadow-md transition-shadow">
            <div className="flex items-center gap-4 mb-4">
              <div className="w-14 h-14 rounded-xl flex items-center justify-center bg-blue-100 text-blue-600">
                <ShoppingBag className="w-7 h-7" />
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium text-muted-foreground mb-1">إجمالي الطلبات</p>
                <h3 className="text-2xl font-bold text-foreground">{stats?.totalOrders || 0}</h3>
              </div>
            </div>
            <Button
              variant="outline"
              size="sm"
              className="w-full gap-2 rounded-xl text-xs text-muted-foreground hover:text-destructive hover:border-destructive/40"
              onClick={() => setResetTarget("orders")}
            >
              <RotateCcw className="w-3 h-3" />
              تصفير العداد
            </Button>
          </div>

          {/* Pending Orders */}
          <div className="bg-card rounded-2xl p-6 shadow-sm border border-border/50 flex items-center gap-4 hover:shadow-md transition-shadow">
            <div className="w-14 h-14 rounded-xl flex items-center justify-center bg-yellow-100 text-yellow-600">
              <Clock className="w-7 h-7" />
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground mb-1">طلبات قيد الانتظار</p>
              <h3 className="text-2xl font-bold text-foreground">{stats?.pendingOrders || 0}</h3>
            </div>
          </div>

          {/* Total Products */}
          <div className="bg-card rounded-2xl p-6 shadow-sm border border-border/50 flex items-center gap-4 hover:shadow-md transition-shadow">
            <div className="w-14 h-14 rounded-xl flex items-center justify-center bg-purple-100 text-purple-600">
              <Package className="w-7 h-7" />
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground mb-1">إجمالي المنتجات</p>
              <h3 className="text-2xl font-bold text-foreground">{stats?.totalProducts || 0}</h3>
            </div>
          </div>

          {/* Total Revenue — Admin only */}
          {isAdmin && (
            <div className="bg-card rounded-2xl p-6 shadow-sm border border-border/50 hover:shadow-md transition-shadow">
              <div className="flex items-center gap-4 mb-4">
                <div className="w-14 h-14 rounded-xl flex items-center justify-center bg-green-100 text-green-600">
                  <DollarSign className="w-7 h-7" />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-muted-foreground mb-1">إجمالي الإيرادات</p>
                  <h3 className="text-2xl font-bold text-foreground">{stats?.totalRevenue || 0} ₪</h3>
                  <p className="text-xs text-muted-foreground mt-0.5">قيمة المنتجات فقط</p>
                </div>
              </div>
              <Button
                variant="outline"
                size="sm"
                className="w-full gap-2 rounded-xl text-xs text-muted-foreground hover:text-destructive hover:border-destructive/40"
                onClick={() => setResetTarget("revenue")}
              >
                <RotateCcw className="w-3 h-3" />
                تصفير العداد
              </Button>
            </div>
          )}

        </div>

        {/* Recent Orders */}
        <div className="bg-card rounded-2xl shadow-sm border border-border/50 overflow-hidden">
          <div className="p-6 border-b flex items-center justify-between">
            <h3 className="text-xl font-bold font-heading">أحدث الطلبات</h3>
            <Button
              variant="outline"
              size="sm"
              onClick={exportRevenues}
              className="gap-2 rounded-xl text-sm"
            >
              <Download className="w-4 h-4" />
              تصدير الإيرادات (CSV)
            </Button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-right text-sm">
              <thead className="bg-secondary/50 text-muted-foreground">
                <tr>
                  <th className="px-6 py-4 font-medium">رقم الطلب</th>
                  <th className="px-6 py-4 font-medium">العميل</th>
                  <th className="px-6 py-4 font-medium">التاريخ</th>
                  <th className="px-6 py-4 font-medium">قيمة المنتجات</th>
                  <th className="px-6 py-4 font-medium">الشحن</th>
                  <th className="px-6 py-4 font-medium">الإجمالي</th>
                  <th className="px-6 py-4 font-medium">الحالة</th>
                </tr>
              </thead>
              <tbody className="divide-y border-t">
                {stats?.recentOrders?.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-6 py-8 text-center text-muted-foreground">
                      لا توجد طلبات حديثة
                    </td>
                  </tr>
                ) : (
                  stats?.recentOrders?.map((order) => {
                    const shipping = order.shippingCost ?? 0;
                    const productTotal = (order.total - shipping).toFixed(2);
                    return (
                      <tr key={order.id} className="hover:bg-muted/30 transition-colors">
                        <td className="px-6 py-4 font-medium">#{order.id}</td>
                        <td className="px-6 py-4">{order.customerName}</td>
                        <td className="px-6 py-4 text-muted-foreground">
                          {new Date(order.createdAt).toLocaleDateString('ar-EG')}
                        </td>
                        <td className="px-6 py-4 font-medium text-foreground">{productTotal} ₪</td>
                        <td className="px-6 py-4 text-muted-foreground text-sm">
                          {shipping > 0 ? `${shipping} ₪` : "—"}
                        </td>
                        <td className="px-6 py-4 font-bold text-primary">{order.total} ₪</td>
                        <td className="px-6 py-4">
                          {getStatusBadge(order.status)}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Reset Confirmation Dialog */}
      <Dialog open={!!resetTarget} onOpenChange={(open) => !open && setResetTarget(null)}>
        <DialogContent dir="rtl" className="sm:max-w-[420px]">
          <DialogHeader>
            <div className="flex items-center gap-3 mb-2">
              <div className="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center shrink-0">
                <AlertTriangle className="w-6 h-6 text-orange-500" />
              </div>
              <DialogTitle className="text-xl font-bold">
                تصفير {resetTarget === "orders" ? "عداد الطلبات" : "عداد الإيرادات"}
              </DialogTitle>
            </div>
            <DialogDescription className="text-muted-foreground">
              سيُعاد حساب{" "}
              <strong>{resetTarget === "orders" ? "إجمالي الطلبات" : "إجمالي الإيرادات"}</strong>{" "}
              بدءاً من الآن فقط. لن تُحذف أي بيانات، بل سيُتجاهل ما قبل التصفير في العرض.
            </DialogDescription>
          </DialogHeader>
          <div className="flex gap-3 mt-4 justify-end">
            <Button variant="outline" className="rounded-xl" onClick={() => setResetTarget(null)}>
              إلغاء
            </Button>
            <Button
              className="rounded-xl gap-2 bg-orange-500 hover:bg-orange-600 text-white"
              onClick={() => resetMutation.mutate()}
              disabled={resetMutation.isPending}
            >
              <RotateCcw className="w-4 h-4" />
              {resetMutation.isPending ? "جاري التصفير..." : "تأكيد التصفير"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </AdminLayout>
  );
}
