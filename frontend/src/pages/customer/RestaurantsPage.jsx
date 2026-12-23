import { useState, useEffect } from 'react';
import { Search } from 'lucide-react';
import api from '@/api/axios';
import DashboardLayout, { customerNav } from '@/layouts/DashboardLayout';
import { RestaurantCard } from '@/components/shared/Cards';
import { Input } from '@/components/ui/Input';
import { FoodLoader } from '@/components/ui/Skeleton';

export default function RestaurantsPage() {
  const [restaurants, setRestaurants] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      setLoading(true);
      const { data } = await api.get(`/restaurants?search=${search}&limit=60`);
      setRestaurants(data.restaurants);
      setLoading(false);
    };
    const debounce = setTimeout(fetch, 300);
    return () => clearTimeout(debounce);
  }, [search]);

  return (
    <DashboardLayout navItems={customerNav} title="Restaurants">
      <div className="relative max-w-md mb-6">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-text-muted" />
        <Input placeholder="Search restaurants..." className="pl-12" value={search} onChange={(e) => setSearch(e.target.value)} />
      </div>
      {loading ? <FoodLoader /> : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {restaurants.map((r, i) => <RestaurantCard key={r._id} restaurant={r} index={i} />)}
        </div>
      )}
    </DashboardLayout>
  );
}
