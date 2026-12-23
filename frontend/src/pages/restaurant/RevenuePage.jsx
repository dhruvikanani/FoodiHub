import { useState, useEffect } from 'react';
import api from '@/api/axios';
import DashboardLayout, { restaurantNav } from '@/layouts/DashboardLayout';
import { RevenueChart } from '@/components/shared/Charts';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { formatPrice } from '@/lib/utils';

export default function RevenuePage() {
  const [data, setData] = useState(null);

  useEffect(() => {
    api.get('/restaurants/analytics').then(({ data }) => setData(data.analytics));
  }, []);

  return (
    <DashboardLayout navItems={restaurantNav} title="Revenue">
      <div className="grid sm:grid-cols-3 gap-4 mb-6">
        <div className="glass-card text-center">
          <p className="text-text-muted text-sm">Total Revenue</p>
          <p className="text-3xl font-bold text-primary mt-2">{formatPrice(data?.revenue || 0)}</p>
        </div>
        <div className="glass-card text-center">
          <p className="text-text-muted text-sm">Total Orders</p>
          <p className="text-3xl font-bold mt-2">{data?.totalOrders || 0}</p>
        </div>
        <div className="glass-card text-center">
          <p className="text-text-muted text-sm">Avg Order Value</p>
          <p className="text-3xl font-bold mt-2">
            {formatPrice(data?.totalOrders ? Math.round(data.revenue / data.totalOrders) : 0)}
          </p>
        </div>
      </div>
      <Card>
        <CardHeader><CardTitle>Monthly Revenue</CardTitle></CardHeader>
        <CardContent><RevenueChart data={data?.monthlyData || []} /></CardContent>
      </Card>
    </DashboardLayout>
  );
}
