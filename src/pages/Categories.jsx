import { useState, useEffect } from 'react';
import { db } from '../services/db';
import Modal from '../components/Modal';
import DataTable from '../components/DataTable';
import toast from 'react-hot-toast';

const Categories = () => {
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);

    const [currentCategory, setCurrentCategory] = useState({ name: '', description: '' });
    const [editingId, setEditingId] = useState(null);
    const [deletingId, setDeletingId] = useState(null);

    useEffect(() => {
        fetchCategories();
    }, []);

    const fetchCategories = async () => {
        setLoading(true);
        try {
            const data = await db.get('categories');
            setCategories(data || []);
        } catch (error) {
            toast.error('Failed to load categories');
        } finally {
            setLoading(false);
        }
    };

    const handleOpenModal = (category = null) => {
        if (category) {
            setEditingId(category.id);
            setCurrentCategory({ name: category.name, description: category.description || '' });
        } else {
            setEditingId(null);
            setCurrentCategory({ name: '', description: '' });
        }
        setIsModalOpen(true);
    };

    const handleCloseModal = () => {
        setIsModalOpen(false);
        setCurrentCategory({ name: '', description: '' });
        setEditingId(null);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!currentCategory.name.trim()) {
            toast.error('Name is required');
            return;
        }

        try {
            if (editingId) {
                await db.update('categories', editingId, currentCategory);
                toast.success('Category updated');
            } else {
                await db.create('categories', currentCategory);
                toast.success('Category created');
            }
            handleCloseModal();
            fetchCategories();
        } catch (error) {
            toast.error('Failed to save category');
        }
    };

    const confirmDelete = (category) => {
        setDeletingId(category.id);
        setIsDeleteModalOpen(true);
    };

    const handleDelete = async () => {
        try {
            await db.remove('categories', deletingId);
            toast.success('Category deleted');
            setIsDeleteModalOpen(false);
            fetchCategories();
        } catch (error) {
            toast.error('Failed to delete category');
        }
    };

    const columns = [
        { key: 'name', label: 'Category Name', render: (val) => <span className="font-medium">{val}</span> },
        { key: 'description', label: 'Description' },
        { key: 'createdAt', label: 'Date Added', render: (val) => val ? new Date(val).toLocaleDateString() : '-' }
    ];

    return (
        <div>
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-2xl font-bold text-gray-900">Categories Management</h1>
                <button
                    onClick={() => handleOpenModal()}
                    className="bg-primary-600 text-white px-4 py-2 rounded-lg hover:bg-primary-700 transition"
                >
                    Add Category
                </button>
            </div>

            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 min-h-[400px]">
                {loading ? (
                    <div className="flex justify-center items-center h-48">
                        <svg className="animate-spin h-8 w-8 text-primary-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                    </div>
                ) : (
                    <DataTable
                        columns={columns}
                        data={categories}
                        onEdit={handleOpenModal}
                        onDelete={confirmDelete}
                    />
                )}
            </div>

            {/* Add/Edit Modal */}
            <Modal
                isOpen={isModalOpen}
                onClose={handleCloseModal}
                title={editingId ? 'Edit Category' : 'Add New Category'}
            >
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Name *</label>
                        <input
                            type="text"
                            required
                            className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500 outline-none"
                            value={currentCategory.name}
                            onChange={(e) => setCurrentCategory({ ...currentCategory, name: e.target.value })}
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                        <textarea
                            className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500 outline-none"
                            rows="3"
                            value={currentCategory.description}
                            onChange={(e) => setCurrentCategory({ ...currentCategory, description: e.target.value })}
                        />
                    </div>
                    <div className="pt-4 flex justify-end gap-2">
                        <button type="button" onClick={handleCloseModal} className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg">
                            Cancel
                        </button>
                        <button type="submit" className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700">
                            Save Category
                        </button>
                    </div>
                </form>
            </Modal>

            {/* Delete Confirmation Modal */}
            <Modal
                isOpen={isDeleteModalOpen}
                onClose={() => setIsDeleteModalOpen(false)}
                title="Confirm Delete"
            >
                <p className="text-gray-600 mb-6">Are you sure you want to delete this category? This action cannot be undone.</p>
                <div className="flex justify-end gap-2">
                    <button onClick={() => setIsDeleteModalOpen(false)} className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg">
                        Cancel
                    </button>
                    <button onClick={handleDelete} className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700">
                        Delete
                    </button>
                </div>
            </Modal>
        </div>
    );
};

export default Categories;
