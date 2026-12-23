import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { Plus, X, Trash2 } from 'lucide-react';
import api from '@/api/axios';
import DashboardLayout, { adminNav } from '@/layouts/DashboardLayout';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Input } from '@/components/ui/Input';

const INITIAL_FORM = {
  name: '',
  email: '',
  password: '',
  phone: '',
  vehicleType: 'bike',
  licenseNumber: '',
};

export default function AdminDeliveryPage() {
  const [partners, setPartners] = useState([]);
  const [statusFilter, setStatusFilter] = useState('all');
  const [showModal, setShowModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState(INITIAL_FORM);

  const fetchPartners = () => {
    api.get('/admin/users?role=delivery&limit=100').then(({ data }) => setPartners(data.users));
  };

  useEffect(() => {
    fetchPartners();
  }, []);

  const approve = async (id, isApproved) => {
    await api.put(`/admin/delivery/${id}/approve`, { isApproved });
    toast.success(isApproved ? 'Partner approved' : 'Partner status updated');
    setPartners(partners.map((p) => (
      p._id === id ? { ...p, deliveryProfile: { ...p.deliveryProfile, isApproved } } : p
    )));
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/admin/users/${id}`);
      toast.success('Delivery partner removed');
      setPartners(partners.filter((p) => p._id !== id));
    } catch {
      toast.error('Failed to remove partner');
    }
  };

  const handleAddPartner = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post('/admin/delivery', form);
      toast.success('Delivery partner added!');
      setShowModal(false);
      setForm(INITIAL_FORM);
      fetchPartners();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add delivery partner');
    } finally {
      setLoading(false);
    }
  };

  const filtered = partners.filter((p) => {
    if (statusFilter === 'approved') return p.deliveryProfile?.isApproved;
    if (statusFilter === 'pending') return !p.deliveryProfile?.isApproved;
    return true;
  });

  const selectClass = 'h-11 rounded-xl bg-slate-50 border border-slate-200 dark:bg-slate-800 dark:border-slate-700 w-full px-3 text-sm outline-none focus:ring-2 focus:ring-primary';

  return (
    <DashboardLayout navItems={adminNav} title="Delivery Partners">
      <div className="mb-6 flex flex-wrap gap-3 justify-between items-center">
        <h2 className="text-xl font-bold">Manage Delivery Partners</h2>
        <div className="flex items-center gap-3">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="h-10 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-3 text-sm outline-none focus:ring-2 focus:ring-primary"
          >
            <option value="all">All Status ({partners.length})</option>
            <option value="approved">Approved</option>
            <option value="pending">Pending</option>
          </select>
          <Button onClick={() => setShowModal(true)} className="flex items-center gap-2">
            <Plus className="w-4 h-4" /> Add Partner
          </Button>
        </div>
      </div>

      <div className="space-y-4">
        {filtered.map((p) => (
          <div key={p._id} className="glass-card flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-gradient-primary flex items-center justify-center text-white font-bold">
                {p.name?.charAt(0)}
              </div>
              <div>
                <p className="font-semibold">{p.name}</p>
                <p className="text-sm text-text-muted">
                  {p.email} • <span className="capitalize">{p.deliveryProfile?.vehicleType || 'bike'}</span>
                  {p.deliveryProfile?.licenseNumber ? ` • ${p.deliveryProfile.licenseNumber}` : ''}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Badge variant={p.deliveryProfile?.isApproved ? 'success' : 'warning'}>
                {p.deliveryProfile?.isApproved ? 'Approved' : 'Pending'}
              </Badge>
              {!p.deliveryProfile?.isApproved ? (
                <Button size="sm" onClick={() => approve(p._id, true)}>Approve</Button>
              ) : (
                <Button size="sm" variant="outline" onClick={() => approve(p._id, false)}>Revoke</Button>
              )}
              <Button size="sm" variant="danger" onClick={() => handleDelete(p._id)} title="Remove Partner">
                <Trash2 className="w-4 h-4" />
              </Button>
            </div>
          </div>
        ))}
        {filtered.length === 0 && <p className="text-center text-slate-500 py-8">No delivery partners found.</p>}
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl w-full max-w-lg shadow-xl overflow-hidden flex flex-col">
            <div className="flex justify-between items-center p-4 border-b border-slate-100 dark:border-slate-800">
              <h3 className="font-bold text-lg">Add Delivery Partner</h3>
              <button onClick={() => setShowModal(false)} className="p-1 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg">
                <X className="w-5 h-5 text-slate-500" />
              </button>
            </div>
            <form id="add-partner-form" onSubmit={handleAddPartner} className="p-6 space-y-4">
              <Input placeholder="Full Name" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
              <Input type="email" placeholder="Email Address" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
              <Input type="password" placeholder="Password" required value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
              <Input placeholder="Phone Number" required value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
              <select
                value={form.vehicleType}
                onChange={(e) => setForm({ ...form, vehicleType: e.target.value })}
                className={selectClass}
              >
                <option value="bike">Bike</option>
                <option value="scooter">Scooter</option>
                <option value="bicycle">Bicycle</option>
              </select>
              <Input placeholder="Vehicle / License Number (optional)" value={form.licenseNumber} onChange={(e) => setForm({ ...form, licenseNumber: e.target.value })} />
            </form>
            <div className="p-4 border-t border-slate-100 dark:border-slate-800 flex justify-end gap-3 bg-slate-50 dark:bg-slate-900/50">
              <Button type="button" variant="outline" onClick={() => setShowModal(false)}>Cancel</Button>
              <Button type="submit" form="add-partner-form" disabled={loading}>
                {loading ? 'Creating...' : 'Add Partner'}
              </Button>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
