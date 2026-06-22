const tabs = [
  { key: 'expenses', label: 'Expenses', icon: '💰' },
  { key: 'utilities', label: 'Utilities', icon: '💡' },
  { key: 'debts', label: 'Debts', icon: '📊' },
  { key: 'rent', label: 'Rent', icon: '🏠' },
  { key: 'pay', label: 'Pay', icon: '📱' },
];

export default function BottomNav({ active, onChange }) {
  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 px-2 pb-3">
      <div className="max-w-md mx-auto glass-strong rounded-2xl shadow-xl shadow-sky-200/30 border border-white/50 px-1 py-1 grid grid-cols-5">
        {tabs.map((tab) => {
          const isActive = active === tab.key;
          return (
            <button
              key={tab.key}
              onClick={() => onChange(tab.key)}
              className={`touch-target flex flex-col items-center justify-center py-2 rounded-xl transition-all duration-300 relative ${
                isActive
                  ? 'text-white'
                  : 'text-gray-400 hover:text-gray-500'
              }`}
            >
              {isActive && (
                <div className="absolute inset-1 rounded-xl btn-primary" />
              )}
              <span className={`text-base relative z-10 transition-transform duration-300 ${isActive ? 'scale-110' : ''}`}>
                {tab.icon}
              </span>
              <span className={`text-[9px] font-bold relative z-10 mt-0.5 ${isActive ? 'text-white' : ''}`}>
                {tab.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
