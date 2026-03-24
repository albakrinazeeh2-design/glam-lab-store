import { AdminLayout } from "@/components/admin/admin-layout";
import { useGetAdminStats } from "@workspace/api-client-react";
import { LoadingScreen } from "@/components/ui/loading-screen";
import { ShoppingBag, Clock, Package, DollarSign, Download } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export default function AdminDashboard() {
  const { data: stats, isLoading } = useGetAdminStats();

  if (isLoading) {
    return (
      <AdminLayout>
        <LoadingScreen />
      </AdminLayout>
    );
  }

  const statCards = [
    {
      title: "إجمالي الطلبات",
      value: stats?.totalOrders || 0,
      icon: ShoppingBag,
      color: "text-blue-600",
      bg: "bg-blue-100 dark:bg-blue-900/20",
    },
    {
      title: "طلبات قيد الانتظار",
      value: stats?.pendingOrders || 0,
      icon: Clock,
      color: "text-yellow-600",
      bg: "bg-yellow-100 dark:bg-yellow-900/20",
    },
    {
      title: "إجمالي المنتجات",
      value: stats?.totalProducts || 0,
      icon: Package,
      color: "text-purple-600",
      bg: "bg-purple-100 dark:bg-purple-900/20",
    },
    {
      title: "إجمالي الإيرادات",
      value: `${stats?.totalRevenue || 0} ₪`,
      icon: DollarSign,
      color: "text-green-600",
      bg: "bg-green-100 dark:bg-green-900/20",
    },
  ];

  const getStatusBadge = (status: string) => {
    switch(status) {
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
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {statCards.map((card, idx) => (
            <div key={idx} className="bg-card rounded-2xl p-6 shadow-sm border border-border/50 flex items-center gap-4 hover:shadow-md transition-shadow">
              <div className={`w-14 h-14 rounded-xl flex items-center justify-center ${card.bg} ${card.color}`}>
                <card.icon className="w-7 h-7" />
              </div>
              <div>
                <p className="text-sm font-medium text-muted-foreground mb-1">{card.title}</p>
                <h3 className="text-2xl font-bold text-foreground">{card.value}</h3>
              </div>
            </div>
          ))}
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
    </AdminLayout>
  );
}
