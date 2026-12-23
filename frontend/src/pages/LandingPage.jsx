import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { motion } from 'framer-motion';
import { Search, Star, ArrowRight, Smartphone, Play, LogOut, Moon, Sun } from 'lucide-react';
import api from '@/api/axios';
import { logout } from '@/store/slices/authSlice';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { RestaurantCard, FoodCard } from '@/components/shared/Cards';
import { AnimatedCounter } from '@/components/ui/AnimatedCounter';
import { FoodLoader } from '@/components/ui/Skeleton';
import { useThemeToggle } from '@/hooks/useTheme';

const reviews = [
  { name: 'Priya Sharma', rating: 5, text: 'Amazing food quality and super fast delivery! FoodiHub is my go-to app.', avatar: 'P' },
  { name: 'Arjun Patel', rating: 5, text: 'The UI is beautiful and ordering is so smooth. Love the live tracking feature!', avatar: 'A' },
  { name: 'Sneha Reddy', rating: 4, text: 'Great restaurant selection and the loyalty points system is fantastic.', avatar: 'S' },
];

export default function LandingPage() {
  const { user } = useSelector((state) => state.auth);
  const { darkMode, toggle } = useThemeToggle();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [restaurants, setRestaurants] = useState([]);
  const [foods, setFoods] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  // Auto-redirect to dashboard if already logged in
  useEffect(() => {
    if (user && user.role) {
      navigate(`/${user.role}`, { replace: true });
    }
  }, [user, navigate]);

  useEffect(() => {
    Promise.all([
      api.get('/restaurants?featured=true&limit=6'),
      api.get('/foods?trending=true&limit=8'),
      api.get('/categories'),
    ]).then(([r, f, c]) => {
      setRestaurants(r.data.restaurants);
      setFoods(f.data.foods);
      setCategories(c.data.categories);
    }).catch(() => {}).finally(() => setLoading(false));
  }, []);

  const floatingFoods = ['🍕', '🍔', '🍜', '🍣', '🌮', '🍩'];

  return (
    <div className="min-h-screen">
      {/* Navbar */}
      <nav className="fixed top-0 inset-x-0 z-50 glass border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
          <Link to="/" className="font-poppins font-bold text-2xl gradient-text">FoodiHub</Link>
          <div className="hidden md:flex items-center gap-6 text-sm font-medium">
            <a href="#categories" className="hover:text-primary transition-colors">Categories</a>
            <a href="#restaurants" className="hover:text-primary transition-colors">Restaurants</a>
            <a href="#reviews" className="hover:text-primary transition-colors">Reviews</a>
          </div>
          <div className="flex items-center gap-3">
            <button onClick={toggle} className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors">
              {darkMode ? <Sun className="w-5 h-5 text-yellow-500" /> : <Moon className="w-5 h-5 text-slate-700" />}
            </button>
            {user ? (
              <>
                <Button asChild size="sm">
                  <Link to={`/${user.role}`}>Go to Dashboard</Link>
                </Button>
                <Button 
                  variant="outline" 
                  size="sm" 
                  className="text-red-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-500/10 border-red-200"
                  onClick={() => {
                    dispatch(logout());
                    navigate('/login');
                  }}
                >
                  <LogOut className="w-4 h-4 mr-2" />
                  Logout
                </Button>
              </>
            ) : (
              <>
                <Button asChild variant="ghost" size="sm">
                  <Link to="/login">Login</Link>
                </Button>
                <Button asChild size="sm">
                  <Link to="/register">Get Started</Link>
                </Button>
              </>
            )}
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative min-h-screen flex items-center overflow-hidden bg-gradient-to-br from-primary/5 via-background to-secondary/5 pt-20">
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          {floatingFoods.map((food, i) => (
            <motion.span
              key={i}
              className="absolute text-5xl md:text-7xl opacity-20"
              style={{ left: `${10 + i * 15}%`, top: `${20 + (i % 3) * 20}%` }}
              animate={{ y: [0, -30, 0], rotate: [0, 10, -10, 0] }}
              transition={{ duration: 4 + i, repeat: Infinity, ease: 'easeInOut' }}
            >
              {food}
            </motion.span>
          ))}
        </div>

        <div className="max-w-7xl mx-auto px-4 py-20 relative z-10">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <motion.div initial={{ opacity: 0, x: -50 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.8 }}>
              <span className="inline-block px-4 py-1.5 rounded-full bg-primary/10 text-primary text-sm font-semibold mb-6">
                🚀 #1 Food Delivery Platform
              </span>
              <h1 className="font-poppins text-5xl md:text-7xl font-bold leading-tight">
                Crave it.{' '}
                <span className="gradient-text">Order it.</span>
                <br />Love it.
              </h1>
              <p className="text-text-muted text-lg mt-6 max-w-lg">
                Discover the best restaurants near you. Premium food delivery with live tracking, AI recommendations, and lightning-fast delivery.
              </p>

              <div className="mt-8 flex gap-2 max-w-lg">
                <div className="relative flex-1">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-text-muted" />
                  <Input
                    placeholder="Search restaurants, cuisines..."
                    className="pl-12 py-4"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                  />
                </div>
                <Link to={`/customer/search?q=${search}`}>
                  <Button className="py-4 px-6">Search</Button>
                </Link>
              </div>

              <div className="flex gap-8 mt-10">
                {[
                  { label: 'Restaurants', value: 500 },
                  { label: 'Happy Customers', value: 50000 },
                  { label: 'Cities', value: 25 },
                ].map((stat) => (
                  <div key={stat.label}>
                    <p className="text-2xl font-bold gradient-text">
                      <AnimatedCounter value={stat.value} suffix="+" />
                    </p>
                    <p className="text-text-muted text-sm">{stat.label}</p>
                  </div>
                ))}
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="relative hidden lg:block"
            >
              <div className="relative w-full aspect-square max-w-lg mx-auto">
                <div className="absolute inset-0 bg-gradient-primary rounded-full opacity-20 blur-3xl" />
                <img
                  src="https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=600"
                  alt="Delicious food"
                  className="relative rounded-3xl shadow-2xl w-full h-full object-cover"
                />
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section id="categories" className="py-20 px-4">
        <div className="max-w-7xl mx-auto">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center mb-12">
            <h2 className="font-poppins text-3xl md:text-4xl font-bold">Inspiration for your first order</h2>
          </motion.div>
          <div className="flex flex-wrap justify-center gap-6 md:gap-12">
            {(categories.length ? categories : [
              { name: 'Pizza', icon: '🍕' }, { name: 'Burger', icon: '🍔' },
              { name: 'Biryani', icon: '🍛' }, { name: 'Chinese', icon: '🥡' },
              { name: 'Desserts', icon: '🍰' }, { name: 'Beverages', icon: '🥤' },
              { name: 'Dosa', icon: '🥞' }, { name: 'Gujarati', icon: '🍲' },
            ]).map((cat, i) => (
              <motion.div
                key={cat.name}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.05 }}
                whileHover={{ y: -5, scale: 1.05 }}
                className="flex flex-col items-center cursor-pointer"
                onClick={() => navigate(`/customer/search?q=${encodeURIComponent(cat.name)}`)}
              >
                <div className="w-24 h-24 md:w-32 md:h-32 rounded-full overflow-hidden shadow-lg border-4 border-white dark:border-slate-800 mb-4 bg-slate-100 flex items-center justify-center">
                  {cat.image ? (
                    <img src={cat.image} alt={cat.name} className="w-full h-full object-cover" />
                  ) : (
                    <span className="text-4xl">{cat.icon}</span>
                  )}
                </div>
                <p className="font-semibold text-lg">{cat.name}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Top Restaurants */}
      <section id="restaurants" className="py-20 px-4 bg-gradient-to-b from-transparent to-primary/5">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-between mb-12">
            <div>
              <h2 className="font-poppins text-4xl font-bold">Top Restaurants</h2>
              <p className="text-text-muted mt-2">Handpicked for you</p>
            </div>
            <Link to="/customer/restaurants" className="flex items-center gap-2 text-primary font-semibold hover:gap-3 transition-all">
              View All <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          {loading ? <FoodLoader /> : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {restaurants.map((r, i) => <RestaurantCard key={r._id} restaurant={r} index={i} />)}
            </div>
          )}
        </div>
      </section>

      {/* Trending Foods */}
      <section className="py-20 px-4">
        <div className="max-w-7xl mx-auto">
          <h2 className="font-poppins text-4xl font-bold text-center mb-12">Trending Now 🔥</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {foods.map((f, i) => <FoodCard key={f._id} food={f} index={i} />)}
          </div>
        </div>
      </section>

      {/* Reviews */}
      <section id="reviews" className="py-20 px-4 bg-gradient-to-b from-accent/5 to-transparent">
        <div className="max-w-7xl mx-auto">
          <h2 className="font-poppins text-4xl font-bold text-center mb-12">What Our Customers Say</h2>
          <div className="grid md:grid-cols-3 gap-6">
            {reviews.map((review, i) => (
              <motion.div
                key={review.name}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="glass-card"
              >
                <div className="flex gap-1 mb-4">
                  {[...Array(review.rating)].map((_, j) => (
                    <Star key={j} className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                  ))}
                </div>
                <p className="text-text-muted italic">"{review.text}"</p>
                <div className="flex items-center gap-3 mt-4">
                  <div className="w-10 h-10 rounded-full bg-gradient-primary flex items-center justify-center text-white font-bold">
                    {review.avatar}
                  </div>
                  <p className="font-semibold">{review.name}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* App Promo */}
      <section className="py-20 px-4">
        <div className="max-w-7xl mx-auto glass-card bg-gradient-to-r from-primary/10 to-accent/10 overflow-hidden">
          <div className="grid lg:grid-cols-2 gap-8 items-center">
            <div>
              <Smartphone className="w-12 h-12 text-primary mb-4" />
              <h2 className="font-poppins text-3xl font-bold">Get the FoodiHub App</h2>
              <p className="text-text-muted mt-3">Order on the go with exclusive app-only deals and faster checkout.</p>
              <div className="flex gap-4 mt-6">
                <Button><Play className="w-4 h-4" /> App Store</Button>
                <Button variant="secondary">Google Play</Button>
              </div>
            </div>
            <div className="text-center text-8xl">📱</div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-dark-bg text-slate-300 py-16 px-4">
        <div className="max-w-7xl mx-auto grid md:grid-cols-4 gap-8">
          <div>
            <h3 className="font-poppins font-bold text-2xl gradient-text mb-4">FoodiHub</h3>
            <p className="text-sm text-slate-400">Premium food delivery platform connecting hungry customers with the best restaurants.</p>
          </div>
          {[
            { title: 'Company', links: ['About', 'Careers', 'Blog', 'Press'] },
            { title: 'Support', links: ['Help Center', 'Safety', 'Terms', 'Privacy'] },
            { title: 'Partner', links: ['Restaurant', 'Delivery', 'Business'] },
          ].map((col) => (
            <div key={col.title}>
              <h4 className="font-semibold text-white mb-4">{col.title}</h4>
              <ul className="space-y-2 text-sm">
                {col.links.map((link) => (
                  <li key={link}><a href="#" className="hover:text-primary transition-colors">{link}</a></li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="max-w-7xl mx-auto mt-12 pt-8 border-t border-slate-700 text-center text-sm text-slate-500">
          © 2026 FoodiHub. All rights reserved.
        </div>
      </footer>
    </div>
  );
}
