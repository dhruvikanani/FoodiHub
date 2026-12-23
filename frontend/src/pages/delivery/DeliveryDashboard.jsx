import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Package, Star, ToggleLeft, ToggleRight } from 'lucide-react';

const RsIcon = ({ className = '' }) => (
  <span className={`${className} font-bold text-sm leading-none flex items-center justify-center`}>Rs</span>
);
import toast from 'react-hot-toast';
import api from '@/api/axios';
import DashboardLayout, { deliveryNav } from '@/layouts/DashboardLayout';
import { StatCard } from '@/components/shared/Cards';
import { OrderChart } from '@/components/shared/Charts';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { AnimatedCounter } from '@/components/ui/AnimatedCounter';
import { formatPrice } from '@/lib/utils';
import { useSocket } from '@/hooks/useSocket';

export default function DeliveryDashboard() {
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [available, setAvailable] = useState([]);
  const [isAvailable, setIsAvailable] = useState(false);

  const fetch = () => {
    api.get('/delivery/stats').then(({ data }) => {
      setStats(data.stats);
      setIsAvailable(data.stats.isAvailable);
    });
    api.get('/orders/available-deliveries').then(({ data }) => setAvailable(data.orders));
  };

  useEffect(() => { fetch(); }, []);
  useSocket(() => fetch());

  const toggleAvailability = async () => {
    const { data } = await api.put('/delivery/availability');
    setIsAvailable(data.isAvailable);
    toast.success(data.isAvailable ? 'You are now online' : 'You are offline');
  };

  const acceptOrder = async (id) => {
    try {
      await api.put(`/orders/${id}/assign`);
      toast.success('Order accepted!');
      fetch();
      // Redirect to My Deliveries page
      navigate('/delivery/orders');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to accept order');
      console.error(error);
    }
  };

  return (
    <DashboardLayout navItems={deliveryNav} title="Delivery Dashboard">
      <div className="flex items-center justify-between mb-6">
        <Button variant={isAvailable ? 'default' : 'secondary'} onClick={toggleAvailability}>
          {isAvailable ? <ToggleRight className="w-5 h-5" /> : <ToggleLeft className="w-5 h-5" />}
          {isAvailable ? 'Online' : 'Go Online'}
        </Button>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard title="Total Deliveries" value={<AnimatedCounter value={stats?.totalDeliveries || 0} />} icon={Package} index={0} />
        <StatCard title="Earnings" value={formatPrice(stats?.earnings || 0)} icon={RsIcon} color="success" index={1} />
        <StatCard title="Rating" value={stats?.rating || 5} icon={Star} color="accent" index={2} />
        <StatCard title="Available" value={available.length} icon={Package} color="warning" index={3} />
      </div>

      <Card className="mb-6">
        <CardHeader><CardTitle>Available Deliveries</CardTitle></CardHeader>
        <CardContent>
          {available.length === 0 ? (
            <p className="text-text-muted text-center py-8">No deliveries available right now</p>
          ) : (
            <div className="space-y-3">
              {available.map((order) => (
                <div key={order._id} className="flex items-center justify-between p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50">
                  <div>
                    <p className="font-semibold">#{order.orderNumber}</p>
                    <p className="text-sm text-text-muted">{order.restaurant?.name} → {order.customer?.name}</p>
                    <p className="text-sm text-primary font-medium">{formatPrice(order.total)}</p>
                  </div>
                  <Button size="sm" onClick={() => acceptOrder(order._id)}>Accept</Button>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Monthly Earnings</CardTitle></CardHeader>
        <CardContent><OrderChart data={stats?.monthlyEarnings?.map((m) => ({ month: m.month, orders: m.earnings })) || []} /></CardContent>
      </Card>
    </DashboardLayout>
  );
}
