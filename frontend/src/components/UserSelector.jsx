import { useState, useEffect, useRef } from 'react';
import { useUser } from '../context/UserContext';
import { fetchUsers, login, updateUserRole, updateUserPassword, uploadUserQR } from '../lib/api';

const avatarClasses = ['avatar-1', 'avatar-2', 'avatar-3', 'avatar-4'];

export default function UserSelector() {
  const { user, setUser } = useUser();
  const [users, setUsers] = useState([]);
  const [showAdmin, setShowAdmin] = useState(false);

  const refreshUsers = () => fetchUsers().then(setUsers).catch(() => {});
  useEffect(() => { refreshUsers(); }, []);

  async function handleToggleRole(id, currentRole) {
    const newRole = currentRole === 'admin' ? 'user' : 'admin';
    try {
      await updateUserRole(id, newRole, user.id);
      await refreshUsers();
    } catch (err) {
      alert(err.message);
    }
  }

  if (!user) {
    return <LoginScreen onLogin={setUser} />;
  }

  const avatarIdx = users.findIndex(u => u.id === user.id) % 4;
  const isAdmin = user.role === 'admin';

  function handleSignOut() {
    localStorage.removeItem('sayin_user');
    setUser(null);
  }

  return (
    <>
      <div className="relative overflow-hidden"
        style={{ background: 'linear-gradient(135deg, #0ea5e9 0%, #6366f1 100%)' }}>
        <div className="absolute inset-0 opacity-20">
          <div className="absolute top-0 right-0 w-32 h-32 bg-white rounded-full -translate-y-1/2 translate-x-1/2" />
          <div className="absolute bottom-0 left-0 w-24 h-24 bg-white rounded-full translate-y-1/2 -translate-x-1/2" />
        </div>
        <div className="relative px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-white font-bold shadow-lg ${avatarClasses[avatarIdx]}`}>
              {user.name.split(' ').map(w => w[0]).join('').slice(0, 2)}
            </div>
            <div>
              <p className="font-bold text-white text-sm leading-tight">{user.name}</p>
              <p className="text-blue-200 text-xs font-medium">{user.role === 'admin' ? 'Admin' : 'Member'}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {isAdmin && (
              <button
                onClick={() => setShowAdmin(true)}
                className="touch-target text-white/90 text-lg px-2 py-2 rounded-xl bg-white/15 hover:bg-white/25 active:bg-white/30 transition-all backdrop-blur-sm border border-white/20"
                title="Admin Settings"
              >
                ⚙️
              </button>
            )}
            <button
              onClick={handleSignOut}
              className="touch-target text-white/90 text-sm font-semibold px-4 py-2 rounded-xl bg-white/15 hover:bg-white/25 active:bg-white/30 transition-all backdrop-blur-sm border border-white/20"
            >
              Sign Out
            </button>
          </div>
        </div>
        <div className="wave-divider" />
      </div>

      {showAdmin && (
        <AdminPanel
          users={users}
          adminId={user.id}
          onClose={() => setShowAdmin(false)}
          onToggleRole={handleToggleRole}
          onRefresh={refreshUsers}
        />
      )}
    </>
  );
}

