import { useState, useEffect } from 'react';
import api from '@/api/axios';
import DashboardLayout, { customerNav } from '@/layouts/DashboardLayout';
import { FoodCard } from '@/components/shared/Cards';
import { FoodLoader } from '@/components/ui/Skeleton';
import { Heart } from 'lucide-react';

export default function WishlistPage() {
  const [wishlist, setWishlist] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/foods/wishlist').then(({ data }) => setWishlist(data.wishlist)).finally(() => setLoading(false));
  }, []);

  return (
    <DashboardLayout navItems={customerNav} title="Wishlist">
      {loading ? <FoodLoader /> : wishlist.length === 0 ? (
        <div className="text-center py-20">
          <Heart className="w-16 h-16 mx-auto text-text-muted mb-4" />
          <h3 className="font-semibold text-xl">Your wishlist is empty</h3>
          <p className="text-text-muted mt-2">Save your favorite dishes here</p>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {wishlist.map((f, i) => <FoodCard key={f._id} food={f} index={i} />)}
        </div>
      )}
    </DashboardLayout>
  );
}
