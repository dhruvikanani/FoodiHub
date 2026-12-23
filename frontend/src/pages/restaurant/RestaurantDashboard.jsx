import { useState, useEffect } from 'react';
import { ShoppingBag, Clock, Star } from 'lucide-react';

const RsIcon = ({ className = '' }) => (
  <span className={`${className} font-bold text-sm leading-none flex items-center justify-center`}>Rs</span>
);
import api from '@/api/axios';
import DashboardLayout, { restaurantNav } from '@/layouts/DashboardLayout';
import { StatCard } from '@/components/shared/Cards';
import { RevenueChart, OrderChart } from '@/components/shared/Charts';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { AnimatedCounter } from '@/components/ui/AnimatedCounter';
import { formatPrice, getOrderStatusColor } from '@/lib/utils';
import { FoodLoader } from '@/components/ui/Skeleton';
import { useSocket } from '@/hooks/useSocket';

export default function RestaurantDashboard() {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetch = () => {
    api.get('/restaurants/analytics')
      .then(({ data }) => setAnalytics(data.analytics))
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetch(); }, []);
  useSocket(() => fetch());

  if (loading) return <DashboardLayout navItems={restaurantNav} title="Overview"><FoodLoader /></DashboardLayout>;
  if (!analytics) return <DashboardLayout navItems={restaurantNav} title="Overview"><div className="p-8 text-center text-text-muted">Failed to load analytics. Please ensure your restaurant profile is approved and active.</div></DashboardLayout>;

  return (
    <DashboardLayout navItems={restaurantNav} title="Overview">
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard title="Total Orders" value={<AnimatedCounter value={analytics.totalOrders} />} icon={ShoppingBag} trend={12} index={0} />
        <StatCard title="Revenue" value={formatPrice(analytics.revenue)} icon={RsIcon} color="success" trend={8} index={1} />
        <StatCard title="Active Orders" value={analytics.activeOrders} icon={Clock} color="warning" index={2} />
        <StatCard title="Rating" value={analytics.rating} icon={Star} color="accent" index={3} />
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader><CardTitle>Revenue Analytics</CardTitle></CardHeader>
          <CardContent><RevenueChart data={analytics.monthlyData} /></CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Order Statistics</CardTitle></CardHeader>
          <CardContent><OrderChart data={analytics.monthlyData} /></CardContent>
        </Card>
      </div>

      <Card className="mt-6">
        <CardHeader><CardTitle>Recent Orders</CardTitle></CardHeader>
        <CardContent>
          <div className="space-y-3">
            {analytics.recentOrders?.map((order) => (
              <div key={order._id} className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50">
                <div>
                  <p className="font-medium">#{order.orderNumber}</p>
                  <p className="text-sm text-text-muted">{formatPrice(order.total)}</p>
                </div>
                <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getOrderStatusColor(order.status)}`}>
                  {order.status}
                </span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </DashboardLayout>
  );
}
