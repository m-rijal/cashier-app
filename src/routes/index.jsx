import { Routes, Route, Navigate } from 'react-router-dom';
import ProtectedRoute from '../components/ProtectedRoute';
import AdminLayout from '../layouts/AdminLayout';

// Lazy loading or direct imports - direct for simplicity
import Login from '../pages/Login';
import Dashboard from '../pages/Dashboard';
import Products from '../pages/Products';
import Categories from '../pages/Categories';
import Cashier from '../pages/Cashier';
import Transactions from '../pages/Transactions';
import Users from '../pages/Users';

const AppRoutes = () => {
    return (
        <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/unauthorized" element={<div className="p-8 text-center text-red-500">Unauthorized Access.</div>} />

            <Route path="/" element={
                <ProtectedRoute allowedRoles={['admin', 'cashier']}>
                    <AdminLayout />
                </ProtectedRoute>
            }>
                <Route index element={<Navigate to="/dashboard" replace />} />

                <Route path="dashboard" element={
                    <ProtectedRoute allowedRoles={['admin']}>
                        <Dashboard />
                    </ProtectedRoute>
                } />

                <Route path="products" element={
                    <ProtectedRoute allowedRoles={['admin']}>
                        <Products />
                    </ProtectedRoute>
                } />

                <Route path="categories" element={
                    <ProtectedRoute allowedRoles={['admin']}>
                        <Categories />
                    </ProtectedRoute>
                } />

                <Route path="users" element={
                    <ProtectedRoute allowedRoles={['admin']}>
                        <Users />
                    </ProtectedRoute>
                } />

                {/* Cashier and Admin can both access POS and their own transactions theoretically, but mainly Cashier for POS */}
                <Route path="pos" element={
                    <ProtectedRoute allowedRoles={['admin', 'cashier']}>
                        <Cashier />
                    </ProtectedRoute>
                } />

                <Route path="transactions" element={
                    <ProtectedRoute allowedRoles={['admin', 'cashier']}>
                        <Transactions />
                    </ProtectedRoute>
                } />
            </Route>

            <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
    );
};

export default AppRoutes;
