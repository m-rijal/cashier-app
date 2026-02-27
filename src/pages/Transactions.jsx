import { useState, useEffect } from 'react';
import { db } from '../services/db';
import Modal from '../components/Modal';
import DataTable from '../components/DataTable';
import toast from 'react-hot-toast';

const Transactions = () => {
    const [transactions, setTransactions] = useState([]);
    const [loading, setLoading] = useState(true);

    const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);

    const [selectedTransaction, setSelectedTransaction] = useState(null);
    const [deletingId, setDeletingId] = useState(null);

    useEffect(() => {
        fetchTransactions();
    }, []);

    const fetchTransactions = async () => {
        setLoading(true);
        try {
            const data = await db.get('transactions');
            // Sort newest first
            setTransactions((data || []).sort((a, b) => new Date(b.createdAt || b.date) - new Date(a.createdAt || a.date)));
        } catch (error) {
            toast.error('Failed to load transactions');
        } finally {
            setLoading(false);
        }
    };

    const handleOpenDetail = (transaction) => {
        setSelectedTransaction(transaction);
        setIsDetailModalOpen(true);
    };

    const confirmDelete = (transaction) => {
        setDeletingId(transaction.id);
        setIsDeleteModalOpen(true);
    };

    const handleDelete = async () => {
        try {
            await db.remove('transactions', deletingId);
            toast.success('Transaction record deleted');
            setIsDeleteModalOpen(false);
            fetchTransactions();
        } catch (error) {
            toast.error('Failed to delete transaction');
        }
    };

    const formatCurrency = (val) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' }).format(val);

    const columns = [
        { key: 'id', label: 'Transaction ID', render: (val) => <span className="text-gray-500 font-mono text-xs">{val.substring(0, 8)}</span> },
        { key: 'cashierName', label: 'Cashier' },
        {
            key: 'date',
            label: 'Date & Time',
            render: (val, row) => new Date(row.createdAt || val).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' })
        },
        { key: 'items', label: 'Items Count', render: (val) => val.reduce((acc, item) => acc + item.qty, 0) },
        { key: 'total', label: 'Total Amount', render: (val) => <span className="font-semibold text-primary-600">{formatCurrency(val)}</span> }
    ];

    return (
        <div>
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-2xl font-bold text-gray-900">Transaction History</h1>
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
                        data={transactions}
                        onDelete={confirmDelete}
                        // we hijack onEdit to be View Details
                        onEdit={handleOpenDetail}
                    />
                )}
            </div>

            {/* Detail Modal (Receipt) */}
            <Modal
                isOpen={isDetailModalOpen}
                onClose={() => setIsDetailModalOpen(false)}
                title="Transaction Details"
            >
                {selectedTransaction && (
                    <div className="space-y-6">
                        <div className="text-center pb-4 border-b border-dashed">
                            <h3 className="font-bold text-xl uppercase tracking-wider text-gray-900">POS PRO</h3>
                            <p className="text-sm text-gray-500">Receipt / Transaction</p>
                            <div className="text-xs text-gray-400 mt-2 font-mono">
                                ID: {selectedTransaction.id}
                                <br />
                                {new Date(selectedTransaction.createdAt || selectedTransaction.date).toLocaleString()}
                            </div>
                        </div>

                        <div className="space-y-3">
                            {selectedTransaction.items.map((item, idx) => (
                                <div key={idx} className="flex justify-between text-sm">
                                    <div>
                                        <span className="font-medium text-gray-800">{item.name}</span>
                                        <div className="text-xs text-gray-500">{item.qty} x {formatCurrency(item.price)}</div>
                                    </div>
                                    <span className="font-medium text-gray-900">{formatCurrency(item.qty * item.price)}</span>
                                </div>
                            ))}
                        </div>

                        <div className="border-t border-dashed pt-4 space-y-2 text-sm">
                            <div className="flex justify-between text-gray-600">
                                <span>Subtotal</span>
                                <span>{formatCurrency(selectedTransaction.subtotal)}</span>
                            </div>
                            <div className="flex justify-between text-gray-600">
                                <span>Discount</span>
                                <span>{formatCurrency(selectedTransaction.discount || 0)}</span>
                            </div>
                            <div className="flex justify-between text-gray-600">
                                <span>Tax (11%)</span>
                                <span>{formatCurrency(selectedTransaction.tax || 0)}</span>
                            </div>
                            <div className="flex justify-between font-bold text-gray-900 text-base pt-2 border-t">
                                <span>Total Due</span>
                                <span>{formatCurrency(selectedTransaction.total)}</span>
                            </div>
                        </div>

                        <div className="border-t pt-4 space-y-1 text-sm bg-gray-50 p-3 rounded-lg">
                            <div className="flex justify-between text-gray-600">
                                <span>Amount Paid</span>
                                <span className="font-medium">{formatCurrency(selectedTransaction.payment)}</span>
                            </div>
                            <div className="flex justify-between text-gray-600">
                                <span>Change</span>
                                <span className="font-medium">{formatCurrency(selectedTransaction.change)}</span>
                            </div>
                        </div>

                        <div className="text-center text-xs text-gray-500 pt-4">
                            Cashier: {selectedTransaction.cashierName}
                            <br />
                            Thank you for shopping!
                        </div>

                        <div className="flex gap-2 pt-2">
                            <button
                                onClick={() => window.print()}
                                className="flex-1 px-4 py-2 bg-gray-100 text-gray-800 rounded-lg hover:bg-gray-200 font-medium transition-colors"
                            >
                                Print Receipt
                            </button>
                        </div>
                    </div>
                )}
            </Modal>

            {/* Delete Modal */}
            <Modal
                isOpen={isDeleteModalOpen}
                onClose={() => setIsDeleteModalOpen(false)}
                title="Confirm Delete"
            >
                <p className="text-gray-600 mb-6">Are you sure you want to delete this transaction record? This action cannot be undone.</p>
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

export default Transactions;
