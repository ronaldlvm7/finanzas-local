import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../../db/db';
import { FiArrowDown, FiArrowUp } from 'react-icons/fi';
import styles from './StatCard.module.css';

const StatCard = () => {
    // Get current month range
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0);

    const transactions = useLiveQuery(() =>
        db.transactions
            .where('date')
            .between(startOfMonth, endOfMonth, true, true)
            .toArray()
    );

    const income = transactions?.filter(t => t.type === 'income').reduce((acc, t) => acc + t.amount, 0) || 0;
    const expense = transactions?.filter(t => t.type === 'expense').reduce((acc, t) => acc + t.amount, 0) || 0;

    return (
        <div className={styles.container}>
            <div className={styles.card}>
                <div className={`${styles.iconBox} ${styles.income}`}>
                    <FiArrowDown />
                </div>
                <div className={styles.info}>
                    <span className={styles.label}>Ingresos</span>
                    <span className={`${styles.amount} ${styles.textIncome}`}>
                        S/ {income.toLocaleString('es-PE', { minimumFractionDigits: 2 })}
                    </span>
                </div>
            </div>

            <div className={styles.divider}></div>

            <div className={styles.card}>
                <div className={`${styles.iconBox} ${styles.expense}`}>
                    <FiArrowUp />
                </div>
                <div className={styles.info}>
                    <span className={styles.label}>Egresos</span>
                    <span className={`${styles.amount} ${styles.textExpense}`}>
                        S/ {expense.toLocaleString('es-PE', { minimumFractionDigits: 2 })}
                    </span>
                </div>
            </div>
        </div>
    );
};

export default StatCard;
