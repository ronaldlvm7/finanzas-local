import { NavLink } from 'react-router-dom';
import { FiHome, FiList, FiTarget, FiUser } from 'react-icons/fi';
import styles from './BottomNav.module.css';

const navItems = [
    { path: '/', icon: FiHome, label: 'Home' },
    { path: '/transactions', icon: FiList, label: 'Movimientos' },
    { path: '/goals', icon: FiTarget, label: 'Metas' },
    { path: '/settings', icon: FiUser, label: 'Perfil' },
];

const BottomNav = () => {
    return (
        <nav className={styles.bottomNav}>
            {navItems.map((item) => (
                <NavLink
                    key={item.path}
                    to={item.path}
                    className={({ isActive }) =>
                        `${styles.navItem} ${isActive ? styles.active : ''}`
                    }
                    end={item.path === '/'}
                >
                    <item.icon />
                    <span>{item.label}</span>
                </NavLink>
            ))}
        </nav>
    );
};

export default BottomNav;
