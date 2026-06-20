import { useState, useEffect } from 'react';
import { fetchUsers, createTransaction } from '../lib/api';

const avatarClasses = ['avatar-1', 'avatar-2', 'avatar-3', 'avatar-4'];

export default function ExpenseForm({ onClose, onCreated }) {
  const [users, setUsers] = useState([]);
  const [debtorId, setDebtorId] = useState('');
  const [creditorId, setCreditorId] = useState('');
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchUsers().then(setUsers).catch(() => {});
  }, []);

  async function handleSubmit(e) {
    e.preventDefault();
    const amt = parseFloat(amount);
    if (!debtorId || !creditorId || !amt || amt <= 0 || !description || debtorId === creditorId) return;

    setSubmitting(true);
    try {
      await createTransaction({
        payer_id: creditorId,
        description,
        shares: [{ debtor_id: debtorId, amount: amt }],
      });
      onCreated();
      onClose();
    } catch (err) {
      alert(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  const debtor = users.find(u => u.id === debtorId);
  const creditor = users.find(u => u.id === creditorId);

  return (
    <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-end justify-center animate-fade-in" onClick={onClose}>
      <div
        className="glass-strong w-full max-w-md rounded-t-3xl max-h-[90vh] overflow-y-auto shadow-2xl animate-slide-up"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 z-10 rounded-t-3xl overflow-hidden"
          style={{ background: 'linear-gradient(135deg, #0ea5e9 0%, #6366f1 100%)' }}>
          <div className="px-6 py-4">
            <div className="w-10 h-1 bg-white/40 rounded-full mx-auto mb-3" />
            <h2 className="text-xl font-black text-white">New Debt</h2>
            <p className="text-blue-100 text-xs mt-0.5">Who owes whom?</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-5">
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2.5">
              <span className="inline-block mr-1.5">📤</span>Who Owes?
            </label>
            <div className="grid grid-cols-2 gap-2">
              {users.map((u, i) => (
                <button
                  key={u.id}
                  type="button"
                  onClick={() => setDebtorId(u.id)}
                  disabled={u.id === creditorId}
                  className={`touch-target px-3 py-3 rounded-xl text-sm font-semibold border-2 transition-all duration-200 flex items-center gap-2 disabled:opacity-40 ${
                    debtorId === u.id
                      ? 'border-red-400 bg-gradient-to-r from-red-50 to-orange-50 text-red-700 shadow-sm'
                      : 'border-gray-150 bg-gray-50 text-gray-500 hover:border-gray-300'
                  }`}
                >
                  <div className={`w-6 h-6 rounded-md flex items-center justify-center text-white font-bold text-[10px] ${avatarClasses[i % 4]}`}>
                    {u.name.split(' ').map(w => w[0]).join('').slice(0, 2)}
                  </div>
                  <span className="truncate">{u.name}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-center">
            <svg className="w-6 h-6 text-gray-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
            </svg>
            <span className="text-xs text-gray-400 font-medium mx-2">owes money to</span>
            <svg className="w-6 h-6 text-gray-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
            </svg>
          </div>

          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2.5">
              <span className="inline-block mr-1.5">📥</span>To Whom?
            </label>
            <div className="grid grid-cols-2 gap-2">
              {users.map((u, i) => (
                <button
                  key={u.id}
                  type="button"
                  onClick={() => setCreditorId(u.id)}
                  disabled={u.id === debtorId}
                  className={`touch-target px-3 py-3 rounded-xl text-sm font-semibold border-2 transition-all duration-200 flex items-center gap-2 disabled:opacity-40 ${
                    creditorId === u.id
                      ? 'border-green-400 bg-gradient-to-r from-green-50 to-emerald-50 text-green-700 shadow-sm'
                      : 'border-gray-150 bg-gray-50 text-gray-500 hover:border-gray-300'
                  }`}
                >
                  <div className={`w-6 h-6 rounded-md flex items-center justify-center text-white font-bold text-[10px] ${avatarClasses[i % 4]}`}>
                    {u.name.split(' ').map(w => w[0]).join('').slice(0, 2)}
                  </div>
                  <span className="truncate">{u.name}</span>
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2.5">
              <span className="inline-block mr-1.5">💵</span>Amount
            </label>
            <div className="relative">
              <input
                type="number"
                inputMode="decimal"
                placeholder="0"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-full px-4 py-3 text-lg font-bold border-2 border-gray-150 rounded-xl focus:ring-2 focus:ring-sky-300 focus:border-sky-400 outline-none bg-gray-50 text-sky-700 transition-all"
                required
                min="0"
                step="0.01"
              />
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-gray-400 font-medium pointer-events-none">THB</span>
            </div>
          </div>

          {debtor && creditor && amount > 0 && (
            <div className="rounded-2xl p-4 text-center"
              style={{ background: 'linear-gradient(135deg, #fef2f2, #f0fdf4)' }}>
              <p className="text-sm font-bold text-gray-700">
                <span className="text-red-500">{debtor.name}</span>
                {' owes '}
                <span className="gradient-text">{Number(amount).toLocaleString()} THB</span>
                {' to '}
                <span className="text-green-500">{creditor.name}</span>
              </p>
            </div>
          )}

          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2.5">
              <span className="inline-block mr-1.5">📝</span>Description
            </label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="e.g. Groceries, Electricity bill..."
              className="w-full px-4 py-3 text-sm font-medium border-2 border-gray-150 rounded-xl focus:ring-2 focus:ring-sky-300 focus:border-sky-400 outline-none bg-gray-50 transition-all"
              required
            />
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
              disabled={submitting || !debtorId || !creditorId || !amount || !description || debtorId === creditorId}
              className="flex-1 touch-target btn-primary text-white font-bold rounded-2xl py-3.5 text-sm disabled:opacity-50 disabled:shadow-none transition-all"
            >
              {submitting ? 'Saving...' : 'Save Debt'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
