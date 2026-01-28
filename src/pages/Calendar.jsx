import { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../db/db';
import { motion, AnimatePresence } from 'framer-motion';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameMonth, isSameDay, addMonths, subMonths, isToday, addDays } from 'date-fns';
import { es } from 'date-fns/locale';
import styles from './Calendar.module.css';
import { FiChevronLeft, FiChevronRight, FiPlus } from 'react-icons/fi';
import DebtDetailsModal from '../components/transactions/DebtDetailsModal';
import TransactionForm from '../components/transactions/TransactionForm';
import TransactionDetailsModal from '../components/transactions/TransactionDetailsModal';
import ConfirmationModal from '../components/common/ConfirmationModal';
import { deleteTransaction } from '../utils/transactionActions';

const Calendar = () => {
    const [currentDate, setCurrentDate] = useState(new Date());
    const [selectedInstallment, setSelectedInstallment] = useState(null);
    const [showTransactionForm, setShowTransactionForm] = useState(false);
    const [selectedRecurring, setSelectedRecurring] = useState(null);
    const [selectedTransaction, setSelectedTransaction] = useState(null); // For viewing details
    const [formDate, setFormDate] = useState(null); // To pass date to form

    // Deletion State
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [txToDelete, setTxToDelete] = useState(null);

    const transactions = useLiveQuery(() =>
        db.transactions.toArray()
    );

    const debts = useLiveQuery(() =>
        db.debts.where('status').equals('pending').toArray()
    );

    const recurringExpenses = useLiveQuery(() => db.recurring_expenses.toArray());

    const monthStart = startOfMonth(currentDate);
    const monthEnd = endOfMonth(currentDate);
    const days = eachDayOfInterval({ start: monthStart, end: monthEnd });

    // Helper to find events for a day
    const getEventsForDay = (day) => {
        const dayEvents = [];

        // 1. Actual transactions (Income, Expense, Transfer, Paid Debt, Paid Recurring)
        const txs = transactions?.filter(t => isSameDay(new Date(t.date), day));
        if (txs) {
            txs.forEach(t => {
                // Enrich title if related to recurring or debt
                let displayTitle = t.note || (t.type === 'income' ? 'Ingreso' : 'Gasto');
                // We'll fetch more details for the modal later, or pass full object

                // If it's a recurring payment that happened
                if (t.relatedRecurringId) {
                    // We can try to find the name from recurringExpenses if needed, 
                    // but t.note might be empty or generic. Ideally we stored the name in t.note or similar.
                    // The requirement is to show details.
                }

                dayEvents.push({
                    id: `tx-${t.id}`,
                    type: t.type === 'transfer' ? 'transfer' : (t.type === 'income' ? 'income' : 'expense'),
                    title: displayTitle,
                    amount: t.amount,
                    originalTx: t // Store full object for modal
                });
            });
        }

        // 2. Projected Installments
        if (debts) {
            debts.forEach(d => {
                if (d.startDate && d.installments > 0) {
                    const start = new Date(d.startDate);
                    // Check if 'day' matches any installment date
                    for (let i = 0; i < d.installments; i++) {
                        // Logic: projected date = start + i months
                        const projectedDate = addMonths(start, i);

                        if (isSameDay(projectedDate, day)) {
                            // Check if paid
                            const isPaid = i < (d.installmentsPaid || 0);
                            if (!isPaid) {
                                dayEvents.push({
                                    id: `inst-${d.id}-${i}`,
                                    type: 'installment',
                                    title: `Cuota ${i + 1}/${d.installments} - ${d.name}`,
                                    amount: d.installmentAmount || 0,
                                    // Custom data for modal
                                    debtId: d.id,
                                    debtName: d.name,
                                    index: i,
                                    totalInstallments: d.installments,
                                    date: projectedDate
                                });
                            }
                        }
                    }
                }
            });
        }

        // 3. Recurring Expenses Projection
        if (recurringExpenses) {
            recurringExpenses.forEach(r => {
                if (day.getDate() === r.dayOfMonth) {
                    // Check if paid in this specific month
                    const isPaid = transactions?.some(t =>
                        t.relatedRecurringId === r.id &&
                        isSameMonth(new Date(t.date), day)
                    );

                    if (!isPaid) {
                        dayEvents.push({
                            id: `rec-${r.id}-${format(day, 'yyyy-MM-dd')}`,
                            type: 'recurring',
                            status: 'pending',
                            title: `${r.name}`,
                            amount: r.amount,
                            // Custom data
                            recurringId: r.id,
                            date: day,
                            debtName: r.name // reusing prop for modal
                        });
                    }
                }
            });
        }

        return dayEvents;
    };

    const nextMonth = () => setCurrentDate(addMonths(currentDate, 1));
    const prevMonth = () => setCurrentDate(subMonths(currentDate, 1));

    // Fill empty slots for grid alignment (start of month)
    const startDay = monthStart.getDay(); // 0 Sunday
    const blanks = Array(startDay).fill(null);

    const handleTxDeleteRequest = (tx) => {
        setTxToDelete(tx);
        // Close details modal first
        setSelectedTransaction(null);
        setIsDeleteModalOpen(true);
    };

    const confirmDelete = async () => {
        if (!txToDelete) return;
        await deleteTransaction(txToDelete);
        setIsDeleteModalOpen(false);
        setTxToDelete(null);
    };

    return (
        <motion.div
            className={styles.container}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
        >
            <div className={styles.header}>
                <h1>Calendario Financiero</h1>
                <div className={styles.monthNav}>
                    <button onClick={prevMonth} className={styles.navBtn}><FiChevronLeft /></button>
                    <h2>{format(currentDate, 'MMMM yyyy', { locale: es })}</h2>
                    <button onClick={nextMonth} className={styles.navBtn}><FiChevronRight /></button>
                </div>
            </div>

            <div className={styles.grid}>
                {['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'].map(day => (
                    <div key={day} className={styles.dayName}>{day}</div>
                ))}

                {blanks.map((_, i) => (
                    <div key={`blank-${i}`} className={styles.dayCell} style={{ opacity: 0 }}></div>
                ))}

                {days.map(day => {
                    const events = getEventsForDay(day);

                    return (
                        <div
                            key={day.toISOString()}
                            className={`${styles.dayCell} ${isToday(day) ? styles.currentDay : ''} ${styles.cellHover}`}
                            onClick={(e) => {
                                // Optional: Click on empty cell
                            }}
                        >
                            <div className={styles.dayHeader}>
                                <div className={styles.dayNumber}>{format(day, 'd')}</div>
                                {/* Small + button on hover */}
                                <button
                                    className={styles.addBtnSmall}
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        setFormDate(format(day, 'yyyy-MM-dd')); // Set date
                                        setShowTransactionForm(true);
                                    }}
                                >
                                    <FiPlus />
                                </button>
                            </div>

                            {events.map(ev => (
                                <div
                                    key={ev.id}
                                    className={`${styles.event} ${styles['event-' + ev.type]}`}
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        if (ev.type === 'installment') {
                                            setSelectedInstallment(ev);
                                        } else if (ev.type === 'recurring' && ev.status === 'pending') {
                                            setSelectedRecurring(ev);
                                        } else if (ev.originalTx) {
                                            // It's a real transaction
                                            setSelectedTransaction(ev.originalTx);
                                        }
                                    }}
                                    style={{ cursor: 'pointer' }}
                                >
                                    <span>{ev.title}</span>
                                    <span>{ev.type === 'installment' ? '⚠️' : (ev.type === 'recurring' ? (ev.status === 'paid' ? '✅' : '🔴') : '')} {ev.amount.toFixed(0)}</span>
                                </div>
                            ))}
                        </div>
                    );
                })}
            </div>

            <AnimatePresence>
                {selectedInstallment && (
                    <DebtDetailsModal
                        installmentData={selectedInstallment}
                        mode="debt"
                        onClose={() => setSelectedInstallment(null)}
                    />
                )}
                {selectedRecurring && (
                    <DebtDetailsModal
                        installmentData={{
                            ...selectedRecurring,
                            amount: selectedRecurring.amount,
                            debtName: selectedRecurring.title
                        }}
                        mode="recurring"
                        recurringData={selectedRecurring}
                        onClose={() => setSelectedRecurring(null)}
                    />
                )}

                {selectedTransaction && (
                    <TransactionDetailsModal
                        transaction={selectedTransaction}
                        onClose={() => setSelectedTransaction(null)}
                        onDelete={handleTxDeleteRequest}
                    />
                )}

                {showTransactionForm && (
                    // Pass date if set
                    <TransactionForm
                        onClose={() => {
                            setShowTransactionForm(false);
                            setFormDate(null);
                        }}
                        initialDate={formDate} // You might need to add this prop to TransactionForm
                    />
                )}
            </AnimatePresence>

            <button
                className={styles.fab}
                onClick={() => setShowTransactionForm(true)}
            >
                <FiPlus />
            </button>

            <ConfirmationModal
                isOpen={isDeleteModalOpen}
                onClose={() => setIsDeleteModalOpen(false)}
                onConfirm={confirmDelete}
                title="Eliminar Transacción"
                message="¿Estás seguro de que deseas eliminar esta transacción del calendario? Se revertirán los cambios en el saldo."
            />
        </motion.div>
    );
};

export default Calendar;
