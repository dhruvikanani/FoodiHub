import { motion } from 'framer-motion';
import { Trash2, Minus, Plus, ShoppingBag } from 'lucide-react';
import { useSelector, useDispatch } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import DashboardLayout, { customerNav } from '@/layouts/DashboardLayout';
import { Button } from '@/components/ui/Button';
import { removeFromCart, updateQuantity, selectCartTotal } from '@/store/slices/cartSlice';
import { formatPrice } from '@/lib/utils';

export default function CartPage() {
  const { items } = useSelector((state) => state.cart);
  const total = useSelector(selectCartTotal);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  if (!items.length) {
    return (
      <DashboardLayout navItems={customerNav} title="Cart">
        <div className="text-center py-20">
          <ShoppingBag className="w-16 h-16 mx-auto text-text-muted mb-4" />
          <h3 className="font-poppins text-xl font-semibold">Your cart is empty</h3>
          <p className="text-text-muted mt-2">Add some delicious food!</p>
          <Link to="/customer/restaurants"><Button className="mt-6">Browse Restaurants</Button></Link>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout navItems={customerNav} title="Cart">
      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-4">
          {items.map((item) => (
            <motion.div key={item.food._id} layout className="glass-card flex gap-4 items-center">
              <img src={item.food.image} alt={item.food.name} className="w-20 h-20 rounded-xl object-cover" />
              <div className="flex-1">
                <h4 className="font-semibold">{item.food.name}</h4>
                <p className="text-primary font-bold">{formatPrice(item.food.discountPrice || item.food.price)}</p>
              </div>
              <div className="flex items-center gap-2">
                <button onClick={() => dispatch(updateQuantity({ foodId: item.food._id, quantity: item.quantity - 1 }))}
                  className="p-1 rounded-lg hover:bg-primary/10"><Minus className="w-4 h-4" /></button>
                <span className="font-semibold w-8 text-center">{item.quantity}</span>
                <button onClick={() => dispatch(updateQuantity({ foodId: item.food._id, quantity: item.quantity + 1 }))}
                  className="p-1 rounded-lg hover:bg-primary/10"><Plus className="w-4 h-4" /></button>
              </div>
              <button onClick={() => dispatch(removeFromCart(item.food._id))} className="p-2 text-danger hover:bg-danger/10 rounded-lg">
                <Trash2 className="w-4 h-4" />
              </button>
            </motion.div>
          ))}
        </div>

        <div className="glass-card h-fit sticky top-24">
          <h3 className="font-poppins font-semibold text-lg mb-4">Order Summary</h3>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between"><span>Subtotal</span><span>{formatPrice(total)}</span></div>
            <div className="flex justify-between">
              <span>Delivery Fee</span>
              {total >= 299 ? (
                <span className="text-emerald-600 font-semibold">FREE</span>
              ) : (
                <span>{formatPrice(40)}</span>
              )}
            </div>
            <div className="flex justify-between"><span>Tax (5%)</span><span>{formatPrice(Math.round(total * 0.05))}</span></div>
            {total < 299 ? (
              <p className="text-xs text-primary bg-primary/5 px-3 py-1.5 rounded-lg">
                Add {formatPrice(299 - total)} more for FREE delivery!
              </p>
            ) : (
              <p className="text-xs text-emerald-600 bg-emerald-500/10 px-3 py-1.5 rounded-lg font-medium">
                You unlocked FREE delivery!
              </p>
            )}
            <div className="border-t pt-2 flex justify-between font-bold text-lg">
              <span>Total</span>
              <span className="text-primary">{formatPrice(total + (total >= 299 ? 0 : 40) + Math.round(total * 0.05))}</span>
            </div>
          </div>
          <Button className="w-full mt-6" onClick={() => navigate('/customer/checkout')}>Proceed to Checkout</Button>
        </div>
      </div>
    </DashboardLayout>
  );
}