function LoginScreen({ onLogin }) {
  const [users, setUsers] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchUsers().then(setUsers).catch(() => {});
  }, []);

  async function handleLogin(e) {
    e.preventDefault();
    if (!selectedUser || !password) return;

    setLoading(true);
    setError('');
    try {
      const user = await login(selectedUser.name, password);
      onLogin(user);
    } catch (err) {
      setError(err.message);
      setPassword('');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center p-6"
      style={{ background: 'linear-gradient(135deg, #0ea5e9 0%, #6366f1 50%, #8b5cf6 100%)' }}>
      <div className="animate-float mb-6">
        <div className="w-20 h-20 rounded-2xl bg-white/20 backdrop-blur-sm flex items-center justify-center text-4xl shadow-2xl border border-white/20">
          🏠
        </div>
      </div>
      <h1 className="text-white text-3xl font-black mb-1 tracking-tight">Smart Home Ledger</h1>
      <p className="text-blue-100 mb-8 text-sm font-medium">Track debts • Split rent</p>

      <form onSubmit={handleLogin} className="w-full max-w-xs space-y-4 animate-fade-in">
        <div className="space-y-2">
          {users.map((u, i) => (
            <button
              key={u.id}
              type="button"
              onClick={() => { setSelectedUser(u); setError(''); }}
              className={`w-full touch-target text-left px-4 py-3 rounded-2xl font-semibold flex items-center gap-3 transition-all duration-200 ${
                selectedUser?.id === u.id
                  ? 'bg-white text-sky-700 shadow-lg scale-[1.02] border-2 border-white'
                  : 'bg-white/15 backdrop-blur-sm text-white hover:bg-white/25 border-2 border-transparent'
              }`}
            >
              <div className={`w-9 h-9 rounded-lg flex items-center justify-center text-white font-bold text-xs shadow ${avatarClasses[i % 4]}`}>
                {u.name.split(' ').map(w => w[0]).join('').slice(0, 2)}
              </div>
              <span className="flex-1">{u.name}</span>
              {u.role === 'admin' && (
                <span className="text-xs bg-white/20 text-white px-2 py-0.5 rounded-full font-medium">Admin</span>
              )}
            </button>
          ))}
        </div>

        {selectedUser && (
          <div className="space-y-3">
            <input
              type="password"
              value={password}
              onChange={(e) => { setPassword(e.target.value); setError(''); }}
              placeholder="Enter password"
              className="w-full px-4 py-3.5 text-base font-medium bg-white rounded-2xl outline-none shadow-lg text-center placeholder-gray-400"
              autoFocus
              required
            />
            {error && (
              <p className="text-red-200 text-xs text-center font-medium">{error}</p>
            )}
            <button
              type="submit"
              disabled={loading || !password}
              className="w-full touch-target bg-white text-sky-600 font-bold rounded-2xl py-3.5 text-base shadow-xl hover:shadow-2xl active:scale-95 transition-all disabled:opacity-60"
            >
              {loading ? 'Signing in...' : 'Sign In'}
            </button>
          </div>
        )}
      </form>

      {!selectedUser && (
        <p className="text-blue-200 text-xs mt-5">Select your name to continue</p>
      )}
    </div>
  );
}

