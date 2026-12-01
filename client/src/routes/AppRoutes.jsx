import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';

// Layouts
import PublicLayout from '../layouts/PublicLayout';
import CustomerLayout from '../layouts/CustomerLayout';
import SellerLayout from '../layouts/SellerLayout';
import AdminLayout from '../layouts/AdminLayout';

// Protected Route Guard
import ProtectedRoute from './ProtectedRoute';

// Public Pages
import Home from '../pages/public/Home';
import Products from '../pages/public/Products';
import ProductDetail from '../pages/public/ProductDetail';
import Login from '../pages/public/Login';
import Register from '../pages/public/Register';
import About from '../pages/public/About';
import Unauthorized from '../pages/public/Unauthorized';
import NotFound from '../pages/public/NotFound';

// Role Dashboards & Pages
import CustomerDashboard from '../pages/customer/CustomerDashboard';
import CustomerProfile from '../pages/customer/CustomerProfile';
import MyReviews from '../pages/customer/MyReviews';
import SellerDashboard from '../pages/seller/SellerDashboard';
import SellerProfile from '../pages/seller/SellerProfile';
import SellerProducts from '../pages/seller/SellerProducts';
import SellerCredibility from '../pages/seller/SellerCredibility';
import ProductReviews from '../pages/seller/ProductReviews';
import SellerDisputes from '../pages/seller/SellerDisputes';
import AdminDashboard from '../pages/admin/AdminDashboard';
import ModerationQueue from '../pages/admin/ModerationQueue';
import ManageUsers from '../pages/admin/ManageUsers';
import ManageProducts from '../pages/admin/ManageProducts';
import SellerApprovals from '../pages/admin/SellerApprovals';
import AdminAnalytics from '../pages/admin/AdminAnalytics';
import ModelPerformance from '../pages/admin/ModelPerformance';
import AuditLogs from '../pages/admin/AuditLogs';
import SellerAnalytics from '../pages/seller/SellerAnalytics';

const AppRoutes = () => {
  return (
    <Routes>
      {/* Public Pages */}
      <Route element={<PublicLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/products" element={<Products />} />
        <Route path="/products/:id" element={<ProductDetail />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/about" element={<About />} />
        <Route path="/unauthorized" element={<Unauthorized />} />
      </Route>

      {/* Customer Workspace */}
      <Route element={<ProtectedRoute allowedRoles={['customer', 'admin']} />}>
        <Route element={<CustomerLayout />}>
          <Route path="/customer/dashboard" element={<CustomerDashboard />} />
          <Route path="/customer/profile" element={<CustomerProfile />} />
          <Route path="/customer/my-reviews" element={<MyReviews />} />
        </Route>
      </Route>

      {/* Seller Workspace */}
      <Route element={<ProtectedRoute allowedRoles={['seller', 'admin']} />}>
        <Route element={<SellerLayout />}>
          <Route path="/seller/dashboard" element={<SellerDashboard />} />
          <Route path="/seller/profile" element={<SellerProfile />} />
          <Route path="/seller/products" element={<SellerProducts />} />
          <Route path="/seller/reviews" element={<ProductReviews />} />
          <Route path="/seller/analytics" element={<SellerAnalytics />} />
          <Route path="/seller/credibility" element={<SellerCredibility />} />
          <Route path="/seller/disputes" element={<SellerDisputes />} />
        </Route>
      </Route>

      {/* Admin Command Center */}
      <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
        <Route element={<AdminLayout />}>
          <Route path="/admin/dashboard" element={<AdminDashboard />} />
          <Route path="/admin/moderation" element={<ModerationQueue />} />
          <Route path="/admin/users" element={<ManageUsers />} />
          <Route path="/admin/sellers" element={<SellerApprovals />} />
          <Route path="/admin/products" element={<ManageProducts />} />
          <Route path="/admin/model-registry" element={<ModelPerformance />} />
          <Route path="/admin/analytics" element={<AdminAnalytics />} />
          <Route path="/admin/audit-logs" element={<AuditLogs />} />
        </Route>
      </Route>

      {/* 404 Route */}
      <Route path="*" element={<PublicLayout />}>
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
};

export default AppRoutes;
