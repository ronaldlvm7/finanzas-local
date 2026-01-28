import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FiX } from 'react-icons/fi';
import { db } from '../../db/db';
import styles from './GoalForm.module.css';

const GoalForm = ({ onClose, goalToEdit = null }) => {
    const [formData, setFormData] = useState({
        name: '',
        targetAmount: '',
        currentAmount: '', // Optional start amount
        deadline: '',
        color: '#6366f1',
        icon: '🎯'
    });

    useEffect(() => {
        if (goalToEdit) {
            setFormData(goalToEdit);
        }
    }, [goalToEdit]);

    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            const dataToSave = {
                ...formData,
                targetAmount: parseFloat(formData.targetAmount),
                currentAmount: parseFloat(formData.currentAmount) || 0,
            };

            if (goalToEdit) {
                await db.goals.update(goalToEdit.id, dataToSave);
            } else {
                await db.goals.add(dataToSave);
            }
            onClose();
        } catch (error) {
            console.error("Error saving goal:", error);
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
                    <h2>{goalToEdit ? 'Editar Meta' : 'Nueva Meta de Ahorro'}</h2>
                </div>

                <form onSubmit={handleSubmit}>
                    <div className={styles.formGroup}>
                        <label>Nombre de la Meta</label>
                        <input
                            required
                            type="text"
                            className={styles.input}
                            value={formData.name}
                            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                            placeholder="Ej. Viaje a Cusco"
                        />
                    </div>

                    <div className={styles.formGroup}>
                        <label>Monto Objetivo (S/)</label>
                        <input
                            required
                            type="number"
                            step="0.01"
                            className={styles.input}
                            value={formData.targetAmount}
                            onChange={(e) => setFormData({ ...formData, targetAmount: e.target.value })}
                            placeholder="0.00"
                        />
                    </div>

                    <div className={styles.formGroup}>
                        <label>Ahorro Inicial / Actual (S/)</label>
                        <input
                            type="number"
                            step="0.01"
                            className={styles.input}
                            value={formData.currentAmount}
                            onChange={(e) => setFormData({ ...formData, currentAmount: e.target.value })}
                            placeholder="0.00"
                        />
                    </div>

                    <div className={styles.formGroup}>
                        <label>Fecha Límite (Opcional)</label>
                        <input
                            type="date"
                            className={styles.input}
                            value={formData.deadline}
                            onChange={(e) => setFormData({ ...formData, deadline: e.target.value })}
                        />
                    </div>

                    <div className={styles.actions}>
                        <button type="button" className={styles.btnCancel} onClick={onClose}>
                            Cancelar
                        </button>
                        <button type="submit" className={styles.btnSubmit}>
                            {goalToEdit ? 'Actualizar' : 'Crear Meta'}
                        </button>
                    </div>
                </form>
            </motion.div>
        </motion.div>
    );
};

export default GoalForm;
