import { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../db/db';
import { motion, AnimatePresence } from 'framer-motion';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import styles from './Transactions.module.css';
import { FiArrowRight, FiTrash2, FiDownload } from 'react-icons/fi';
import ConfirmationModal from '../components/common/ConfirmationModal';

const Transactions = () => {
    // Fetch all needed data
    const transactions = useLiveQuery(() => db.transactions.orderBy('date').reverse().toArray());
    const accounts = useLiveQuery(() => db.accounts.toArray());
    const categories = useLiveQuery(() => db.categories.toArray());

    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [txToDelete, setTxToDelete] = useState(null);

    // Create lookup maps
    const accountMap = accounts?.reduce((acc, curr) => ({ ...acc, [curr.id]: curr.name }), {}) || {};
    const categoryMap = categories?.reduce((acc, curr) => ({ ...acc, [curr.id]: curr.name }), {}) || {};

    // Helper for formatting amount
    const formatAmount = (amount, type) => {
        const sign = type === 'expense' ? '-' : type === 'income' ? '+' : '';
        return `${sign} S/ ${amount.toFixed(2)}`;
    };

    const exportToCSV = () => {
        if (!transactions || transactions.length === 0) return;

        const headers = ['Fecha', 'Tipo', 'Categoría', 'Cuenta', 'Monto', 'Nota'];
        const rows = transactions.map(t => [
            format(new Date(t.date), 'yyyy-MM-dd'),
            t.type,
            categoryMap[t.categoryId] || (t.type === 'transfer' ? 'Transferencia' : '-'),
            accountMap[t.accountId] || '-',
            t.amount.toFixed(2),
            t.note || ''
        ]);

        const csvContent = [
            headers.join(','),
            ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
        ].join('\n');

        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.setAttribute('href', url);
        link.setAttribute('download', `transacciones_${format(new Date(), 'yyyyMMdd')}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    const handleDeleteClick = (tx) => {
        setTxToDelete(tx);
        setIsDeleteModalOpen(true);
    };

    const confirmDelete = async () => {
        if (!txToDelete) return;

        try {
            await deleteTransaction(txToDelete);
            setIsDeleteModalOpen(false);
            setTxToDelete(null);
        } catch (error) {
            console.error("Error deleting transaction:", error);
            alert("Error al eliminar la transacción");
        }
    };

    return (
        <motion.div
            className={styles.container}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
        >
            <div className={styles.header}>
                <h1 className={styles.title}>Historial de Movimientos</h1>
                <button
                    onClick={exportToCSV}
                    style={{
                        background: 'rgba(255, 255, 255, 0.1)',
                        border: '1px solid rgba(255, 255, 255, 0.2)',
                        color: 'white',
                        padding: '8px 16px',
                        borderRadius: '8px',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                        fontSize: '0.9rem'
                    }}
                >
                    <FiDownload /> Exportar CSV
                </button>
            </div>

            <div className={styles.tableContainer}>
                <table className={styles.table}>
                    <thead>
                        <tr>
                            <th>Fecha</th>
                            <th>Tipo</th>
                            <th>Descripción / Categoría</th>
                            <th>Cuenta</th>
                            <th>Monto</th>
                            <th>Nota</th>
                            <th>Acciones</th>
                        </tr>
                    </thead>
                    <tbody>
                        {transactions?.map(t => (
                            <tr key={t.id}>
                                <td className={styles.date}>
                                    {format(new Date(t.date), 'dd MMM yyyy', { locale: es })}
                                </td>
                                <td>
                                    <span className={`${styles.badge} ${styles['badge-' + t.type]}`}>
                                        {t.type === 'transfer' ? 'Transferencia' : t.type === 'income' ? 'Ingreso' : 'Gasto'}
                                    </span>
                                </td>
                                <td>
                                    {t.type === 'transfer' ? 'Transferencia entre cuentas' : (categoryMap[t.categoryId] || 'Sin categoría')}
                                </td>
                                <td>
                                    {t.type === 'transfer' ? (
                                        <div className={styles.accountInfo}>
                                            {accountMap[t.accountId]}
                                            <FiArrowRight className={styles.arrow} />
                                            {accountMap[t.destinationAccountId]}
                                        </div>
                                    ) : (
                                        accountMap[t.accountId]
                                    )}
                                </td>
                                <td className={`${styles.amount} ${styles[t.type]}`}>
                                    {formatAmount(t.amount, t.type)}
                                </td>
                                <td>{t.note || '-'}</td>
                                <td>
                                    <button
                                        onClick={() => handleDeleteClick(t)}
                                        className={styles.deleteBtn}
                                        style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#ff4444' }}
                                        title="Eliminar"
                                    >
                                        <FiTrash2 size={18} />
                                    </button>
                                </td>
                            </tr>
                        ))}
                        {transactions?.length === 0 && (
                            <tr>
                                <td colSpan="7" style={{ textAlign: 'center', padding: '2rem' }}>
                                    No hay movimientos registrados
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>

            <ConfirmationModal
                isOpen={isDeleteModalOpen}
                onClose={() => setIsDeleteModalOpen(false)}
                onConfirm={confirmDelete}
                title="Eliminar Transacción"
                message="¿Estás seguro de que deseas eliminar esta transacción? Se revertirán los cambios en el saldo de tus cuentas."
            />
        </motion.div>
    );
};

export default Transactions;
