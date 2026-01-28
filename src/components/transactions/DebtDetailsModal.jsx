import { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../../db/db';
import { motion } from 'framer-motion';
import { FiX, FiCheck } from 'react-icons/fi';
import styles from './TransactionForm.module.css'; // Reusing styles

const DebtDetailsModal = ({ onClose, installmentData, mode = 'debt' }) => {
    const [accountId, setAccountId] = useState('');
    const accounts = useLiveQuery(() => db.accounts.toArray());

    const handlePay = async () => {
        if (!accountId) return;

        const valAmount = installmentData.amount;
        // Validation needs to also fetch account
        const account = await db.accounts.get(parseInt(accountId));

        if (account.type !== 'credit' && account.balance < valAmount) {
            alert('Fondos insuficientes.');
            return;
        }

        await db.transaction('rw', db.transactions, db.accounts, db.debts, db.recurring_expenses, async () => {
            // 1. Register Expense Transaction
            await db.transactions.add({
                date: new Date(),
                amount: valAmount,
                type: 'expense',
                categoryId: mode === 'recurring' ? installmentData.categoryId : null,
                accountId: parseInt(accountId),
                destinationAccountId: null,
                relatedDebtId: mode === 'debt' ? installmentData.debtId : null,
                relatedRecurringId: mode === 'recurring' ? installmentData.recurringId : null,
                note: mode === 'recurring'
                    ? `Pago Recurrente: ${installmentData.debtName}`
                    : `Pago Cuota ${installmentData.index + 1}/${installmentData.totalInstallments} - ${installmentData.debtName}`
            });

            // 2. Reduce Account Balance
            await db.accounts.update(parseInt(accountId), { balance: account.balance - valAmount });

            if (mode === 'debt') {
                // 3. Update Debt Status
                // Get current debt state to be safe
                const debt = await db.debts.get(installmentData.debtId);
                const newRemaining = debt.remainingAmount - valAmount;

                // Logic: Mark this installment paid? 
                // We are using `installmentsPaid` counter.
                let newInstallmentsPaid = debt.installmentsPaid + 1;
                if (newInstallmentsPaid > debt.installments) newInstallmentsPaid = debt.installments;

                const newStatus = newRemaining <= 0.1 ? 'paid' : 'pending';

                await db.debts.update(installmentData.debtId, {
                    remainingAmount: newRemaining > 0 ? newRemaining : 0,
                    status: newStatus,
                    installmentsPaid: newInstallmentsPaid
                });
            }
        });

        onClose();
    };

    return (
        <div className={styles.backdrop} style={{ zIndex: 2000 }}>
            <motion.div
                className={styles.modal}
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
            >
                <div className={styles.header}>
                    <h2>{mode === 'recurring' ? 'Detalle de Pago Recurrente' : 'Detalle de Cuota'}</h2>
                    <button onClick={onClose} className={styles.closeBtn}><FiX /></button>
                </div>

                <div style={{ padding: '20px', textAlign: 'center' }}>
                    <h3 style={{ marginBottom: '10px', color: 'var(--accent-primary)' }}>{installmentData.debtName}</h3>

                    {mode === 'debt' && (
                        <p style={{ fontSize: '1.2rem', marginBottom: '5px' }}>Cuota {installmentData.index + 1} de {installmentData.totalInstallments}</p>
                    )}

                    <p style={{ fontSize: '2rem', fontWeight: 'bold', marginBottom: '20px' }}>S/ {installmentData.amount.toFixed(2)}</p>

                    <div style={{ textAlign: 'left', marginBottom: '20px' }}>
                        <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Fecha Vencimiento: {new Date(installmentData.date).toLocaleDateString()}</p>
                    </div>

                    <div className={styles.group} style={{ textAlign: 'left' }}>
                        <label>Pagar desde Cuenta</label>
                        <select value={accountId} onChange={e => setAccountId(e.target.value)} required>
                            <option value="">Selecciona cuenta...</option>
                            {accounts?.map(acc => (
                                <option key={acc.id} value={acc.id}>{acc.name} (S/ {acc.balance.toFixed(2)})</option>
                            ))}
                        </select>
                    </div>

                    <button
                        onClick={handlePay}
                        className={styles.submitBtn}
                        disabled={!accountId}
                        style={{ marginTop: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px' }}
                    >
                        <FiCheck /> Confirmar Pago
                    </button>
                </div>
            </motion.div>
        </div>
    );
};

export default DebtDetailsModal;
