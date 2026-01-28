import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FiX } from 'react-icons/fi';
import { db } from '../../db/db';
import styles from './AccountForm.module.css';

const AccountForm = ({ onClose, accountToEdit = null }) => {
    const [formData, setFormData] = useState({
        name: '',
        type: 'debit',
        balance: 0
    });

    useEffect(() => {
        if (accountToEdit) {
            setFormData(accountToEdit);
        }
    }, [accountToEdit]);

    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            const dataToSave = {
                ...formData,
                balance: parseFloat(formData.balance)
            };

            if (accountToEdit) {
                await db.accounts.update(accountToEdit.id, dataToSave);
            } else {
                await db.accounts.add(dataToSave);
            }
            onClose();
        } catch (error) {
            console.error("Error saving account:", error);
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
                    <h2>{accountToEdit ? 'Editar Cuenta' : 'Nueva Cuenta'}</h2>
                </div>

                <form onSubmit={handleSubmit}>
                    <div className={styles.formGroup}>
                        <label>Nombre de la Cuenta</label>
                        <input
                            required
                            type="text"
                            className={styles.input}
                            value={formData.name}
                            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                            placeholder="Ej. BCP Ahorros"
                        />
                    </div>

                    <div className={styles.formGroup}>
                        <label>Tipo</label>
                        <select
                            className={styles.select}
                            value={formData.type}
                            onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                        >
                            <option value="debit">Débito / Ahorros</option>
                            <option value="cash">Efectivo</option>
                            <option value="credit">Tarjeta de Crédito</option>
                        </select>
                    </div>

                    <div className={styles.formGroup}>
                        <label>Saldo / Línea Actual (S/)</label>
                        <input
                            required
                            type="number"
                            step="0.01"
                            className={styles.input}
                            value={formData.balance}
                            onChange={(e) => setFormData({ ...formData, balance: e.target.value })}
                        />
                        {formData.type === 'credit' && (
                            <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '5px' }}>
                                Para tarjetas de crédito, ingresa el saldo como negativo si es deuda.
                            </p>
                        )}
                    </div>

                    <div className={styles.actions}>
                        <button type="button" className={styles.btnCancel} onClick={onClose}>
                            Cancelar
                        </button>
                        <button type="submit" className={styles.btnSubmit}>
                            {accountToEdit ? 'Actualizar' : 'Crear Cuenta'}
                        </button>
                    </div>
                </form>
            </motion.div>
        </motion.div>
    );
};

export default AccountForm;
