import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FiX } from 'react-icons/fi';
import { db } from '../../db/db';
import styles from './DebtForm.module.css';

const DebtForm = ({ onClose, debtToEdit = null }) => {
    const [formData, setFormData] = useState({
        name: '',
        type: 'personal', // personal, bank_loan, credit_card
        totalAmount: '',
        installments: 1,
        startDate: new Date().toISOString().split('T')[0],
        dueDate: '', // Optional: if single payment
        status: 'pending' // pending, paid
    });

    useEffect(() => {
        if (debtToEdit) {
            setFormData(debtToEdit);
        }
    }, [debtToEdit]);

    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            const totalAmount = parseFloat(formData.totalAmount);
            const installments = parseInt(formData.installments);

            const dataToSave = {
                ...formData,
                totalAmount: totalAmount,
                remainingAmount: debtToEdit ? debtToEdit.remainingAmount : totalAmount, // If new, remaining = total
                installments: installments,
                installmentsPaid: debtToEdit ? debtToEdit.installmentsPaid : 0,
                installmentAmount: installments > 0 ? (totalAmount / installments) : totalAmount,
                dueDate: formData.dueDate ? new Date(formData.dueDate) : null
            };

            // If it's a credit card, it might work differently (revolving), but for now treat as fixed debt

            if (debtToEdit) {
                await db.debts.update(debtToEdit.id, dataToSave);
            } else {
                await db.debts.add(dataToSave);
            }
            onClose();
        } catch (error) {
            console.error("Error saving debt:", error);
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
                    <h2>{debtToEdit ? 'Editar Deuda' : 'Nueva Deuda'}</h2>
                </div>

                <form onSubmit={handleSubmit} className={styles.formGrid}>
                    <div className={styles.formGroup}>
                        <label>Nombre / Concepto</label>
                        <input
                            required
                            type="text"
                            className={styles.input}
                            value={formData.name}
                            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                            placeholder="Ej. Préstamo BCP, Tarjeta CMR"
                        />
                    </div>

                    <div className={styles.row}>
                        <div className={styles.formGroup}>
                            <label>Tipo</label>
                            <select
                                className={styles.select}
                                value={formData.type}
                                onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                            >
                                <option value="personal">Préstamo Personal</option>
                                <option value="bank_loan">Préstamo Bancario</option>
                                <option value="credit_card">Tarjeta de Crédito</option>
                            </select>
                        </div>
                        <div className={styles.formGroup}>
                            <label>Monto Total (S/)</label>
                            <input
                                required
                                type="number"
                                step="0.01"
                                className={styles.input}
                                value={formData.totalAmount}
                                onChange={(e) => setFormData({ ...formData, totalAmount: e.target.value })}
                                placeholder="0.00"
                            />
                        </div>
                    </div>

                    <div className={styles.row}>
                        <div className={styles.formGroup}>
                            <label>Cuotas</label>
                            <input
                                required
                                type="number"
                                min="1"
                                className={styles.input}
                                value={formData.installments}
                                onChange={(e) => setFormData({ ...formData, installments: e.target.value })}
                            />
                        </div>
                        <div className={styles.formGroup}>
                            <label>Fecha Inicio</label>
                            <input
                                type="date"
                                className={styles.input}
                                value={formData.startDate}
                                onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                            />
                        </div>
                    </div>

                    <div className={styles.actions}>
                        <button type="button" className={styles.btnCancel} onClick={onClose}>
                            Cancelar
                        </button>
                        <button type="submit" className={styles.btnSubmit}>
                            {debtToEdit ? 'Actualizar' : 'Registrar Deuda'}
                        </button>
                    </div>
                </form>
            </motion.div>
        </motion.div>
    );
};

export default DebtForm;
