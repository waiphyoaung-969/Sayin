import { useState, useEffect, useCallback } from 'react';
import { fetchRentPrepayments, deleteRentPrepayment } from '../lib/api';
import { useUser } from '../context/UserContext';

const MONTHS = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
];

const monthColors = {
  'Wai Phyo Aung': 'from-sky-400 to-blue-500',
  'Nyi Lynn Htwe': 'from-amber-400 to-orange-500',
  'Arkar Min Thant Kyaw': 'from-emerald-400 to-teal-500',
  'Htet Oo Wai Yan': 'from-violet-400 to-purple-500',
};

export default function RentCalendar() {
  const { user } = useUser();
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const isAdmin = user?.role === 'admin';

  const load = useCallback(() => {
    setLoading(true);
    fetchRentPrepayments()
      .then(setRecords)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => { load(); }, [load]);

  async function handleDelete(id) {
    if (!confirm('Remove this prepaid rent record?')) return;
    try {
      await deleteRentPrepayment(id, user.id);
      load();
    } catch (err) {
      alert(err.message);
    }
  }

  const currentYear = new Date().getFullYear();

  function findPayerForMonth(year, monthIdx) {
    for (const rec of records) {
      const [y, m] = rec.start_month.split('-').map(Number);
      const startIdx = (y * 12) + (m - 1);
      const monthGlobal = (year * 12) + monthIdx;
      if (monthGlobal >= startIdx && monthGlobal < startIdx + rec.months) return rec;
    }
    return null;
  }

  return (
    <div className="pb-4">
      <div className="px-4 mb-4">
        <h2 className="text-xl font-black text-gray-800">Rent Calendar</h2>
        <p className="text-xs text-gray-400 mt-0.5">{currentYear} — Prepaid months</p>
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center py-16">
          <div className="w-10 h-10 rounded-full border-3 border-sky-200 border-t-sky-500 animate-spin" />
          <p className="text-sm text-gray-400 mt-3">Loading...</p>
        </div>
      ) : (
        <div className="space-y-5">
          <div className="px-4">
            <div className="glass rounded-2xl p-4 border border-sky-100">
              <div className="grid grid-cols-3 gap-2">
                {MONTHS.map((mon, i) => {
                  const rec = findPayerForMonth(currentYear, i);
                  return (
                    <div
                      key={mon}
                      className={`rounded-xl p-2.5 text-center transition-all ${
                        rec
                          ? `bg-gradient-to-r ${monthColors[rec.payer_name] || 'from-sky-400 to-blue-500'} text-white shadow-md`
                          : 'bg-sky-50/50 border border-sky-100'
                      }`}
                    >
                      <p className={`text-xs font-bold ${rec ? 'text-white' : 'text-gray-400'}`}>
                        {mon}
                      </p>
                      <p className={`text-xs mt-1 font-semibold truncate ${rec ? 'text-white/90' : 'text-gray-400'}`}>
                        {rec ? rec.payer_name.split(' ').map(w => w[0]).join('') : '—'}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {records.length > 0 && (
            <div className="px-4">
              <h3 className="font-bold text-sm text-gray-700 mb-3">Prepayment Records</h3>
              <div className="space-y-2">
                {records.map((rec) => (
                  <div key={rec.id} className="glass rounded-xl p-3 shadow-sm flex items-center justify-between">
                    <div className="flex items-center gap-3 flex-1 min-w-0">
                      <div className={`w-3 h-3 rounded-full bg-gradient-to-r ${monthColors[rec.payer_name] || 'from-sky-400 to-blue-500'} shadow flex-shrink-0`} />
                      <div className="min-w-0">
                        <p className="font-bold text-sm text-gray-800">{rec.payer_name}</p>
                        <p className="text-xs text-gray-400 truncate">{rec.covered_months[0]} → {rec.covered_months[rec.covered_months.length - 1]}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 flex-shrink-0">
                      <span className="text-xs font-black gradient-text">{rec.months} mo</span>
                      {isAdmin && (
                        <button
                          onClick={() => handleDelete(rec.id)}
                          className="w-7 h-7 rounded-lg bg-red-50 text-red-400 hover:bg-red-100 hover:text-red-600 flex items-center justify-center text-sm font-bold transition-colors"
                          title="Remove"
                        >
                          ×
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {records.length === 0 && (
            <div className="text-center py-10 px-4">
              <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-sky-100 to-blue-100 mx-auto flex items-center justify-center text-3xl shadow-inner mb-4">
                🏠
              </div>
              <p className="font-bold text-gray-600">No prepaid rent recorded</p>
              <p className="text-sm text-gray-400 mt-1">Admin can add records</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
