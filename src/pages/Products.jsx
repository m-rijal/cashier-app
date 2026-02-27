import { useState, useEffect } from 'react';
import { db } from '../services/db';
import Modal from '../components/Modal';
import DataTable from '../components/DataTable';
import toast from 'react-hot-toast';

const Products = () => {
    const [products, setProducts] = useState([]);
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('');

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);

    const [currentProduct, setCurrentProduct] = useState({ name: '', price: 0, stock: 0, categoryId: '' });
    const [editingId, setEditingId] = useState(null);
    const [deletingId, setDeletingId] = useState(null);

    useEffect(() => {
        fetchInitialData();
    }, []);

    const fetchInitialData = async () => {
        setLoading(true);
        try {
            const [prods, cats] = await Promise.all([
                db.get('products'),
                db.get('categories')
            ]);
            setProducts(prods || []);
            setCategories(cats || []);
        } catch (error) {
            toast.error('Failed to load data');
        } finally {
            setLoading(false);
        }
    };

    const handleOpenModal = (product = null) => {
        if (product) {
            setEditingId(product.id);
            setCurrentProduct({
                name: product.name,
                price: product.price,
                stock: product.stock,
                categoryId: product.categoryId
            });
        } else {
            setEditingId(null);
            setCurrentProduct({ name: '', price: 0, stock: 0, categoryId: '' });
        }
        setIsModalOpen(true);
    };

    const handleCloseModal = () => {
        setIsModalOpen(false);
        setCurrentProduct({ name: '', price: 0, stock: 0, categoryId: '' });
        setEditingId(null);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!currentProduct.name.trim() || !currentProduct.categoryId) {
            toast.error('Name and Category are required');
            return;
        }

        try {
            if (editingId) {
                await db.update('products', editingId, currentProduct);
                toast.success('Product updated');
            } else {
                await db.create('products', currentProduct);
                toast.success('Product created');
            }
            handleCloseModal();
            fetchInitialData();
        } catch (error) {
            toast.error('Failed to save product');
        }
    };

    const confirmDelete = (product) => {
        setDeletingId(product.id);
        setIsDeleteModalOpen(true);
    };

    const handleDelete = async () => {
        try {
            await db.remove('products', deletingId);
            toast.success('Product deleted');
            setIsDeleteModalOpen(false);
            fetchInitialData();
        } catch (error) {
            toast.error('Failed to delete product');
        }
    };

    // Filter products based on search and category
    const filteredProducts = products.filter(p => {
        const matchSearch = p.name.toLowerCase().includes(search.toLowerCase());
        const matchCategory = selectedCategory ? p.categoryId === selectedCategory : true;
        return matchSearch && matchCategory;
    });

    const columns = [
        { key: 'name', label: 'Product Name', render: (val) => <span className="font-medium text-gray-900">{val}</span> },
        {
            key: 'categoryId',
            label: 'Category',
            render: (val) => {
                const cat = categories.find(c => c.id === val);
                return <span className="px-2 py-1 bg-gray-100 text-gray-600 rounded text-xs">{cat ? cat.name : 'Unknown'}</span>;
            }
        },
        {
            key: 'price',
            label: 'Price',
            render: (val) => {
                return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' }).format(val);
            }
        },
        {
            key: 'stock',
            label: 'Stock',
            render: (val) => (
                <span className={`px-2 py-1 rounded text-xs font-medium ${val > 10 ? 'bg-green-100 text-green-700' : val > 0 ? 'bg-orange-100 text-orange-700' : 'bg-red-100 text-red-700'}`}>
                    {val} in stock
                </span>
            )
        },
    ];

    return (
        <div>
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
                <h1 className="text-2xl font-bold text-gray-900">Products Management</h1>
                <button
                    onClick={() => handleOpenModal()}
                    className="bg-primary-600 text-white px-4 py-2 rounded-lg hover:bg-primary-700 transition w-full sm:w-auto text-sm font-medium"
                >
                    Add Product
                </button>
            </div>

            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 min-h-[400px] flex flex-col">
                {/* Filters */}
                <div className="flex flex-col sm:flex-row gap-4 mb-6">
                    <input
                        type="text"
                        placeholder="Search products..."
                        className="flex-1 px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 text-sm"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                    <select
                        className="px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 bg-white min-w-[200px] text-sm text-gray-700"
                        value={selectedCategory}
                        onChange={(e) => setSelectedCategory(e.target.value)}
                    >
                        <option value="">All Categories</option>
                        {categories.map(cat => (
                            <option key={cat.id} value={cat.id}>{cat.name}</option>
                        ))}
                    </select>
                </div>

                {loading ? (
                    <div className="flex-1 flex justify-center items-center h-48">
                        <svg className="animate-spin h-8 w-8 text-primary-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                    </div>
                ) : (
                    <DataTable
                        columns={columns}
                        data={filteredProducts}
                        onEdit={handleOpenModal}
                        onDelete={confirmDelete}
                    />
                )}
            </div>

            {/* Edit/Add Modal */}
            <Modal
                isOpen={isModalOpen}
                onClose={handleCloseModal}
                title={editingId ? 'Edit Product' : 'Add New Product'}
            >
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Product Name *</label>
                        <input
                            type="text"
                            required
                            className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 text-sm"
                            value={currentProduct.name}
                            onChange={(e) => setCurrentProduct({ ...currentProduct, name: e.target.value })}
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Category *</label>
                        <select
                            required
                            className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 bg-white text-sm"
                            value={currentProduct.categoryId}
                            onChange={(e) => setCurrentProduct({ ...currentProduct, categoryId: e.target.value })}
                        >
                            <option value="" disabled>Select a category</option>
                            {categories.map(c => (
                                <option key={c.id} value={c.id}>{c.name}</option>
                            ))}
                        </select>
                        {categories.length === 0 && <p className="text-xs text-red-500 mt-1">Please create a category first.</p>}
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Price (IDR) *</label>
                            <input
                                type="number"
                                required
                                min="0"
                                className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 text-sm"
                                value={currentProduct.price}
                                onChange={(e) => setCurrentProduct({ ...currentProduct, price: Number(e.target.value) })}
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Stock *</label>
                            <input
                                type="number"
                                required
                                min="0"
                                className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 text-sm"
                                value={currentProduct.stock}
                                onChange={(e) => setCurrentProduct({ ...currentProduct, stock: Number(e.target.value) })}
                            />
                        </div>
                    </div>

                    <div className="pt-4 flex justify-end gap-2">
                        <button type="button" onClick={handleCloseModal} className="px-4 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded-lg transition-colors">
                            Cancel
                        </button>
                        <button type="submit" className="px-4 py-2 text-sm bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors">
                            Save Product
                        </button>
                    </div>
                </form>
            </Modal>

            {/* Delete Confirmation */}
            <Modal
                isOpen={isDeleteModalOpen}
                onClose={() => setIsDeleteModalOpen(false)}
                title="Confirm Delete"
            >
                <p className="text-gray-600 text-sm mb-6">Are you sure you want to delete this product? This action cannot be undone.</p>
                <div className="flex justify-end gap-2">
                    <button onClick={() => setIsDeleteModalOpen(false)} className="px-4 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded-lg">
                        Cancel
                    </button>
                    <button onClick={handleDelete} className="px-4 py-2 text-sm bg-red-600 text-white rounded-lg hover:bg-red-700">
                        Delete
                    </button>
                </div>
            </Modal>
        </div>
    );
};

export default Products;
