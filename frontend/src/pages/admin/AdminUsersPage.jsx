import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import api from '@/api/axios';
import DashboardLayout, { adminNav } from '@/layouts/DashboardLayout';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';

export default function AdminUsersPage() {
  const [users, setUsers] = useState([]);
  const [filter, setFilter] = useState('');

  useEffect(() => {
    api.get(`/admin/users${filter ? `?role=${filter}` : ''}`).then(({ data }) => setUsers(data.users));
  }, [filter]);

  const toggleActive = async (id, isActive) => {
    await api.put(`/admin/users/${id}`, { isActive: !isActive });
    toast.success('User updated');
    setUsers(users.map((u) => (u._id === id ? { ...u, isActive: !isActive } : u)));
  };

  return (
    <DashboardLayout navItems={adminNav} title="User Management">
      <div className="flex gap-2 mb-6">
        {['', 'customer', 'restaurant', 'delivery', 'admin'].map((role) => (
          <Button key={role} variant={filter === role ? 'default' : 'outline'} size="sm" onClick={() => setFilter(role)}>
            {role || 'All'}
          </Button>
        ))}
      </div>
      <div className="glass-card overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-slate-200 dark:border-slate-700">
              <th className="text-left p-3">Name</th>
              <th className="text-left p-3">Email</th>
              <th className="text-left p-3">Role</th>
              <th className="text-left p-3">Status</th>
              <th className="text-left p-3">Action</th>
            </tr>
          </thead>
          <tbody>
            {users.map((user) => (
              <tr key={user._id} className="border-b border-slate-100 dark:border-slate-800">
                <td className="p-3 font-medium">{user.name}</td>
                <td className="p-3 text-text-muted">{user.email}</td>
                <td className="p-3"><Badge variant="accent">{user.role}</Badge></td>
                <td className="p-3">
                  <Badge variant={user.isActive ? 'success' : 'danger'}>{user.isActive ? 'Active' : 'Inactive'}</Badge>
                </td>
                <td className="p-3">
                  <Button size="sm" variant="outline" onClick={() => toggleActive(user._id, user.isActive)}>
                    {user.isActive ? 'Deactivate' : 'Activate'}
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </DashboardLayout>
  );
}
