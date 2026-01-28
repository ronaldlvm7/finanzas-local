import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import BalanceCard from '../components/dashboard/BalanceCard';
import StatCard from '../components/dashboard/StatCard';
import TrendChart from '../components/dashboard/TrendChart';
import RecentTransactions from '../components/dashboard/RecentTransactions';
import TransactionForm from '../components/transactions/TransactionForm';
import { FiPlus } from 'react-icons/fi';
import styles from './Dashboard.module.css';

import { useNavigate } from 'react-router-dom';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../db/db';

const Dashboard = () => {
    const [showForm, setShowForm] = useState(false);
    const [userName, setUserName] = useState('Usuario');
    const navigate = useNavigate();

    const goals = useLiveQuery(() => db.goals.toArray());

    useEffect(() => {
        const savedName = localStorage.getItem('userName') || 'Usuario';
        setUserName(savedName);
    }, []);

    return (
        <motion.div
            className={styles.container}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5 }}
        >
            <header className={styles.header}>
                <h1>Hola, {userName}</h1>
                <p>Aquí está tu reporte financiero</p>
            </header>

            <div className={styles.topGrid}>
                <div className={styles.balanceArea}>
                    <BalanceCard />
                </div>
                <div className={styles.statsArea}>
                    <StatCard />
                </div>
            </div>

            <div className={styles.section}>
                <TrendChart />
            </div>

            <div className={styles.section}>
                <RecentTransactions />
            </div>

            <div className={styles.section}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <h3>Metas de Ahorro</h3>
                    <button
                        onClick={() => navigate('/goals')}
                        style={{ background: 'none', border: 'none', color: 'var(--accent-primary)', cursor: 'pointer' }}
                    >
                        Ver todas
                    </button>
                </div>

                <div className={styles.goalsGrid} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1rem', marginTop: '1rem' }}>
                    {goals?.slice(0, 3).map(goal => {
                        const progress = Math.min((goal.currentAmount / goal.targetAmount) * 100, 100);
                        return (
                            <div key={goal.id} style={{ background: 'var(--bg-secondary)', padding: '1rem', borderRadius: '12px', border: '1px solid var(--border-color)' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                                    <span style={{ fontWeight: '600' }}>{goal.icon} {goal.name}</span>
                                    <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{progress.toFixed(0)}%</span>
                                </div>
                                <div style={{ height: '6px', background: 'var(--bg-tertiary)', borderRadius: '3px', overflow: 'hidden' }}>
                                    <div style={{ width: `${progress}%`, background: 'var(--accent-primary)', height: '100%' }}></div>
                                </div>
                                <div style={{ marginTop: '5px', fontSize: '0.8rem', color: 'var(--text-secondary)', textAlign: 'right' }}>
                                    S/ {goal.currentAmount} / {goal.targetAmount}
                                </div>
                            </div>
                        );
                    })}
                    {(!goals || goals.length === 0) && <p style={{ color: 'var(--text-secondary)' }}>No hay metas activas.</p>}
                </div>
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
                {showForm && <TransactionForm onClose={() => setShowForm(false)} />}
            </AnimatePresence>
        </motion.div>
    );
};

export default Dashboard;
