import { useState } from "react";
import { AdminLayout } from "@/components/admin/admin-layout";
import { 
  useListOrders, 
  useUpdateOrderStatus,
  useDeleteOrder,
  getListOrdersQueryKey
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { LoadingScreen } from "@/components/ui/loading-screen";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { Search, ChevronDown, Package, MapPin, Phone, User, MessageCircle, Trash2, Download, AlertTriangle } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import type { Order } from "@workspace/api-client-react";

const STATUSES = [
  { value: "pending", label: "قيد الانتظار", class: "bg-yellow-50 text-yellow-700 border-yellow-200" },
  { value: "processing", label: "جاري التجهيز", class: "bg-blue-50 text-blue-700 border-blue-200" },
  { value: "shipped", label: "تم الشحن", class: "bg-purple-50 text-purple-700 border-purple-200" },
  { value: "delivered", label: "تم التسليم", class: "bg-green-50 text-green-700 border-green-200" },
  { value: "cancelled", label: "ملغي", class: "bg-red-50 text-red-700 border-red-200" },
];

export default function AdminOrders() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [orderToDelete, setOrderToDelete] = useState<Order | null>(null);
  
  const { data: orders, isLoading } = useListOrders();
  
  const updateStatusMutation = useUpdateOrderStatus({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListOrdersQueryKey() });
        toast({ title: "تم تحديث حالة الطلب بنجاح" });
      }
    }
  });

  const deleteOrderMutation = useDeleteOrder({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListOrdersQueryKey() });
        setOrderToDelete(null);
        setSelectedOrder(null);
        toast({ title: "تم حذف الطلب بنجاح" });
      },
      onError: () => {
        toast({ title: "فشل حذف الطلب", variant: "destructive" });
      }
    }
  });

  const handleStatusChange = (orderId: number, newStatus: string) => {
    updateStatusMutation.mutate({ id: orderId, data: { status: newStatus } });
  };

  const handleDeleteConfirm = () => {
    if (orderToDelete) {
      deleteOrderMutation.mutate({ id: orderToDelete.id });
    }
  };

  const exportRevenues = () => {
    const allOrders = orders ?? [];
    const rows = [
      ["رقم الطلب", "العميل", "الهاتف", "العنوان", "ملاحظات", "قيمة المنتجات (₪)", "التاريخ", "الحالة"],
      ...allOrders.map(o => [
        `#${o.id}`,
        o.customerName,
        o.phone,
        o.address,
        o.notes ?? "",
        ((o.total ?? 0) - (o.shippingCost ?? 0)).toFixed(2),
        new Date(o.createdAt).toLocaleDateString('ar-EG'),
        STATUSES.find(s => s.value === o.status)?.label ?? o.status,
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

  const filteredOrders = orders?.filter(order => 
    order.customerName.includes(searchTerm) || 
    order.phone.includes(searchTerm) || 
    order.id.toString().includes(searchTerm)
  );

  if (isLoading) {
    return <AdminLayout><LoadingScreen /></AdminLayout>;
  }

  const getStatusConfig = (statusValue: string) => {
    return STATUSES.find(s => s.value === statusValue) || STATUSES[0];
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div>
          <h2 className="text-3xl font-bold font-heading">إدارة الطلبات</h2>
          <p className="text-muted-foreground mt-1">تتبع وعالج طلبات العملاء بكل سهولة.</p>
        </div>

        <div className="bg-card rounded-2xl shadow-sm border border-border/50 p-4 flex flex-wrap items-center gap-4">
          <div className="relative flex-1 min-w-[200px] max-w-md">
            <Search className="w-5 h-5 absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <Input 
              placeholder="ابحث برقم الطلب، اسم العميل، رقم الهاتف..." 
              className="pr-10 rounded-xl bg-secondary/50 border-transparent focus:bg-background"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={exportRevenues}
            className="gap-2 rounded-xl whitespace-nowrap"
          >
            <Download className="w-4 h-4" />
            تصدير الإيرادات (CSV)
          </Button>
        </div>

        <div className="bg-card rounded-2xl shadow-sm border border-border/50 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-right text-sm">
              <thead className="bg-secondary/50 text-muted-foreground">
                <tr>
                  <th className="px-6 py-4 font-medium">رقم الطلب</th>
                  <th className="px-6 py-4 font-medium">العميل</th>
                  <th className="px-6 py-4 font-medium">التاريخ</th>
                  <th className="px-6 py-4 font-medium">المنتجات</th>
                  <th className="px-6 py-4 font-medium">قيمة المنتجات</th>
                  <th className="px-6 py-4 font-medium">الشحن</th>
                  <th className="px-6 py-4 font-medium">الإجمالي شامل التوصيل</th>
                  <th className="px-6 py-4 font-medium">الحالة</th>
                  <th className="px-6 py-4 font-medium w-40">إجراءات</th>
                </tr>
              </thead>
              <tbody className="divide-y border-t">
                {filteredOrders?.length === 0 ? (
                  <tr>
                    <td colSpan={9} className="px-6 py-12 text-center text-muted-foreground">
                      لا توجد طلبات متطابقة
                    </td>
                  </tr>
                ) : (
                  filteredOrders?.map((order) => {
                    const statusConfig = getStatusConfig(order.status);
                    const shipping = order.shippingCost ?? 0;
                    const productTotal = (order.total - shipping).toFixed(2);
                    return (
                      <tr key={order.id} className="hover:bg-muted/30 transition-colors">
                        <td className="px-6 py-4 font-bold text-foreground">#{order.id}</td>
                        <td className="px-6 py-4">
                          <p className="font-bold">{order.customerName}</p>
                          <p className="text-xs text-muted-foreground flex items-center gap-1 mt-1" dir="ltr">
                            {order.phone}
                          </p>
                        </td>
                        <td className="px-6 py-4 text-muted-foreground">
                          {new Date(order.createdAt).toLocaleDateString('ar-EG', {
                            year: 'numeric', month: 'short', day: 'numeric', hour: 'numeric', minute: 'numeric'
                          })}
                        </td>
                        <td className="px-6 py-4">
                          <Badge variant="secondary" className="font-normal rounded-md">
                            {order.items.reduce((acc, item) => acc + item.quantity, 0)} قطع
                          </Badge>
                        </td>
                        <td className="px-6 py-4 font-medium text-foreground">{productTotal} ₪</td>
                        <td className="px-6 py-4 text-muted-foreground text-sm">
                          {shipping > 0 ? `${shipping} ₪` : "—"}
                        </td>
                        <td className="px-6 py-4 font-bold text-primary">{order.total} ₪</td>
                        <td className="px-6 py-4">
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="outline" size="sm" className={`h-8 rounded-full border px-3 gap-2 ${statusConfig.class}`}>
                                {statusConfig.label}
                                <ChevronDown className="w-3 h-3 opacity-50" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end" className="rounded-xl min-w-[150px]">
                              {STATUSES.map(s => (
                                <DropdownMenuItem 
                                  key={s.value}
                                  onClick={() => handleStatusChange(order.id, s.value)}
                                  className={`rounded-lg cursor-pointer my-1 ${s.value === order.status ? 'bg-primary/10 font-bold text-primary' : ''}`}
                                >
                                  {s.label}
                                </DropdownMenuItem>
                              ))}
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-2">
                            <Button variant="ghost" size="sm" className="h-8 rounded-lg text-primary hover:text-primary hover:bg-primary/10" onClick={() => setSelectedOrder(order)}>
                              تفاصيل
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-8 w-8 p-0 rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive/10"
                              onClick={() => setOrderToDelete(order)}
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Order Details Modal */}
        <Dialog open={!!selectedOrder} onOpenChange={(open) => !open && setSelectedOrder(null)}>
          <DialogContent dir="rtl" className="sm:max-w-[600px] p-0 overflow-hidden bg-card">
            {selectedOrder && (
              <>
                <div className="px-6 py-4 border-b bg-muted/20 flex justify-between items-center">
                  <DialogTitle className="text-xl font-bold font-heading">
                    تفاصيل الطلب #{selectedOrder.id}
                  </DialogTitle>
                  <div className="flex items-center gap-2">
                    <Badge variant="outline" className={getStatusConfig(selectedOrder.status).class}>
                      {getStatusConfig(selectedOrder.status).label}
                    </Badge>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-8 w-8 p-0 text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded-lg"
                      onClick={() => { setOrderToDelete(selectedOrder); setSelectedOrder(null); }}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
                
                <div className="px-6 py-6 max-h-[70vh] overflow-y-auto space-y-6">
                  
                  {/* Customer Info */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-secondary/30 p-4 rounded-2xl border border-border/50">
                    <div className="space-y-3">
                      <div className="flex items-start gap-3">
                        <User className="w-5 h-5 text-muted-foreground mt-0.5" />
                        <div>
                          <p className="text-xs text-muted-foreground font-medium">اسم العميل</p>
                          <p className="font-bold text-foreground">{selectedOrder.customerName}</p>
                        </div>
                      </div>
                      <div className="flex items-start gap-3">
                        <Phone className="w-5 h-5 text-muted-foreground mt-0.5" />
                        <div>
                          <p className="text-xs text-muted-foreground font-medium">رقم الجوال</p>
                          <p className="font-bold text-foreground" dir="ltr">{selectedOrder.phone}</p>
                        </div>
                      </div>
                    </div>
                    <div className="space-y-3">
                      <div className="flex items-start gap-3">
                        <MapPin className="w-5 h-5 text-muted-foreground mt-0.5" />
                        <div>
                          <p className="text-xs text-muted-foreground font-medium">عنوان التوصيل</p>
                          <p className="font-bold text-foreground text-sm">{selectedOrder.address}</p>
                        </div>
                      </div>
                    </div>
                  </div>

                  {selectedOrder.notes && (
                    <div>
                      <h4 className="font-bold text-sm mb-2 text-muted-foreground">ملاحظات العميل</h4>
                      <p className="bg-yellow-50 text-yellow-900 p-3 rounded-xl text-sm border border-yellow-200">
                        {selectedOrder.notes}
                      </p>
                    </div>
                  )}

                  {/* Order Items */}
                  <div>
                    <h4 className="font-bold text-lg mb-4 flex items-center gap-2">
                      <Package className="w-5 h-5 text-primary" />
                      المنتجات المطلوبة
                    </h4>
                    <div className="space-y-3">
                      {selectedOrder.items.map((item, idx) => (
                        <div key={idx} className="flex items-center gap-4 p-3 rounded-xl border border-border/50 bg-background hover:border-primary/30 transition-colors">
                          <div className="w-16 h-16 rounded-lg bg-secondary overflow-hidden shrink-0">
                            <img src={item.productImage} alt={item.productName} className="w-full h-full object-cover" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <h5 className="font-bold text-sm truncate">{item.productName}</h5>
                            <div className="flex flex-wrap gap-2 mt-1 text-xs text-muted-foreground">
                              <span>المقاس: {item.size}</span>
                              {item.color && <span>اللون: {item.color}</span>}
                              <span>الكمية: {item.quantity}</span>
                            </div>
                          </div>
                          <div className="font-bold text-primary whitespace-nowrap">
                            {Number(item.price) * item.quantity} ₪
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Total Breakdown */}
                  <div className="space-y-2 mt-6 bg-primary/5 rounded-xl border border-primary/20 p-4">
                    <div className="flex items-center justify-between text-sm text-muted-foreground">
                      <span>قيمة المنتجات</span>
                      <span>{(selectedOrder.total - (selectedOrder.shippingCost ?? 0)).toFixed(2)} ₪</span>
                    </div>
                    {(selectedOrder.shippingCost ?? 0) > 0 && (
                      <div className="flex items-center justify-between text-sm text-muted-foreground">
                        <span>رسوم التوصيل</span>
                        <span>{selectedOrder.shippingCost} ₪</span>
                      </div>
                    )}
                    <div className="flex items-center justify-between pt-2 border-t border-primary/20">
                      <span className="font-bold text-lg">الإجمالي شامل التوصيل</span>
                      <span className="font-bold text-2xl text-primary">{selectedOrder.total} ₪</span>
                    </div>
                  </div>

                  {/* WhatsApp Send Button */}
                  <a
                    href={(() => {
                      const items = selectedOrder.items.map(
                        i => `• ${i.productName} (مقاس: ${i.size}${i.color ? ` | لون: ${i.color}` : ''}) × ${i.quantity} = ${Number(i.price) * i.quantity} ₪`
                      ).join('\n');
                      const shipping = selectedOrder.shippingCost ?? 0;
                      const productsTotal = (selectedOrder.total - shipping).toFixed(2);
                      const shippingLine = shipping > 0 ? `\n🚚 رسوم التوصيل: ${shipping} ₪` : '';
                      const msg = `🛍️ طلب جديد #${selectedOrder.id}\n\n👤 العميل: ${selectedOrder.customerName}\n📞 الجوال: ${selectedOrder.phone}\n📍 العنوان: ${selectedOrder.address}${selectedOrder.notes ? '\n📝 ملاحظات: ' + selectedOrder.notes : ''}\n\n📦 المنتجات:\n${items}\n\n💰 قيمة المنتجات: ${productsTotal} ₪${shippingLine}\n💳 الإجمالي شامل التوصيل: ${selectedOrder.total} ₪`;
                      return `https://wa.me/970597118273?text=${encodeURIComponent(msg)}`;
                    })()}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center justify-center gap-2 w-full bg-[#25D366] text-white py-3 rounded-xl font-bold hover:bg-[#1ebe5d] transition-colors shadow-md"
                  >
                    <MessageCircle className="w-5 h-5" />
                    إرسال تفاصيل الطلب عبر واتساب
                  </a>

                </div>
              </>
            )}
          </DialogContent>
        </Dialog>

        {/* Delete Confirmation Dialog */}
        <Dialog open={!!orderToDelete} onOpenChange={(open) => !open && setOrderToDelete(null)}>
          <DialogContent dir="rtl" className="sm:max-w-[420px]">
            <DialogHeader>
              <div className="flex items-center gap-3 mb-2">
                <div className="w-12 h-12 bg-destructive/10 rounded-full flex items-center justify-center shrink-0">
                  <AlertTriangle className="w-6 h-6 text-destructive" />
                </div>
                <DialogTitle className="text-xl font-bold">حذف الطلب</DialogTitle>
              </div>
              <DialogDescription className="text-muted-foreground">
                هل أنت متأكد من حذف الطلب <strong>#{orderToDelete?.id}</strong> الخاص بـ <strong>{orderToDelete?.customerName}</strong>؟
                <br />
                <span className="text-destructive font-medium">لا يمكن التراجع عن هذا الإجراء.</span>
              </DialogDescription>
            </DialogHeader>
            <div className="flex gap-3 mt-4 justify-end">
              <Button variant="outline" className="rounded-xl" onClick={() => setOrderToDelete(null)}>
                إلغاء
              </Button>
              <Button
                variant="destructive"
                className="rounded-xl gap-2"
                onClick={handleDeleteConfirm}
                disabled={deleteOrderMutation.isPending}
              >
                <Trash2 className="w-4 h-4" />
                {deleteOrderMutation.isPending ? "جاري الحذف..." : "حذف الطلب"}
              </Button>
            </div>
          </DialogContent>
        </Dialog>

      </div>
    </AdminLayout>
  );
}
