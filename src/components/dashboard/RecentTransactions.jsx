import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../../db/db';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { FiShoppingBag, FiCreditCard, FiDollarSign } from 'react-icons/fi';
import styles from './RecentTransactions.module.css';

const getIconForCategory = (categoryName) => {
    // Simple mapping demo
    const lower = categoryName?.toLowerCase() || '';
    if (lower.includes('comida') || lower.includes('super')) return <FiShoppingBag />;
    if (lower.includes('suscrip')) return <FiCreditCard />;
    return <FiDollarSign />;
};

const RecentTransactions = () => {
    const transactions = useLiveQuery(() =>
        db.transactions
            .orderBy('date')
            .reverse()
            .limit(5)
            .toArray()
    );

    // We need to fetch category names for these transactions
    // In a real app we might use a compound query or join, but for <5 items, fetching individually is fine
    // Or we rely on the fact we store categoryId. 
    // For simplicity, let's assume we might expand the object or just show amounts first.
    // Let's do a quick lookup helper or just render what we have.
    // Ideally we join. Let's do a quick 'useEffect' style fetch or just live with IDs for a second
    // ACTUALLY: Dexie hooks are great. Let's assume we'll just display ID or mock name for speed,
    // then refine. Better: Let's fetch categories too.

    // Better approach: Join in the render or use a complex query.
    // For V1, let's just use the ID or a placeholder text if we don't have the map.

    // Let's create a map of categories to names
    const categories = useLiveQuery(() => db.categories.toArray());
    const catMap = categories?.reduce((acc, cat) => ({ ...acc, [cat.id]: cat.name }), {}) || {};

    return (
        <div className={styles.container}>
            <div className={styles.header}>
                <h3>Movimientos Recientes</h3>
                <span className={styles.seeAll}>Ver más</span>
            </div>

            <div className={styles.list}>
                {transactions?.map(t => (
                    <div key={t.id} className={styles.item}>
                        <div className={styles.iconWrapper}>
                            {getIconForCategory(catMap[t.categoryId])}
                        </div>
                        <div className={styles.details}>
                            <span className={styles.catName}>{catMap[t.categoryId] || 'General'}</span>
                            <span className={styles.date}>
                                {format(t.date, 'dd MMM yyyy', { locale: es })}
                            </span>
                        </div>
                        <div className={`${styles.amount} ${t.type === 'income' ? styles.income : styles.expense}`}>
                            {t.type === 'expense' ? '-' : '+'} S/ {t.amount.toFixed(2)}
                        </div>
                    </div>
                ))}
                {transactions?.length === 0 && (
                    <p className={styles.empty}>No hay movimientos aún</p>
                )}
            </div>
        </div>
    );
};

export default RecentTransactions;
