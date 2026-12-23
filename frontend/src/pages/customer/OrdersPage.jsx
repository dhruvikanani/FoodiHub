import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { motion } from 'framer-motion';
import { Package, MapPin, XCircle, RotateCcw } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '@/api/axios';
import DashboardLayout, { customerNav } from '@/layouts/DashboardLayout';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { FoodLoader } from '@/components/ui/Skeleton';
import { formatPrice, getOrderStatusColor, getOrderStatusLabel } from '@/lib/utils';
import { useSocket } from '@/hooks/useSocket';
import { addToCart, clearCart } from '@/store/slices/cartSlice';

const CANCELLABLE_STATUSES = ['pending', 'confirmed', 'preparing', 'packed'];

const CancelOrderButton = ({ order, onCancel }) => {
  if (!CANCELLABLE_STATUSES.includes(order.status)) return null;

  return (
    <Button variant="danger" size="sm" onClick={() => onCancel(order._id)}>
      <XCircle className="w-4 h-4 mr-1" /> Cancel
    </Button>
  );
};

export default function OrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const fetchOrders = () => {
    api.get('/orders').then(({ data }) => setOrders(data.orders)).finally(() => setLoading(false));
  };

  useEffect(() => { fetchOrders(); }, []);
  useSocket(() => fetchOrders());

  const handleCancelOrder = async (orderId) => {
    try {
      const { data } = await api.put(`/orders/${orderId}/cancel`);
      if (data.order?.refundAmount > 0) {
        toast.success(`Order cancelled! ${data.order.refundPercentage}% refund (${formatPrice(data.order.refundAmount)}) initiated.`);
      } else {
        toast.success('Order cancelled successfully');
      }
      fetchOrders();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to cancel order');
    }
  };

  const handleReorder = (order) => {
    dispatch(clearCart());
    order.items.forEach(item => {
      dispatch(addToCart({
        food: {
          _id: item.food,
          name: item.name,
          price: item.price,
          image: item.image,
          restaurant: order.restaurant?._id || order.restaurant
        },
        quantity: item.quantity,
        addons: item.addons
      }));
    });
    toast.success('Items added to cart!');
    navigate('/customer/cart');
  };

  return (
    <DashboardLayout navItems={customerNav} title="My Orders">
      {loading ? <FoodLoader /> : orders.length === 0 ? (
        <div className="text-center py-20">
          <Package className="w-16 h-16 mx-auto text-text-muted mb-4" />
          <h3 className="font-semibold text-xl">No orders yet</h3>
          <Link to="/customer/restaurants"><Button className="mt-4">Order Now</Button></Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order, i) => (
            <motion.div key={order._id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }} className="glass-card">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="font-semibold">#{order.orderNumber}</p>
                  <p className="text-sm text-text-muted">{order.restaurant?.name}</p>
                  <p className="text-xs text-text-muted">{new Date(order.createdAt).toLocaleString()}</p>
                </div>
                <Badge className={getOrderStatusColor(order.status)}>{getOrderStatusLabel(order.status)}</Badge>
                <div className="text-right">
                  <p className="font-bold text-primary">{formatPrice(order.total)}</p>
                  {order.status === 'cancelled' && order.refundAmount > 0 && (
                    <p className="text-xs text-emerald-600 font-medium">
                      Refund: {formatPrice(order.refundAmount)} ({order.refundPercentage}%)
                    </p>
                  )}
                </div>
                <div className="flex gap-2">
                  <CancelOrderButton order={order} onCancel={handleCancelOrder} />
                  {order.status !== 'delivered' && order.status !== 'cancelled' && (
                    <Link to={`/customer/orders/${order._id}/track`}>
                      <Button variant="secondary" size="sm"><MapPin className="w-4 h-4" /> Track</Button>
                    </Link>
                  )}
                  {(order.status === 'delivered' || order.status === 'cancelled') && (
                    <Button variant="outline" size="sm" onClick={() => handleReorder(order)}>
                      <RotateCcw className="w-4 h-4 mr-1" /> Reorder
                    </Button>
                  )}
                </div>
              </div>
              <div className="flex gap-2 mt-4 overflow-x-auto">
                {order.items?.map((item) => (
                  <div key={item._id} className="flex items-center gap-2 bg-slate-50 dark:bg-slate-800 rounded-lg p-2 shrink-0">
                    <img src={item.image} alt={item.name} className="w-10 h-10 rounded-lg object-cover" />
                    <span className="text-sm">{item.name} x{item.quantity}</span>
                  </div>
                ))}
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </DashboardLayout>
  );
}
