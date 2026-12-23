import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { MapPin, Bike, CheckCircle } from 'lucide-react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import api from '@/api/axios';
import DashboardLayout, { customerNav } from '@/layouts/DashboardLayout';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { FoodLoader } from '@/components/ui/Skeleton';
import toast from 'react-hot-toast';
import { getOrderStatusColor, getOrderStatusLabel } from '@/lib/utils';
import { useSocket } from '@/hooks/useSocket';

const statusSteps = ['pending', 'confirmed', 'preparing', 'packed', 'dispatched', 'delivered'];

function MapUpdater({ position, destination }) {
  const map = useMap();
  useEffect(() => {
    if (position && destination && (position[0] !== destination[0] || position[1] !== destination[1])) {
      const bounds = L.latLngBounds([position, destination]);
      map.fitBounds(bounds, { padding: [50, 50], maxZoom: 15 });
    } else if (position) {
      map.setView(position, 15);
    }
  }, [position, destination, map]);
  return null;
}

export default function OrderTrackingPage() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchOrder = () => {
    api.get(`/orders/${id}`).then(({ data }) => setOrder(data.order)).finally(() => setLoading(false));
  };

  useEffect(() => { fetchOrder(); }, [id]);
  useSocket((data, type) => {
    if (type === 'tracking' && data.orderId === id) {
      setOrder((prev) => ({ ...prev, trackingLocation: data.location }));
    } else {
      fetchOrder();
    }
  });

  if (loading) return <DashboardLayout navItems={customerNav} title="Tracking"><FoodLoader /></DashboardLayout>;

  const currentStep = statusSteps.indexOf(order.status);

  // Fix leaflet default icon issue
  delete L.Icon.Default.prototype._getIconUrl;
  L.Icon.Default.mergeOptions({
    iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
    iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
  });

  const destination = order.deliveryAddress?.coordinates ? [order.deliveryAddress.coordinates.lat, order.deliveryAddress.coordinates.lng] : [23.0225, 72.5714]; // Default Ahmedabad
  const origin = order.restaurant?.address?.coordinates ? [order.restaurant.address.coordinates.lat, order.restaurant.address.coordinates.lng] : destination;
  const position = order.trackingLocation ? [order.trackingLocation.lat, order.trackingLocation.lng] : origin;

  return (
    <DashboardLayout navItems={customerNav} title={`Track #${order.orderNumber}`}>
      <div className="max-w-2xl mx-auto space-y-6">
        <div className="glass-card text-center">
          <Badge className={`${getOrderStatusColor(order.status)} text-base px-4 py-1`}>
            {getOrderStatusLabel(order.status)}
          </Badge>
          {order.estimatedDelivery && (
            <p className="text-text-muted mt-2">
              Estimated delivery: {new Date(order.estimatedDelivery).toLocaleTimeString()}
            </p>
          )}
        </div>

        {/* Status Timeline */}
        <div className="glass-card">
          <div className="flex justify-between relative">
            <div className="absolute top-5 left-0 right-0 h-0.5 bg-slate-200 dark:bg-slate-700" />
            <div className="absolute top-5 left-0 h-0.5 bg-primary transition-all" style={{ width: `${(currentStep / (statusSteps.length - 1)) * 100}%` }} />
            {statusSteps.map((step, i) => (
              <div key={step} className="relative flex flex-col items-center z-10">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center ${i <= currentStep ? 'bg-primary text-white' : 'bg-slate-200 dark:bg-slate-700 text-text-muted'}`}>
                  {i <= currentStep ? <CheckCircle className="w-5 h-5" /> : <span className="text-xs">{i + 1}</span>}
                </div>
                <span className="text-xs mt-2 capitalize hidden sm:block">{step}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Map with Live Tracking */}
        <div className="glass-card relative h-64 md:h-96 rounded-2xl overflow-hidden p-0 border border-slate-200 dark:border-slate-800 shadow-inner group mt-6 z-0">
          <MapContainer center={position} zoom={13} scrollWheelZoom={true} className="w-full h-full z-0">
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            <MapUpdater position={position} destination={destination} />
            <Marker position={position}>
              <Popup>{order.trackingLocation ? 'Driver Live Location' : 'Restaurant Location'}</Popup>
            </Marker>
            <Marker position={destination}>
              <Popup>Delivery Destination</Popup>
            </Marker>
          </MapContainer>
          
          <div className="absolute top-4 left-1/2 -translate-x-1/2 z-[1000] pointer-events-none">
            <div className="text-center bg-white/90 dark:bg-slate-900/90 backdrop-blur-md px-6 py-3 rounded-2xl shadow-xl border border-white/20">
              <p className="font-semibold text-sm text-slate-800 dark:text-slate-200">
                {order.status === 'delivered' ? 'Order Delivered!' : 'Tracking Your Order'}
              </p>
              <p className="text-xs text-primary font-medium mt-1">
                {order.status === 'delivered' ? 'Delivery completed' : (order.trackingLocation ? `Live ETA: 12 mins` : `Awaiting driver location...`)}
              </p>
            </div>
          </div>
        </div>

        {order.deliveryPartner && (
          <div className="glass-card flex items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-gradient-primary flex items-center justify-center text-white font-bold">
              {order.deliveryPartner.name?.charAt(0)}
            </div>
            <div>
              <p className="font-semibold">{order.deliveryPartner.name}</p>
              <p className="text-sm text-text-muted">Delivery Partner • {order.deliveryPartner.phone}</p>
            </div>
          </div>
        )}

      </div>
    </DashboardLayout>
  );
}
