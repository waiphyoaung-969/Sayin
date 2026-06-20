import { useUser } from '../context/UserContext';

const avatarClasses = ['avatar-1', 'avatar-2', 'avatar-3', 'avatar-4'];
const userAvatars = {
  'Wai Phyo Aung': 0,
  'Nyi Lynn Htwe': 1,
  'Arkar Min Thant Kyaw': 2,
  'Htet Oo Wai Yan': 3,
};

export default function DebtCard({ debt }) {
  const { user } = useUser();
  const amIOwing = debt.from === user?.id;
  const amIOwed = debt.to === user?.id;

  const maxDebt = 10000;
  const pct = Math.min((Number(debt.amount) / maxDebt) * 100, 100);

  let barColor = 'from-gray-300 to-gray-400';
  let bgStyle = { background: 'linear-gradient(135deg, #f9fafb, #f3f4f6)' };
  let borderColor = 'border-gray-200';
  let accColor = 'text-gray-700';
  let badgeStyle = 'bg-gray-100 text-gray-600';

  if (amIOwing) {
    barColor = 'from-red-400 to-red-500';
    bgStyle = { background: 'linear-gradient(135deg, #fef2f2, #fff7ed)' };
    borderColor = 'border-red-200';
    accColor = 'text-red-500';
    badgeStyle = 'bg-red-100 text-red-600';
  } else if (amIOwed) {
    barColor = 'from-green-400 to-emerald-400';
    bgStyle = { background: 'linear-gradient(135deg, #f0fdf4, #ecfdf5)' };
    borderColor = 'border-green-200';
    accColor = 'text-green-500';
    badgeStyle = 'bg-green-100 text-green-600';
  }

  function getAvatar(name) {
    const idx = userAvatars[name] ?? 0;
    return avatarClasses[idx % 4];
  }

  return (
    <div
      className={`rounded-2xl border ${borderColor} shadow-sm overflow-hidden transition-all duration-300 card-hover`}
      style={bgStyle}
    >
      <div className="p-4">
        <div className="flex items-stretch gap-3 mb-3">
          <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-white font-bold shadow flex-shrink-0 ${getAvatar(debt.from_name)}`}>
            {debt.from_name.split(' ').map(w => w[0]).join('').slice(0, 2)}
          </div>
          <div className="flex-1 min-w-0 flex flex-col justify-center">
            <div className="flex items-center gap-1.5">
              <span className="font-bold text-sm text-gray-800 truncate">{debt.from_name}</span>
              {amIOwing && (
                <span className="bg-red-100 text-red-600 text-[10px] font-bold px-1.5 py-0.5 rounded-full flex-shrink-0">YOU</span>
              )}
            </div>
            <div className="flex items-center gap-1 my-0.5">
              <span className="text-xs text-gray-400 font-medium">owes</span>
              <svg className="w-3 h-3 text-gray-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M13 7l5 5m0 0l-5 5m5-5H6" />
              </svg>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="font-bold text-sm text-gray-800 truncate">{debt.to_name}</span>
              {amIOwed && (
                <span className="bg-green-100 text-green-600 text-[10px] font-bold px-1.5 py-0.5 rounded-full flex-shrink-0">YOU</span>
              )}
            </div>
          </div>
          <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-white font-bold shadow flex-shrink-0 ${getAvatar(debt.to_name)}`}>
            {debt.to_name.split(' ').map(w => w[0]).join('').slice(0, 2)}
          </div>
        </div>

        <div className="h-2.5 bg-gray-100 rounded-full overflow-hidden shadow-inner mb-3">
          <div
            className={`h-full rounded-full bg-gradient-to-r ${barColor} transition-all duration-1000 ease-out relative`}
            style={{ width: `${pct}%` }}
          >
            <div className="absolute inset-0 bg-white/30 rounded-full animate-shimmer" />
          </div>
        </div>

        <div className="flex items-center justify-between">
          <span className={`text-xs font-bold px-3 py-1 rounded-full ${badgeStyle}`}>
            {Number(debt.amount).toLocaleString()} THB
          </span>
          <span className="text-[10px] text-gray-300 font-medium">
            {amIOwing ? 'You owe' : amIOwed ? 'Owes you' : `${debt.from_name.split(' ')[0]} → ${debt.to_name.split(' ')[0]}`}
          </span>
        </div>
      </div>
    </div>
  );
}
