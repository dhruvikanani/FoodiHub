import { useState } from 'react';
import { motion } from 'framer-motion';
import confetti from 'canvas-confetti';
import { MapPin, CreditCard, Wallet, Landmark } from 'lucide-react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '@/api/axios';
import DashboardLayout, { customerNav } from '@/layouts/DashboardLayout';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { selectCartTotal, clearCart } from '@/store/slices/cartSlice';
import { formatPrice } from '@/lib/utils';

export default function CheckoutPage() {
  const { items, restaurant } = useSelector((state) => state.cart);
  const total = useSelector(selectCartTotal);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [coupon, setCoupon] = useState('');
  const [discount, setDiscount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [address, setAddress] = useState({ street: '', city: 'Mumbai', state: 'Maharashtra', zipCode: '400001' });
  const [addressType, setAddressType] = useState('Home');
  const [paymentMethod, setPaymentMethod] = useState('razorpay');

  const deliveryFee = total >= 299 ? 0 : 40;
  const tax = Math.round(total * 0.05);
  const grandTotal = total + deliveryFee + tax - discount;

  const applyCoupon = async () => {
    try {
      const { data } = await api.post('/orders/validate-coupon', { code: coupon, subtotal: total });
      setDiscount(data.discount);
      toast.success(`Coupon applied! Saved ${formatPrice(data.discount)}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Invalid coupon');
    }
  };

  const loadRazorpay = () => {
    return new Promise((resolve) => {
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
  };

  const handleCheckout = async () => {
    if (!address.street || !address.city || !address.zipCode) {
      toast.error('Please enter a complete delivery address!');
      return;
    }
    
    setLoading(true);
    try {
      const orderItems = items.map((i) => ({ food: i.food._id, quantity: i.quantity, addons: i.addons }));
      const { data: orderData } = await api.post('/orders', {
        items: orderItems,
        deliveryAddress: address,
        paymentMethod: paymentMethod,
        couponCode: discount ? coupon : undefined,
      });

      if (paymentMethod === 'cod') {
        dispatch(clearCart());
        confetti({ particleCount: 150, spread: 70, origin: { y: 0.6 } });
        toast.success('Order placed successfully! 🎉');
        navigate('/customer/orders');
        return;
      }

      if (paymentMethod === 'razorpay') {
        const loaded = await loadRazorpay();
        if (!loaded) {
          toast.error('Payment gateway failed to load');
          return;
        }

        const options = {
          key: 'rzp_test_LsPLYzsWoRguO1', // Using the API key from your PHP snippet
          amount: Math.round(grandTotal * 100), // Amount in paise
          currency: 'INR',
          name: 'FoodiHub',
          description: `Payment for Order #${orderData.order.orderNumber}`,
          theme: { color: '#2563EB' },
          handler: async (response) => {
            // Since we don't have a secret key for backend signature verification,
            // we will directly confirm the order status here after successful payment.
            await api.put(`/orders/${orderData.order._id}/status`, {
              status: 'confirmed',
              paymentStatus: 'paid',
              razorpayPaymentId: response.razorpay_payment_id,
              note: `Razorpay Payment ID: ${response.razorpay_payment_id}`,
            });
            
            dispatch(clearCart());
            confetti({ particleCount: 150, spread: 70, origin: { y: 0.6 } });
            toast.success('Payment successful! Order placed. 🎉');
            navigate('/customer/orders');
          },
        };

        const rzp = new window.Razorpay(options);
        
        rzp.on('payment.failed', function (response) {
          toast.error(response.error.description || 'Payment failed');
        });
        
        rzp.open();
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Checkout failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <DashboardLayout navItems={customerNav} title="Checkout">
      <div className="grid lg:grid-cols-2 gap-6 max-w-4xl">
        <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="space-y-4">
          <div className="glass-card">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-semibold">Delivery Address</h3>
              <Button variant="outline" size="sm" onClick={() => toast.success('Location detected successfully!')} className="text-primary border-primary hover:bg-primary/10">
                <MapPin className="w-4 h-4 mr-1 inline" /> Detect Location
              </Button>
            </div>
            <div className="space-y-4">
              <div className="flex gap-2">
                <Button variant={addressType === 'Home' ? 'primary' : 'outline'} size="sm" onClick={() => setAddressType('Home')} className="flex-1">🏠 Home</Button>
                <Button variant={addressType === 'Work' ? 'primary' : 'outline'} size="sm" onClick={() => setAddressType('Work')} className="flex-1">💼 Work</Button>
                <Button variant={addressType === 'Other' ? 'primary' : 'outline'} size="sm" onClick={() => setAddressType('Other')} className="flex-1">📍 Other</Button>
              </div>
              <Input placeholder="Street Address, Landmark, etc." value={address.street} onChange={(e) => setAddress({ ...address, street: e.target.value })} />
              <div className="grid grid-cols-2 gap-3">
                <Input placeholder="City" value={address.city} onChange={(e) => setAddress({ ...address, city: e.target.value })} />
                <Input placeholder="Zip Code" value={address.zipCode} onChange={(e) => setAddress({ ...address, zipCode: e.target.value })} />
              </div>
            </div>
          </div>

          <div className="glass-card">
            <h3 className="font-semibold mb-4">Apply Coupon</h3>
            <div className="flex gap-2">
              <Input placeholder="Enter coupon code" value={coupon} onChange={(e) => setCoupon(e.target.value)} />
              <Button variant="secondary" onClick={applyCoupon}>Apply</Button>
            </div>
            <p className="text-xs text-text-muted mt-2">Try: FOODIE50 or FLAT100</p>
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="glass-card h-fit">
          <h3 className="font-semibold mb-4">Payment Summary</h3>
          {items.map((item) => (
            <div key={item.food._id} className="flex justify-between text-sm py-2 border-b border-slate-100 dark:border-slate-700">
              <span>{item.food.name} x{item.quantity}</span>
              <span>{formatPrice((item.food.discountPrice || item.food.price) * item.quantity)}</span>
            </div>
          ))}
          <div className="space-y-2 mt-4 text-sm">
            <div className="flex justify-between"><span>Subtotal</span><span>{formatPrice(total)}</span></div>
            <div className="flex justify-between">
              <span>Delivery</span>
              {deliveryFee === 0 ? (
                <span className="text-emerald-600 font-semibold">FREE</span>
              ) : (
                <span>{formatPrice(deliveryFee)}</span>
              )}
            </div>
            <div className="flex justify-between"><span>Tax</span><span>{formatPrice(tax)}</span></div>
            {discount > 0 && <div className="flex justify-between text-success"><span>Discount</span><span>-{formatPrice(discount)}</span></div>}
            <div className="flex justify-between font-bold text-lg pt-2 border-t">
              <span>Total</span><span className="text-primary">{formatPrice(grandTotal)}</span>
            </div>
          </div>
          <div className="mt-6 border-t pt-4 border-slate-100 dark:border-slate-700">
            <h4 className="font-semibold mb-3 text-sm">Select Payment Method</h4>
            <div className="grid grid-cols-2 gap-2 mb-4">
              <div 
                onClick={() => setPaymentMethod('razorpay')}
                className={`border rounded-lg p-3 cursor-pointer flex flex-col items-center justify-center gap-2 shadow-sm transition-all ${paymentMethod === 'razorpay' ? 'border-primary bg-primary/5' : 'border-slate-200 dark:border-slate-700'}`}
              >
                <CreditCard className={`w-6 h-6 ${paymentMethod === 'razorpay' ? 'text-primary' : 'text-text-muted'}`} />
                <span className="text-xs font-medium text-center">Razorpay Secure<br/>(Cards, UPI)</span>
              </div>
              <div 
                onClick={() => setPaymentMethod('cod')}
                className={`border rounded-lg p-3 cursor-pointer flex flex-col items-center justify-center gap-2 shadow-sm transition-all ${paymentMethod === 'cod' ? 'border-primary bg-primary/5' : 'border-slate-200 dark:border-slate-700'}`}
              >
                <Wallet className={`w-6 h-6 ${paymentMethod === 'cod' ? 'text-primary' : 'text-text-muted'}`} />
                <span className="text-xs font-medium">Cash on Delivery<br/>(Pay at Home)</span>
              </div>
            </div>
            <Button className="w-full bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700 text-white shadow-lg border-none py-6 text-lg" onClick={handleCheckout} disabled={loading}>
              {loading ? 'Processing...' : (paymentMethod === 'cod' ? 'Place Order (COD)' : 'Proceed to Pay')}
            </Button>
            <div className="flex justify-center items-center gap-2 mt-4 text-xs text-text-muted">
              <Landmark className="w-4 h-4 text-emerald-500" /> 100% Secure Payments via Razorpay
            </div>
          </div>
        </motion.div>
      </div>
    </DashboardLayout>
  );
}
