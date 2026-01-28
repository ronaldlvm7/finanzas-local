import { NavLink } from 'react-router-dom';
import { FiHome, FiList, FiTarget, FiSettings, FiCalendar, FiCreditCard, FiBriefcase } from 'react-icons/fi';
import styles from './Sidebar.module.css';
import { motion } from 'framer-motion';

const navItems = [
    { path: '/', icon: FiHome, label: 'Home' },
    { path: '/transactions', icon: FiList, label: 'Movimientos' },
    { path: '/calendar', icon: FiCalendar, label: 'Calendario' },
    { path: '/goals', icon: FiTarget, label: 'Metas' },
    { path: '/accounts', icon: FiBriefcase, label: 'Cuentas' },
    { path: '/debts', icon: FiCreditCard, label: 'Deudas' },
    { path: '/settings', icon: FiSettings, label: 'Perfil' },
];

const Sidebar = () => {
    return (
        <nav className={styles.nav}>
            <div className={styles.logo}>
                <div className={styles.logoIcon}></div>
                <span className={styles.logoText}>Finanzas</span>
            </div>

            <ul className={styles.navList}>
                {navItems.map((item) => (
                    <li key={item.path}>
                        <NavLink
                            to={item.path}
                            className={({ isActive }) =>
                                `${styles.link} ${isActive ? styles.active : ''}`
                            }
                        >
                            {({ isActive }) => (
                                <>
                                    <item.icon size={24} />
                                    <span className={styles.label}>{item.label}</span>
                                    {isActive && (
                                        <motion.div
                                            layoutId="activeIndicator"
                                            className={styles.activeIndicator}
                                        />
                                    )}
                                </>
                            )}
                        </NavLink>
                    </li>
                ))}
            </ul>
        </nav>
    );
};

export default Sidebar;
