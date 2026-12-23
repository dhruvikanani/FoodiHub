import { useState } from 'react';
import { useSelector } from 'react-redux';
import { User, Mail, Phone, Star, Globe } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '@/api/axios';
import DashboardLayout, { customerNav } from '@/layouts/DashboardLayout';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { useThemeToggle } from '@/hooks/useTheme';

export default function ProfilePage() {
  const { user } = useSelector((state) => state.auth);
  const { darkMode, toggle } = useThemeToggle();
  const [form, setForm] = useState({ name: user?.name || '', phone: user?.phone || '' });
  const [language, setLanguage] = useState(user?.language || 'en');

  const handleSave = async () => {
    try {
      await api.put('/auth/profile', { ...form, language });
      toast.success('Profile updated!');
    } catch {
      toast.error('Update failed');
    }
  };

  return (
    <DashboardLayout navItems={customerNav} title="Profile">
      <div className="max-w-lg space-y-6">
        <div className="glass-card text-center">
          <div className="w-24 h-24 rounded-full bg-gradient-primary flex items-center justify-center text-white text-3xl font-bold mx-auto">
            {user?.name?.charAt(0)}
          </div>
          <h2 className="font-poppins text-xl font-bold mt-4">{user?.name}</h2>
          <p className="text-text-muted capitalize">{user?.role}</p>
          <div className="flex items-center justify-center gap-2 mt-3">
            <Star className="w-4 h-4 text-yellow-400 fill-yellow-400" />
            <span className="font-semibold">{user?.loyaltyPoints || 0} Loyalty Points</span>
          </div>
        </div>

        <div className="glass-card space-y-4">
          <h3 className="font-semibold">Edit Profile</h3>
          <div className="relative">
            <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-text-muted" />
            <Input className="pl-12" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </div>
          <div className="relative">
            <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-text-muted" />
            <Input className="pl-12" value={user?.email} disabled />
          </div>
          <div className="relative">
            <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-text-muted" />
            <Input className="pl-12" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
          </div>
          <Button onClick={handleSave} className="w-full">Save Changes</Button>
        </div>

        <div className="glass-card space-y-4">
          <h3 className="font-semibold">Preferences</h3>
          <div className="flex items-center justify-between">
            <span>Dark Mode</span>
            <button onClick={toggle} className={`w-12 h-6 rounded-full transition-colors ${darkMode ? 'bg-primary' : 'bg-slate-300'} relative`}>
              <span className={`absolute top-0.5 w-5 h-5 rounded-full bg-white transition-transform ${darkMode ? 'translate-x-6' : 'translate-x-0.5'}`} />
            </button>
          </div>
          <div className="flex items-center gap-3">
            <Globe className="w-5 h-5 text-text-muted" />
            <select className="input-field flex-1" value={language} onChange={(e) => setLanguage(e.target.value)}>
              <option value="en">English</option>
              <option value="hi">Hindi</option>
              <option value="mr">Marathi</option>
            </select>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
