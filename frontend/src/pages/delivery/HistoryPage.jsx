import { useState, useEffect } from 'react';
import api from '@/api/axios';
import DashboardLayout, { deliveryNav } from '@/layouts/DashboardLayout';
import { formatPrice, getOrderStatusColor } from '@/lib/utils';

export default function DeliveryHistoryPage() {
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    api.get('/orders').then(({ data }) => setOrders(data.orders.filter((o) => o.status === 'delivered')));
  }, []);

  return (
    <DashboardLayout navItems={deliveryNav} title="Delivery History">
      <div className="space-y-3">
        {orders.map((order) => (
          <div key={order._id} className="glass-card flex items-center justify-between">
            <div>
              <p className="font-semibold">#{order.orderNumber}</p>
              <p className="text-sm text-text-muted">{new Date(order.deliveredAt || order.createdAt).toLocaleDateString()}</p>
            </div>
            <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getOrderStatusColor(order.status)}`}>{order.status}</span>
            <p className="font-bold text-success">{formatPrice(32)}</p>
          </div>
        ))}
      </div>
    </DashboardLayout>
  );
}
