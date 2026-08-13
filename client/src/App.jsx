import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import ProductsPage from './pages/ProductsPage';
import ProductDetailsPage from './pages/ProductDetailsPage';
import CartPage from './pages/CartPage';
import MyPlantsPage from './pages/MyPlantsPage';
import PlantDoctorPage from './pages/PlantDoctorPage';
import AddProductPage from './pages/AddProductPage';
import EditProductPage from './pages/EditProductPage';
import ManageProductsPage from './pages/ManageProductsPage';
import MyOrdersPage from './pages/MyOrdersPage';
import SupplierOrdersPage from './pages/SupplierOrdersPage';
import AdminSuppliersPage from './pages/AdminSuppliersPage';
import AdminStatsPage from './pages/AdminStatsPage';

function App() {
  return (
    <Router>
      <div dir="rtl">
        <Navbar />
        <Routes>
          {/* נתיבים פתוחים */}
          <Route path="/" element={<Navigate to="/products" replace />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />

          {/* חנות - כל משתמש מחובר */}
          <Route path="/products" element={
            <ProtectedRoute><ProductsPage /></ProtectedRoute>
          } />
          <Route path="/products/:id" element={
            <ProtectedRoute><ProductDetailsPage /></ProtectedRoute>
          } />

          {/* לקוח בלבד: עגלה ויומן צמחים */}
          <Route path="/cart" element={
            <ProtectedRoute allowedRoles={['client']}><CartPage /></ProtectedRoute>
          } />
          <Route path="/my-plants" element={
            <ProtectedRoute allowedRoles={['client']}><MyPlantsPage /></ProtectedRoute>
          } />
          <Route path="/my-orders" element={
            <ProtectedRoute allowedRoles={['client']}><MyOrdersPage /></ProtectedRoute>
          } />
          <Route path="/plant-doctor" element={
            <ProtectedRoute allowedRoles={['client']}><PlantDoctorPage /></ProtectedRoute>
          } />

          {/* ספק ומנהל: ניהול מוצרים */}
          <Route path="/my-products" element={
            <ProtectedRoute allowedRoles={['supplier', 'admin']}><ManageProductsPage /></ProtectedRoute>
          } />
          <Route path="/add-product" element={
            <ProtectedRoute allowedRoles={['supplier', 'admin']}><AddProductPage /></ProtectedRoute>
          } />
          <Route path="/products/:id/edit" element={
            <ProtectedRoute allowedRoles={['supplier', 'admin']}><EditProductPage /></ProtectedRoute>
          } />
          <Route path="/supplier-orders" element={
            <ProtectedRoute allowedRoles={['supplier', 'admin']}><SupplierOrdersPage /></ProtectedRoute>
          } />

          {/* מנהל בלבד */}
          <Route path="/admin/suppliers" element={
            <ProtectedRoute allowedRoles={['admin']}><AdminSuppliersPage /></ProtectedRoute>
          } />
          <Route path="/admin/stats" element={
            <ProtectedRoute allowedRoles={['admin']}><AdminStatsPage /></ProtectedRoute>
          } />

          {/* ברירת מחדל */}
          <Route path="*" element={<Navigate to="/products" replace />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
