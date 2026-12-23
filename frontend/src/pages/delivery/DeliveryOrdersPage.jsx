import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import api from '@/api/axios';
import DashboardLayout, { deliveryNav } from '@/layouts/DashboardLayout';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { formatPrice, getOrderStatusColor } from '@/lib/utils';
import { useSocket } from '@/hooks/useSocket';

export default function DeliveryOrdersPage() {
  const [orders, setOrders] = useState([]);

  const fetch = () => api.get('/orders').then(({ data }) => setOrders(data.orders));
  useEffect(() => { fetch(); }, []);
  useSocket(() => fetch());

  const updateLocation = async (orderId) => {
    try {
      const lat = 19.076 + (Math.random() - 0.5) * 0.05;
      const lng = 72.8777 + (Math.random() - 0.5) * 0.05;
      await api.put(`/orders/${orderId}/tracking`, { lat, lng });
      toast.success('Location updated');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update location');
    }
  };

  const markDelivered = async (id) => {
    try {
      await api.put(`/orders/${id}/status`, { status: 'delivered' });
      toast.success('Order delivered!');
      fetch();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to mark as delivered');
    }
  };

  return (
    <DashboardLayout navItems={deliveryNav} title="My Deliveries">
      {orders.length === 0 ? (
        <div className="text-center py-20 glass-card">
          <p className="text-text-muted">You have no active deliveries assigned to you.</p>
          <p className="text-sm mt-2">Go to the Dashboard to find available deliveries once restaurants pack the orders.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <div key={order._id} className="glass-card">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="font-semibold">#{order.orderNumber}</p>
                  <p className="text-sm text-text-muted">{order.restaurant?.name}</p>
                  <p className="text-sm">{order.deliveryAddress?.street}, {order.deliveryAddress?.city}</p>
                </div>
                <Badge className={getOrderStatusColor(order.status)}>{order.status}</Badge>
                <p className="font-bold text-primary">{formatPrice(order.total)}</p>
              </div>
              <div className="flex gap-2 mt-4">
                {order.status === 'dispatched' && (
                  <>
                    <Button size="sm" variant="secondary" onClick={() => updateLocation(order._id)}>Update Location</Button>
                    <Button size="sm" onClick={() => markDelivered(order._id)}>Mark Delivered</Button>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </DashboardLayout>
  );
}
