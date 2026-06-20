import { useState, useEffect, useCallback } from 'react';
import { useUser } from '../context/UserContext';
import { fetchDebts } from '../lib/api';
import DebtCard from './DebtCard';

export default function DebtDashboard() {
  const { user } = useUser();
  const [allDebts, setAllDebts] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(() => {
    setLoading(true);
    fetchDebts()
      .then(setAllDebts)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => { load(); }, [load]);

  const isAdmin = user?.role === 'admin';

  const debts = isAdmin
    ? allDebts
    : allDebts.filter(
        (d) => d.from === user?.id || d.to === user?.id
      );

  const totalOwed = debts.reduce((s, d) => s + Number(d.amount), 0);
  const youOwe = debts
    .filter((d) => d.from === user?.id)
    .reduce((s, d) => s + Number(d.amount), 0);
  const owedYou = debts
    .filter((d) => d.to === user?.id)
    .reduce((s, d) => s + Number(d.amount), 0);

  return (
    <div className="pb-4">
      <div className="px-4 mb-4">
        <h2 className="text-xl font-black text-gray-800">Your Balances</h2>
        <p className="text-xs text-gray-400 mt-0.5">{isAdmin ? 'All debts (Admin view)' : 'Only debts involving you'}</p>
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center py-16">
          <div className="w-10 h-10 rounded-full border-3 border-sky-200 border-t-sky-500 animate-spin" />
          <p className="text-sm text-gray-400 mt-3">Calculating...</p>
        </div>
      ) : debts.length === 0 ? (
        <div className="text-center py-16 px-4">
          <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-green-100 to-emerald-100 mx-auto flex items-center justify-center text-3xl shadow-inner mb-4">
            ✅
          </div>
          <p className="font-bold text-gray-600">All settled up!</p>
          <p className="text-sm text-gray-400 mt-1">No balances involving you</p>
        </div>
      ) : (
        <div className="px-4 space-y-3">
          <div className="glass rounded-2xl p-4 mb-3 border border-sky-100 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">You Owe</span>
              <span className="text-base font-black text-red-500">{youOwe.toLocaleString()} THB</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">Owed to You</span>
              <span className="text-base font-black text-green-500">{owedYou.toLocaleString()} THB</span>
            </div>
            <div className="border-t border-sky-100 pt-2 flex items-center justify-between">
              <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">Net</span>
              <span className={`text-lg font-black ${owedYou >= youOwe ? 'text-green-500' : 'text-red-500'}`}>
                {Math.abs(owedYou - youOwe).toLocaleString()} THB
                <span className="text-xs font-medium ml-1">{owedYou >= youOwe ? 'in your favor' : 'you owe net'}</span>
              </span>
            </div>
          </div>
          {debts.map((d, i) => (
            <DebtCard key={i} debt={d} />
          ))}
        </div>
      )}

      <div className="px-4 mt-5">
        <button
          onClick={load}
          className="w-full touch-target bg-gradient-to-r from-sky-50 to-blue-50 text-sky-600 font-bold rounded-2xl py-3.5 text-sm hover:from-sky-100 hover:to-blue-100 transition-all border border-sky-200/50 shadow-sm"
        >
          Refresh Balances
        </button>
      </div>
    </div>
  );
}
