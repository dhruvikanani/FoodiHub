import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { Sparkles, TrendingUp } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '@/api/axios';
import DashboardLayout, { customerNav } from '@/layouts/DashboardLayout';
import { FoodCard } from '@/components/shared/Cards';
import { FoodLoader } from '@/components/ui/Skeleton';
import { addToCart } from '@/store/slices/cartSlice';

export default function CustomerHome() {
  const [foods, setFoods] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  useEffect(() => {
    Promise.all([
      api.get('/foods?trending=true&limit=8'),
      api.get('/categories'),
    ]).then(([f, c]) => {
      setFoods(f.data.foods);
      setCategories(c.data.categories);
    }).finally(() => setLoading(false));
  }, []);

  const handleAddToCart = (food) => {
    dispatch(addToCart({ food, quantity: 1 }));
    toast.success('Added to cart!', { icon: '🛒' });
  };

  return (
    <DashboardLayout navItems={customerNav} title="Home">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8">
        <div className="glass-card bg-gradient-to-r from-primary/10 to-accent/10 p-8">
          <h2 className="font-poppins text-2xl font-bold flex items-center gap-2">
            <Sparkles className="text-primary" /> Good to see you!
          </h2>
          <p className="text-text-muted mt-2">What would you like to eat today?</p>
        </div>

        <div>
          <h3 className="font-poppins font-semibold text-lg mb-4">Categories</h3>
          <div className="flex gap-3 overflow-x-auto scrollbar-hide pb-2">
            {categories.map((cat) => (
              <motion.div key={cat._id} onClick={() => navigate(`/customer/search?category=${encodeURIComponent(cat.name)}`)} whileHover={{ scale: 1.05 }} className="glass-card p-4 min-w-[100px] text-center cursor-pointer shrink-0">
                <span className="text-3xl">{cat.icon}</span>
                <p className="text-sm font-medium mt-2">{cat.name}</p>
              </motion.div>
            ))}
          </div>
        </div>

        <div>
          <h3 className="font-poppins font-semibold text-lg mb-4 flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-primary" /> Trending Foods
          </h3>
          {loading ? <FoodLoader /> : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {foods.map((f, i) => <FoodCard key={f._id} food={f} onAddToCart={handleAddToCart} index={i} />)}
            </div>
          )}
        </div>
      </motion.div>
    </DashboardLayout>
  );
}
