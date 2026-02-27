import { LogOut, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';

const Header = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        toast.success('Logged out successfully');
        navigate('/login');
    };

    return (
        <header className="h-16 bg-white border-b flex items-center justify-between px-6 shadow-sm z-10">
            <div className="flex items-center">
                {/* Can add search bar or breadcrumbs here */}
            </div>
            <div className="flex items-center gap-4">
                <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-full bg-primary-100 flex items-center justify-center text-primary-700">
                        <User size={18} />
                    </div>
                    <div className="flex flex-col">
                        <span className="text-sm font-medium text-gray-900 leading-tight">{user?.name}</span>
                        <span className="text-xs text-gray-500 capitalize leading-tight">{user?.role}</span>
                    </div>
                </div>
                <div className="w-px h-6 bg-gray-200" />
                <button
                    onClick={handleLogout}
                    className="text-gray-500 hover:text-red-600 transition-colors p-1"
                    title="Logout"
                >
                    <LogOut size={20} />
                </button>
            </div>
        </header>
    );
};

export default Header;
