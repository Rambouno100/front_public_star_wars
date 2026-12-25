import React, { Suspense, lazy } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { ProtectedRoute } from '../features/auth/components/ProtectedRoute';
import { AdminRoute } from '../features/auth/components/AdminRoute';

// Eager routes (critical public entrypoints)
import LandingPage from '../features/landing/pages/LandingPage';
import CatalogPage from '../features/catalog/pages/CatalogPage';
import LoginPage from '../features/auth/pages/LoginPage';

// Lazy routes (isolates admin, jspdf, html2canvas & secondary user pages from initial bundle)
const AdminLayout           = lazy(() => import('../features/admin/components/AdminLayout'));
const CartPage              = lazy(() => import('../features/cart/pages/CartPage'));
const OrdersPage            = lazy(() => import('../features/orders/pages/OrdersPage'));
const CheckoutPage          = lazy(() => import('../features/checkout/pages/CheckoutPage'));
const OrderConfirmationPage = lazy(() => import('../features/checkout/pages/OrderConfirmationPage'));
const WarrantyPage          = lazy(() => import('../features/warranty/pages/WarrantyPage'));
const ReferralPage          = lazy(() => import('../features/referrals/pages/ReferralPage'));
const TrackingPage          = lazy(() => import('../features/orders/pages/TrackingPage'));

const ProductsAdminPage     = lazy(() => import('../features/admin/pages/ProductsAdminPage'));
const ProductEditPage       = lazy(() => import('../features/admin/pages/ProductEditPage'));
const OrdersAdminPage       = lazy(() => import('../features/admin/pages/OrdersAdminPage'));
const OrderDetailPage       = lazy(() => import('../features/admin/pages/OrderDetailPage'));
const QuotePrintPage        = lazy(() => import('../features/admin/pages/QuotePrintPage'));
const AIAssistantPage       = lazy(() => import('../features/admin/pages/AIAssistantPage'));
const BotIgnoredPage        = lazy(() => import('../features/admin/pages/BotIgnoredPage'));
const PartnersPage          = lazy(() => import('../features/admin/pages/PartnersPage'));
const PartnerDetailPage     = lazy(() => import('../features/admin/pages/PartnerDetailPage'));

const RouteFallback = () => (
  <div style={{ minHeight: '50vh', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--color-muted)', fontSize: 13 }}>
    Cargando…
  </div>
);

export const AppRouter = () => (
  <Suspense fallback={<RouteFallback />}>
    <Routes>
      {/* Public */}
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/registro" element={<Navigate to="/login" replace />} />
      <Route path="/register" element={<Navigate to="/login" replace />} />
      <Route path="/catalogo" element={<CatalogPage />} />
      <Route path="/product/:id" element={<CatalogPage />} />
      <Route path="/order-confirmation" element={<OrderConfirmationPage />} />
      <Route path="/seguimiento/:token" element={<TrackingPage />} />
      <Route path="/garantia" element={<WarrantyPage />} />
      <Route path="/referidos" element={<ReferralPage />} />

      {/* Protected user routes */}
      <Route path="/carrito"      element={<ProtectedRoute><CartPage /></ProtectedRoute>} />
      <Route path="/mis-pedidos"  element={<ProtectedRoute><OrdersPage /></ProtectedRoute>} />
      <Route path="/direccion"    element={<ProtectedRoute><CheckoutPage /></ProtectedRoute>} />

      {/* Admin routes */}
      <Route path="/admin" element={<AdminRoute><AdminLayout /></AdminRoute>}>
        <Route index                      element={<ProductsAdminPage />} />
        <Route path="productos"           element={<ProductsAdminPage />} />
        <Route path="productos/nuevo"     element={<ProductEditPage />} />
        <Route path="productos/:id"       element={<ProductEditPage />} />
        <Route path="ordenes"             element={<OrdersAdminPage />} />
        <Route path="ordenes/:id"         element={<OrderDetailPage />} />
        <Route path="cotizar"             element={<QuotePrintPage />} />
        <Route path="asistente"           element={<AIAssistantPage />} />
        <Route path="clientes"            element={<PartnersPage />} />
        <Route path="clientes/:id"        element={<PartnerDetailPage />} />
        <Route path="bot"                 element={<BotIgnoredPage />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  </Suspense>
);
