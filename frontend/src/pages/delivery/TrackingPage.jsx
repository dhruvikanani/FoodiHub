import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { MapPin, Navigation, Phone, User } from 'lucide-react';
import api from '@/api/axios';
import DashboardLayout, { deliveryNav } from '@/layouts/DashboardLayout';
import { Button } from '@/components/ui/Button';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { useSocket } from '@/hooks/useSocket';

export default function TrackingPage() {
  const [activeOrders, setActiveOrders] = useState([]);

  const fetchActiveOrders = () => {
    api.get('/orders').then(({ data }) => {
      // Filter orders assigned to this delivery partner that are currently dispatched
      const dispatched = data.orders.filter(o => o.status === 'dispatched');
      setActiveOrders(dispatched);
    }).catch(err => console.error(err));
  };

  useEffect(() => {
    fetchActiveOrders();
  }, []);

  useSocket(() => fetchActiveOrders());

  const updateLocation = async (orderId) => {
    try {
      const lat = 19.076 + (Math.random() - 0.5) * 0.05;
      const lng = 72.8777 + (Math.random() - 0.5) * 0.05;
      await api.put(`/orders/${orderId}/tracking`, { lat, lng });
      toast.success('Live location sent to customer!');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update location');
    }
  };

  const markDelivered = async (id) => {
    try {
      await api.put(`/orders/${id}/status`, { status: 'delivered' });
      toast.success('Order delivered successfully!');
      fetchActiveOrders();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to mark as delivered');
    }
  };

  return (
    <DashboardLayout navItems={deliveryNav} title="Live Tracking">
      <div className="max-w-4xl mx-auto space-y-6">
        {activeOrders.length === 0 ? (
          <div className="text-center py-20 glass-card">
            <Navigation className="w-12 h-12 text-slate-300 mx-auto mb-4" />
            <p className="text-text-muted text-lg">No active deliveries to track.</p>
            <p className="text-sm mt-2">When you accept an order, you can manage tracking here.</p>
          </div>
        ) : (
          activeOrders.map(order => (
            <Card key={order._id} className="overflow-hidden border-primary/20">
              <CardHeader className="bg-primary/5 pb-4">
                <CardTitle className="flex justify-between items-center">
                  <span>Order #{order.orderNumber}</span>
                  <span className="text-sm font-normal px-3 py-1 bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-400 rounded-full">
                    In Transit
                  </span>
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-6">
                <div className="grid md:grid-cols-2 gap-8">
                  <div className="space-y-6">
                    <div className="relative pl-8 before:absolute before:left-3.5 before:top-8 before:bottom-0 before:w-0.5 before:bg-slate-200 dark:before:bg-slate-700">
                      <div className="relative mb-8">
                        <div className="absolute left-[-32px] w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 border-2 border-slate-300 dark:border-slate-600 flex items-center justify-center">
                          <MapPin className="w-4 h-4 text-slate-500" />
                        </div>
                        <p className="text-sm font-semibold text-text-muted uppercase tracking-wider">Pickup</p>
                        <p className="font-medium mt-1">{order.restaurant?.name}</p>
                        <p className="text-sm text-text-muted mt-1">{order.restaurant?.address?.street}, {order.restaurant?.address?.city}</p>
                      </div>
                      
                      <div className="relative">
                        <div className="absolute left-[-32px] w-8 h-8 rounded-full bg-primary/10 border-2 border-primary flex items-center justify-center">
                          <Navigation className="w-4 h-4 text-primary" />
                        </div>
                        <p className="text-sm font-semibold text-primary uppercase tracking-wider">Dropoff</p>
                        <p className="font-medium mt-1">{order.customer?.name}</p>
                        <p className="text-sm text-text-muted mt-1">{order.deliveryAddress?.street}, {order.deliveryAddress?.city}</p>
                      </div>
                    </div>

                    <div className="glass-card flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-800/50">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-slate-200 dark:bg-slate-700 flex items-center justify-center">
                          <User className="w-5 h-5 text-slate-500" />
                        </div>
                        <div>
                          <p className="text-sm font-medium">{order.customer?.name}</p>
                          <p className="text-xs text-text-muted">Customer</p>
                        </div>
                      </div>
                      <Button variant="outline" size="sm" className="rounded-full">
                        <Phone className="w-4 h-4 mr-2" />
                        Call
                      </Button>
                    </div>
                  </div>

                  <div className="flex flex-col">
                    <div className="flex-1 bg-slate-100 dark:bg-slate-800 rounded-xl overflow-hidden relative min-h-[200px]">
                      {/* Fake Map */}
                      <img src="https://images.unsplash.com/photo-1524661135-423995f22d0b?w=800&auto=format&fit=crop" alt="Map" className="w-full h-full object-cover opacity-50" />
                      <div className="absolute inset-0 flex items-center justify-center bg-black/10">
                        <div className="bg-white dark:bg-slate-900 p-3 rounded-lg shadow-lg flex items-center gap-2">
                          <span className="relative flex h-3 w-3">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
                            <span className="relative inline-flex rounded-full h-3 w-3 bg-primary"></span>
                          </span>
                          <span className="text-sm font-semibold">Live Location Active</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex gap-3 mt-4">
                      <Button className="flex-1" variant="secondary" onClick={() => updateLocation(order._id)}>
                        <Navigation className="w-4 h-4 mr-2" />
                        Send Location
                      </Button>
                      <Button className="flex-1" onClick={() => markDelivered(order._id)}>
                        Mark Delivered
                      </Button>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </DashboardLayout>
  );
}
