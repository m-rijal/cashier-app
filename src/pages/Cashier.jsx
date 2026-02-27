import { useState, useEffect, useMemo } from 'react';
import { db } from '../services/db';
import { useAuth } from '../context/AuthContext';
import { Search, ShoppingCart, Minus, Plus, Trash2, CreditCard } from 'lucide-react';
import toast from 'react-hot-toast';
import Modal from '../components/Modal';

const Cashier = () => {
    const { user } = useAuth();
    const [products, setProducts] = useState([]);
    const [categories, setCategories] = useState([]);
    const [search, setSearch] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('');

    const [cart, setCart] = useState([]);

    const [isCheckoutModalOpen, setIsCheckoutModalOpen] = useState(false);
    const [paymentAmount, setPaymentAmount] = useState('');
    const [discount, setDiscount] = useState(0);

    const TAX_RATE = 0.11; // 11% tax

    useEffect(() => {
        fetchInitialData();
    }, []);

    const fetchInitialData = async () => {
        try {
            const [prods, cats] = await Promise.all([
                db.get('products'),
                db.get('categories')
            ]);
            setProducts(prods || []);
            setCategories(cats || []);
        } catch (error) {
            toast.error('Failed to load products');
        }
    };

    const filteredProducts = products.filter(p => {
        const matchSearch = p.name.toLowerCase().includes(search.toLowerCase());
        const matchCategory = selectedCategory ? p.categoryId === selectedCategory : true;
        return matchSearch && matchCategory && p.stock > 0;
    });

    const addToCart = (product) => {
        setCart(prev => {
            const existing = prev.find(item => item.id === product.id);
            if (existing) {
                if (existing.qty >= product.stock) {
                    toast.error(`Only ${product.stock} items in stock`);
                    return prev;
                }
                return prev.map(item => item.id === product.id ? { ...item, qty: item.qty + 1 } : item);
            }
            return [...prev, { ...product, qty: 1 }];
        });
    };

    const updateQty = (id, delta) => {
        setCart(prev => {
            const existing = prev.find(item => item.id === id);
            if (!existing) return prev;

            const newQty = existing.qty + delta;
            if (newQty <= 0) {
                return prev.filter(item => item.id !== id);
            }

            const product = products.find(p => p.id === id);
            if (product && newQty > product.stock) {
                toast.error(`Only ${product.stock} items in stock`);
                return prev;
            }

            return prev.map(item => item.id === id ? { ...item, qty: newQty } : item);
        });
    };

    const removeFromCart = (id) => {
        setCart(prev => prev.filter(item => item.id !== id));
    };

    const { subtotal, taxAmount, totalAmount } = useMemo(() => {
        const sub = cart.reduce((acc, item) => acc + (item.price * item.qty), 0);
        const subAfterDiscount = Math.max(0, sub - discount);
        const tax = subAfterDiscount * TAX_RATE;
        const total = subAfterDiscount + tax;
        return { subtotal: sub, taxAmount: tax, totalAmount: total };
    }, [cart, discount]);

    const changeMethod = useMemo(() => {
        const pay = parseFloat(paymentAmount) || 0;
        return pay - totalAmount;
    }, [paymentAmount, totalAmount]);

    const handleCheckout = async (e) => {
        e.preventDefault();
        if (cart.length === 0) return toast.error('Cart is empty');

        const pay = parseFloat(paymentAmount);
        if (isNaN(pay) || pay < totalAmount) {
            return toast.error('Insufficient payment amount');
        }

        const transaction = {
            cashierId: user.id,
            cashierName: user.name,
            items: cart,
            subtotal,
            discount,
            tax: taxAmount,
            total: totalAmount,
            payment: pay,
            change: pay - totalAmount,
            date: new Date().toISOString()
        };

        try {
            // Create transaction
            await db.create('transactions', transaction);

            // Update inventory
            const updatePromises = cart.map(item => {
                const product = products.find(p => p.id === item.id);
                if (product) {
                    const newStock = product.stock - item.qty;
                    return db.update('products', product.id, { stock: newStock });
                }
                return Promise.resolve();
            });
            await Promise.all(updatePromises);

            toast.success('Transaction Successful!');
            setCart([]);
            setIsCheckoutModalOpen(false);
            setPaymentAmount('');
            setDiscount(0);
            fetchInitialData(); // refresh stock
        } catch (error) {
            toast.error('Transaction failed');
        }
    };

    const formatCurrency = (val) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' }).format(val);

    return (
        <div className="h-[calc(100vh-8rem)] flex gap-4">
            {/* Left Pane - Products Selection */}
            <div className="flex-1 flex flex-col bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                {/* Header / Filters */}
                <div className="p-4 border-b space-y-3 bg-gray-50/50">
                    <div className="flex items-center justify-between">
                        <h2 className="text-lg font-bold text-gray-800">Products</h2>
                        <span className="text-xs font-medium bg-primary-100 text-primary-700 px-2 py-1 rounded-full">
                            {filteredProducts.length} items
                        </span>
                    </div>
                    <div className="flex gap-2">
                        <div className="relative flex-1">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                            <input
                                type="text"
                                placeholder="Search..."
                                className="w-full pl-9 pr-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 text-sm"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                            />
                        </div>
                        <select
                            className="px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 text-sm bg-white min-w-[120px]"
                            value={selectedCategory}
                            onChange={(e) => setSelectedCategory(e.target.value)}
                        >
                            <option value="">All Categories</option>
                            {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                        </select>
                    </div>
                </div>

                {/* Product Grid */}
                <div className="flex-1 p-4 overflow-y-auto bg-gray-50/30">
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3">
                        {filteredProducts.map(product => (
                            <div
                                key={product.id}
                                onClick={() => addToCart(product)}
                                className="bg-white p-3 rounded-xl border hover:border-primary-400 hover:shadow-md transition-all cursor-pointer flex flex-col h-full"
                            >
                                <div className="h-24 bg-gray-100 rounded-lg mb-2 flex items-center justify-center">
                                    <span className="text-gray-400 font-medium text-xs text-center px-2">{product.name}</span>
                                </div>
                                <div className="flex-1">
                                    <h3 className="font-semibold text-sm text-gray-800 line-clamp-2 leading-tight">{product.name}</h3>
                                    <p className="text-primary-600 font-bold text-sm mt-1">{formatCurrency(product.price)}</p>
                                </div>
                                <div className="text-xs text-gray-500 mt-2 font-medium">
                                    Stok: {product.stock}
                                </div>
                            </div>
                        ))}
                    </div>
                    {filteredProducts.length === 0 && (
                        <div className="h-full flex items-center justify-center text-gray-400 text-sm">
                            No products found.
                        </div>
                    )}
                </div>
            </div>

            {/* Right Pane - Cart */}
            <div className="w-[380px] flex flex-col bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden shrink-0">
                <div className="p-4 border-b bg-gray-50/50 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <ShoppingCart className="text-primary-600" size={20} />
                        <h2 className="text-lg font-bold text-gray-800">Current Order</h2>
                    </div>
                    {cart.length > 0 && (
                        <button
                            onClick={() => setCart([])}
                            className="text-xs text-red-500 hover:text-red-700 font-medium px-2 py-1 rounded hover:bg-red-50 transition-colors"
                        >
                            Clear
                        </button>
                    )}
                </div>

                {/* Cart Items */}
                <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-gray-50/30">
                    {cart.length === 0 ? (
                        <div className="h-full flex flex-col items-center justify-center text-gray-400">
                            <ShoppingCart size={48} className="text-gray-200 mb-2" />
                            <p className="text-sm">Cart is empty</p>
                        </div>
                    ) : (
                        cart.map(item => (
                            <div key={item.id} className="flex gap-3 bg-white p-3 rounded-lg border items-center">
                                <div className="flex-1 min-w-0">
                                    <h4 className="font-medium text-sm text-gray-800 truncate" title={item.name}>{item.name}</h4>
                                    <p className="text-primary-600 font-semibold text-sm mt-0.5">{formatCurrency(item.price)}</p>
                                </div>

                                <div className="flex flex-col items-end gap-2 shrink-0">
                                    <div className="flex items-center bg-gray-50 rounded-md border">
                                        <button
                                            onClick={() => updateQty(item.id, -1)}
                                            className="w-7 h-7 flex items-center justify-center text-gray-600 hover:text-primary-600 transition-colors"
                                        >
                                            <Minus size={14} />
                                        </button>
                                        <span className="w-8 text-center text-sm font-medium">{item.qty}</span>
                                        <button
                                            onClick={() => updateQty(item.id, 1)}
                                            className="w-7 h-7 flex items-center justify-center text-gray-600 hover:text-primary-600 transition-colors"
                                        >
                                            <Plus size={14} />
                                        </button>
                                    </div>
                                    <button
                                        onClick={() => removeFromCart(item.id)}
                                        className="text-red-400 hover:text-red-600 transition-colors"
                                    >
                                        <Trash2 size={16} />
                                    </button>
                                </div>
                            </div>
                        ))
                    )}
                </div>

                {/* Order Summary & Checkout */}
                <div className="p-4 border-t bg-white space-y-3">
                    <div className="flex justify-between text-sm text-gray-600">
                        <span>Subtotal</span>
                        <span className="font-medium">{formatCurrency(subtotal)}</span>
                    </div>
                    <div className="flex items-center justify-between text-sm text-gray-600 gap-2">
                        <span>Discount</span>
                        <div className="w-24 border rounded flex items-center px-2 py-1">
                            <span className="text-gray-400 text-xs mr-1">Rp</span>
                            <input
                                type="number"
                                min="0"
                                className="w-full bg-transparent focus:outline-none text-right font-medium"
                                value={discount || ''}
                                onChange={(e) => setDiscount(Number(e.target.value))}
                                placeholder="0"
                            />
                        </div>
                    </div>
                    <div className="flex justify-between text-sm text-gray-600">
                        <span>Tax (11%)</span>
                        <span className="font-medium">{formatCurrency(taxAmount)}</span>
                    </div>

                    <div className="pt-3 border-t flex justify-between items-end">
                        <span className="text-sm font-medium text-gray-600 mb-1">Total</span>
                        <span className="text-2xl font-bold text-gray-900">{formatCurrency(totalAmount)}</span>
                    </div>

                    <button
                        disabled={cart.length === 0}
                        onClick={() => setIsCheckoutModalOpen(true)}
                        className="w-full flex items-center justify-center gap-2 bg-primary-600 hover:bg-primary-700 disabled:bg-gray-300 disabled:cursor-not-allowed text-white font-semibold py-3.5 rounded-xl transition-colors mt-2"
                    >
                        <CreditCard size={20} />
                        Charge {formatCurrency(totalAmount)}
                    </button>
                </div>
            </div>

            {/* Checkout Modal */}
            <Modal
                isOpen={isCheckoutModalOpen}
                onClose={() => setIsCheckoutModalOpen(false)}
                title="Complete Payment"
            >
                <form onSubmit={handleCheckout} className="space-y-5">
                    <div className="bg-primary-50 p-4 rounded-xl border border-primary-100 flex justify-between items-center mb-2">
                        <span className="text-primary-800 font-medium">Total Due</span>
                        <span className="text-2xl font-bold text-primary-700">{formatCurrency(totalAmount)}</span>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Amount Paid (IDR)</label>
                        <input
                            type="number"
                            required
                            min={totalAmount}
                            autoFocus
                            className="w-full px-4 py-3 border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500 font-medium text-lg"
                            value={paymentAmount}
                            onChange={(e) => setPaymentAmount(e.target.value)}
                            placeholder="e.g. 50000"
                        />
                    </div>

                    <div className="bg-gray-50 p-4 rounded-xl border flex justify-between items-center">
                        <span className="text-gray-600 font-medium">Change</span>
                        <span className={`text-xl font-bold ${changeMethod >= 0 ? 'text-green-600' : 'text-red-500'}`}>
                            {changeMethod >= 0 ? formatCurrency(changeMethod) : 'Invalid'}
                        </span>
                    </div>

                    <div className="pt-2 flex gap-3">
                        <button
                            type="button"
                            onClick={() => setIsCheckoutModalOpen(false)}
                            className="flex-1 py-3 text-gray-600 hover:bg-gray-100 rounded-xl font-medium transition-colors border"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={changeMethod < 0 || isNaN(changeMethod)}
                            className="flex-1 py-3 bg-primary-600 text-white rounded-xl font-bold hover:bg-primary-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
                        >
                            Confirm Payment
                        </button>
                    </div>
                </form>
            </Modal>
        </div>
    );
};

export default Cashier;
