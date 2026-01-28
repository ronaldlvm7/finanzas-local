import { Outlet } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import BottomNav from '../components/BottomNav';
import styles from './Layout.module.css';

const Layout = () => {
    return (
        <div className={styles.container}>
            <Sidebar />
            <main className={styles.main}>
                <Outlet />
            </main>
            <BottomNav />
        </div>
    );
};

export default Layout;
