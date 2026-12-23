import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useDispatch, useSelector } from 'react-redux';
import {
  LayoutDashboard, UtensilsCrossed, ShoppingBag, Users, Settings,
  Menu, X, Bell, Moon, Sun, LogOut, ChevronLeft, Truck, BarChart3,
  Heart, Search, Home, Package, MapPin, Star,
} from 'lucide-react';
import { logout } from '@/store/slices/authSlice';
import { useThemeToggle } from '@/hooks/useTheme';
import { cn } from '@/lib/utils';

const iconMap = {
  LayoutDashboard, UtensilsCrossed, ShoppingBag, Users, Settings,
  Truck, BarChart3, Heart, Search, Home, Package, MapPin, Star,
};

export default function DashboardLayout({ children, navItems, title }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const { darkMode, toggle } = useThemeToggle();

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-background dark:bg-dark-bg flex">
      {/* Sidebar */}
      <motion.aside
        className={cn(
          'fixed lg:sticky top-0 h-screen z-40 glass border-r border-white/20 flex flex-col transition-all duration-300',
          collapsed ? 'w-20' : 'w-64',
          sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        )}
      >
        <div className="p-4 flex items-center justify-between border-b border-white/10">
          {!collapsed && (
            <Link to="/" className="font-poppins font-bold text-xl gradient-text">
              FoodiHub
            </Link>
          )}
          <button onClick={() => setCollapsed(!collapsed)} className="hidden lg:block p-1 rounded-lg hover:bg-primary/10">
            <ChevronLeft className={cn('w-5 h-5 transition-transform', collapsed && 'rotate-180')} />
          </button>
        </div>

        <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = iconMap[item.icon] || LayoutDashboard;
            const active = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                onClick={() => setSidebarOpen(false)}
                className={cn('sidebar-link', active && 'active')}
              >
                <Icon className="w-5 h-5 shrink-0" />
                {!collapsed && <span>{item.label}</span>}
              </Link>
            );
          })}
        </nav>

        <div className="p-3 border-t border-white/10">
          <button onClick={handleLogout} className="sidebar-link w-full text-danger hover:bg-danger/10 hover:text-danger">
            <LogOut className="w-5 h-5" />
            {!collapsed && <span>Logout</span>}
          </button>
        </div>
      </motion.aside>

      {/* Overlay */}
      <AnimatePresence>
        {sidebarOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 z-30 lg:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}
      </AnimatePresence>

      {/* Main */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-20 glass border-b border-white/10 px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button onClick={() => setSidebarOpen(true)} className="lg:hidden p-2 rounded-xl hover:bg-primary/10">
              <Menu className="w-5 h-5" />
            </button>
            <h1 className="font-poppins font-semibold text-lg">{title}</h1>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={toggle} className="p-2 rounded-xl hover:bg-primary/10 transition-colors">
              {darkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </button>
            <button className="p-2 rounded-xl hover:bg-primary/10 relative">
              <Bell className="w-5 h-5" />
              <span className="absolute top-1 right-1 w-2 h-2 bg-primary rounded-full" />
            </button>
            <div className="relative">
              <button 
                onClick={() => setProfileMenuOpen(!profileMenuOpen)}
                className="flex items-center gap-2 ml-2 pl-2 border-l border-slate-200 dark:border-slate-700 hover:opacity-80 transition-opacity text-left"
              >
                <div className="w-8 h-8 rounded-full bg-gradient-primary flex items-center justify-center text-white text-sm font-bold">
                  {user?.name?.charAt(0)}
                </div>
                {!collapsed && (
                  <div className="hidden sm:block">
                    <p className="text-sm font-medium">{user?.name}</p>
                    <p className="text-xs text-text-muted capitalize">{user?.role}</p>
                  </div>
                )}
              </button>

              <AnimatePresence>
                {profileMenuOpen && (
                  <>
                    <div className="fixed inset-0 z-40" onClick={() => setProfileMenuOpen(false)} />
                    <motion.div 
                      initial={{ opacity: 0, y: 10, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 10, scale: 0.95 }}
                      className="absolute right-0 mt-3 w-56 bg-white dark:bg-slate-800 rounded-xl shadow-xl border border-slate-100 dark:border-slate-700 overflow-hidden z-50"
                    >
                      <div className="p-4 border-b border-slate-100 dark:border-slate-700">
                        <p className="font-semibold text-sm truncate">{user?.name}</p>
                        <p className="text-xs text-text-muted truncate mt-0.5">{user?.email}</p>
                      </div>
                      <div className="p-2">
                        {user?.role === 'customer' && (
                          <Link to="/customer/profile" onClick={() => setProfileMenuOpen(false)} className="flex items-center gap-2 w-full p-2 text-sm rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors">
                            <Users className="w-4 h-4" />
                            My Profile
                          </Link>
                        )}
                        <button onClick={() => { setProfileMenuOpen(false); handleLogout(); }} className="flex items-center gap-2 w-full p-2 text-sm text-danger rounded-lg hover:bg-danger/10 transition-colors mt-1">
                          <LogOut className="w-4 h-4" />
                          Logout
                        </button>
                      </div>
                    </motion.div>
                  </>
                )}
              </AnimatePresence>
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 md:p-6 overflow-auto">
          {children}
        </main>
      </div>
    </div>
  );
}

export const customerNav = [
  { path: '/customer', label: 'Home', icon: 'Home' },
  { path: '/customer/restaurants', label: 'Restaurants', icon: 'UtensilsCrossed' },
  { path: '/customer/search', label: 'Search', icon: 'Search' },
  { path: '/customer/cart', label: 'Cart', icon: 'ShoppingBag' },
  { path: '/customer/orders', label: 'Orders', icon: 'Package' },
  { path: '/customer/profile', label: 'Profile', icon: 'Users' },
];

export const restaurantNav = [
  { path: '/restaurant', label: 'Overview', icon: 'LayoutDashboard' },
  { path: '/restaurant/analytics', label: 'Analytics', icon: 'BarChart3' },
  { path: '/restaurant/orders', label: 'Orders', icon: 'ShoppingBag' },
  { path: '/restaurant/menu', label: 'Menu', icon: 'UtensilsCrossed' },
  { path: '/restaurant/customers', label: 'Customers', icon: 'Users' },
  { path: '/restaurant/revenue', label: 'Revenue', icon: 'BarChart3' },
  { path: '/restaurant/settings', label: 'Settings', icon: 'Settings' },
];

export const deliveryNav = [
  { path: '/delivery', label: 'Dashboard', icon: 'LayoutDashboard' },
  { path: '/delivery/orders', label: 'Deliveries', icon: 'Package' },
  { path: '/delivery/tracking', label: 'Tracking', icon: 'MapPin' },
  { path: '/delivery/earnings', label: 'Earnings', icon: 'BarChart3' },
  { path: '/delivery/history', label: 'History', icon: 'Truck' },
];

export const adminNav = [
  { path: '/admin', label: 'Dashboard', icon: 'LayoutDashboard' },
  { path: '/admin/users', label: 'Users', icon: 'Users' },
  { path: '/admin/restaurants', label: 'Restaurants', icon: 'UtensilsCrossed' },
  { path: '/admin/delivery', label: 'Delivery Partners', icon: 'Truck' },
  { path: '/admin/orders', label: 'Orders', icon: 'ShoppingBag' },
  { path: '/admin/revenue', label: 'Revenue', icon: 'BarChart3' },
  { path: '/admin/reports', label: 'Reports', icon: 'BarChart3' },
  { path: '/admin/settings', label: 'Settings', icon: 'Settings' },
];
