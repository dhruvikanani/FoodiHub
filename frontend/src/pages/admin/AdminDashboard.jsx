import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Users, UtensilsCrossed, ShoppingBag, Truck, ArrowRight } from 'lucide-react';

const RsIcon = ({ className = '' }) => (
  <span className={`${className} font-bold text-sm leading-none flex items-center justify-center`}>Rs</span>
);
import toast from 'react-hot-toast';
import api from '@/api/axios';
import DashboardLayout, { adminNav } from '@/layouts/DashboardLayout';
import { StatCard } from '@/components/shared/Cards';
import { RevenueChart, OrderChart, PieChartWidget } from '@/components/shared/Charts';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { AnimatedCounter } from '@/components/ui/AnimatedCounter';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { formatPrice } from '@/lib/utils';

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [restaurants, setRestaurants] = useState([]);
  const [partners, setPartners] = useState([]);
  const [restFilter, setRestFilter] = useState('all');
  const [partnerFilter, setPartnerFilter] = useState('all');

  useEffect(() => {
    api.get('/admin/dashboard').then(({ data }) => setStats(data.stats));
    api.get('/admin/restaurants').then(({ data }) => setRestaurants(data.restaurants || []));
    api.get('/admin/users?role=delivery&limit=20').then(({ data }) => setPartners(data.users || []));
  }, []);

  const toggleRestaurant = async (id, isApproved) => {
    await api.put(`/restaurants/${id}/approve`, { isApproved });
    toast.success(isApproved ? 'Restaurant approved' : 'Restaurant revoked');
    setRestaurants((prev) => prev.map((r) => (r._id === id ? { ...r, isApproved } : r)));
  };

  const togglePartner = async (id, isApproved) => {
    await api.put(`/admin/delivery/${id}/approve`, { isApproved });
    toast.success(isApproved ? 'Partner approved' : 'Partner revoked');
    setPartners((prev) =>
      prev.map((p) => (p._id === id ? { ...p, deliveryProfile: { ...p.deliveryProfile, isApproved } } : p))
    );
  };

  const filteredRestaurants = restaurants
    .filter((r) => (restFilter === 'all' ? true : restFilter === 'approved' ? r.isApproved : !r.isApproved))
    .slice(0, 5);

  const filteredPartners = partners
    .filter((p) =>
      partnerFilter === 'all' ? true : partnerFilter === 'approved' ? p.deliveryProfile?.isApproved : !p.deliveryProfile?.isApproved
    )
    .slice(0, 5);

  const pieData = [
    { name: 'Customers', value: stats?.totalUsers || 0 },
    { name: 'Restaurants', value: stats?.totalRestaurants || 0 },
    { name: 'Delivery', value: stats?.totalDeliveryPartners || 0 },
  ];

  return (
    <DashboardLayout navItems={adminNav} title="Admin Dashboard">
      <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
        <StatCard title="Users" value={<AnimatedCounter value={stats?.totalUsers || 0} />} icon={Users} index={0} />
        <Link to="/admin/restaurants" className="block">
          <StatCard title="Restaurants" value={stats?.totalRestaurants || 0} icon={UtensilsCrossed} color="accent" index={1} />
        </Link>
        <StatCard title="Orders" value={<AnimatedCounter value={stats?.totalOrders || 0} />} icon={ShoppingBag} color="warning" index={2} />
        <Link to="/admin/delivery" className="block">
          <StatCard title="Delivery Partners" value={stats?.totalDeliveryPartners || 0} icon={Truck} color="success" index={3} />
        </Link>
        <StatCard title="Revenue" value={formatPrice(stats?.totalRevenue || 0)} icon={RsIcon} trend={15} index={4} />
      </div>

      {/* Quick Manage Restaurants & Delivery Partners */}
      <div className="grid lg:grid-cols-2 gap-6 mb-8">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2">
            <CardTitle className="text-lg">Manage Restaurants</CardTitle>
            <div className="flex items-center gap-2">
              <select
                value={restFilter}
                onChange={(e) => setRestFilter(e.target.value)}
                className="h-9 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-2.5 text-xs outline-none"
              >
                <option value="all">All</option>
                <option value="pending">Pending</option>
                <option value="approved">Approved</option>
              </select>
              <Link to="/admin/restaurants" className="text-xs font-semibold text-primary inline-flex items-center gap-1 hover:underline">
                Manage All <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            {filteredRestaurants.map((r) => (
              <div key={r._id} className="flex items-center justify-between gap-3 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50">
                <div className="min-w-0">
                  <p className="font-semibold text-sm truncate">{r.name}</p>
                  <p className="text-xs text-text-muted truncate">{r.owner?.name} • {r.address?.city || 'City N/A'}</p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <Badge variant={r.isApproved ? 'success' : 'warning'}>
                    {r.isApproved ? 'Approved' : 'Pending'}
                  </Badge>
                  {!r.isApproved ? (
                    <Button size="sm" onClick={() => toggleRestaurant(r._id, true)}>Approve</Button>
                  ) : (
                    <Button size="sm" variant="outline" onClick={() => toggleRestaurant(r._id, false)}>Revoke</Button>
                  )}
                </div>
              </div>
            ))}
            {filteredRestaurants.length === 0 && (
              <p className="text-sm text-text-muted text-center py-4">No restaurants found.</p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2">
            <CardTitle className="text-lg">Manage Delivery Partners</CardTitle>
            <div className="flex items-center gap-2">
              <select
                value={partnerFilter}
                onChange={(e) => setPartnerFilter(e.target.value)}
                className="h-9 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-2.5 text-xs outline-none"
              >
                <option value="all">All</option>
                <option value="pending">Pending</option>
                <option value="approved">Approved</option>
              </select>
              <Link to="/admin/delivery" className="text-xs font-semibold text-primary inline-flex items-center gap-1 hover:underline">
                Manage All <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            {filteredPartners.map((p) => (
              <div key={p._id} className="flex items-center justify-between gap-3 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50">
                <div className="min-w-0">
                  <p className="font-semibold text-sm truncate">{p.name}</p>
                  <p className="text-xs text-text-muted truncate">
                    {p.email} • <span className="capitalize">{p.deliveryProfile?.vehicleType || 'bike'}</span>
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <Badge variant={p.deliveryProfile?.isApproved ? 'success' : 'warning'}>
                    {p.deliveryProfile?.isApproved ? 'Approved' : 'Pending'}
                  </Badge>
                  {!p.deliveryProfile?.isApproved ? (
                    <Button size="sm" onClick={() => togglePartner(p._id, true)}>Approve</Button>
                  ) : (
                    <Button size="sm" variant="outline" onClick={() => togglePartner(p._id, false)}>Revoke</Button>
                  )}
                </div>
              </div>
            ))}
            {filteredPartners.length === 0 && (
              <p className="text-sm text-text-muted text-center py-4">No delivery partners found.</p>
            )}
          </CardContent>
        </Card>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2">
          <CardHeader><CardTitle>Platform Revenue</CardTitle></CardHeader>
          <CardContent><RevenueChart data={stats?.monthlyRevenue || []} /></CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>User Distribution</CardTitle></CardHeader>
          <CardContent><PieChartWidget data={pieData} /></CardContent>
        </Card>
      </div>

      <Card className="mt-6">
        <CardHeader><CardTitle>Order Trends</CardTitle></CardHeader>
        <CardContent><OrderChart data={stats?.monthlyRevenue || []} /></CardContent>
      </Card>
    </DashboardLayout>
  );
}
