import { useState, useEffect } from 'react';
import { useUser } from '../context/UserContext';
import { fetchUsers } from '../lib/api';

const avatarClasses = ['avatar-1', 'avatar-2', 'avatar-3', 'avatar-4'];

export default function PayTab() {
  const { user } = useUser();
  const [users, setUsers] = useState([]);
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    fetchUsers().then(setUsers).catch(() => {});
  }, []);

  const others = users.filter((u) => u.id !== user?.id);

  return (
    <div className="pb-4">
      <div className="px-4 mb-4">
        <h2 className="text-xl font-black text-gray-800">Pay</h2>
        <p className="text-xs text-gray-400 mt-0.5">Tap a name to scan their QR</p>
      </div>

      <div className="px-4 space-y-3">
        {others.length === 0 ? (
          <div className="text-center py-16">
            <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-sky-100 to-blue-100 mx-auto flex items-center justify-center text-3xl shadow-inner mb-4">
              📱
            </div>
            <p className="font-bold text-gray-600">No one to pay</p>
          </div>
        ) : (
          others.map((u, i) => (
            <button
              key={u.id}
              onClick={() => setSelected(u)}
              className="w-full glass rounded-2xl p-4 shadow-sm card-hover flex items-center gap-4 text-left"
            >
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-white font-bold text-base shadow-lg ${avatarClasses[(i + 1) % 4]}`}>
                {u.name.split(' ').map(w => w[0]).join('').slice(0, 2)}
              </div>
              <div className="flex-1">
                <p className="font-bold text-gray-800 text-base">{u.name}</p>
                {u.qrImage ? (
                  <p className="text-xs text-green-500 font-medium">QR ready</p>
                ) : (
                  <p className="text-xs text-gray-400">No QR uploaded</p>
                )}
              </div>
              <span className="text-sky-400 text-lg">→</span>
            </button>
          ))
        )}
      </div>

      {selected && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center animate-fade-in p-6" onClick={() => setSelected(null)}>
          <div
            className="glass-strong rounded-3xl p-6 w-full max-w-xs shadow-2xl animate-slide-up"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="text-center mb-4">
              <div className={`w-14 h-14 rounded-xl flex items-center justify-center text-white font-bold text-lg shadow-lg mx-auto ${avatarClasses[(others.findIndex(o => o.id === selected.id) + 1) % 4]}`}>
                {selected.name.split(' ').map(w => w[0]).join('').slice(0, 2)}
              </div>
              <h3 className="font-black text-gray-800 mt-2">Pay {selected.name}</h3>
            </div>

            {selected.qrImage ? (
              <div className="flex justify-center mb-4">
                <img
                  src={selected.qrImage}
                  alt={`QR for ${selected.name}`}
                  className="w-56 h-56 object-contain rounded-2xl border-2 border-sky-100 bg-white"
                />
              </div>
            ) : (
              <div className="text-center py-8 mb-2">
                <p className="text-4xl mb-3">📱</p>
                <p className="font-semibold text-gray-500 text-sm">No QR code uploaded yet</p>
                <p className="text-xs text-gray-400 mt-1">Ask admin to add one in Settings</p>
              </div>
            )}

            <button
              onClick={() => setSelected(null)}
              className="w-full touch-target bg-gray-100 text-gray-500 font-bold rounded-2xl py-3.5 text-sm hover:bg-gray-200 transition-all mt-2"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
