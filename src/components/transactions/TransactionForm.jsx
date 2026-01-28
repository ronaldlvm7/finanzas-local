import { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../../db/db';
import { motion } from 'framer-motion';
import styles from './TransactionForm.module.css';
import { FiX } from 'react-icons/fi';

const TransactionForm = ({ onClose, initialDate }) => {
    const [type, setType] = useState('expense');
    const [amount, setAmount] = useState('');
    const [date, setDate] = useState(initialDate || new Date().toISOString().split('T')[0]);
    const [categoryId, setCategoryId] = useState('');
    const [accountId, setAccountId] = useState('');

    const [destinationAccountId, setDestinationAccountId] = useState('');
    const [note, setNote] = useState('');

    // New fields for Loans/Debts
    const [lenderName, setLenderName] = useState('');
    const [deadline, setDeadline] = useState(''); // Used as Start Date for installments
    const [installments, setInstallments] = useState(1);

    // New fields for Recurring

    const [recurringName, setRecurringName] = useState('');
    const [validationError, setValidationError] = useState('');



    const [selectedDebtId, setSelectedDebtId] = useState('');

    // Fetch resources
    const categories = useLiveQuery(() => {
        if (type === 'debt_payment' || type === 'transfer' || type === 'loan') return [];
        const queryType = type === 'recurring' ? 'expense' : type;
        return db.categories.where('type').equals(queryType).toArray();
    }, [type]);

    const accounts = useLiveQuery(() => db.accounts.toArray());
    const pendingDebts = useLiveQuery(() => db.debts.where('status').equals('pending').toArray());

    const handleSubmit = async (e) => {
        e.preventDefault();
        setValidationError('');

        // 1. Generic Validation
        if (!amount || !date) {
            setValidationError('Por favor completa el monto y la fecha.');
            return;
        }

        // 2. Type-specific Validation
        if (type !== 'recurring' && type !== 'loan' && !accountId) {
            setValidationError('Por favor selecciona una cuenta.');
            return;
        }

        if (type === 'loan') {
            if (!lenderName || !deadline) {
                setValidationError('Por favor completa los detalles del préstamo.');
                return;
            }
            if (!accountId) { // Destination account for loan
                setValidationError('Por favor selecciona la cuenta de destino.');
                return;
            }
        }

        if (type === 'transfer' && !destinationAccountId) {
            setValidationError('Por favor selecciona la cuenta de destino.');
            return;
        }

        if (type === 'debt_payment' && !selectedDebtId) {
            setValidationError('Por favor selecciona la deuda a pagar.');
            return;
        }

        if ((type === 'income' || type === 'expense' || type === 'recurring') && !categoryId) {
            setValidationError('Por favor selecciona una categoría.');
            return;
        }

        if (type === 'recurring' && !recurringName) {
            setValidationError('Por favor ingresa el nombre del gasto recurrente.');
            return;
        }


        const valAmount = parseFloat(amount);

        // Fetch account to check balance only if accountId exists
        let currentAccount = null;
        if (accountId) {
            currentAccount = await db.accounts.get(parseInt(accountId));
        }

        // Validation: Insufficient Funds
        // Only for Expenses, Transfers, and Debt Payments
        if ((type === 'expense' || type === 'transfer' || type === 'debt_payment') && currentAccount && currentAccount.type !== 'credit') {
            if (currentAccount.balance < valAmount) {
                setValidationError('Fondos insuficientes en la cuenta seleccionada.');
                return;
            }
        }

        await db.transaction('rw', db.transactions, db.accounts, db.debts, db.recurring_expenses, async () => {
            let finalType = type;
            let debtId = null;

            // Handle Recurring Rule Creation
            if (type === 'recurring') {
                const derivedDay = parseInt(date.split('-')[2]);
                await db.recurring_expenses.add({
                    name: recurringName,
                    amount: valAmount,
                    dayOfMonth: derivedDay,
                    categoryId: parseInt(categoryId)
                });
                return;
            }

            // Handle Loans (Create Debt)
            if (type === 'loan') {
                finalType = 'income'; // It's an income transaction effectively
                const numInstallments = parseInt(installments) || 1;
                debtId = await db.debts.add({
                    name: lenderName || 'Préstamo sin nombre',
                    type: 'bank_loan', // Generic for now
                    status: 'pending',
                    dueDate: deadline ? new Date(deadline) : null,
                    totalAmount: valAmount,
                    remainingAmount: valAmount,
                    installments: numInstallments,
                    installmentsPaid: 0,
                    installmentAmount: valAmount / numInstallments,
                    startDate: deadline ? new Date(deadline) : new Date()
                });
            }

            // Handle Debt Payment
            if (type === 'debt_payment') {
                finalType = 'expense'; // Logic flow is expense
                // Update Debt
                const debt = await db.debts.get(parseInt(selectedDebtId));
                if (debt) {
                    const newRemaining = debt.remainingAmount - valAmount;
                    const newPaid = debt.installmentsPaid + 1;
                    await db.debts.update(debt.id, {
                        remainingAmount: newRemaining > 0 ? newRemaining : 0,
                        installmentsPaid: newPaid,
                        status: newRemaining <= 0.1 ? 'paid' : 'pending'
                    });
                }
            }

            // Add transaction record
            await db.transactions.add({
                date: new Date(date),
                amount: valAmount,
                type: finalType,
                categoryId: (type === 'transfer' || type === 'debt_payment' || type === 'loan') ? null : parseInt(categoryId),
                accountId: parseInt(accountId),
                destinationAccountId: type === 'transfer' ? parseInt(destinationAccountId) : null,
                relatedDebtId: type === 'debt_payment' ? parseInt(selectedDebtId) : debtId,
                note: type === 'loan' ? `Préstamo: ${lenderName}` : (type === 'debt_payment' ? `Pago Deuda` : note)
            });

            // Update Account Balance
            if (accountId && currentAccount) {
                const account = currentAccount;
                const destAccount = type === 'transfer' ? await db.accounts.get(parseInt(destinationAccountId)) : null;

                if (type === 'income' || type === 'loan') {
                    await db.accounts.update(parseInt(accountId), { balance: account.balance + valAmount });
                } else if (type === 'expense' || type === 'debt_payment') {
                    await db.accounts.update(parseInt(accountId), { balance: account.balance - valAmount });
                } else if (type === 'transfer') {
                    await db.accounts.update(parseInt(accountId), { balance: account.balance - valAmount });
                    await db.accounts.update(parseInt(destinationAccountId), { balance: destAccount.balance + valAmount });
                }
            }
        });

        onClose();
    };

    return (
        <div className={styles.backdrop}>
            <motion.div
                className={styles.modal}
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
            >
                <div className={styles.header}>
                    <h2>Nueva Transacción</h2>
                    <button onClick={onClose} className={styles.closeBtn}><FiX /></button>
                </div>

                <div className={styles.tabs}>
                    <button className={type === 'income' ? styles.activeTab : ''} onClick={() => setType('income')}>Ingreso</button>
                    <button className={type === 'expense' ? styles.activeTab : ''} onClick={() => setType('expense')}>Gasto</button>
                    <button className={type === 'transfer' ? styles.activeTab : ''} onClick={() => setType('transfer')}>Transf.</button>
                    <button className={type === 'debt_payment' ? styles.activeTab : ''} onClick={() => setType('debt_payment')}>Pago Deuda</button>
                    <button className={type === 'loan' ? styles.activeTab : ''} onClick={() => setType('loan')}>Préstamo</button>
                    <button className={type === 'recurring' ? styles.activeTab : ''} onClick={() => setType('recurring')}>Recurrente</button>
                </div>

                <form onSubmit={handleSubmit} className={styles.form}>
                    <div className={styles.group}>
                        <label>Monto</label>
                        <input
                            type="number"
                            value={amount}
                            onChange={e => setAmount(e.target.value)}
                            placeholder="0.00"
                            step="0.01"
                            autoFocus
                            required
                        />
                    </div>

                    {/* Conditional Fields based on Type */}

                    {type === 'debt_payment' && (
                        <div className={styles.group}>
                            <label>Deuda a Pagar</label>
                            <select value={selectedDebtId} onChange={e => setSelectedDebtId(e.target.value)} required>
                                <option value="">Selecciona deuda/préstamo...</option>
                                {pendingDebts?.map(d => (
                                    <option key={d.id} value={d.id}>{d.name} (Resta S/ {d.remainingAmount.toFixed(2)})</option>
                                ))}
                            </select>
                        </div>
                    )}

                    {type === 'recurring' && (
                        <div className={styles.group}>
                            <label>Nombre del Gasto</label>
                            <input type="text" value={recurringName} onChange={e => setRecurringName(e.target.value)} placeholder="Ej. Alquiler, Internet" required />
                        </div>
                    )}

                    {type === 'loan' && (
                        <>
                            <div className={styles.group}>
                                <label>Destino (Tú)</label>
                                <select value={accountId} onChange={e => setAccountId(e.target.value)} required>
                                    <option value="">Cuenta que recibe...</option>
                                    {accounts?.map(acc => (
                                        <option key={acc.id} value={acc.id}>{acc.name} (S/ {acc.balance.toFixed(2)})</option>
                                    ))}
                                </select>
                            </div>
                            <div className={styles.group}>
                                <label>Prestamista / Origen</label>
                                <input type="text" value={lenderName} onChange={e => setLenderName(e.target.value)} placeholder="Ej. Banco BCP, Juan Pérez" required />
                            </div>
                            <div className={styles.group} style={{ flexDirection: 'row', gap: '10px' }}>
                                <div style={{ flex: 1 }}>
                                    <label>Total Cuotas</label>
                                    <input type="number" value={installments} onChange={e => setInstallments(e.target.value)} min="1" required />
                                </div>
                                <div className={styles.amountHint}>
                                    {amount && installments > 0 ? `~ S/ ${(amount / installments).toFixed(2)} / mes` : ''}
                                </div>
                            </div>
                            <div className={styles.group}>
                                <label>Fecha Primer Pago</label>
                                <input type="date" value={deadline} onChange={e => setDeadline(e.target.value)} required />
                            </div>
                        </>
                    )}

                    {(type === 'income' || type === 'expense' || type === 'debt_payment') && (
                        <div className={styles.group}>
                            <label>{type === 'debt_payment' ? 'Pagar desde Cuenta' : 'Cuenta'}</label>
                            <select value={accountId} onChange={e => setAccountId(e.target.value)} required>
                                <option value="">Selecciona cuenta...</option>
                                {accounts?.map(acc => (
                                    <option key={acc.id} value={acc.id}>{acc.name} (S/ {acc.balance.toFixed(2)})</option>
                                ))}
                            </select>
                        </div>
                    )}

                    {type === 'transfer' && (
                        <>
                            <div className={styles.group}>
                                <label>Desde Cuenta</label>
                                <select value={accountId} onChange={e => setAccountId(e.target.value)} required>
                                    <option value="">Selecciona origen...</option>
                                    {accounts?.map(acc => (
                                        <option key={acc.id} value={acc.id}>{acc.name} (S/ {acc.balance.toFixed(2)})</option>
                                    ))}
                                </select>
                            </div>
                            <div className={styles.group}>
                                <label>Hacia Cuenta</label>
                                <select value={destinationAccountId} onChange={e => setDestinationAccountId(e.target.value)} required>
                                    <option value="">Selecciona destino...</option>
                                    {accounts?.filter(acc => acc.id !== parseInt(accountId)).map(acc => (
                                        <option key={acc.id} value={acc.id}>{acc.name} (S/ {acc.balance.toFixed(2)})</option>
                                    ))}
                                </select>
                            </div>
                        </>
                    )}

                    {(type === 'income' || type === 'expense' || type === 'recurring') && (
                        <div className={styles.group}>
                            <label>Categoría</label>
                            <select value={categoryId} onChange={e => setCategoryId(e.target.value)} required>
                                <option value="">Selecciona...</option>
                                {categories?.map(cat => (
                                    <option key={cat.id} value={cat.id}>{cat.name}</option>
                                ))}
                            </select>
                        </div>
                    )}

                    <div className={styles.group}>
                        <label>{type === 'recurring' ? 'Fecha Primer Pago' : 'Fecha'}</label>
                        <input type="date" value={date} onChange={e => setDate(e.target.value)} required />
                    </div>

                    <div className={styles.group}>
                        <label>Nota</label>
                        <input type="text" value={note} onChange={e => setNote(e.target.value)} placeholder="Descripción opcional" />
                    </div>

                    {validationError && (
                        <div className={styles.errorAlert}>
                            ⚠️ {validationError}
                        </div>
                    )}

                    <button type="submit" className={styles.submitBtn}>Guardar</button>
                </form>
            </motion.div>
        </div>
    );
};

export default TransactionForm;
