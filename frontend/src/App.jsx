import { useState, useCallback } from 'react';
import { UserProvider, useUser } from './context/UserContext';
import UserSelector from './components/UserSelector';
import BottomNav from './components/BottomNav';
import ExpenseList from './components/ExpenseList';
import UtilityTab from './components/UtilityTab';
import DebtDashboard from './components/DebtDashboard';
import RentTab from './components/RentTab';
import PayTab from './components/PayTab';

function AppContent() {
  const { user } = useUser();
  const [tab, setTab] = useState('expenses');

  if (!user) {
    return <UserSelector />;
  }

  return (
    <div className="max-w-md mx-auto min-h-screen bg-sky-50 flex flex-col">
      <UserSelector />

      <main className="flex-1 overflow-y-auto pt-4 pb-24">
        {tab === 'expenses' && <ExpenseList />}
        {tab === 'utilities' && <UtilityTab />}
        {tab === 'debts' && <DebtDashboard />}
        {tab === 'rent' && <RentTab />}
        {tab === 'pay' && <PayTab />}
      </main>

      <BottomNav active={tab} onChange={setTab} />
    </div>
  );
}

export default function App() {
  return (
    <UserProvider>
      <AppContent />
    </UserProvider>
  );
}
