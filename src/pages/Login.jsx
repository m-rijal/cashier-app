import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { db } from '../services/db';
import toast from 'react-hot-toast';

const Login = () => {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const { login, user } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();

    useEffect(() => {
        // Redirect if already logged in
        if (user) {
            if (user.role === 'admin') navigate('/dashboard');
            else navigate('/pos');
        }
        // Initialize default seed data if no users exist
        db.initSeed();
    }, [user, navigate]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!username || !password) {
            toast.error('Please fill in both fields');
            return;
        }
        setLoading(true);
        try {
            const users = await db.get('users');
            const foundUser = users.find(u => u.username === username && u.password === password);

            if (foundUser) {
                login({ id: foundUser.id, name: foundUser.name, role: foundUser.role, username: foundUser.username });
                toast.success(`Welcome back, ${foundUser.name}!`);

                const from = location.state?.from?.pathname;
                if (from) {
                    navigate(from, { replace: true });
                } else {
                    navigate(foundUser.role === 'admin' ? '/dashboard' : '/pos', { replace: true });
                }
            } else {
                toast.error('Invalid username or password');
            }
        } catch (error) {
            toast.error('Login failed');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 flex flex-col justify-center items-center p-4">
            <div className="max-w-md w-full bg-white rounded-2xl shadow-xl p-8 border border-gray-100">
                <div className="text-center mb-8">
                    <h2 className="text-3xl font-extrabold text-gray-900 bg-gradient-to-r from-primary-600 to-primary-500 bg-clip-text text-transparent">
                        POS Pro
                    </h2>
                    <p className="text-gray-500 mt-2 text-sm">Sign in with your admin or cashier account</p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-6">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Username</label>
                        <input
                            type="text"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none transition-all"
                            placeholder="admin or cashier"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
                        <input
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none transition-all"
                            placeholder="password"
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full bg-primary-600 hover:bg-primary-700 text-white font-semibold py-2.5 rounded-lg transition-colors flex justify-center items-center"
                    >
                        {loading ? (
                            <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                            </svg>
                        ) : (
                            'Sign In'
                        )}
                    </button>
                </form>

                <div className="mt-8 bg-gray-50 p-4 rounded-lg text-sm text-gray-600 space-y-2 border">
                    <p className="font-semibold text-gray-800">Demo Accounts:</p>
                    <div className="flex justify-between">
                        <span>Admin:</span> <code className="bg-gray-200 px-1 rounded">admin / password</code>
                    </div>
                    <div className="flex justify-between">
                        <span>Cashier:</span> <code className="bg-gray-200 px-1 rounded">cashier / password</code>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Login;
