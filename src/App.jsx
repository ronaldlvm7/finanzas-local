import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { useEffect } from 'react';
import { seedDatabase } from './db/db';
import Layout from './layouts/Layout';
import Dashboard from './pages/Dashboard';
import Transactions from './pages/Transactions';
import Calendar from './pages/Calendar';
import Goals from './pages/Goals';
import DebtManager from './pages/DebtManager';
import Accounts from './pages/Accounts';
import Settings from './pages/Settings';
import './App.css'; // Ensure CSS is imported

function App() {
  useEffect(() => {
    // Seed DB on mount
    seedDatabase().catch(console.error);
  }, []);

  return (
    <Router>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Dashboard />} />
          <Route path="transactions" element={<Transactions />} />
          <Route path="calendar" element={<Calendar />} />
          <Route path="goals" element={<Goals />} />
          <Route path="debts" element={<DebtManager />} />
          <Route path="accounts" element={<Accounts />} />
          <Route path="settings" element={<Settings />} />
        </Route>
      </Routes>
    </Router>
  );
}

export default App;
