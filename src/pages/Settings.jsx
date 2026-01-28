import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FiDownload, FiDatabase, FiCheckCircle, FiMoon, FiSun, FiUser, FiTrash2 } from 'react-icons/fi';
import { exportToExcel } from '../utils/ExportData';
import { useTheme } from '../context/ThemeContext';
import { db } from '../db/db';
import styles from './Settings.module.css';

const Settings = () => {
    const [isExporting, setIsExporting] = useState(false);
    const [exportSuccess, setExportSuccess] = useState(false);
    const { theme, toggleTheme } = useTheme();

    const [userName, setUserName] = useState('');
    const [tempName, setTempName] = useState('');

    useEffect(() => {
        const savedName = localStorage.getItem('userName') || 'Usuario';
        setUserName(savedName);
        setTempName(savedName);
    }, []);

    const handleExport = async () => {
        setIsExporting(true);
        try {
            await exportToExcel();
            setExportSuccess(true);
            setTimeout(() => setExportSuccess(false), 3000);
        } catch (error) {
            alert('Error al exportar datos.');
        } finally {
            setIsExporting(false);
        }
    };

    const handleSaveName = () => {
        localStorage.setItem('userName', tempName);
        setUserName(tempName);
        alert('Nombre guardado correctamente');
    };

    const handleReset = async () => {
        const confirm1 = window.confirm('⚠️ ADVERTENCIA: Esto borrará TODOS tus datos de forma permanente. ¿Estás seguro?');
        if (!confirm1) return;

        const confirm2 = window.confirm('Esta acción NO se puede deshacer. ¿Continuar?');
        if (!confirm2) return;

        try {
            await db.delete();
            localStorage.clear();
            window.location.reload();
        } catch (error) {
            console.error('Error resetting database:', error);
            alert('Error al reiniciar la aplicación.');
        }
    };

    return (
        <motion.div
            className={styles.container}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
        >
            <div className={styles.header}>
                <h1>Configuración</h1>
                <p>Gestiona tu aplicación y datos</p>
            </div>

            {/* Profile Section */}
            <div className={styles.section}>
                <h2 className={styles.sectionTitle}><FiUser /> Perfil</h2>

                <div className={styles.card}>
                    <div className={styles.cardInfo}>
                        <h3>Nombre de Usuario</h3>
                        <input
                            type="text"
                            value={tempName}
                            onChange={(e) => setTempName(e.target.value)}
                            className={styles.input}
                            placeholder="Ingresa tu nombre"
                        />
                    </div>
                    <button className={styles.btnPrimary} onClick={handleSaveName}>
                        Guardar
                    </button>
                </div>
            </div>

            {/* Appearance Section */}
            <div className={styles.section}>
                <h2 className={styles.sectionTitle}>{theme === 'dark' ? <FiMoon /> : <FiSun />} Apariencia</h2>

                <div className={styles.card}>
                    <div className={styles.cardInfo}>
                        <h3>Tema de la Aplicación</h3>
                        <p>Modo {theme === 'dark' ? 'Oscuro' : 'Claro'} activado</p>
                    </div>
                    <button className={styles.btnPrimary} onClick={toggleTheme}>
                        {theme === 'dark' ? <FiSun /> : <FiMoon />}
                        {theme === 'dark' ? 'Modo Claro' : 'Modo Oscuro'}
                    </button>
                </div>
            </div>

            {/* Data Management Section */}
            <div className={styles.section}>
                <h2 className={styles.sectionTitle}><FiDatabase /> Gestión de Datos</h2>

                <div className={styles.card}>
                    <div className={styles.cardInfo}>
                        <h3>Exportar a Excel</h3>
                        <p>Descarga una copia de seguridad de todos tus movimientos, cuentas y deudas.</p>
                    </div>
                    <button
                        className={styles.btnPrimary}
                        onClick={handleExport}
                        disabled={isExporting}
                    >
                        {exportSuccess ? <FiCheckCircle /> : <FiDownload />}
                        {isExporting ? 'Exportando...' : (exportSuccess ? '¡Listo!' : 'Exportar')}
                    </button>
                </div>

                <div className={styles.card} style={{ marginTop: '1rem' }}>
                    <div className={styles.cardInfo}>
                        <h3>Reiniciar Aplicación</h3>
                        <p style={{ color: 'var(--accent-danger)' }}>⚠️ Elimina todos los datos y comienza desde cero.</p>
                    </div>
                    <button
                        className={styles.btnDanger}
                        onClick={handleReset}
                    >
                        <FiTrash2 />
                        Reiniciar
                    </button>
                </div>
            </div>
        </motion.div>
    );
};

export default Settings;

