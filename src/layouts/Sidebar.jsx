import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Package, Tags, Users, ShoppingCart, Receipt } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const Sidebar = () => {
    const { user } = useAuth();
    const isAdmin = user?.role === 'admin';

    const navItems = [
        ...(isAdmin ? [{ icon: <LayoutDashboard size={20} />, label: 'Dashboard', path: '/dashboard' }] : []),
        ...(isAdmin ? [{ icon: <Package size={20} />, label: 'Products', path: '/products' }] : []),
        ...(isAdmin ? [{ icon: <Tags size={20} />, label: 'Categories', path: '/categories' }] : []),
        { icon: <ShoppingCart size={20} />, label: 'POS / Cashier', path: '/pos' },
        { icon: <Receipt size={20} />, label: 'Transactions', path: '/transactions' },
        ...(isAdmin ? [{ icon: <Users size={20} />, label: 'Users', path: '/users' }] : []),
    ];

    return (
        <div className="w-64 bg-white border-r h-full flex flex-col shadow-sm">
            <div className="h-16 flex items-center px-6 border-b">
                <div className="text-xl font-bold bg-gradient-to-r from-primary-600 to-primary-500 bg-clip-text text-transparent">
                    POS Pro
                </div>
            </div>
            <div className="flex-1 py-4 overflow-y-auto">
                <nav className="px-3 space-y-1">
                    {navItems.map((item) => (
                        <NavLink
                            key={item.path}
                            to={item.path}
                            className={({ isActive }) =>
                                `flex items-center px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${isActive
                                    ? 'bg-primary-50 text-primary-700'
                                    : 'text-gray-700 hover:bg-gray-100'
                                }`
                            }
                        >
                            <div className="mr-3">{item.icon}</div>
                            {item.label}
                        </NavLink>
                    ))}
                </nav>
            </div>
        </div>
    );
};

export default Sidebar;
