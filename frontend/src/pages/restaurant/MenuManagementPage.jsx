import { useState, useEffect } from 'react';
import { Plus, Edit, Trash2, X } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '@/api/axios';
import DashboardLayout, { restaurantNav } from '@/layouts/DashboardLayout';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { formatPrice } from '@/lib/utils';

const FALLBACK_IMAGE = 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400';
const EMPTY_FORM = { name: '', description: '', price: '', category: 'North Indian', isVeg: true, image: '' };

export default function MenuManagementPage() {
  const [menu, setMenu] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [imageFile, setImageFile] = useState(null);

  const fetchMenu = async () => {
    const { data: rest } = await api.get('/restaurants/my');
    const { data } = await api.get(`/foods?restaurant=${rest.restaurant._id}`);
    setMenu(data.foods);
  };

  useEffect(() => { fetchMenu(); }, []);

  const resetForm = () => {
    setForm(EMPTY_FORM);
    setImageFile(null);
    setEditingId(null);
    setShowForm(false);
  };

  const handleOpenAdd = () => {
    if (showForm && !editingId) {
      resetForm();
      return;
    }
    setForm(EMPTY_FORM);
    setImageFile(null);
    setEditingId(null);
    setShowForm(true);
  };

  const handleEdit = (item) => {
    setForm({
      name: item.name || '',
      description: item.description || '',
      price: item.price ?? '',
      category: item.category || 'North Indian',
      isVeg: item.isVeg ?? true,
      image: item.image || '',
    });
    setImageFile(null);
    setEditingId(item._id);
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const formData = new FormData();
      formData.append('name', form.name);
      formData.append('description', form.description);
      formData.append('price', Number(form.price));
      formData.append('category', form.category);
      formData.append('isVeg', form.isVeg);
      if (imageFile) {
        formData.append('image', imageFile);
      } else if (form.image) {
        formData.append('image', form.image);
      }

      if (editingId) {
        await api.put(`/foods/${editingId}`, formData);
        toast.success('Item updated!');
      } else {
        await api.post('/foods', formData);
        toast.success('Item added!');
      }
      resetForm();
      fetchMenu();
    } catch {
      toast.error(editingId ? 'Failed to update item' : 'Failed to add item');
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/foods/${id}`);
      toast.success('Item deleted');
      if (editingId === id) resetForm();
      fetchMenu();
    } catch {
      toast.error('Failed to delete item');
    }
  };

  return (
    <DashboardLayout navItems={restaurantNav} title="Menu Management">
      <div className="flex justify-between mb-6">
        <p className="text-text-muted">{menu.length} items in menu</p>
        <Button onClick={handleOpenAdd}><Plus className="w-4 h-4" /> Add Item</Button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="glass-card mb-6 grid sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2 flex items-center justify-between">
            <h3 className="font-semibold text-lg">{editingId ? 'Edit Menu Item' : 'Add New Item'}</h3>
            <button type="button" onClick={resetForm} className="p-1 text-text-muted hover:text-danger">
              <X className="w-5 h-5" />
            </button>
          </div>
          <Input placeholder="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
          <Input placeholder="Price" type="number" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} required />
          <Input placeholder="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="sm:col-span-2" />
          <Input placeholder="Category" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} />
          <label className="flex items-center gap-2">
            <input type="checkbox" checked={form.isVeg} onChange={(e) => setForm({ ...form, isVeg: e.target.checked })} />
            Vegetarian
          </label>
          <Input
            placeholder="Image URL (optional)"
            value={form.image}
            onChange={(e) => setForm({ ...form, image: e.target.value })}
          />
          <input
            type="file"
            accept="image/*"
            onChange={(e) => setImageFile(e.target.files?.[0] || null)}
            className="text-sm file:mr-3 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-primary/10 file:text-primary hover:file:bg-primary/20"
          />
          <div className="sm:col-span-2 flex gap-3">
            <Button type="submit" className="flex-1">{editingId ? 'Update Item' : 'Save Item'}</Button>
            {editingId && (
              <Button type="button" variant="secondary" onClick={resetForm}>Cancel</Button>
            )}
          </div>
        </form>
      )}

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {menu.map((item) => (
          <div key={item._id} className="glass-card flex gap-4">
            <img
              src={item.image || FALLBACK_IMAGE}
              alt={item.name}
              onError={(e) => { e.target.onerror = null; e.target.src = FALLBACK_IMAGE; }}
              className="w-20 h-20 rounded-xl object-cover shrink-0"
            />
            <div className="flex-1">
              <h4 className="font-semibold">{item.name}</h4>
              <p className="text-primary font-bold">{formatPrice(item.price)}</p>
              <div className="flex gap-2 mt-2">
                <button type="button" onClick={() => handleEdit(item)} className="p-1 text-accent hover:opacity-80" title="Edit">
                  <Edit className="w-4 h-4" />
                </button>
                <button type="button" onClick={() => handleDelete(item._id)} className="p-1 text-danger hover:opacity-80" title="Delete">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </DashboardLayout>
  );
}
