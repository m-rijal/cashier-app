import { useState, useEffect } from 'react';
import { db } from '../services/db';
import Modal from '../components/Modal';
import DataTable from '../components/DataTable';
import toast from 'react-hot-toast';

const Users = () => {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);

    const [currentUser, setCurrentUser] = useState({ name: '', username: '', password: '', role: 'cashier' });
    const [editingId, setEditingId] = useState(null);
    const [deletingId, setDeletingId] = useState(null);

    useEffect(() => {
        fetchUsers();
    }, []);

    const fetchUsers = async () => {
        setLoading(true);
        try {
            const data = await db.get('users');
            setUsers(data || []);
        } catch (error) {
            toast.error('Failed to load users');
        } finally {
            setLoading(false);
        }
    };

    const handleOpenModal = (user = null) => {
        if (user) {
            setEditingId(user.id);
            setCurrentUser({
                name: user.name,
                username: user.username,
                password: user.password,
                role: user.role
            });
        } else {
            setEditingId(null);
            setCurrentUser({ name: '', username: '', password: '', role: 'cashier' });
        }
        setIsModalOpen(true);
    };

    const handleCloseModal = () => {
        setIsModalOpen(false);
        setCurrentUser({ name: '', username: '', password: '', role: 'cashier' });
        setEditingId(null);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!currentUser.name.trim() || !currentUser.username.trim() || !currentUser.password) {
            toast.error('Name, Username, and Password are required');
            return;
        }

        try {
            if (editingId) {
                await db.update('users', editingId, currentUser);
                toast.success('User updated');
            } else {
                // Simple check for username uniqueness
                const allUsers = await db.get('users');
                if (allUsers.some(u => u.username === currentUser.username)) {
                    toast.error('Username already exists');
                    return;
                }
                await db.create('users', currentUser);
                toast.success('User created');
            }
            handleCloseModal();
            fetchUsers();
        } catch (error) {
            toast.error('Failed to save user');
        }
    };

    const confirmDelete = (user) => {
        if (user.id === '1' && user.username === 'admin') {
            toast.error('Cannot delete the root admin account');
            return;
        }
        setDeletingId(user.id);
        setIsDeleteModalOpen(true);
    };

    const handleDelete = async () => {
        try {
            await db.remove('users', deletingId);
            toast.success('User deleted');
            setIsDeleteModalOpen(false);
            fetchUsers();
        } catch (error) {
            toast.error('Failed to delete user');
        }
    };

    const columns = [
        { key: 'name', label: 'Full Name', render: (val) => <span className="font-medium text-gray-900">{val}</span> },
        { key: 'username', label: 'Username' },
        {
            key: 'role',
            label: 'Role',
            render: (val) => (
                <span className={`px-2 py-1 rounded text-xs font-semibold uppercase ${val === 'admin' ? 'bg-purple-100 text-purple-700' : 'bg-blue-100 text-blue-700'}`}>
                    {val}
                </span>
            )
        },
        { key: 'createdAt', label: 'Created At', render: (val) => val ? new Date(val).toLocaleDateString() : '-' }
    ];

    return (
        <div>
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-2xl font-bold text-gray-900">User Management</h1>
                <button
                    onClick={() => handleOpenModal()}
                    className="bg-primary-600 text-white px-4 py-2 rounded-lg hover:bg-primary-700 transition lg:px-5 lg:py-2.5 text-sm font-medium"
                >
                    Add User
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
                        data={users}
                        onEdit={handleOpenModal}
                        onDelete={confirmDelete}
                        keyExtractor={item => item.id}
                    />
                )}
            </div>

            {/* Add/Edit Modal */}
            <Modal
                isOpen={isModalOpen}
                onClose={handleCloseModal}
                title={editingId ? 'Edit User' : 'Add New User'}
            >
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Full Name *</label>
                        <input
                            type="text"
                            required
                            className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 text-sm"
                            value={currentUser.name}
                            onChange={(e) => setCurrentUser({ ...currentUser, name: e.target.value })}
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Username *</label>
                        <input
                            type="text"
                            required
                            className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 text-sm"
                            value={currentUser.username}
                            onChange={(e) => setCurrentUser({ ...currentUser, username: e.target.value })}
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Password *</label>
                        <input
                            type="password"
                            required
                            className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 text-sm"
                            value={currentUser.password}
                            onChange={(e) => setCurrentUser({ ...currentUser, password: e.target.value })}
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Role *</label>
                        <select
                            required
                            className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 bg-white text-sm capitalize"
                            value={currentUser.role}
                            onChange={(e) => setCurrentUser({ ...currentUser, role: e.target.value })}
                        >
                            <option value="cashier">Cashier</option>
                            <option value="admin">Admin</option>
                        </select>
                    </div>

                    <div className="pt-4 flex justify-end gap-2">
                        <button type="button" onClick={handleCloseModal} className="px-4 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded-lg transition-colors">
                            Cancel
                        </button>
                        <button type="submit" className="px-4 py-2 text-sm bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors">
                            Save User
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
                <p className="text-gray-600 text-sm mb-6">Are you sure you want to delete this user?</p>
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

export default Users;
