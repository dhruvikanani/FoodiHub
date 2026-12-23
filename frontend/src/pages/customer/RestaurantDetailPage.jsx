import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Star, Clock, MapPin } from 'lucide-react';
import { useDispatch } from 'react-redux';
import toast from 'react-hot-toast';
import api from '@/api/axios';
import DashboardLayout, { customerNav } from '@/layouts/DashboardLayout';
import { FoodCard } from '@/components/shared/Cards';
import { Badge } from '@/components/ui/Badge';
import { FoodLoader } from '@/components/ui/Skeleton';
import { addToCart } from '@/store/slices/cartSlice';
import { formatPrice } from '@/lib/utils';

export default function RestaurantDetailPage() {
  const { id } = useParams();
  const [restaurant, setRestaurant] = useState(null);
  const [menu, setMenu] = useState([]);
  const [loading, setLoading] = useState(true);
  const dispatch = useDispatch();

  useEffect(() => {
    api.get(`/restaurants/${id}`).then(({ data }) => {
      setRestaurant(data.restaurant);
      setMenu(data.menu);
    }).finally(() => setLoading(false));
  }, [id]);

  const handleAddToCart = (food) => {
    dispatch(addToCart({ food: { ...food, restaurant: restaurant._id }, quantity: 1 }));
    toast.success('Added to cart!');
  };

  if (loading) return <DashboardLayout navItems={customerNav} title="Restaurant"><FoodLoader /></DashboardLayout>;

  return (
    <DashboardLayout navItems={customerNav} title={restaurant?.name}>
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
        <div className="relative h-48 md:h-64 rounded-2xl overflow-hidden mb-6">
          <img src={restaurant.coverImage || restaurant.logo} alt={restaurant.name} className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
          <div className="absolute bottom-4 left-4 text-white">
            <h1 className="font-poppins text-3xl font-bold">{restaurant.name}</h1>
            <p className="text-white/80">{restaurant.cuisine?.join(', ')}</p>
          </div>
        </div>

        <div className="flex flex-wrap gap-4 mb-6">
          <Badge variant="success"><Star className="w-3 h-3 mr-1 inline" />{restaurant.rating}</Badge>
          <Badge><Clock className="w-3 h-3 mr-1 inline" />{restaurant.deliveryTime}</Badge>
          <Badge variant="accent"><MapPin className="w-3 h-3 mr-1 inline" />{restaurant.address?.city}</Badge>
          <Badge variant="warning">Min order: {formatPrice(restaurant.minOrder)}</Badge>
        </div>

        <p className="text-text-muted mb-8">{restaurant.description}</p>

        <h2 className="font-poppins text-xl font-bold mb-4">Menu</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {menu.map((f, i) => <FoodCard key={f._id} food={f} onAddToCart={handleAddToCart} index={i} />)}
        </div>
      </motion.div>
    </DashboardLayout>
  );
}
