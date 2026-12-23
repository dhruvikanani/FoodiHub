import { useState, useEffect } from 'react';
import api from '@/api/axios';
import DashboardLayout, { deliveryNav } from '@/layouts/DashboardLayout';
import { OrderChart } from '@/components/shared/Charts';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { formatPrice } from '@/lib/utils';

export default function EarningsPage() {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    api.get('/delivery/stats').then(({ data }) => setStats(data.stats));
  }, []);

  return (
    <DashboardLayout navItems={deliveryNav} title="Earnings">
      <div className="grid sm:grid-cols-3 gap-4 mb-6">
        <div className="glass-card text-center p-6">
          <p className="text-text-muted">Total Earnings</p>
          <p className="text-3xl font-bold text-success mt-2">{formatPrice(stats?.earnings || 0)}</p>
        </div>
        <div className="glass-card text-center p-6">
          <p className="text-text-muted">Deliveries</p>
          <p className="text-3xl font-bold mt-2">{stats?.totalDeliveries || 0}</p>
        </div>
        <div className="glass-card text-center p-6">
          <p className="text-text-muted">Avg per Delivery</p>
          <p className="text-3xl font-bold mt-2">
            {formatPrice(stats?.totalDeliveries ? Math.round(stats.earnings / stats.totalDeliveries) : 0)}
          </p>
        </div>
      </div>
      <Card>
        <CardHeader><CardTitle>Monthly Earnings</CardTitle></CardHeader>
        <CardContent>
          <OrderChart data={stats?.monthlyEarnings?.map((m) => ({ month: m.month, orders: m.earnings })) || []} />
        </CardContent>
      </Card>
    </DashboardLayout>
  );
}
