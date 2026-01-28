import { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { motion, AnimatePresence } from 'framer-motion';
import { FiPlus, FiAlertCircle } from 'react-icons/fi';
import { db } from '../db/db';
import DebtForm from '../components/debts/DebtForm';
import styles from './DebtManager.module.css';

const DebtManager = () => {
    const [showForm, setShowForm] = useState(false);
    const [editingDebt, setEditingDebt] = useState(null);

    const debts = useLiveQuery(() => db.debts.toArray());

    const totalDebt = debts?.reduce((acc, debt) => acc + (debt.remainingAmount || 0), 0) || 0;
    const monthlyPaymentEstimate = debts?.reduce((acc, debt) => {
        if (debt.status === 'paid') return acc;
        return acc + (debt.installmentAmount || 0);
    }, 0) || 0;

    const handleEdit = (debt) => {
        setEditingDebt(debt);
        setShowForm(true);
    };

    const handleCloseForm = () => {
        setShowForm(false);
        setEditingDebt(null);
    };

    return (
        <motion.div
            className={styles.container}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
        >
            <div className={styles.header}>
                <h1>Gestor de Deudas</h1>
                <p>Controla tus préstamos y tarjetas</p>
            </div>

            <div className={styles.summaryCards}>
                <div className={styles.summaryCard}>
                    <h3>Deuda Total</h3>
                    <p style={{ color: '#ef4444' }}>S/ {totalDebt.toFixed(2)}</p>
                </div>
                <div className={styles.summaryCard}>
                    <h3>Cuotas Mensuales (Est.)</h3>
                    <p>S/ {monthlyPaymentEstimate.toFixed(2)}</p>
                </div>
            </div>

            <div className={styles.debtList}>
                {debts?.map((debt) => (
                    <motion.div
                        key={debt.id}
                        className={styles.debtItem}
                        onClick={() => handleEdit(debt)}
                        layout
                    >
                        <div className={styles.debtInfo}>
                            <div className={styles.debtHeader}>
                                <h3>{debt.name}</h3>
                                <span className={`${styles.badge} ${styles[debt.status]}`}>{debt.status === 'pending' ? 'Pendiente' : 'Pagado'}</span>
                            </div>
                            <div className={styles.debtDetails}>
                                {debt.installmentsPaid} / {debt.installments} cuotas pagadas
                                <br />
                                Tipo: {debt.type === 'credit_card' ? 'Tarjeta Crédito' : 'Préstamo'}
                            </div>
                        </div>
                        <div className={styles.debtFinancials}>
                            <span className={styles.remaining}>S/ {debt.remainingAmount.toFixed(2)}</span>
                            <span className={styles.total}>de S/ {debt.totalAmount.toFixed(2)}</span>
                        </div>
                    </motion.div>
                ))}
            </div>

            {(!debts || debts.length === 0) && (
                <div style={{ textAlign: 'center', marginTop: '4rem', color: 'var(--text-secondary)' }}>
                    <FiAlertCircle size={40} style={{ marginBottom: '1rem' }} />
                    <p>No tienes deudas registradas. ¡Excelente!</p>
                </div>
            )}

            <motion.button
                className={styles.fab}
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                onClick={() => setShowForm(true)}
            >
                <FiPlus size={24} />
            </motion.button>

            <AnimatePresence>
                {showForm && (
                    <DebtForm
                        onClose={handleCloseForm}
                        debtToEdit={editingDebt}
                    />
                )}
            </AnimatePresence>
        </motion.div>
    );
};

export default DebtManager;
