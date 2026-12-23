import { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '@/api/axios';
import DashboardLayout, { adminNav } from '@/layouts/DashboardLayout';
import { Badge } from '@/components/ui/Badge';
import { formatPrice, getOrderStatusColor, getPaymentStatusColor } from '@/lib/utils';

const ORDER_STATUSES = ['pending', 'confirmed', 'preparing', 'packed', 'dispatched', 'delivered', 'cancelled'];
const FALLBACK_FOOD_IMG = 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=200';

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const fetchOrders = () => {
    api.get('/admin/orders').then(({ data }) => setOrders(data.orders || []));
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const handleStatusChange = async (orderId, newStatus) => {
    try {
      const { data } = await api.put(`/orders/${orderId}/status`, { status: newStatus });
      if (newStatus === 'cancelled' && data.order?.refundAmount > 0) {
        toast.success(`Order cancelled! ${data.order.refundPercentage}% refund (${formatPrice(data.order.refundAmount)}) initiated.`);
      } else {
        toast.success(`Order status updated to ${newStatus}`);
      }
      setSelectedOrder((prev) => (prev && prev._id === orderId ? { ...prev, ...data.order } : prev));
      setOrders((prev) => prev.map((o) => (o._id === orderId ? { ...o, ...data.order } : o)));
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update order status');
    }
  };

  const filteredOrders = orders.filter((order) => {
    const matchesSearch =
      !search ||
      `GRO-${order.orderNumber}`.toLowerCase().includes(search.toLowerCase()) ||
      (order.customer?.name || '').toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === 'all' || order.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <DashboardLayout navItems={adminNav} title="Orders">
      <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-800 overflow-hidden">
        <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex flex-wrap gap-3 justify-between items-center">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search order # or customer..."
            className="px-4 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-sm w-64 focus:outline-none focus:ring-2 focus:ring-primary/20"
          />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-4 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-sm focus:outline-none capitalize"
          >
            <option value="all">All Status</option>
            {ORDER_STATUSES.map((st) => (
              <option key={st} value={st} className="capitalize">{st}</option>
            ))}
          </select>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider border-b border-slate-100 dark:border-slate-800">
                <th className="px-6 py-4 font-bold">Order</th>
                <th className="px-6 py-4 font-bold">Customer</th>
                <th className="px-6 py-4 font-bold text-center">Items</th>
                <th className="px-6 py-4 font-bold">Amount</th>
                <th className="px-6 py-4 font-bold">Status</th>
                <th className="px-6 py-4 font-bold">Payment</th>
                <th className="px-6 py-4 font-bold">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50 dark:divide-slate-800/50">
              {filteredOrders.map((order) => {
                const isCancelledPaid =
                  order.status === 'cancelled' &&
                  (order.paymentStatus === 'refunded' || order.paymentStatus === 'paid' || order.paymentMethod === 'razorpay');
                const displayPaymentStatus = isCancelledPaid
                  ? 'refunded'
                  : order.paymentMethod === 'razorpay' && order.paymentStatus === 'pending'
                    ? 'paid'
                    : order.paymentStatus;
                const cancelledByCustomer =
                  order.cancelledBy === 'customer' ||
                  order.statusHistory?.some((h) => h.status === 'cancelled' && /customer/i.test(h.note || ''));
                const refundPct = order.refundPercentage || (cancelledByCustomer ? 75 : 100);
                const refundAmt = order.refundAmount || Math.round((order.total * refundPct) / 100);

                return (
                  <tr key={order._id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors text-sm">
                    <td className="px-6 py-4 font-medium text-slate-700 dark:text-slate-300">
                      GRO-{order.orderNumber}
                    </td>
                    <td className="px-6 py-4 text-slate-600 dark:text-slate-400">
                      {order.customer?.name || 'Guest'}
                    </td>
                    <td className="px-6 py-4 text-slate-600 dark:text-slate-400 text-center">
                      {order.items?.length || 1}
                    </td>
                    <td className="px-6 py-4 font-semibold text-slate-800 dark:text-slate-200">
                      {formatPrice(order.total)}
                    </td>
                    <td className="px-6 py-4">
                      <Badge className={getOrderStatusColor(order.status)}>{order.status}</Badge>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex flex-col gap-0.5 items-start">
                        <Badge className={getPaymentStatusColor(displayPaymentStatus)}>
                          {isCancelledPaid ? `refunded (${refundPct}%)` : displayPaymentStatus}
                        </Badge>
                        {isCancelledPaid && (
                          <span className="text-xs text-slate-500">{formatPrice(refundAmt)}</span>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <button
                        onClick={() => setSelectedOrder(order)}
                        className="bg-slate-900 hover:bg-slate-800 text-white dark:bg-slate-700 dark:hover:bg-slate-600 px-4 py-1.5 rounded-lg text-xs font-semibold transition-colors flex items-center gap-1.5"
                      >
                        → view
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {filteredOrders.length === 0 && (
            <div className="p-8 text-center text-slate-500">No orders found.</div>
          )}
        </div>
      </div>

      {selectedOrder && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl w-full max-w-lg shadow-xl overflow-hidden animate-in fade-in zoom-in duration-200">
            <div className="flex justify-between items-center p-4 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2.5">
                <h3 className="font-bold text-lg">Order #GRO-{selectedOrder.orderNumber}</h3>
                <Badge className={getOrderStatusColor(selectedOrder.status)}>{selectedOrder.status}</Badge>
              </div>
              <button onClick={() => setSelectedOrder(null)} className="p-1 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg">
                <X className="w-5 h-5 text-slate-500" />
              </button>
            </div>
            <div className="p-6 space-y-6">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-slate-500 mb-1">Customer</p>
                  <p className="font-medium">{selectedOrder.customer?.name || 'Guest'}</p>
                </div>
                <div>
                  <p className="text-slate-500 mb-1">Payment Method</p>
                  <p className="font-medium uppercase">{selectedOrder.paymentMethod}</p>
                </div>
                <div>
                  <p className="text-slate-500 mb-1">Date</p>
                  <p className="font-medium">{new Date(selectedOrder.createdAt).toLocaleString()}</p>
                </div>
                <div>
                  <p className="text-slate-500 mb-1">Delivery Address</p>
                  <p className="font-medium">{selectedOrder.deliveryAddress?.street}, {selectedOrder.deliveryAddress?.city}</p>
                </div>
              </div>

              <div>
                <h4 className="font-semibold mb-3">Items</h4>
                <div className="space-y-3">
                  {selectedOrder.items?.map((item, idx) => (
                    <div key={idx} className="flex justify-between text-sm items-center">
                      <div className="flex items-center gap-3">
                        <img
                          src={item.image || FALLBACK_FOOD_IMG}
                          alt={item.name}
                          onError={(e) => { e.target.onerror = null; e.target.src = FALLBACK_FOOD_IMG; }}
                          className="w-10 h-10 rounded object-cover"
                        />
                        <span>{item.quantity}x {item.name || 'Item'}</span>
                      </div>
                      <span className="font-medium">{formatPrice(item.price * item.quantity)}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex justify-between items-center text-lg font-bold">
                <span>Total</span>
                <span className="text-primary">{formatPrice(selectedOrder.total)}</span>
              </div>

              {selectedOrder.status === 'cancelled' && selectedOrder.refundAmount > 0 && (
                <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-sm text-emerald-700 dark:text-emerald-400 flex justify-between items-center">
                  <span>Refunded ({selectedOrder.refundPercentage}% • {selectedOrder.cancelledBy || 'admin'})</span>
                  <span className="font-bold">{formatPrice(selectedOrder.refundAmount)}</span>
                </div>
              )}

              <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-3">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Update Order Status</p>
                <div className="flex flex-wrap gap-2">
                  {ORDER_STATUSES.map((st) => {
                    const currentIdx = ORDER_STATUSES.indexOf(selectedOrder.status);
                    const stIdx = ORDER_STATUSES.indexOf(st);
                    const isCurrent = selectedOrder.status === st;
                    const isTerminal = selectedOrder.status === 'delivered' || selectedOrder.status === 'cancelled';
                    const isDisabled = isCurrent || isTerminal || (st !== 'cancelled' && stIdx <= currentIdx);
                    return (
                      <button
                        key={st}
                        type="button"
                        disabled={isDisabled}
                        onClick={() => handleStatusChange(selectedOrder._id, st)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize transition-colors ${
                          isCurrent
                            ? 'bg-primary text-white cursor-default'
                            : isDisabled
                              ? 'bg-slate-100 dark:bg-slate-800 text-slate-400 dark:text-slate-600 opacity-50 cursor-not-allowed'
                              : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-primary/10 hover:text-primary'
                        }`}
                      >
                        {st}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
