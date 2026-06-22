import { useState, useEffect } from 'react';
import { fetchUsers, createTransaction } from '../lib/api';

const avatarClasses = ['avatar-1', 'avatar-2', 'avatar-3', 'avatar-4'];

const categories = [
  { key: 'electricity', label: 'Electricity', icon: '⚡' },
  { key: 'water', label: 'Water', icon: '💧' },
  { key: 'oil', label: 'Oil', icon: '🛢️' },
  { key: 'other', label: 'Other', icon: '📌' },
];

export default function ExpenseForm({ onClose, onCreated, defaultCategory = 'electricity' }) {
  const [users, setUsers] = useState([]);
  const [splitMode, setSplitMode] = useState('equal');
  const [payerId, setPayerId] = useState('');
  const [category, setCategory] = useState(defaultCategory);
  const [debtorIds, setDebtorIds] = useState([]);
  const [totalAmount, setTotalAmount] = useState('');
  const [customAmounts, setCustomAmounts] = useState({});
  const [description, setDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchUsers().then(setUsers).catch(() => {});
  }, []);

  function toggleDebtor(id) {
    setDebtorIds((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
      const newCustom = { ...customAmounts };
      Object.keys(newCustom).forEach((k) => {
        if (!next.includes(k)) delete newCustom[k];
      });
      setCustomAmounts(newCustom);
      return next;
    });
  }

  function getPerPerson() {
    const total = parseFloat(totalAmount);
    if (!total || total <= 0 || debtorIds.length === 0) return 0;
    return Math.round((total / debtorIds.length) * 100) / 100;
  }

  function isValid() {
    if (!payerId || !description || debtorIds.length === 0 || payerId === debtorIds[0] && debtorIds.length === 1) return false;
    if (splitMode === 'equal') {
      const total = parseFloat(totalAmount);
      return total > 0;
    }
    return debtorIds.every((id) => {
      const amt = parseFloat(customAmounts[id]);
      return amt > 0;
    });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!isValid()) return;

    setSubmitting(true);
    try {
      let shares;
      if (splitMode === 'equal') {
        const per = getPerPerson();
        shares = debtorIds.map((id) => ({ debtor_id: id, amount: per }));
      } else {
        shares = debtorIds.map((id) => ({ debtor_id: id, amount: parseFloat(customAmounts[id]) }));
      }

      await createTransaction({
        payer_id: payerId,
        description,
        category,
        shares,
      });
      onCreated();
      onClose();
    } catch (err) {
      alert(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  const payer = users.find((u) => u.id === payerId);
  const selectedDebtors = users.filter((u) => debtorIds.includes(u.id));
  const isPayerAlsoDebtor = debtorIds.includes(payerId);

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
            <h2 className="text-xl font-black text-white">New Bill</h2>
            <p className="text-blue-100 text-xs mt-0.5">Add expense & split among housemates</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-5">
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2.5">
              <span className="inline-block mr-1.5">🏷️</span>Category
            </label>
            <div className="grid grid-cols-4 gap-2">
              {categories.map((cat) => (
                <button
                  key={cat.key}
                  type="button"
                  onClick={() => setCategory(cat.key)}
                  className={`touch-target px-2 py-2.5 rounded-xl text-xs font-semibold border-2 transition-all duration-200 flex flex-col items-center gap-1 ${
                    category === cat.key
                      ? 'border-sky-400 bg-sky-50 text-sky-700 shadow-sm'
                      : 'border-gray-150 bg-gray-50 text-gray-500 hover:border-gray-300'
                  }`}
                >
                  <span className="text-base">{cat.icon}</span>
                  {cat.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2.5">
              <span className="inline-block mr-1.5">💳</span>Who Paid?
            </label>
            <div className="grid grid-cols-2 gap-2">
              {users.map((u, i) => (
                <button
                  key={u.id}
                  type="button"
                  onClick={() => setPayerId(u.id)}
                  className={`touch-target px-3 py-3 rounded-xl text-sm font-semibold border-2 transition-all duration-200 flex items-center gap-2 ${
                    payerId === u.id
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
              <span className="inline-block mr-1.5">👥</span>Split With
            </label>
            <div className="grid grid-cols-2 gap-2">
              {users.map((u, i) => (
                <button
                  key={u.id}
                  type="button"
                  onClick={() => toggleDebtor(u.id)}
                  className={`touch-target px-3 py-3 rounded-xl text-sm font-semibold border-2 transition-all duration-200 flex items-center gap-2 ${
                    debtorIds.includes(u.id)
                      ? 'border-orange-400 bg-gradient-to-r from-orange-50 to-amber-50 text-orange-700 shadow-sm'
                      : 'border-gray-150 bg-gray-50 text-gray-500 hover:border-gray-300'
                  }`}
                >
                  <div className={`w-6 h-6 rounded-md flex items-center justify-center text-white font-bold text-[10px] ${avatarClasses[i % 4]}`}>
                    {u.name.split(' ').map(w => w[0]).join('').slice(0, 2)}
                  </div>
                  <span className="truncate">{u.name}</span>
                  {debtorIds.includes(u.id) && (
                    <svg className="w-4 h-4 ml-auto flex-shrink-0 text-orange-400" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                  )}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2.5">
              <span className="inline-block mr-1.5">✂️</span>Split Mode
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setSplitMode('equal')}
                className={`touch-target px-3 py-3 rounded-xl text-sm font-semibold border-2 transition-all duration-200 ${
                  splitMode === 'equal'
                    ? 'border-sky-400 bg-sky-50 text-sky-700 shadow-sm'
                    : 'border-gray-150 bg-gray-50 text-gray-500 hover:border-gray-300'
                }`}
              >
                ✨ Split Equally
              </button>
              <button
                type="button"
                onClick={() => setSplitMode('custom')}
                className={`touch-target px-3 py-3 rounded-xl text-sm font-semibold border-2 transition-all duration-200 ${
                  splitMode === 'custom'
                    ? 'border-purple-400 bg-purple-50 text-purple-700 shadow-sm'
                    : 'border-gray-150 bg-gray-50 text-gray-500 hover:border-gray-300'
                }`}
              >
                📝 Custom Amounts
              </button>
            </div>
          </div>

          {splitMode === 'equal' ? (
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2.5">
                <span className="inline-block mr-1.5">💵</span>Total Amount
              </label>
              <div className="relative">
                <input
                  type="number"
                  inputMode="decimal"
                  placeholder="0"
                  value={totalAmount}
                  onChange={(e) => setTotalAmount(e.target.value)}
                  className="w-full px-4 py-3 text-lg font-bold border-2 border-gray-150 rounded-xl focus:ring-2 focus:ring-sky-300 focus:border-sky-400 outline-none bg-gray-50 text-sky-700 transition-all"
                  required
                  min="0"
                  step="0.01"
                />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-gray-400 font-medium pointer-events-none">THB</span>
              </div>
              {debtorIds.length > 0 && totalAmount > 0 && (
                <p className="text-xs text-gray-500 mt-2 text-center">
                  {Number(getPerPerson()).toLocaleString()} THB per person × {debtorIds.length} {debtorIds.length === 1 ? 'person' : 'people'}
                </p>
              )}
            </div>
          ) : (
            selectedDebtors.length > 0 && (
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2.5">
                  <span className="inline-block mr-1.5">💵</span>Amount Per Person
                </label>
                <div className="space-y-2">
                  {selectedDebtors.map((u, i) => (
                    <div key={u.id} className="flex items-center gap-2">
                      <div className={`w-6 h-6 rounded-md flex-shrink-0 flex items-center justify-center text-white font-bold text-[10px] ${avatarClasses[users.indexOf(u) % 4]}`}>
                        {u.name.split(' ').map(w => w[0]).join('').slice(0, 2)}
                      </div>
                      <span className="text-xs font-medium text-gray-600 truncate flex-1">{u.name}</span>
                      <div className="relative w-32">
                        <input
                          type="number"
                          inputMode="decimal"
                          placeholder="0"
                          value={customAmounts[u.id] || ''}
                          onChange={(e) => setCustomAmounts({ ...customAmounts, [u.id]: e.target.value })}
                          className="w-full px-3 py-2 text-sm font-bold border-2 border-gray-150 rounded-lg focus:ring-2 focus:ring-purple-300 focus:border-purple-400 outline-none bg-gray-50 text-purple-700 transition-all text-right pr-10"
                          min="0"
                          step="0.01"
                        />
                        <span className="absolute right-2 top-1/2 -translate-y-1/2 text-xs text-gray-400 font-medium pointer-events-none">THB</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )
          )}

          {payer && selectedDebtors.length > 0 && (totalAmount > 0 || Object.values(customAmounts).some(v => parseFloat(v) > 0)) && (
            <div className="rounded-2xl p-4 text-center"
              style={{ background: 'linear-gradient(135deg, #fef2f2, #f0fdf4)' }}>
              <div className="space-y-1 text-sm font-semibold text-gray-700">
                <p className="text-green-600">{payer.name} paid</p>
                {splitMode === 'equal' && totalAmount > 0 && (
                  <p>Each of {debtorIds.length} {debtorIds.length === 1 ? 'person owes' : 'people owe'} <span className="gradient-text font-bold">{getPerPerson().toLocaleString()} THB</span></p>
                )}
                {splitMode === 'custom' && (
                  debtorIds.map((id) => {
                    const u = users.find(x => x.id === id);
                    const amt = parseFloat(customAmounts[id] || 0);
                    if (!amt) return null;
                    return (
                      <p key={id}>
                        <span className="text-red-500">{u?.name}</span> owes <span className="gradient-text font-bold">{amt.toLocaleString()} THB</span>
                      </p>
                    );
                  })
                )}
                {isPayerAlsoDebtor && (
                  <p className="text-xs text-amber-500 mt-1">(payer is also sharing)</p>
                )}
              </div>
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
              placeholder="e.g. Electricity bill, Groceries..."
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
              disabled={submitting || !isValid()}
              className="flex-1 touch-target btn-primary text-white font-bold rounded-2xl py-3.5 text-sm disabled:opacity-50 disabled:shadow-none transition-all"
            >
              {submitting ? 'Saving...' : 'Save Bill'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
