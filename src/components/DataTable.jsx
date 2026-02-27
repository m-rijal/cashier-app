import { Edit2, Trash2 } from 'lucide-react';

const DataTable = ({ columns, data, onEdit, onDelete, keyExtractor = (item) => item.id }) => {
    if (!data || data.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center py-12 text-gray-400 border border-dashed rounded-lg bg-gray-50">
                <p>No data available</p>
            </div>
        );
    }

    return (
        <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
                <thead>
                    <tr className="border-b bg-gray-50 text-gray-600 text-sm">
                        {columns.map((col) => (
                            <th key={col.key} className="px-4 py-3 font-medium whitespace-nowrap">
                                {col.label}
                            </th>
                        ))}
                        {(onEdit || onDelete) && (
                            <th className="px-4 py-3 font-medium whitespace-nowrap text-right">Actions</th>
                        )}
                    </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                    {data.map((row) => (
                        <tr key={keyExtractor(row)} className="hover:bg-gray-50/50 transition-colors">
                            {columns.map((col) => (
                                <td key={col.key} className="px-4 py-3 text-sm text-gray-800">
                                    {col.render ? col.render(row[col.key], row) : row[col.key]}
                                </td>
                            ))}
                            {(onEdit || onDelete) && (
                                <td className="px-4 py-3 text-sm text-right space-x-2 whitespace-nowrap">
                                    {onEdit && (
                                        <button
                                            onClick={() => onEdit(row)}
                                            className="text-blue-600 hover:text-blue-800 p-1 bg-blue-50 rounded transition-colors"
                                            title="Edit"
                                        >
                                            <Edit2 size={16} />
                                        </button>
                                    )}
                                    {onDelete && (
                                        <button
                                            onClick={() => onDelete(row)}
                                            className="text-red-600 hover:text-red-800 p-1 bg-red-50 rounded transition-colors"
                                            title="Delete"
                                        >
                                            <Trash2 size={16} />
                                        </button>
                                    )}
                                </td>
                            )}
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};

export default DataTable;
