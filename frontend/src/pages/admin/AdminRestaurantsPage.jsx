import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { X, Plus, Trash2, Edit, UtensilsCrossed } from 'lucide-react';
import api from '@/api/axios';
import DashboardLayout, { adminNav } from '@/layouts/DashboardLayout';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Input } from '@/components/ui/Input';
import { formatPrice } from '@/lib/utils';

const CATEGORIES = [
  'Fast Food', 'North Indian', 'South Indian', 'Chinese',
  'Pizza', 'Burger', 'Biryani', 'Cafe', 'Desserts',
  'Gujarati', 'Mexican', 'Beverages'
];

const CITIES = [
  'Ahmedabad', 'Mumbai', 'Delhi', 'Bengaluru', 'Pune',
  'Surat', 'Vadodara', 'Jaipur', 'Hyderabad', 'Chennai', 'Kolkata'
];

const FALLBACK_REST_IMG = 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=80';
const FALLBACK_FOOD_IMG = 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400';

const INITIAL_FORM = {
  ownerName: '', ownerEmail: '', ownerPassword: '', ownerPhone: '',
  restaurantName: '', category: 'Fast Food', cuisine: 'Fast Food',
  address: { street: '', city: 'Ahmedabad' }, logo: ''
};

export default function AdminRestaurantsPage() {
  const [restaurants, setRestaurants] = useState([]);
  const [statusFilter, setStatusFilter] = useState('all');
  const [showModal, setShowModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState(INITIAL_FORM);

  // Edit Restaurant state
  const [editingRest, setEditingRest] = useState(null);
  const [editRestForm, setEditRestForm] = useState({
    name: '', category: 'Fast Food', cuisine: '', street: '', city: 'Ahmedabad', deliveryTime: '30-40 min', logo: ''
  });

  // Restaurant Food Items Modal state
  const [selectedRest, setSelectedRest] = useState(null);
  const [foods, setFoods] = useState([]);
  const [foodsLoading, setFoodsLoading] = useState(false);
  const [editingFoodId, setEditingFoodId] = useState(null);
  const [foodForm, setFoodForm] = useState({ name: '', price: '', description: '', category: 'Fast Food', isVeg: true, image: '' });
  const [foodImageFile, setFoodImageFile] = useState(null);

  const fetchRestaurants = () => {
    api.get('/admin/restaurants').then(({ data }) => setRestaurants(data.restaurants));
  };

  useEffect(() => {
    fetchRestaurants();
  }, []);

  const approve = async (id, isApproved) => {
    await api.put(`/restaurants/${id}/approve`, { isApproved });
    toast.success(isApproved ? 'Restaurant approved' : 'Restaurant rejected');
    setRestaurants(restaurants.map((r) => (r._id === id ? { ...r, isApproved } : r)));
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/admin/restaurants/${id}`);
      toast.success('Restaurant deleted');
      setRestaurants(restaurants.filter((r) => r._id !== id));
    } catch {
      toast.error('Failed to delete restaurant');
    }
  };

  const toggleCuisine = (item, currentVal, setter) => {
    const list = currentVal.split(',').map((c) => c.trim()).filter(Boolean);
    const updated = list.includes(item) ? list.filter((c) => c !== item) : [...list, item];
    setter(updated.join(', '));
  };

  const handleAddRestaurant = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post('/admin/restaurants', form);
      toast.success('Restaurant and Owner created successfully!');
      setShowModal(false);
      setForm(INITIAL_FORM);
      fetchRestaurants();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add restaurant');
    } finally {
      setLoading(false);
    }
  };

  const openEditRestaurant = (r) => {
    setEditingRest(r);
    setEditRestForm({
      name: r.name || '',
      category: r.category || 'Fast Food',
      cuisine: r.cuisine?.join(', ') || '',
      street: r.address?.street || '',
      city: r.address?.city || 'Ahmedabad',
      deliveryTime: r.deliveryTime || '30-40 min',
      logo: r.coverImage || r.logo || '',
    });
  };

  const handleUpdateRestaurant = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await api.put(`/admin/restaurants/${editingRest._id}`, {
        name: editRestForm.name,
        category: editRestForm.category,
        cuisine: editRestForm.cuisine,
        address: { street: editRestForm.street, city: editRestForm.city },
        deliveryTime: editRestForm.deliveryTime,
        logo: editRestForm.logo,
        coverImage: editRestForm.logo,
      });
      toast.success('Restaurant updated!');
      setRestaurants(restaurants.map((r) => (r._id === editingRest._id ? data.restaurant : r)));
      setEditingRest(null);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update restaurant');
    } finally {
      setLoading(false);
    }
  };

  const openRestaurantFoods = async (r) => {
    setSelectedRest(r);
    setEditingFoodId(null);
    setFoodsLoading(true);
    try {
      const { data } = await api.get(`/foods?restaurant=${r._id}&limit=100`);
      setFoods(data.foods || []);
    } catch {
      toast.error('Failed to load food items');
      setFoods([]);
    } finally {
      setFoodsLoading(false);
    }
  };

  const startEditFood = (item) => {
    setEditingFoodId(item._id);
    setFoodForm({
      name: item.name || '',
      price: item.price ?? '',
      description: item.description || '',
      category: item.category || 'Fast Food',
      isVeg: item.isVeg ?? true,
      image: item.image || '',
    });
    setFoodImageFile(null);
  };

  const handleUpdateFood = async (e) => {
    e.preventDefault();
    try {
      const formData = new FormData();
      formData.append('name', foodForm.name);
      formData.append('price', Number(foodForm.price));
      formData.append('description', foodForm.description);
      formData.append('category', foodForm.category);
      formData.append('isVeg', foodForm.isVeg);
      if (foodImageFile) {
        formData.append('image', foodImageFile);
      } else if (foodForm.image) {
        formData.append('image', foodForm.image);
      }

      const { data } = await api.put(`/foods/${editingFoodId}`, formData);
      toast.success('Food item updated!');
      setFoods(foods.map((f) => (f._id === editingFoodId ? data.food : f)));
      setEditingFoodId(null);
      setFoodImageFile(null);
    } catch {
      toast.error('Failed to update food item');
    }
  };

  const handleDeleteFood = async (foodId) => {
    try {
      await api.delete(`/foods/${foodId}`);
      toast.success('Food item deleted');
      setFoods(foods.filter((f) => f._id !== foodId));
      if (editingFoodId === foodId) setEditingFoodId(null);
    } catch {
      toast.error('Failed to delete food item');
    }
  };

  const filtered = restaurants.filter((r) => {
    if (statusFilter === 'approved') return r.isApproved;
    if (statusFilter === 'pending') return !r.isApproved;
    return true;
  });

  const selectClass = 'h-11 rounded-xl bg-slate-50 border border-slate-200 dark:bg-slate-800 dark:border-slate-700 w-full px-3 text-sm outline-none focus:ring-2 focus:ring-primary';

  return (
    <DashboardLayout navItems={adminNav} title="Restaurants">
      <div className="mb-6 flex flex-wrap gap-3 justify-between items-center">
        <h2 className="text-xl font-bold">Manage Restaurants</h2>
        <div className="flex items-center gap-3">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="h-10 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-3 text-sm outline-none focus:ring-2 focus:ring-primary"
          >
            <option value="all">All Status ({restaurants.length})</option>
            <option value="approved">Approved</option>
            <option value="pending">Pending</option>
          </select>
          <Button onClick={() => setShowModal(true)} className="flex items-center gap-2">
            <Plus className="w-4 h-4" /> Add Restaurant
          </Button>
        </div>
      </div>

      <div className="space-y-4">
        {filtered.map((r) => (
          <div key={r._id} className="glass-card flex flex-wrap items-center gap-4">
            <img
              src={r.logo || FALLBACK_REST_IMG}
              alt={r.name}
              onClick={() => openRestaurantFoods(r)}
              onError={(e) => { e.target.onerror = null; e.target.src = FALLBACK_REST_IMG; }}
              className="w-16 h-16 rounded-xl object-cover cursor-pointer hover:ring-2 hover:ring-primary transition-all"
              title="Click to view food items"
            />
            <div className="flex-1 min-w-[200px]">
              <h4
                onClick={() => openRestaurantFoods(r)}
                className="font-semibold cursor-pointer hover:text-primary transition-colors w-fit"
                title="Click to view food items"
              >
                {r.name}
              </h4>
              <p className="text-sm text-text-muted">{r.owner?.name} • {r.cuisine?.join(', ')}</p>
              {r.address?.city && <p className="text-xs text-text-muted">{r.address.city}</p>}
            </div>
            <Badge variant={r.isApproved ? 'success' : 'warning'}>{r.isApproved ? 'Approved' : 'Pending'}</Badge>
            <div className="flex flex-wrap gap-2">
              <Button size="sm" variant="secondary" onClick={() => openRestaurantFoods(r)} title="View Menu Items">
                <UtensilsCrossed className="w-4 h-4 mr-1" /> Menu
              </Button>
              <Button size="sm" variant="outline" onClick={() => openEditRestaurant(r)} title="Edit Restaurant">
                <Edit className="w-4 h-4" />
              </Button>
              {!r.isApproved ? (
                <Button size="sm" onClick={() => approve(r._id, true)}>Approve</Button>
              ) : (
                <Button size="sm" variant="outline" onClick={() => approve(r._id, false)}>Revoke</Button>
              )}
              <Button size="sm" variant="danger" onClick={() => handleDelete(r._id)} title="Delete Restaurant">
                <Trash2 className="w-4 h-4" />
              </Button>
            </div>
          </div>
        ))}
        {filtered.length === 0 && <p className="text-center text-slate-500 py-8">No restaurants found.</p>}
      </div>

      {/* Add Restaurant Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl w-full max-w-2xl shadow-xl overflow-hidden flex flex-col max-h-[90vh]">
            <div className="flex justify-between items-center p-4 border-b border-slate-100 dark:border-slate-800">
              <h3 className="font-bold text-lg">Add New Restaurant</h3>
              <button onClick={() => setShowModal(false)} className="p-1 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg">
                <X className="w-5 h-5 text-slate-500" />
              </button>
            </div>

            <div className="overflow-y-auto p-6">
              <form id="add-restaurant-form" onSubmit={handleAddRestaurant} className="space-y-6">
                <div>
                  <h4 className="font-semibold text-primary mb-3 text-sm uppercase tracking-wider">Owner Details</h4>
                  <div className="grid md:grid-cols-2 gap-4">
                    <Input placeholder="Owner Name" required value={form.ownerName} onChange={(e) => setForm({ ...form, ownerName: e.target.value })} />
                    <Input type="email" placeholder="Owner Email" required value={form.ownerEmail} onChange={(e) => setForm({ ...form, ownerEmail: e.target.value })} />
                    <Input type="password" placeholder="Owner Password" required value={form.ownerPassword} onChange={(e) => setForm({ ...form, ownerPassword: e.target.value })} />
                    <Input placeholder="Owner Phone" required value={form.ownerPhone} onChange={(e) => setForm({ ...form, ownerPhone: e.target.value })} />
                  </div>
                </div>

                <div className="border-t border-slate-100 dark:border-slate-800 pt-6">
                  <h4 className="font-semibold text-primary mb-3 text-sm uppercase tracking-wider">Restaurant Details</h4>
                  <div className="grid md:grid-cols-2 gap-4">
                    <Input placeholder="Restaurant Name" required value={form.restaurantName} onChange={(e) => setForm({ ...form, restaurantName: e.target.value })} />

                    <select required value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className={selectClass}>
                      {CATEGORIES.map((cat) => <option key={cat} value={cat}>{cat}</option>)}
                    </select>

                    <div className="md:col-span-2 space-y-2">
                      <Input placeholder="Cuisine (comma separated)" required value={form.cuisine} onChange={(e) => setForm({ ...form, cuisine: e.target.value })} />
                      <div className="flex flex-wrap gap-1.5">
                        {CATEGORIES.slice(0, 8).map((c) => {
                          const active = form.cuisine.split(',').map((x) => x.trim()).includes(c);
                          return (
                            <button
                              key={c}
                              type="button"
                              onClick={() => toggleCuisine(c, form.cuisine, (val) => setForm({ ...form, cuisine: val }))}
                              className={`px-2.5 py-1 rounded-full text-xs font-medium transition-colors ${
                                active ? 'bg-primary text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-primary/10'
                              }`}
                            >
                              {c}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <Input placeholder="Street Address" required value={form.address.street} onChange={(e) => setForm({ ...form, address: { ...form.address, street: e.target.value } })} />

                    <select required value={form.address.city} onChange={(e) => setForm({ ...form, address: { ...form.address, city: e.target.value } })} className={selectClass}>
                      {CITIES.map((city) => <option key={city} value={city}>{city}</option>)}
                    </select>
                    <Input placeholder="Image / Logo URL (optional)" className="md:col-span-2" value={form.logo} onChange={(e) => setForm({ ...form, logo: e.target.value })} />
                  </div>
                </div>
              </form>
            </div>

            <div className="p-4 border-t border-slate-100 dark:border-slate-800 flex justify-end gap-3 bg-slate-50 dark:bg-slate-900/50">
              <Button type="button" variant="outline" onClick={() => setShowModal(false)}>Cancel</Button>
              <Button type="submit" form="add-restaurant-form" disabled={loading}>
                {loading ? 'Creating...' : 'Create Restaurant'}
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Restaurant Modal */}
      {editingRest && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl w-full max-w-xl shadow-xl overflow-hidden flex flex-col max-h-[90vh]">
            <div className="flex justify-between items-center p-4 border-b border-slate-100 dark:border-slate-800">
              <h3 className="font-bold text-lg">Edit Restaurant</h3>
              <button onClick={() => setEditingRest(null)} className="p-1 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg">
                <X className="w-5 h-5 text-slate-500" />
              </button>
            </div>
            <form id="edit-restaurant-form" onSubmit={handleUpdateRestaurant} className="overflow-y-auto p-6 space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <Input placeholder="Restaurant Name" required value={editRestForm.name} onChange={(e) => setEditRestForm({ ...editRestForm, name: e.target.value })} />
                <select value={editRestForm.category} onChange={(e) => setEditRestForm({ ...editRestForm, category: e.target.value })} className={selectClass}>
                  {CATEGORIES.map((cat) => <option key={cat} value={cat}>{cat}</option>)}
                </select>
                <div className="md:col-span-2 space-y-2">
                  <Input placeholder="Cuisine (comma separated)" required value={editRestForm.cuisine} onChange={(e) => setEditRestForm({ ...editRestForm, cuisine: e.target.value })} />
                  <div className="flex flex-wrap gap-1.5">
                    {CATEGORIES.slice(0, 8).map((c) => {
                      const active = editRestForm.cuisine.split(',').map((x) => x.trim()).includes(c);
                      return (
                        <button
                          key={c}
                          type="button"
                          onClick={() => toggleCuisine(c, editRestForm.cuisine, (val) => setEditRestForm({ ...editRestForm, cuisine: val }))}
                          className={`px-2.5 py-1 rounded-full text-xs font-medium transition-colors ${
                            active ? 'bg-primary text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-primary/10'
                          }`}
                        >
                          {c}
                        </button>
                      );
                    })}
                  </div>
                </div>
                <Input placeholder="Street Address" value={editRestForm.street} onChange={(e) => setEditRestForm({ ...editRestForm, street: e.target.value })} />
                <select value={editRestForm.city} onChange={(e) => setEditRestForm({ ...editRestForm, city: e.target.value })} className={selectClass}>
                  {CITIES.map((city) => <option key={city} value={city}>{city}</option>)}
                </select>
                <Input placeholder="Delivery Time (e.g. 30-40 min)" value={editRestForm.deliveryTime} onChange={(e) => setEditRestForm({ ...editRestForm, deliveryTime: e.target.value })} />
                <Input placeholder="Image / Logo URL (optional)" value={editRestForm.logo} onChange={(e) => setEditRestForm({ ...editRestForm, logo: e.target.value })} />
              </div>
            </form>
            <div className="p-4 border-t border-slate-100 dark:border-slate-800 flex justify-end gap-3 bg-slate-50 dark:bg-slate-900/50">
              <Button type="button" variant="outline" onClick={() => setEditingRest(null)}>Cancel</Button>
              <Button type="submit" form="edit-restaurant-form" disabled={loading}>
                {loading ? 'Saving...' : 'Save Changes'}
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Restaurant Food Items Modal */}
      {selectedRest && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl w-full max-w-3xl shadow-xl overflow-hidden flex flex-col max-h-[90vh]">
            <div className="flex justify-between items-center p-4 border-b border-slate-100 dark:border-slate-800">
              <div>
                <h3 className="font-bold text-lg">{selectedRest.name} — Menu Items</h3>
                <p className="text-xs text-text-muted">{foods.length} items</p>
              </div>
              <button onClick={() => setSelectedRest(null)} className="p-1 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg">
                <X className="w-5 h-5 text-slate-500" />
              </button>
            </div>

            <div className="overflow-y-auto p-6 space-y-4">
              {editingFoodId && (
                <form onSubmit={handleUpdateFood} className="p-4 rounded-xl bg-primary/5 border border-primary/20 grid sm:grid-cols-2 gap-3 mb-4">
                  <div className="sm:col-span-2 flex justify-between items-center">
                    <h4 className="font-semibold text-sm text-primary">Edit Food Item</h4>
                    <button type="button" onClick={() => setEditingFoodId(null)} className="text-xs text-text-muted hover:text-danger">Cancel</button>
                  </div>
                  <Input placeholder="Food Name" required value={foodForm.name} onChange={(e) => setFoodForm({ ...foodForm, name: e.target.value })} />
                  <Input placeholder="Price" type="number" required value={foodForm.price} onChange={(e) => setFoodForm({ ...foodForm, price: e.target.value })} />
                  <Input placeholder="Description" className="sm:col-span-2" value={foodForm.description} onChange={(e) => setFoodForm({ ...foodForm, description: e.target.value })} />
                  <select value={foodForm.category} onChange={(e) => setFoodForm({ ...foodForm, category: e.target.value })} className={selectClass}>
                    {CATEGORIES.map((cat) => <option key={cat} value={cat}>{cat}</option>)}
                  </select>
                  <label className="flex items-center gap-2 text-sm">
                    <input type="checkbox" checked={foodForm.isVeg} onChange={(e) => setFoodForm({ ...foodForm, isVeg: e.target.checked })} />
                    Vegetarian
                  </label>
                  <Input placeholder="Image URL" value={foodForm.image} onChange={(e) => setFoodForm({ ...foodForm, image: e.target.value })} />
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => setFoodImageFile(e.target.files?.[0] || null)}
                    className="text-sm file:mr-3 file:py-2 file:px-3 file:rounded-lg file:border-0 file:bg-primary/10 file:text-primary"
                  />
                  <Button type="submit" className="sm:col-span-2">Update Food Item</Button>
                </form>
              )}

              {foodsLoading ? (
                <p className="text-center text-text-muted py-8">Loading food items...</p>
              ) : foods.length === 0 ? (
                <p className="text-center text-text-muted py-8">No food items found for this restaurant.</p>
              ) : (
                <div className="grid sm:grid-cols-2 gap-3">
                  {foods.map((item) => (
                    <div key={item._id} className="flex items-center gap-3 p-3 rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40">
                      <img
                        src={item.image || FALLBACK_FOOD_IMG}
                        alt={item.name}
                        onError={(e) => { e.target.onerror = null; e.target.src = FALLBACK_FOOD_IMG; }}
                        className="w-16 h-16 rounded-xl object-cover shrink-0"
                      />
                      <div className="flex-1 min-w-0">
                        <h5 className="font-semibold text-sm truncate">{item.name}</h5>
                        <p className="text-xs text-text-muted truncate">{item.category} • {item.isVeg ? 'Veg' : 'Non-Veg'}</p>
                        <p className="text-primary font-bold text-sm">{formatPrice(item.price)}</p>
                      </div>
                      <div className="flex gap-1 shrink-0">
                        <button type="button" onClick={() => startEditFood(item)} className="p-2 rounded-lg text-accent hover:bg-accent/10" title="Edit Food">
                          <Edit className="w-4 h-4" />
                        </button>
                        <button type="button" onClick={() => handleDeleteFood(item._id)} className="p-2 rounded-lg text-danger hover:bg-danger/10" title="Delete Food">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
