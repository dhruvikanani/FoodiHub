import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import api from '@/api/axios';
import DashboardLayout, { restaurantNav } from '@/layouts/DashboardLayout';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';

export default function RestaurantSettingsPage() {
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    description: '',
    deliveryTime: '',
  });
  const [restaurantId, setRestaurantId] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const { data } = await api.get('/restaurants/my');
        if (data.restaurant) {
          setRestaurantId(data.restaurant._id);
          setFormData({
            name: data.restaurant.name || '',
            phone: data.restaurant.phone || '',
            description: data.restaurant.description || '',
            deliveryTime: data.restaurant.deliveryTime || '',
          });
        }
      } catch (error) {
        toast.error('Failed to load settings');
      }
    };
    fetchSettings();
  }, []);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSave = async () => {
    if (!restaurantId) return toast.error('No restaurant found');
    setLoading(true);
    try {
      await api.put(`/restaurants/${restaurantId}`, formData);
      toast.success('Settings saved successfully!');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to save settings');
    } finally {
      setLoading(false);
    }
  };

  return (
    <DashboardLayout navItems={restaurantNav} title="Settings">
      <div className="max-w-lg space-y-6">
        <div className="glass-card space-y-4">
          <h3 className="font-semibold">Restaurant Info</h3>
          <Input name="name" placeholder="Restaurant Name" value={formData.name} onChange={handleChange} />
          <Input name="phone" placeholder="Phone" value={formData.phone} onChange={handleChange} />
          <Input name="description" placeholder="Description" value={formData.description} onChange={handleChange} />
          <Input name="deliveryTime" placeholder="Delivery Time (e.g. 30-40 min)" value={formData.deliveryTime} onChange={handleChange} />
          <Button onClick={handleSave} disabled={loading}>{loading ? 'Saving...' : 'Save Settings'}</Button>
        </div>
        <div className="glass-card space-y-4">
          <h3 className="font-semibold">Opening Hours (Static Demo)</h3>
          {['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'].map((day) => (
            <div key={day} className="flex items-center gap-3">
              <span className="w-24 text-sm">{day}</span>
              <Input type="time" defaultValue="10:00" className="flex-1" />
              <Input type="time" defaultValue="22:00" className="flex-1" />
            </div>
          ))}
        </div>
      </div>
    </DashboardLayout>
  );
}
