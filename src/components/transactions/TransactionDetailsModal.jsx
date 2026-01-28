import { motion } from 'framer-motion';
import { FiX, FiTrash2, FiCalendar, FiDollarSign, FiTag, FiCreditCard } from 'react-icons/fi';
import styles from './TransactionForm.module.css'; // Reusing styles

const TransactionDetailsModal = ({ transaction, onClose, onDelete }) => {
    if (!transaction) return null;

    return (
        <div className={styles.backdrop} style={{ zIndex: 2000 }}>
            <motion.div
                className={styles.modal}
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
            >
                <div className={styles.header}>
                    <h2>Detalle de Transacción</h2>
                    <button onClick={onClose} className={styles.closeBtn}><FiX /></button>
                </div>

                <div style={{ padding: '20px' }}>
                    <div style={{ textAlign: 'center', marginBottom: '20px' }}>
                        <h3 style={{ fontSize: '1.2rem', color: 'var(--text-primary)', marginBottom: '5px' }}>{transaction.title}</h3>
                        <p style={{
                            fontSize: '2rem',
                            fontWeight: 'bold',
                            color: transaction.type === 'income' ? '#4caf50' : (transaction.type === 'expense' ? '#f44336' : '#2196f3')
                        }}>
                            S/ {transaction.amount.toFixed(2)}
                        </p>
                        <span className={`${styles.badge} ${styles['badge-' + transaction.type]}`} style={{ marginTop: '10px', display: 'inline-block', padding: '4px 12px' }}>
                            {transaction.type === 'transfer' ? 'Transferencia' : (transaction.type === 'income' ? 'Ingreso' : 'Gasto')}
                        </span>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', color: 'var(--text-secondary)' }}>
                            <FiCalendar /> <span>{new Date(transaction.date || new Date()).toLocaleDateString()}</span>
                        </div>
                        {transaction.categoryName && (
                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', color: 'var(--text-secondary)' }}>
                                <FiTag /> <span>{transaction.categoryName}</span>
                            </div>
                        )}
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', color: 'var(--text-secondary)' }}>
                            <FiCreditCard /> <span>{transaction.accountName || 'Cuenta desconocida'}</span>
                        </div>
                    </div>

                    <div style={{ marginTop: '30px', display: 'flex', justifyContent: 'center' }}>
                        <button
                            onClick={() => onDelete(transaction)}
                            style={{
                                background: 'rgba(255, 68, 68, 0.1)',
                                color: '#ff4444',
                                border: '1px solid currentColor',
                                padding: '10px 20px',
                                borderRadius: '8px',
                                cursor: 'pointer',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '8px',
                                fontSize: '0.9rem'
                            }}
                        >
                            <FiTrash2 /> Eliminar Transacción
                        </button>
                    </div>
                </div>
            </motion.div>
        </div>
    );
};

export default TransactionDetailsModal;
