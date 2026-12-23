import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import api from '@/api/axios';
import DashboardLayout, { restaurantNav } from '@/layouts/DashboardLayout';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { formatPrice, getOrderStatusColor, getPaymentStatusColor } from '@/lib/utils';
import { useSocket } from '@/hooks/useSocket';

const nextStatus = {
  pending: 'confirmed',
  confirmed: 'preparing',
  preparing: 'packed',
};

export default function RestaurantOrdersPage() {
  const [orders, setOrders] = useState([]);

  const fetch = () => api.get('/orders').then(({ data }) => setOrders(data.orders));
  useEffect(() => { fetch(); }, []);
  useSocket(() => fetch());

  const updateStatus = async (id, status) => {
    try {
      await api.put(`/orders/${id}/status`, { status });
      toast.success(`Order ${status}`);
      fetch();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update status');
    }
  };

  return (
    <DashboardLayout navItems={restaurantNav} title="Orders">
      {orders.length === 0 ? (
        <div className="flex flex-col items-center justify-center h-[60vh] text-text-muted">
          <p className="text-xl font-semibold mb-2">No orders yet</p>
          <p className="text-sm">When customers order from your restaurant, they will appear here.</p>
        </div>
      ) : (
        <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-800 overflow-hidden">
          <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center">
            <input 
              type="text" 
              placeholder="Search order #..." 
              className="px-4 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-sm w-64 focus:outline-none focus:ring-2 focus:ring-primary/20"
            />
            <select className="px-4 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-sm focus:outline-none">
              <option>All Status</option>
              <option>Pending</option>
              <option>Preparing</option>
              <option>Dispatched</option>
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
                {orders.map((order) => (
                  <tr key={order._id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors text-sm">
                    <td className="px-6 py-4 font-medium text-slate-700 dark:text-slate-300">
                      GRO-{order.orderNumber}
                    </td>
                    <td className="px-6 py-4 text-slate-600 dark:text-slate-400">
                      {order.customer?.name || 'Guest'}
                    </td>
                    <td className="px-6 py-4 text-slate-600 dark:text-slate-400 text-center">
                      {order.items?.reduce((acc, curr) => acc + curr.quantity, 0) || 1}
                    </td>
                    <td className="px-6 py-4 font-semibold text-slate-800 dark:text-slate-200">
                      {formatPrice(order.total)}
                    </td>
                    <td className="px-6 py-4">
                      <Badge className={getOrderStatusColor(order.status)}>{order.status}</Badge>
                    </td>
                    <td className="px-6 py-4">
                      <Badge className={getPaymentStatusColor(order.paymentStatus)}>{order.paymentStatus}</Badge>
                    </td>
                    <td className="px-6 py-4">
                      {nextStatus[order.status] ? (
                        <button 
                          onClick={() => updateStatus(order._id, nextStatus[order.status])}
                          className="bg-slate-900 hover:bg-slate-800 text-white dark:bg-slate-700 dark:hover:bg-slate-600 px-4 py-1.5 rounded-lg text-xs font-semibold transition-colors flex items-center gap-1.5 whitespace-nowrap"
                        >
                          → {nextStatus[order.status]}
                        </button>
                      ) : (
                        <span className="text-slate-400 text-xs italic">Completed</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
