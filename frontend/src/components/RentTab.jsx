import { useState, useCallback } from 'react';
import { useUser } from '../context/UserContext';
import RentCalendar from './RentCalendar';
import AddRentModal from './AddRentModal';

export default function RentTab() {
  const { user } = useUser();
  const [showForm, setShowForm] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  const handleCreated = useCallback(() => {
    setRefreshKey((k) => k + 1);
  }, []);

  const isAdmin = user?.role === 'admin';

  return (
    <div className="relative">
      <RentCalendar key={refreshKey} />

      {isAdmin && (
        <button
          onClick={() => setShowForm(true)}
          className="fixed bottom-24 right-5 z-30 w-14 h-14 fab rounded-2xl flex items-center justify-center text-3xl transition-all duration-300 animate-float"
        >
          <span className="text-white font-light">+</span>
        </button>
      )}

      {showForm && (
        <AddRentModal
          onClose={() => setShowForm(false)}
          onCreated={handleCreated}
        />
      )}
    </div>
  );
}
