import { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { motion } from 'framer-motion';
import { FiX } from 'react-icons/fi';
import { db } from '../../db/db';
import styles from './GoalDepositModal.module.css';

const GoalDepositModal = ({ onClose, goal }) => {
    const [amount, setAmount] = useState('');
    const [accountId, setAccountId] = useState('');
    const [error, setError] = useState('');

    const accounts = useLiveQuery(() => db.accounts.toArray());

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        const depositAmount = parseFloat(amount);
        if (!depositAmount || depositAmount <= 0) {
            setError('Ingresa un monto válido.');
            return;
        }

        if (!accountId) {
            setError('Selecciona una cuenta.');
            return;
        }

        try {
            const account = await db.accounts.get(parseInt(accountId));

            if (account.type !== 'credit' && account.balance < depositAmount) {
                setError('Fondos insuficientes en la cuenta seleccionada.');
                return;
            }

            await db.transaction('rw', db.accounts, db.goals, db.transactions, async () => {
                // Update account balance
                await db.accounts.update(parseInt(accountId), {
                    balance: account.balance - depositAmount
                });

                // Update goal current amount
                await db.goals.update(goal.id, {
                    currentAmount: goal.currentAmount + depositAmount
                });

                // Create transaction record
                await db.transactions.add({
                    date: new Date(),
                    amount: depositAmount,
                    type: 'expense',
                    categoryId: null,
                    accountId: parseInt(accountId),
                    destinationAccountId: null,
                    relatedDebtId: null,
                    relatedGoalId: goal.id,
                    note: `Aporte a meta: ${goal.name}`
                });
            });

            onClose();
        } catch (err) {
            console.error('Error depositing to goal:', err);
            setError('Error al procesar el depósito.');
        }
    };

    return (
        <motion.div
            className={styles.overlay}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
        >
            <motion.div
                className={styles.modal}
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
            >
                <button className={styles.closeButton} onClick={onClose}>
                    <FiX />
                </button>

                <div className={styles.header}>
                    <h2>Depositar a Meta</h2>
                    <p className={styles.goalName}>{goal.icon} {goal.name}</p>
                </div>

                <form onSubmit={handleSubmit}>
                    <div className={styles.formGroup}>
                        <label>Monto a Depositar (S/)</label>
                        <input
                            required
                            type="number"
                            step="0.01"
                            className={styles.input}
                            value={amount}
                            onChange={(e) => setAmount(e.target.value)}
                            placeholder="0.00"
                            autoFocus
                        />
                    </div>

                    <div className={styles.formGroup}>
                        <label>Desde Cuenta</label>
                        <select
                            required
                            className={styles.select}
                            value={accountId}
                            onChange={(e) => setAccountId(e.target.value)}
                        >
                            <option value="">Selecciona cuenta...</option>
                            {accounts?.map(acc => (
                                <option key={acc.id} value={acc.id}>
                                    {acc.name} (S/ {acc.balance.toFixed(2)})
                                </option>
                            ))}
                        </select>
                    </div>

                    {error && (
                        <div style={{
                            backgroundColor: 'rgba(239, 68, 68, 0.1)',
                            border: '1px solid #ef4444',
                            color: '#ef4444',
                            padding: '10px',
                            borderRadius: '8px',
                            marginBottom: '15px',
                            fontSize: '0.9rem'
                        }}>
                            ⚠️ {error}
                        </div>
                    )}

                    <div className={styles.actions}>
                        <button type="button" className={styles.btnCancel} onClick={onClose}>
                            Cancelar
                        </button>
                        <button type="submit" className={styles.btnSubmit}>
                            Depositar
                        </button>
                    </div>
                </form>
            </motion.div>
        </motion.div>
    );
};

export default GoalDepositModal;
