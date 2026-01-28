import { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { motion, AnimatePresence } from 'framer-motion';
import { FiPlus, FiEdit2, FiTrash2 } from 'react-icons/fi';
import { db } from '../db/db';
import AccountForm from '../components/accounts/AccountForm';
import styles from './Accounts.module.css';

const Accounts = () => {
    const [showForm, setShowForm] = useState(false);
    const [editingAccount, setEditingAccount] = useState(null);

    const accounts = useLiveQuery(() => db.accounts.toArray());

    const handleDelete = async (id) => {
        // Prevent deleting if it's the last account? Or check dependencies?
        // For now, prompt warning about transactions.
        if (window.confirm('¿Estás seguro? Al eliminar una cuenta, sus transacciones históricas podrían quedar huérfanas o necesitar corrección.')) {
            await db.accounts.delete(id);
        }
    };

    const handleEdit = (acc) => {
        setEditingAccount(acc);
        setShowForm(true);
    };

    const handleCloseForm = () => {
        setShowForm(false);
        setEditingAccount(null);
    };

    return (
        <motion.div
            className={styles.container}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
        >
            <div className={styles.header}>
                <h1>Mis Cuentas</h1>
                <p>Administra tus fuentes de dinero y crédito</p>
            </div>

            <div className={styles.grid}>
                {accounts?.map((acc) => (
                    <motion.div
                        key={acc.id}
                        className={styles.accountCard}
                        layout
                    >
                        <div className={styles.cardHeader}>
                            <span className={styles.accountName}>{acc.name}</span>
                            <span className={styles.accountType}>{acc.type}</span>
                        </div>

                        <div className={`${styles.balance} ${acc.balance >= 0 ? styles.positive : styles.negative}`}>
                            S/ {acc.balance.toFixed(2)}
                        </div>

                        <div className={styles.actions}>
                            <button className={styles.btnAction} onClick={() => handleEdit(acc)}>
                                <FiEdit2 /> Editar
                            </button>
                            <button className={`${styles.btnAction} ${styles.btnDelete}`} onClick={() => handleDelete(acc.id)}>
                                <FiTrash2 /> Eliminar
                            </button>
                        </div>
                    </motion.div>
                ))}
            </div>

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
                    <AccountForm
                        onClose={handleCloseForm}
                        accountToEdit={editingAccount}
                    />
                )}
            </AnimatePresence>
        </motion.div>
    );
};

export default Accounts;
