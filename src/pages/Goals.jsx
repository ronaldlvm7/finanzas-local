import { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { motion, AnimatePresence } from 'framer-motion';
import { FiPlus, FiEdit2, FiTrash2, FiTrendingUp } from 'react-icons/fi';
import { db } from '../db/db';
import GoalForm from '../components/goals/GoalForm';
import GoalDepositModal from '../components/goals/GoalDepositModal';
import styles from './Goals.module.css';

const Goals = () => {
    const [showForm, setShowForm] = useState(false);
    const [editingGoal, setEditingGoal] = useState(null);
    const [depositingGoal, setDepositingGoal] = useState(null);

    const goals = useLiveQuery(() => db.goals.toArray());

    const handleDelete = async (id) => {
        if (window.confirm('¿Estás seguro de eliminar esta meta?')) {
            await db.goals.delete(id);
        }
    };

    const handleEdit = (goal) => {
        setEditingGoal(goal);
        setShowForm(true);
    };

    const handleCloseForm = () => {
        setShowForm(false);
        setEditingGoal(null);
    };

    return (
        <motion.div
            className={styles.container}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
        >
            <div className={styles.header}>
                <h1>Metas de Ahorro</h1>
                <p>Visualiza y alcanza tus objetivos financieros</p>
            </div>

            <div className={styles.grid}>
                {goals?.map((goal) => {
                    const progress = Math.min((goal.currentAmount / goal.targetAmount) * 100, 100);

                    return (
                        <motion.div
                            key={goal.id}
                            className={styles.goalCard}
                            layout
                            initial={{ scale: 0.9, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                        >
                            <div className={styles.cardHeader}>
                                <div>
                                    <h3 className={styles.goalName}>{goal.icon} {goal.name}</h3>
                                    {goal.deadline && (
                                        <div className={styles.goalDeadline}>Meta: {goal.deadline}</div>
                                    )}
                                </div>
                            </div>

                            <div className={styles.amounts}>
                                <span className={styles.currentAmount}>S/ {parseFloat(goal.currentAmount).toFixed(2)}</span>
                                <span>de S/ {parseFloat(goal.targetAmount).toFixed(2)}</span>
                            </div>

                            <div className={styles.progressBarContainer}>
                                <div
                                    className={styles.progressBar}
                                    style={{ width: `${progress}%` }}
                                ></div>
                            </div>
                            <div className={styles.percentage}>{progress.toFixed(1)}% completado</div>

                            <div className={styles.actions}>
                                <button className={styles.btnAction} onClick={() => setDepositingGoal(goal)}>
                                    <FiTrendingUp /> Depositar
                                </button>
                                <button className={styles.btnAction} onClick={() => handleEdit(goal)}>
                                    <FiEdit2 /> Editar
                                </button>
                                <button className={`${styles.btnAction} ${styles.btnDelete}`} onClick={() => handleDelete(goal.id)}>
                                    <FiTrash2 /> Eliminar
                                </button>
                            </div>
                        </motion.div>
                    );
                })}
            </div>

            {(!goals || goals.length === 0) && (
                <div style={{ textAlign: 'center', marginTop: '4rem', color: 'var(--text-secondary)' }}>
                    <p>No tienes metas creadas aún. ¡Empieza hoy!</p>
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
                    <GoalForm
                        onClose={handleCloseForm}
                        goalToEdit={editingGoal}
                    />
                )}
                {depositingGoal && (
                    <GoalDepositModal
                        onClose={() => setDepositingGoal(null)}
                        goal={depositingGoal}
                    />
                )}
            </AnimatePresence>
        </motion.div>
    );
};

export default Goals;