function AdminPanel({ users, adminId, onClose, onToggleRole, onRefresh }) {
  const [tab, setTab] = useState('roles');
  const [passwords, setPasswords] = useState({});
  const [previews, setPreviews] = useState({});
  const fileRefs = useRef({});

  async function handleSetPassword(id) {
    const pwd = passwords[id]?.trim();
    if (!pwd || pwd.length < 3) {
      alert('Password must be at least 3 characters');
      return;
    }
    try {
      await updateUserPassword(id, pwd, adminId);
      setPasswords((prev) => ({ ...prev, [id]: '' }));
      alert('Password updated');
      onRefresh();
    } catch (err) {
      alert(err.message);
    }
  }

  function handleFileSelect(id, e) {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      setPreviews((p) => ({ ...p, [id]: reader.result }));
    };
    reader.readAsDataURL(file);
  }

  async function handleUploadQR(id) {
    const qr = previews[id];
    if (!qr) return;
    try {
      await uploadUserQR(id, qr, adminId);
      alert('QR uploaded');
      setPreviews((p) => ({ ...p, [id]: null }));
      onRefresh();
    } catch (err) {
      alert(err.message);
    }
  }

  return (
    <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-end justify-center animate-fade-in" onClick={onClose}>
      <div className="glass-strong w-full max-w-md rounded-t-3xl p-6 pb-8 max-h-[85vh] overflow-y-auto animate-slide-up shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="w-10 h-1 bg-gray-300 rounded-full mx-auto mb-5" />
        <h2 className="text-xl font-black text-gray-800 mb-1 gradient-text">Admin Settings</h2>
        <p className="text-xs text-gray-400 mb-5">Roles • Passwords • QR Codes</p>

        <div className="flex gap-2 mb-4">
          {['roles', 'passwords', 'qr'].map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all ${
                tab === t ? 'btn-primary text-white' : 'bg-gray-100 text-gray-500'
              }`}
            >
              {t === 'roles' ? 'Roles' : t === 'passwords' ? 'Passwords' : 'QR Codes'}
            </button>
          ))}
        </div>

        {tab === 'roles' && (
          <div className="space-y-2">
            {users.map((u, i) => (
              <div key={u.id} className="flex items-center justify-between glass rounded-xl p-3">
                <div className="flex items-center gap-2.5">
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-white font-bold text-xs shadow ${avatarClasses[i % 4]}`}>
                    {u.name.split(' ').map(w => w[0]).join('').slice(0, 2)}
                  </div>
                  <div>
                    <p className="font-semibold text-sm text-gray-800">{u.name}</p>
                    <p className="text-xs text-gray-400">{u.role}</p>
                  </div>
                </div>
                <button
                  onClick={() => onToggleRole(u.id, u.role)}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                    u.role === 'admin'
                      ? 'bg-red-50 text-red-600 border border-red-200 hover:bg-red-100'
                      : 'bg-sky-50 text-sky-600 border border-sky-200 hover:bg-sky-100'
                  }`}
                >
                  {u.role === 'admin' ? 'Remove Admin' : 'Make Admin'}
                </button>
              </div>
            ))}
          </div>
        )}

        {tab === 'passwords' && (
          <div className="space-y-3">
            <p className="text-xs text-gray-500 mb-2">Set password for each user</p>
            {users.map((u, i) => (
              <div key={u.id} className="glass rounded-xl p-3">
                <div className="flex items-center gap-2.5 mb-2">
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-white font-bold text-xs shadow ${avatarClasses[i % 4]}`}>
                    {u.name.split(' ').map(w => w[0]).join('').slice(0, 2)}
                  </div>
                  <span className="font-semibold text-sm text-gray-800">{u.name}</span>
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="New password"
                    value={passwords[u.id] || ''}
                    onChange={(e) => setPasswords((p) => ({ ...p, [u.id]: e.target.value }))}
                    className="flex-1 px-3 py-2 text-sm border-2 border-gray-150 rounded-xl focus:ring-2 focus:ring-sky-300 focus:border-sky-400 outline-none bg-gray-50"
                  />
                  <button
                    onClick={() => handleSetPassword(u.id)}
                    className="touch-target bg-sky-500 text-white font-bold px-4 py-2 rounded-xl text-xs hover:bg-sky-600 transition-colors"
                  >
                    Set
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {tab === 'qr' && (
          <div className="space-y-4">
            <p className="text-xs text-gray-500 mb-1">Upload payment QR for each user</p>
            {users.map((u, i) => (
              <div key={u.id} className="glass rounded-xl p-3">
                <div className="flex items-center gap-2.5 mb-3">
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-white font-bold text-xs shadow ${avatarClasses[i % 4]}`}>
                    {u.name.split(' ').map(w => w[0]).join('').slice(0, 2)}
                  </div>
                  <span className="font-semibold text-sm text-gray-800">{u.name}</span>
                </div>

                {(previews[u.id] || u.qrImage) && (
                  <div className="mb-3 flex justify-center">
                    <img
                      src={previews[u.id] || u.qrImage}
                      alt={`QR for ${u.name}`}
                      className="w-40 h-40 object-contain rounded-xl border-2 border-sky-100 bg-white"
                    />
                  </div>
                )}

                <div className="flex gap-2">
                  <label className={`flex-1 touch-target text-center py-2.5 rounded-xl text-xs font-bold cursor-pointer transition-all ${
                    previews[u.id]
                      ? 'bg-green-50 text-green-600 border border-green-200'
                      : u.qrImage
                        ? 'bg-sky-50 text-sky-600 border border-sky-200 hover:bg-sky-100'
                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}>
                    {previews[u.id] ? 'Selected' : u.qrImage ? 'Change QR' : 'Choose JPG'}
                    <input
                      type="file"
                      accept="image/jpeg,image/png"
                      className="hidden"
                      onChange={(e) => handleFileSelect(u.id, e)}
                      ref={(el) => { fileRefs.current[u.id] = el; }}
                    />
                  </label>
                  {previews[u.id] && (
                    <button
                      onClick={() => handleUploadQR(u.id)}
                      className="touch-target bg-sky-500 text-white font-bold px-4 py-2.5 rounded-xl text-xs hover:bg-sky-600 transition-colors"
                    >
                      Upload
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        <button
          onClick={onClose}
          className="mt-5 w-full touch-target text-gray-400 font-semibold py-3 text-sm hover:text-gray-600"
        >
          Close
        </button>
      </div>
    </div>
  );
}
