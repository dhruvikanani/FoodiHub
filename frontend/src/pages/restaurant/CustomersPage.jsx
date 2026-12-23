import DashboardLayout, { restaurantNav } from '@/layouts/DashboardLayout';

export default function RestaurantCustomersPage() {
  return (
    <DashboardLayout navItems={restaurantNav} title="Customers">
      <div className="glass-card text-center py-12">
        <p className="text-text-muted">Customer insights and order history will appear here.</p>
      </div>
    </DashboardLayout>
  );
}
