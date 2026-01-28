import { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../../db/db';
import { motion, AnimatePresence } from 'framer-motion';
import { FiChevronLeft, FiChevronRight } from 'react-icons/fi';
import styles from './BalanceCard.module.css';

const BalanceCard = () => {
    const accounts = useLiveQuery(() => db.accounts.toArray());
    const [currentIndex, setCurrentIndex] = useState(0);

    if (!accounts || accounts.length === 0) {
        return (
            <div className={styles.card}>
                <div className={styles.header}>
                    <span className={styles.label}>Sin Cuentas</span>
                </div>
                <div className={styles.balance}>S/ 0.00</div>
            </div>
        );
    }

    const currentAccount = accounts[currentIndex];

    const handlePrev = () => {
        setCurrentIndex((prev) => (prev === 0 ? accounts.length - 1 : prev - 1));
    };

    const handleNext = () => {
        setCurrentIndex((prev) => (prev === accounts.length - 1 ? 0 : prev + 1));
    };

    return (
        <div className={styles.cardContainer}>
            {accounts.length > 1 && (
                <button className={styles.navButton} onClick={handlePrev}>
                    <FiChevronLeft />
                </button>
            )}

            <AnimatePresence mode="wait">
                <motion.div
                    key={currentAccount.id}
                    className={styles.card}
                    initial={{ opacity: 0, x: 50 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -50 }}
                    transition={{ duration: 0.3 }}
                >
                    <div className={styles.header}>
                        <span className={styles.label}>{currentAccount.name}</span>
                        <span className={styles.accountType}>{currentAccount.type}</span>
                    </div>

                    <div className={styles.balance}>
                        <span className={styles.currency}>S/</span>
                        {currentAccount.balance.toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </div>

                    <div className={styles.footer}>
                        <div className={styles.chip}>
                            {currentAccount.type === 'credit' ? 'Crédito' : currentAccount.type === 'debit' ? 'Débito' : 'Efectivo'}
                        </div>
                        <div className={styles.date}>
                            {new Date().toLocaleDateString('es-PE', { weekday: 'long', day: 'numeric', month: 'long' })}
                        </div>
                    </div>

                    {accounts.length > 1 && (
                        <div className={styles.indicators}>
                            {accounts.map((_, idx) => (
                                <div
                                    key={idx}
                                    className={`${styles.indicator} ${idx === currentIndex ? styles.activeIndicator : ''}`}
                                />
                            ))}
                        </div>
                    )}
                </motion.div>
            </AnimatePresence>

            {accounts.length > 1 && (
                <button className={styles.navButton} onClick={handleNext}>
                    <FiChevronRight />
                </button>
            )}
        </div>
    );
};

export default BalanceCard;

