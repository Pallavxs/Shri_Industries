import React, { Suspense, lazy, useEffect } from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { Toaster } from 'react-hot-toast';
import { fetchCurrentUser } from './redux/slices/authSlice';
import { fetchSiteContent } from './redux/slices/contentSlice';

import AppErrorBoundary from './components/common/AppErrorBoundary';
import LoadingSpinner from './components/common/LoadingSpinner';
import PublicLayout from './components/layout/PublicLayout';
import ProtectedRoute from './routes/ProtectedRoute';

import Home from './pages/Home';
import Login from './pages/Login';

const About = lazy(() => import('./pages/About'));
const Products = lazy(() => import('./pages/Products'));
const ProductDetails = lazy(() => import('./pages/ProductDetails'));
const Contact = lazy(() => import('./pages/Contact'));
const Distributor = lazy(() => import('./pages/Distributor'));
const PrivacyPolicy = lazy(() => import('./pages/PrivacyPolicy'));
const TermsAndConditions = lazy(() => import('./pages/TermsAndConditions'));
const Register = lazy(() => import('./pages/Register'));
const ForgotPassword = lazy(() => import('./pages/ForgotPassword'));
const ResetPassword = lazy(() => import('./pages/ResetPassword'));
const Profile = lazy(() => import('./pages/Profile'));

const AdminLayout = lazy(() => import('./admin/AdminLayout'));
const Dashboard = lazy(() => import('./admin/Dashboard'));
const ProductsManagement = lazy(() => import('./admin/ProductsManagement'));
const AddProduct = lazy(() => import('./admin/AddProduct'));
const EditProduct = lazy(() => import('./admin/EditProduct'));
const CategoriesManagement = lazy(() => import('./admin/CategoriesManagement'));
const ContactEnquiries = lazy(() => import('./admin/ContactEnquiries'));
const DistributorEnquiries = lazy(() => import('./admin/DistributorEnquiries'));
const UsersManagement = lazy(() => import('./admin/UsersManagement'));
const ContentManagement = lazy(() => import('./admin/ContentManagement'));
const TestimonialsManagement = lazy(() => import('./admin/TestimonialsManagement'));
const FaqManagement = lazy(() => import('./admin/FaqManagement'));
const NewsletterManagement = lazy(() => import('./admin/NewsletterManagement'));
const AdminSettings = lazy(() => import('./admin/AdminSettings'));

export default function App() {
  const dispatch = useDispatch();
  const { pathname, hash } = useLocation();

  useEffect(() => {
    dispatch(fetchCurrentUser());
    dispatch(fetchSiteContent());
  }, [dispatch]);

  useEffect(() => {
    if (!hash) {
      window.scrollTo(0, 0);
    }
  }, [pathname, hash]);

  return (
    <AppErrorBoundary>
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 3500,
          style: {
            borderRadius: '12px',
            background: '#082C59',
            color: '#fff',
            fontSize: '14px',
          },
        }}
      />

      <Suspense fallback={<LoadingSpinner fullScreen text="Loading page..." />}>
        <Routes>
          {/* Public Website (with Navbar & Footer) */}
          <Route element={<PublicLayout />}>
            <Route path="/" element={<Home />} />
            <Route path="/about" element={<About />} />
            <Route path="/categories" element={<Navigate to="/products" replace />} />
            <Route path="/categories/:slug" element={<Products />} />
            <Route path="/products" element={<Products />} />
            <Route path="/products/:slug" element={<ProductDetails />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/distributor" element={<Distributor />} />
            <Route path="/become-a-distributor" element={<Distributor />} />
            <Route path="/privacy-policy" element={<PrivacyPolicy />} />
            <Route path="/terms-and-conditions" element={<TermsAndConditions />} />
            <Route
              path="/profile"
              element={
                <ProtectedRoute>
                  <Profile />
                </ProtectedRoute>
              }
            />
          </Route>

          {/* Standalone Auth Pages (without Navbar & Footer) */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password" element={<ResetPassword />} />

          {/* Separate Admin Dashboard */}
          <Route
            path="/admin"
            element={
              <ProtectedRoute adminOnly>
                <AdminLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<Dashboard />} />
            <Route path="products" element={<ProductsManagement />} />
            <Route path="products/new" element={<AddProduct />} />
            <Route path="products/:id/edit" element={<EditProduct />} />
            <Route path="categories" element={<CategoriesManagement />} />
            <Route path="enquiries/contact" element={<ContactEnquiries />} />
            <Route path="enquiries/distributor" element={<DistributorEnquiries />} />
            <Route path="contacts" element={<ContactEnquiries />} />
            <Route path="distributors" element={<DistributorEnquiries />} />
            <Route path="users" element={<UsersManagement />} />
            <Route path="testimonials" element={<TestimonialsManagement />} />
            <Route path="faqs" element={<FaqManagement />} />
            <Route path="newsletter" element={<NewsletterManagement />} />
            <Route path="content" element={<ContentManagement />} />
            <Route path="settings" element={<AdminSettings />} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
    </AppErrorBoundary>
  );
}
