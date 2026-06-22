import { useState, useEffect, useCallback } from 'react';
import { useUser } from '../context/UserContext';
import { fetchTransactions, deleteTransaction } from '../lib/api';
import ExpenseForm from './ExpenseForm';

const avatarClasses = ['avatar-1', 'avatar-2', 'avatar-3', 'avatar-4'];
const userAvatars = {
  'Wai Phyo Aung': 0,
  'Nyi Lynn Htwe': 1,
  'Arkar Min Thant Kyaw': 2,
  'Htet Oo Wai Yan': 3,
};

const categoryInfo = {
  electricity: { label: 'Electricity', icon: '⚡', color: 'bg-amber-50 text-amber-700 border-amber-200' },
  water: { label: 'Water', icon: '💧', color: 'bg-blue-50 text-blue-700 border-blue-200' },
  oil: { label: 'Oil', icon: '🛢️', color: 'bg-gray-50 text-gray-700 border-gray-200' },
  other: { label: 'Other', icon: '📌', color: 'bg-purple-50 text-purple-700 border-purple-200' },
};

export default function UtilityTab() {
  const { user } = useUser();
  const [transactions, setTransactions] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const isAdmin = user?.role === 'admin';

  const load = useCallback(() => {
    setLoading(true);
    fetchTransactions()
      .then(setTransactions)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => { load(); }, [load]);

  const filtered = transactions.filter((txn) => {
    if (!['electricity', 'water', 'oil', 'other'].includes(txn.category)) return false;
    if (isAdmin) return true;
    return txn.payer_id === user?.id || txn.shares.some((s) => s.debtor_id === user?.id);
  });

  async function handleDelete(id) {
    if (!confirm('Delete this transaction? (Admin only)')) return;
    try {
      await deleteTransaction(id, user.id);
      load();
    } catch (err) {
      alert(err.message);
    }
  }

  function formatTime(iso) {
    const d = new Date(iso);
    const now = new Date();
    const diffMs = now - d;
    const diffMin = Math.floor(diffMs / 60000);
    const diffHr = Math.floor(diffMs / 3600000);
    const diffDay = Math.floor(diffMs / 86400000);

    if (diffMin < 1) return 'Just now';
    if (diffMin < 60) return `${diffMin}m ago`;
    if (diffHr < 24) return `${diffHr}h ago`;
    if (diffDay < 7) return `${diffDay}d ago`;
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  }

  function getAvatar(name) {
    const idx = userAvatars[name] ?? 0;
    return avatarClasses[idx % 4];
  }

  return (
    <div className="relative pb-4">
      <div className="px-4 mb-4">
        <h2 className="text-xl font-black text-gray-800">Utilities 💡</h2>
        <p className="text-xs text-gray-400 mt-0.5">Electricity, water, internet & other bills</p>
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center py-16">
          <div className="w-10 h-10 rounded-full border-3 border-amber-200 border-t-amber-500 animate-spin" />
          <p className="text-sm text-gray-400 mt-3">Loading...</p>
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-16 px-4">
          <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-amber-100 to-yellow-100 mx-auto flex items-center justify-center text-3xl shadow-inner mb-4">
            💡
          </div>
          <p className="font-bold text-gray-600">No utility bills yet</p>
          <p className="text-sm text-gray-400 mt-1">Tap the + button to add one</p>
        </div>
      ) : (
        <div className="space-y-3 px-4">
          {filtered.map((txn) => (
            <div key={txn.id} className="glass rounded-2xl shadow-sm card-hover overflow-hidden">
              <div className="p-4">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-3 flex-1 min-w-0">
                    <div className={`w-9 h-9 rounded-xl flex items-center justify-center text-white font-bold text-xs shadow flex-shrink-0 ${getAvatar(txn.payer_name)}`}>
                      {txn.payer_name.split(' ').map(w => w[0]).join('').slice(0, 2)}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <p className="font-bold text-gray-800 text-sm truncate">{txn.description}</p>
                        {txn.category && categoryInfo[txn.category] && (
                          <span className={`flex-shrink-0 px-1.5 py-0.5 rounded-md text-[10px] font-semibold border ${categoryInfo[txn.category].color}`}>
                            {categoryInfo[txn.category].icon}
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-gray-400 mt-0.5">{formatTime(txn.created_at)}</p>
                    </div>
                  </div>
                  <span className="text-lg font-black gradient-text ml-3 whitespace-nowrap">
                    {Number(txn.amount).toLocaleString()} THB
                  </span>
                </div>

                {txn.shares.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {txn.shares.map((s) => (
                      <span
                        key={s.id}
                        className="bg-gradient-to-r from-amber-50 to-yellow-50 text-amber-700 px-2.5 py-1 rounded-lg text-xs font-semibold border border-amber-100/50"
                      >
                        {s.debtor_name} owes {txn.payer_name} {Number(s.amount).toLocaleString()} THB
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {isAdmin && (
                <button
                  onClick={() => handleDelete(txn.id)}
                  className="w-full text-center py-2 text-xs text-red-400 font-semibold hover:text-red-600 hover:bg-red-50 transition-all border-t border-gray-50"
                >
                  Delete
                </button>
              )}
            </div>
          ))}
        </div>
      )}

      <button
        onClick={() => setShowForm(true)}
        className="fixed bottom-24 right-5 z-30 w-14 h-14 fab rounded-2xl flex items-center justify-center text-3xl transition-all duration-300 animate-float"
      >
        <span className="text-white font-light">+</span>
      </button>

      {showForm && (
        <ExpenseForm
          onClose={() => setShowForm(false)}
          onCreated={load}
          defaultCategory="electricity"
        />
      )}
    </div>
  );
}
