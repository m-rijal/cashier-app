import { useState, useEffect, useMemo } from 'react';
import { db } from '../services/db';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { CreditCard, Package, TrendingUp, Users } from 'lucide-react';

const Dashboard = () => {
    const [loading, setLoading] = useState(true);
    const [metrics, setMetrics] = useState({
        totalRevenue: 0,
        totalTransactions: 0,
        productsCount: 0,
        usersCount: 0
    });
    const [chartData, setChartData] = useState([]);

    useEffect(() => {
        fetchDashboardData();
    }, []);

    const fetchDashboardData = async () => {
        try {
            const [txs, prods, usrs] = await Promise.all([
                db.get('transactions'),
                db.get('products'),
                db.get('users')
            ]);

            const transactions = txs || [];

            const totalRev = transactions.reduce((acc, curr) => acc + curr.total, 0);

            setMetrics({
                totalRevenue: totalRev,
                totalTransactions: transactions.length,
                productsCount: (prods || []).length,
                usersCount: (usrs || []).length
            });

            // Prepare Last 7 days chart data
            const last7Days = Array.from({ length: 7 }, (_, i) => {
                const d = new Date();
                d.setDate(d.getDate() - (6 - i));
                return {
                    date: d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
                    rawDate: d.toDateString(),
                    revenue: 0
                };
            });

            transactions.forEach(tx => {
                const txDate = new Date(tx.createdAt || tx.date).toDateString();
                const found = last7Days.find(day => day.rawDate === txDate);
                if (found) {
                    found.revenue += tx.total;
                }
            });

            setChartData(last7Days);

        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const formatCurrency = (val) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' }).format(val);

    const StatCard = ({ title, value, icon, color }) => (
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center">
            <div className={`w-14 h-14 rounded-xl flex items-center justify-center mr-4 ${color}`}>
                {icon}
            </div>
            <div>
                <p className="text-sm font-medium text-gray-500 mb-1">{title}</p>
                <h3 className="text-2xl font-bold text-gray-900">{value}</h3>
            </div>
        </div>
    );

    if (loading) {
        return (
            <div className="h-full flex items-center justify-center">
                <svg className="animate-spin h-8 w-8 text-primary-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center bg-gradient-to-r from-primary-600 to-primary-500 p-8 rounded-2xl text-white shadow-lg overflow-hidden relative">
                <div className="relative z-10 w-full md:w-2/3">
                    <h1 className="text-4xl font-extrabold mb-2 tracking-tight">Dashboard Summary</h1>
                    <p className="opacity-90 text-lg">Keep track of your business operations and revenue.</p>
                </div>
                <TrendingUp size={140} className="absolute -right-6 -bottom-8 opacity-20 transform -rotate-12" />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard
                    title="Total Revenue"
                    value={formatCurrency(metrics.totalRevenue)}
                    icon={<CreditCard size={28} className="text-emerald-700" />}
                    color="bg-emerald-100"
                />
                <StatCard
                    title="Transactions"
                    value={metrics.totalTransactions.toLocaleString()}
                    icon={<TrendingUp size={28} className="text-blue-700" />}
                    color="bg-blue-100"
                />
                <StatCard
                    title="Total Products"
                    value={metrics.productsCount.toLocaleString()}
                    icon={<Package size={28} className="text-amber-700" />}
                    color="bg-amber-100"
                />
                <StatCard
                    title="Employees / Users"
                    value={metrics.usersCount.toLocaleString()}
                    icon={<Users size={28} className="text-purple-700" />}
                    color="bg-purple-100"
                />
            </div>

            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                <h3 className="text-lg font-bold text-gray-800 mb-6">Revenue - Last 7 Days</h3>
                <div className="h-[350px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={chartData} margin={{ top: 10, right: 10, left: 10, bottom: 0 }}>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
                            <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{ fill: '#6B7280', fontSize: 12 }} dy={10} />
                            <YAxis
                                axisLine={false}
                                tickLine={false}
                                tickFormatter={(val) => `Rp ${val / 1000}k`}
                                tick={{ fill: '#6B7280', fontSize: 12 }}
                                width={80}
                            />
                            <Tooltip
                                cursor={{ fill: '#F3F4F6' }}
                                contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                                formatter={(value) => [formatCurrency(value), 'Revenue']}
                            />
                            <Bar dataKey="revenue" fill="#16a34a" radius={[6, 6, 0, 0]} maxBarSize={60} />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
