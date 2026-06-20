import { useState, useEffect } from 'react';
import { fetchUsers, createRentPrepayment } from '../lib/api';
import { useUser } from '../context/UserContext';

const avatarClasses = ['avatar-1', 'avatar-2', 'avatar-3', 'avatar-4'];
const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

export default function AddRentModal({ onClose, onCreated }) {
  const { user } = useUser();
  const [users, setUsers] = useState([]);
  const [payerId, setPayerId] = useState('');
  const [monthsCount, setMonthsCount] = useState(1);
  const [startMonthIdx, setStartMonthIdx] = useState(new Date().getMonth());
  const [startYear, setStartYear] = useState(new Date().getFullYear());
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchUsers().then(setUsers).catch(() => {});
  }, []);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!payerId || monthsCount < 1) return;

    const startMonth = `${startYear}-${String(startMonthIdx + 1).padStart(2, '0')}-01`;

    setSubmitting(true);
    try {
      await createRentPrepayment(
        { payer_id: payerId, months: monthsCount, start_month: startMonth },
        user.id
      );
      onCreated();
      onClose();
    } catch (err) {
      alert(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  const endDate = new Date(startYear, startMonthIdx + monthsCount - 1, 1);

  return (
    <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-end justify-center animate-fade-in" onClick={onClose}>
      <div
        className="glass-strong w-full max-w-md rounded-t-3xl max-h-[85vh] overflow-y-auto shadow-2xl animate-slide-up"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 z-10 rounded-t-3xl overflow-hidden"
          style={{ background: 'linear-gradient(135deg, #0ea5e9 0%, #6366f1 100%)' }}>
          <div className="px-6 py-4">
            <div className="w-10 h-1 bg-white/40 rounded-full mx-auto mb-3" />
            <h2 className="text-xl font-black text-white">Add Prepaid Rent</h2>
            <p className="text-blue-100 text-xs mt-0.5">Admin only</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-5">
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2.5">
              <span className="inline-block mr-1.5">👤</span>Who Prepaid?
            </label>
            <div className="grid grid-cols-2 gap-2">
              {users.map((u, i) => (
                <button
                  key={u.id}
                  type="button"
                  onClick={() => setPayerId(u.id)}
                  className={`touch-target px-3 py-3 rounded-xl text-sm font-semibold border-2 transition-all duration-200 flex items-center gap-2 ${
                    payerId === u.id
                      ? 'border-sky-400 bg-gradient-to-r from-sky-50 to-blue-50 text-sky-700 shadow-sm'
                      : 'border-gray-150 bg-gray-50 text-gray-500 hover:border-gray-300'
                  }`}
                >
                  <div className={`w-6 h-6 rounded-md flex items-center justify-center text-white font-bold text-[10px] ${avatarClasses[i % 4]}`}>
                    {u.name.split(' ').map(w => w[0]).join('').slice(0, 2)}
                  </div>
                  <span className="truncate text-left">{u.name}</span>
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2.5">
              <span className="inline-block mr-1.5">📅</span>Number of Months
            </label>
            <div className="flex items-center justify-center gap-4">
              <button
                type="button"
                onClick={() => setMonthsCount(Math.max(1, monthsCount - 1))}
                className="touch-target w-14 h-14 glass rounded-2xl text-2xl font-black text-gray-500 hover:text-gray-700 transition-all shadow-sm active:scale-95"
              >
                −
              </button>
              <span className="text-3xl font-black gradient-text w-16 text-center">{monthsCount}</span>
              <button
                type="button"
                onClick={() => setMonthsCount(monthsCount + 1)}
                className="touch-target w-14 h-14 glass rounded-2xl text-2xl font-black text-gray-500 hover:text-gray-700 transition-all shadow-sm active:scale-95"
              >
                +
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">Start Month</label>
              <select
                value={startMonthIdx}
                onChange={(e) => setStartMonthIdx(parseInt(e.target.value))}
                className="w-full px-3 py-3 text-sm font-medium border-2 border-gray-150 rounded-xl focus:ring-2 focus:ring-sky-300 focus:border-sky-400 outline-none bg-gray-50"
              >
                {MONTHS.map((m, i) => (
                  <option key={m} value={i}>{m}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">Year</label>
              <select
                value={startYear}
                onChange={(e) => setStartYear(parseInt(e.target.value))}
                className="w-full px-3 py-3 text-sm font-medium border-2 border-gray-150 rounded-xl focus:ring-2 focus:ring-sky-300 focus:border-sky-400 outline-none bg-gray-50"
              >
                {[2025, 2026, 2027, 2028].map((y) => (
                  <option key={y} value={y}>{y}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="rounded-2xl p-4 text-center"
            style={{ background: 'linear-gradient(135deg, #f0f9ff, #e0f2fe)' }}>
            <p className="text-sm font-bold text-sky-700">
              Coverage: <span className="gradient-text">{MONTHS[startMonthIdx]} {startYear}</span>
              {' → '}
              <span className="gradient-text">{MONTHS[endDate.getMonth()]} {endDate.getFullYear()}</span>
            </p>
            <p className="text-xs text-sky-500 mt-1 font-medium">{monthsCount} month{monthsCount > 1 ? 's' : ''} total</p>
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 touch-target border-2 border-gray-200 text-gray-500 font-bold rounded-2xl py-3.5 text-sm hover:bg-gray-50 transition-all"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="flex-1 touch-target btn-primary text-white font-bold rounded-2xl py-3.5 text-sm disabled:opacity-50 disabled:shadow-none transition-all"
            >
              {submitting ? 'Saving...' : 'Save'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
