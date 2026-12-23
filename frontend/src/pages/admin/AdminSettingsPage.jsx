import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import api from '@/api/axios';
import DashboardLayout, { adminNav } from '@/layouts/DashboardLayout';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';

export default function AdminSettingsPage() {
  const [settings, setSettings] = useState({
    platformName: 'FoodiHub',
    supportEmail: 'support@foodiehub.com',
    defaultDeliveryFee: 40,
    restaurantCommission: 15,
    deliveryCommission: 80,
  });
  const [savingGeneral, setSavingGeneral] = useState(false);
  const [savingCommission, setSavingCommission] = useState(false);

  useEffect(() => {
    api.get('/admin/settings').then(({ data }) => {
      if (data.settings) setSettings(data.settings);
    }).catch(() => {});
  }, []);

  const handleSaveGeneral = async (e) => {
    e.preventDefault();
    setSavingGeneral(true);
    try {
      const { data } = await api.put('/admin/settings', {
        platformName: settings.platformName,
        supportEmail: settings.supportEmail,
        defaultDeliveryFee: Number(settings.defaultDeliveryFee),
      });
      setSettings(data.settings);
      toast.success('General settings saved!');
    } catch {
      toast.error('Failed to save general settings');
    } finally {
      setSavingGeneral(false);
    }
  };

  const handleSaveCommission = async (e) => {
    e.preventDefault();
    setSavingCommission(true);
    try {
      const { data } = await api.put('/admin/settings', {
        restaurantCommission: Number(settings.restaurantCommission),
        deliveryCommission: Number(settings.deliveryCommission),
      });
      setSettings(data.settings);
      toast.success('Commission settings updated!');
    } catch {
      toast.error('Failed to update commission settings');
    } finally {
      setSavingCommission(false);
    }
  };

  return (
    <DashboardLayout navItems={adminNav} title="Platform Settings">
      <div className="max-w-lg space-y-6">
        <form onSubmit={handleSaveGeneral} className="glass-card space-y-4">
          <h3 className="font-semibold text-lg">General Settings</h3>
          <div>
            <label className="block text-sm font-medium mb-1.5 text-text-muted">Platform Name</label>
            <Input
              placeholder="Platform Name"
              value={settings.platformName}
              onChange={(e) => setSettings({ ...settings, platformName: e.target.value })}
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1.5 text-text-muted">Support Email</label>
            <Input
              type="email"
              placeholder="Support Email"
              value={settings.supportEmail}
              onChange={(e) => setSettings({ ...settings, supportEmail: e.target.value })}
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1.5 text-text-muted">Default Delivery Fee (₹)</label>
            <Input
              placeholder="Default Delivery Fee"
              type="number"
              min="0"
              value={settings.defaultDeliveryFee}
              onChange={(e) => setSettings({ ...settings, defaultDeliveryFee: e.target.value })}
              required
            />
          </div>
          <Button type="submit" disabled={savingGeneral}>
            {savingGeneral ? 'Saving...' : 'Save Settings'}
          </Button>
        </form>

        <form onSubmit={handleSaveCommission} className="glass-card space-y-4">
          <h3 className="font-semibold text-lg">Commission Settings</h3>
          <div>
            <label className="block text-sm font-medium mb-1.5 text-text-muted">Restaurant Commission (%)</label>
            <Input
              placeholder="Restaurant Commission (%)"
              type="number"
              min="0"
              max="100"
              value={settings.restaurantCommission}
              onChange={(e) => setSettings({ ...settings, restaurantCommission: e.target.value })}
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1.5 text-text-muted">Delivery Partner Commission (%)</label>
            <Input
              placeholder="Delivery Partner Commission (%)"
              type="number"
              min="0"
              max="100"
              value={settings.deliveryCommission}
              onChange={(e) => setSettings({ ...settings, deliveryCommission: e.target.value })}
              required
            />
          </div>
          <Button type="submit" disabled={savingCommission}>
            {savingCommission ? 'Updating...' : 'Update Commission'}
          </Button>
        </form>
      </div>
    </DashboardLayout>
  );
}
