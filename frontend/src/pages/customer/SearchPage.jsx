import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search } from 'lucide-react';
import api from '@/api/axios';
import DashboardLayout, { customerNav } from '@/layouts/DashboardLayout';
import { FoodCard, RestaurantCard } from '@/components/shared/Cards';
import { Input } from '@/components/ui/Input';
import { useDispatch } from 'react-redux';
import { addToCart } from '@/store/slices/cartSlice';
import toast from 'react-hot-toast';

export default function SearchPage() {
  const [params] = useSearchParams();
  const [query, setQuery] = useState(params.get('q') || '');
  const [category, setCategory] = useState(params.get('category') || '');
  const [foods, setFoods] = useState([]);
  const [restaurants, setRestaurants] = useState([]);
  const [suggestions, setSuggestions] = useState(null);
  const dispatch = useDispatch();

  useEffect(() => {
    if (query.length >= 2) {
      api.get(`/foods/search/suggestions?q=${query}`).then(({ data }) => setSuggestions(data.suggestions));
    } else {
      setSuggestions(null);
    }
  }, [query]);

  const handleSearch = async () => {
    let foodUrl = '/foods?';
    let restUrl = '/restaurants?';
    
    if (query) {
      foodUrl += `search=${query}&`;
      restUrl += `search=${query}&`;
    }
    
    if (category) {
      foodUrl += `category=${category}&`;
      restUrl += `category=${category}&`;
    }

    const [f, r] = await Promise.all([
      api.get(foodUrl),
      api.get(restUrl),
    ]);
    setFoods(f.data.foods);
    setRestaurants(r.data.restaurants);
  };

  useEffect(() => {
    if (params.get('q') || params.get('category')) handleSearch();
  }, []);

  return (
    <DashboardLayout navItems={customerNav} title="Search">
      <div className="relative max-w-lg mb-6">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-text-muted" />
        <Input
          placeholder="Search food, restaurants..."
          className="pl-12"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
        />
        {suggestions && (
          <div className="absolute top-full mt-2 w-full glass-card z-10 p-2">
            {suggestions.foods?.map((f) => (
              <div key={f._id} className="p-2 hover:bg-primary/5 rounded-lg cursor-pointer text-sm" onClick={() => {
                setQuery(f.name);
                setSuggestions(null);
                setTimeout(() => document.getElementById('search-btn')?.click(), 100);
              }}>{f.name}</div>
            ))}
            {suggestions.restaurants?.map((r) => (
              <div key={r._id} className="p-2 hover:bg-primary/5 rounded-lg cursor-pointer text-sm" onClick={() => {
                setQuery(r.name);
                setSuggestions(null);
                setTimeout(() => document.getElementById('search-btn')?.click(), 100);
              }}>{r.name}</div>
            ))}
          </div>
        )}
      </div>

      <button id="search-btn" className="hidden" onClick={handleSearch}></button>

      {restaurants.length > 0 && (
        <>
          <h3 className="font-semibold mb-4">Restaurants</h3>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
            {restaurants.map((r, i) => <RestaurantCard key={r._id} restaurant={r} index={i} />)}
          </div>
        </>
      )}

      {foods.length > 0 && (
        <>
          <h3 className="font-semibold mb-4">Foods</h3>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {foods.map((f, i) => (
              <FoodCard key={f._id} food={f} index={i} onAddToCart={(food) => {
                dispatch(addToCart({ food, quantity: 1 }));
                toast.success('Added!');
              }} />
            ))}
          </div>
        </>
      )}
    </DashboardLayout>
  );
}
