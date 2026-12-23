import { motion } from 'framer-motion';
import { Star, Clock, MapPin, Heart } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { WishlistButton } from '../ui/WishlistButton';
import { useWishlist } from '@/hooks/useWishlist';
import { cn, formatPrice } from '@/lib/utils';
import { useState } from 'react';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { X } from 'lucide-react';

export function RestaurantCard({ restaurant, index = 0 }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1 }}
      whileHover={{ y: -8, boxShadow: '0 20px 40px rgba(255, 90, 95, 0.15)' }}
    >
      <Link to={`/customer/restaurants/${restaurant._id}`} className="block glass-card overflow-hidden p-0 group">
        <div className="relative h-40 overflow-hidden">
          <img
            src={restaurant.coverImage || restaurant.logo || 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=400'}
            alt={restaurant.name}
            onError={(e) => { e.target.onerror = null; e.target.src = 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=400'; }}
            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
          />
          {restaurant.isFeatured && (
            <Badge className="absolute top-3 left-3">Featured</Badge>
          )}
          <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/60 to-transparent p-3">
            <div className="flex items-center gap-1 text-white text-sm">
              <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
              <span className="font-semibold">{restaurant.rating}</span>
              <span className="text-white/70">({restaurant.totalReviews})</span>
            </div>
          </div>
        </div>
        <div className="p-4">
          <h3 className="font-poppins font-semibold text-lg group-hover:text-primary transition-colors">
            {restaurant.name}
          </h3>
          <p className="text-text-muted text-sm mt-1 line-clamp-1">{restaurant.cuisine?.join(', ')}</p>
          <div className="flex items-center justify-between mt-3 text-sm text-text-muted">
            <span className="flex items-center gap-1"><Clock className="w-4 h-4" />{restaurant.deliveryTime}</span>
            <span className="flex items-center gap-1"><MapPin className="w-4 h-4" />{restaurant.address?.city}</span>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}

export function FoodCard({ food, onAddToCart, index = 0 }) {
  const { toggleWishlist, isWishlisted } = useWishlist();
  const { user } = useSelector((state) => state.auth || {});
  const navigate = useNavigate();
  const [showModal, setShowModal] = useState(false);

  const handleAddToCart = (e) => {
    e.stopPropagation();
    if (!user) {
      toast.error('Please login to add to cart');
      navigate('/login');
      return;
    }
    onAddToCart?.(food);
  };

  return (
    <>
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay: index * 0.08 }}
      whileHover={{ y: -6 }}
      className="glass-card overflow-hidden p-0 group relative cursor-pointer"
      onClick={() => setShowModal(true)}
    >
      <div className="relative h-44 overflow-hidden">
        <img
          src={food.image || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400'}
          alt={food.name}
          onError={(e) => { e.target.onerror = null; e.target.src = 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400'; }}
          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
        />
        <div className={cn(
          'absolute top-3 left-3 w-4 h-4 rounded-sm border-2',
          food.isVeg ? 'border-green-600' : 'border-red-600'
        )}>
          <div className={cn('w-2 h-2 rounded-full m-auto mt-0.5', food.isVeg ? 'bg-green-600' : 'bg-red-600')} />
        </div>
        {(food.isTrending || food.isFeatured) && (
          <Badge className="absolute top-3 left-10 bg-amber-500 hover:bg-amber-600 text-white border-none shadow-md">
            ⭐ Bestseller
          </Badge>
        )}
        {food.discountPrice && (
          <Badge variant="danger" className="absolute top-3 right-3">
            {Math.round((1 - food.discountPrice / food.price) * 100)}% OFF
          </Badge>
        )}

      </div>
      <div className="p-4">
        <h3 className="font-semibold line-clamp-1">{food.name}</h3>
        <p className="text-text-muted text-xs mt-1 line-clamp-2">{food.description}</p>
        <div className="flex items-center justify-between mt-3">
          <div>
            <span className="font-bold text-primary">{formatPrice(food.discountPrice || food.price)}</span>
            {food.discountPrice && (
              <span className="text-text-muted text-sm line-through ml-2">{formatPrice(food.price)}</span>
            )}
          </div>
          <motion.button
            whileTap={{ scale: 0.85 }}
            onClick={handleAddToCart}
            className="bg-gradient-primary text-white px-4 py-1.5 rounded-lg text-sm font-semibold hover:shadow-glow transition-shadow"
          >
            Add +
          </motion.button>
        </div>
      </div>
    </motion.div>

    {showModal && (
      <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm" onClick={() => setShowModal(false)}>
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.9 }}
          className="bg-background relative w-11/12 max-w-lg rounded-2xl overflow-hidden shadow-2xl z-[101]"
          onClick={(e) => e.stopPropagation()}
        >
          <button 
            className="absolute top-4 right-4 p-2 bg-black/50 text-white rounded-full hover:bg-black/70 z-10 transition-colors"
            onClick={() => setShowModal(false)}
          >
            <X className="w-5 h-5" />
          </button>
          
          <div className="relative h-64 overflow-hidden">
            <img
              src={food.image || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400'}
              alt={food.name}
              onError={(e) => { e.target.onerror = null; e.target.src = 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400'; }}
              className="w-full h-full object-cover"
            />
          </div>
          
          <div className="p-6">
            <div className="flex items-center justify-between mb-2">
              <h2 className="text-2xl font-bold font-poppins">{food.name}</h2>
              <div className={cn(
                'w-5 h-5 rounded-sm border-2 flex items-center justify-center shrink-0',
                food.isVeg ? 'border-green-600' : 'border-red-600'
              )}>
                <div className={cn('w-2.5 h-2.5 rounded-full', food.isVeg ? 'bg-green-600' : 'bg-red-600')} />
              </div>
            </div>
            
            <p className="text-text-muted mb-6">{food.description}</p>
            
            <div className="flex items-center justify-between mt-4">
              <div>
                <span className="text-2xl font-bold text-primary">{formatPrice(food.discountPrice || food.price)}</span>
                {food.discountPrice && (
                  <span className="text-text-muted text-lg line-through ml-2">{formatPrice(food.price)}</span>
                )}
              </div>
              
              <Button onClick={(e) => {
                handleAddToCart(e);
                setShowModal(false);
              }} className="px-8">
                Add to Cart
              </Button>
            </div>
          </div>
        </motion.div>
      </div>
    )}
    </>
  );
}

export function StatCard({ title, value, icon: Icon, trend, color = 'primary', index = 0 }) {
  const colors = {
    primary: 'from-primary/20 to-secondary/20 text-primary',
    accent: 'from-accent/20 to-primary/20 text-accent',
    success: 'from-success/20 to-emerald-400/20 text-success',
    warning: 'from-warning/20 to-orange-400/20 text-warning',
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1 }}
      whileHover={{ y: -4, boxShadow: '0 12px 30px rgba(0,0,0,0.1)' }}
      className="glass-card relative overflow-hidden"
    >
      <div className={`absolute inset-0 bg-gradient-to-br ${colors[color]} opacity-50`} />
      <div className="relative flex items-start justify-between">
        <div>
          <p className="text-text-muted text-sm font-medium">{title}</p>
          <p className="text-3xl font-poppins font-bold mt-2">{value}</p>
          {trend && (
            <p className={cn('text-xs mt-2 font-medium', trend > 0 ? 'text-success' : 'text-danger')}>
              {trend > 0 ? '↑' : '↓'} {Math.abs(trend)}% from last month
            </p>
          )}
        </div>
        <div className={`p-3 rounded-xl bg-gradient-to-br ${colors[color]}`}>
          <Icon className="w-6 h-6" />
        </div>
      </div>
    </motion.div>
  );
}
