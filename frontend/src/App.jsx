import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { ProtectedRoute, PublicRoute } from '@/components/auth/ProtectedRoute';
import { useThemeInit } from '@/hooks/useTheme';

import LandingPage from '@/pages/LandingPage';
import LoginPage from '@/pages/auth/LoginPage';
import ForgotPasswordPage from '@/pages/auth/ForgotPasswordPage';
import ResetPasswordPage from '@/pages/auth/ResetPasswordPage';

import CustomerHome from '@/pages/customer/CustomerHome';
import RestaurantsPage from '@/pages/customer/RestaurantsPage';
import RestaurantDetailPage from '@/pages/customer/RestaurantDetailPage';
import SearchPage from '@/pages/customer/SearchPage';
import CartPage from '@/pages/customer/CartPage';
import CheckoutPage from '@/pages/customer/CheckoutPage';
import OrdersPage from '@/pages/customer/OrdersPage';
import OrderTrackingPage from '@/pages/customer/OrderTrackingPage';
import WishlistPage from '@/pages/customer/WishlistPage';
import ProfilePage from '@/pages/customer/ProfilePage';

import RestaurantDashboard from '@/pages/restaurant/RestaurantDashboard';
import AnalyticsPage from '@/pages/restaurant/AnalyticsPage';
import RestaurantOrdersPage from '@/pages/restaurant/RestaurantOrdersPage';
import MenuManagementPage from '@/pages/restaurant/MenuManagementPage';
import RestaurantCustomersPage from '@/pages/restaurant/CustomersPage';
import RevenuePage from '@/pages/restaurant/RevenuePage';
import RestaurantSettingsPage from '@/pages/restaurant/SettingsPage';

import DeliveryDashboard from '@/pages/delivery/DeliveryDashboard';
import DeliveryOrdersPage from '@/pages/delivery/DeliveryOrdersPage';
import TrackingPage from '@/pages/delivery/TrackingPage';
import EarningsPage from '@/pages/delivery/EarningsPage';
import HistoryPage from '@/pages/delivery/HistoryPage';

import AdminDashboard from '@/pages/admin/AdminDashboard';
import AdminUsersPage from '@/pages/admin/AdminUsersPage';
import AdminRestaurantsPage from '@/pages/admin/AdminRestaurantsPage';
import AdminDeliveryPage from '@/pages/admin/AdminDeliveryPage';
import AdminOrdersPage from '@/pages/admin/AdminOrdersPage';
import AdminRevenuePage from '@/pages/admin/AdminRevenuePage';
import AdminReportsPage from '@/pages/admin/AdminReportsPage';
import AdminSettingsPage from '@/pages/admin/AdminSettingsPage';

function AppRoutes() {
  useThemeInit();

  return (
    <>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<PublicRoute><LoginPage /></PublicRoute>} />
        <Route path="/register" element={<PublicRoute><LoginPage /></PublicRoute>} />
        <Route path="/forgot-password" element={<PublicRoute><ForgotPasswordPage /></PublicRoute>} />
        <Route path="/reset-password/:token" element={<PublicRoute><ResetPasswordPage /></PublicRoute>} />

        {/* Customer Routes */}
        <Route path="/customer" element={<ProtectedRoute roles={['customer']}><CustomerHome /></ProtectedRoute>} />
        <Route path="/customer/restaurants" element={<ProtectedRoute roles={['customer']}><RestaurantsPage /></ProtectedRoute>} />
        <Route path="/customer/restaurants/:id" element={<ProtectedRoute roles={['customer']}><RestaurantDetailPage /></ProtectedRoute>} />
        <Route path="/customer/search" element={<ProtectedRoute roles={['customer']}><SearchPage /></ProtectedRoute>} />
        <Route path="/customer/cart" element={<ProtectedRoute roles={['customer']}><CartPage /></ProtectedRoute>} />
        <Route path="/customer/checkout" element={<ProtectedRoute roles={['customer']}><CheckoutPage /></ProtectedRoute>} />
        <Route path="/customer/orders" element={<ProtectedRoute roles={['customer']}><OrdersPage /></ProtectedRoute>} />
        <Route path="/customer/orders/:id/track" element={<ProtectedRoute roles={['customer']}><OrderTrackingPage /></ProtectedRoute>} />
        <Route path="/customer/wishlist" element={<ProtectedRoute roles={['customer']}><WishlistPage /></ProtectedRoute>} />
        <Route path="/customer/profile" element={<ProtectedRoute roles={['customer']}><ProfilePage /></ProtectedRoute>} />

        {/* Restaurant Routes */}
        <Route path="/restaurant" element={<ProtectedRoute roles={['restaurant']}><RestaurantDashboard /></ProtectedRoute>} />
        <Route path="/restaurant/analytics" element={<ProtectedRoute roles={['restaurant']}><AnalyticsPage /></ProtectedRoute>} />
        <Route path="/restaurant/orders" element={<ProtectedRoute roles={['restaurant']}><RestaurantOrdersPage /></ProtectedRoute>} />
        <Route path="/restaurant/menu" element={<ProtectedRoute roles={['restaurant']}><MenuManagementPage /></ProtectedRoute>} />
        <Route path="/restaurant/customers" element={<ProtectedRoute roles={['restaurant']}><RestaurantCustomersPage /></ProtectedRoute>} />
        <Route path="/restaurant/revenue" element={<ProtectedRoute roles={['restaurant']}><RevenuePage /></ProtectedRoute>} />
        <Route path="/restaurant/settings" element={<ProtectedRoute roles={['restaurant']}><RestaurantSettingsPage /></ProtectedRoute>} />

        {/* Delivery Routes */}
        <Route path="/delivery" element={<ProtectedRoute roles={['delivery']}><DeliveryDashboard /></ProtectedRoute>} />
        <Route path="/delivery/orders" element={<ProtectedRoute roles={['delivery']}><DeliveryOrdersPage /></ProtectedRoute>} />
        <Route path="/delivery/tracking" element={<ProtectedRoute roles={['delivery']}><TrackingPage /></ProtectedRoute>} />
        <Route path="/delivery/earnings" element={<ProtectedRoute roles={['delivery']}><EarningsPage /></ProtectedRoute>} />
        <Route path="/delivery/history" element={<ProtectedRoute roles={['delivery']}><HistoryPage /></ProtectedRoute>} />

        {/* Admin Routes */}
        <Route path="/admin" element={<ProtectedRoute roles={['admin']}><AdminDashboard /></ProtectedRoute>} />
        <Route path="/admin/users" element={<ProtectedRoute roles={['admin']}><AdminUsersPage /></ProtectedRoute>} />
        <Route path="/admin/restaurants" element={<ProtectedRoute roles={['admin']}><AdminRestaurantsPage /></ProtectedRoute>} />
        <Route path="/admin/delivery" element={<ProtectedRoute roles={['admin']}><AdminDeliveryPage /></ProtectedRoute>} />
        <Route path="/admin/orders" element={<ProtectedRoute roles={['admin']}><AdminOrdersPage /></ProtectedRoute>} />
        <Route path="/admin/revenue" element={<ProtectedRoute roles={['admin']}><AdminRevenuePage /></ProtectedRoute>} />
        <Route path="/admin/reports" element={<ProtectedRoute roles={['admin']}><AdminReportsPage /></ProtectedRoute>} />
        <Route path="/admin/settings" element={<ProtectedRoute roles={['admin']}><AdminSettingsPage /></ProtectedRoute>} />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 3000,
          style: { borderRadius: '12px', background: '#1E293B', color: '#fff' },
        }}
      />
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  );
}

