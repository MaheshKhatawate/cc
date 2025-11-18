import { Routes, Route, Link, Navigate, useNavigate } from 'react-router-dom';
import { useEffect, useState, createContext, useContext } from 'react';
import axios from 'axios';
import { io } from 'socket.io-client';
import './App.css';
import { Toaster, toast } from 'react-hot-toast';
import Terminal from './components/Terminal';

const API = import.meta.env.VITE_API_URL || 'http://localhost:5000';

// Auth Context
const AuthContext = createContext();
export const useAuth = () => useContext(AuthContext);

function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (token && !user) {
      axios.get(`${API}/api/user/me`, { headers: { Authorization: `Bearer ${token}` } })
        .then(r => setUser(r.data))
        .catch(() => { setToken(null); toast.error('Session expired. Please log in.'); });
    }
  }, [token]);

  const login = async (email, password) => {
    setLoading(true);
    try {
      const { data } = await axios.post(`${API}/api/auth/login`, { email, password });
      setToken(data.token); localStorage.setItem('token', data.token); setUser(data.user);
      toast.success(`Welcome back, ${data.user.name}!`);
    } finally { setLoading(false); }
  };
  const register = async (name, email, password) => {
    setLoading(true);
    try {
      const { data } = await axios.post(`${API}/api/auth/register`, { name, email, password });
      setToken(data.token); localStorage.setItem('token', data.token); setUser(data.user);
      toast.success(`Account created. Hello, ${data.user.name}!`);
    } finally { setLoading(false); }
  };
  const logout = () => { setToken(null); setUser(null); localStorage.removeItem('token'); toast('Logged out'); };
  const refreshUser = async () => {
    if (!token) return;
    try {
      const { data } = await axios.get(`${API}/api/user/me`, { headers: { Authorization: `Bearer ${token}` } });
      setUser(data);
    } catch { toast.error('Failed to refresh user'); }
  };

  return <AuthContext.Provider value={{ user, token, login, register, logout, loading, refreshUser }}>{children}</AuthContext.Provider>;
}

// Components
function NavBar() {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  return (
    <header className="border-b border-slate-800 bg-slate-900/80 backdrop-blur sticky top-0 z-10">
      <div className="layout py-3">
        <div className="flex items-center justify-between">
          <Link to="/" className="font-semibold text-lg text-brand-400">CloudMarket</Link>
          <button className="md:hidden inline-flex items-center p-2 rounded border border-slate-700" onClick={() => setOpen(!open)}>
            <span className="sr-only">Toggle menu</span>
            ☰
          </button>
          <nav className="hidden md:flex items-center gap-4">
            <Link to="/resources" className="text-sm hover:text-brand-300">Resources</Link>
            <Link to="/list" className="text-sm hover:text-brand-300">List Resource</Link>
            {user ? (
              <div className="flex items-center gap-3">
                <span className="text-xs bg-slate-800 px-2 py-1 rounded-md">Hello {user.name}</span>
                <span className="text-xs bg-slate-800 px-2 py-1 rounded-md">Wallet: {user.wallet.toFixed(2)}</span>
                <Link to="/wallet" className="btn-outline">Add Funds</Link>
                <button className="btn-outline" onClick={logout}>Logout</button>
              </div>
            ) : (
              <Link to="/login" className="btn-outline">Login</Link>
            )}
          </nav>
        </div>
        {open && (
          <nav className="mt-3 flex flex-col gap-2 md:hidden">
            <Link to="/resources" className="text-sm hover:text-brand-300" onClick={() => setOpen(false)}>Resources</Link>
            <Link to="/list" className="text-sm hover:text-brand-300" onClick={() => setOpen(false)}>List Resource</Link>
            {user ? (
              <div className="flex flex-col gap-2">
                <span className="text-xs bg-slate-800 px-2 py-1 rounded-md w-max">Hello {user.name}</span>
                <span className="text-xs bg-slate-800 px-2 py-1 rounded-md w-max">Wallet: {user.wallet.toFixed(2)}</span>
                <Link to="/wallet" className="btn-outline w-max" onClick={() => setOpen(false)}>Add Funds</Link>
                <button className="btn-outline w-max" onClick={() => { logout(); setOpen(false); }}>Logout</button>
              </div>
            ) : (
              <Link to="/login" className="btn-outline w-max" onClick={() => setOpen(false)}>Login</Link>
            )}
          </nav>
        )}
      </div>
    </header>
  );
}

function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      {/* Hero Section */}
      <div className="layout py-20">
        <div className="max-w-4xl mx-auto text-center space-y-8">
          <div className="space-y-4">
            <h1 className="text-6xl md:text-7xl font-bold bg-gradient-to-r from-brand-400 via-brand-300 to-brand-200 text-transparent bg-clip-text leading-tight">
              CloudMarket
            </h1>
            <p className="text-2xl md:text-3xl font-semibold text-slate-300">
              Rent Computing Power, Earn from Your Resources
            </p>
          </div>
          
          <p className="text-lg text-slate-400 max-w-2xl mx-auto leading-relaxed">
            A decentralized marketplace connecting resource providers with users who need computing power. 
            Launch Ubuntu terminals, execute commands, and pay only for what you use.
          </p>

          <div className="flex gap-4 justify-center flex-wrap">
            <Link to="/resources" className="btn text-lg px-8 py-3">
              Explore Resources
            </Link>
            <Link to="/list" className="btn-outline text-lg px-8 py-3">
              List Your Resource
            </Link>
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div className="layout py-16">
        <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
          <div className="card hover:border-brand-400 transition-all duration-300 transform hover:-translate-y-1">
            <div className="w-12 h-12 bg-brand-400/10 rounded-lg flex items-center justify-center mb-4">
              <svg className="w-6 h-6 text-brand-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 3v2m6-2v2M9 19v2m6-2v2M5 9H3m2 6H3m18-6h-2m2 6h-2M7 19h10a2 2 0 002-2V7a2 2 0 00-2-2H7a2 2 0 00-2 2v10a2 2 0 002 2zM9 9h6v6H9V9z" />
              </svg>
            </div>
            <h3 className="text-xl font-semibold mb-2 text-brand-300">Interactive Terminals</h3>
            <p className="text-slate-400 text-sm leading-relaxed">
              Access real Ubuntu terminals with full command-line capabilities. Run ls, pwd, cd, and more in an isolated environment.
            </p>
          </div>

          <div className="card hover:border-brand-400 transition-all duration-300 transform hover:-translate-y-1">
            <div className="w-12 h-12 bg-brand-400/10 rounded-lg flex items-center justify-center mb-4">
              <svg className="w-6 h-6 text-brand-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <h3 className="text-xl font-semibold mb-2 text-brand-300">Pay-Per-Minute Billing</h3>
            <p className="text-slate-400 text-sm leading-relaxed">
              Transparent pricing with time-based billing. Only pay for the exact duration you use, down to the minute.
            </p>
          </div>

          <div className="card hover:border-brand-400 transition-all duration-300 transform hover:-translate-y-1">
            <div className="w-12 h-12 bg-brand-400/10 rounded-lg flex items-center justify-center mb-4">
              <svg className="w-6 h-6 text-brand-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </div>
            <h3 className="text-xl font-semibold mb-2 text-brand-300">Earn Passive Income</h3>
            <p className="text-slate-400 text-sm leading-relaxed">
              List your idle computing resources and earn credits automatically when others rent your machines.
            </p>
          </div>
        </div>
      </div>

      {/* How It Works Section */}
      <div className="layout py-16 bg-slate-800/30">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl md:text-4xl font-bold text-center mb-4 text-brand-300">How It Works</h2>
          <p className="text-center text-slate-400 mb-12 max-w-2xl mx-auto">Get started in minutes with our simple four-step process</p>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="card bg-slate-800/50 border-slate-700 hover:border-brand-400 transition-all duration-300 relative overflow-hidden group">
              <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-brand-400 to-brand-200"></div>
              <div className="flex flex-col items-center text-center space-y-4 p-2">
                <div className="w-16 h-16 bg-gradient-to-br from-brand-400 to-brand-300 text-slate-900 rounded-2xl flex items-center justify-center font-bold text-2xl shadow-lg group-hover:scale-110 transition-transform">
                  1
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-slate-200 mb-2">Browse Resources</h3>
                  <p className="text-slate-400 text-sm leading-relaxed">Explore available computing resources with transparent pricing and detailed specifications.</p>
                </div>
              </div>
            </div>

            <div className="card bg-slate-800/50 border-slate-700 hover:border-brand-400 transition-all duration-300 relative overflow-hidden group">
              <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-brand-400 to-brand-200"></div>
              <div className="flex flex-col items-center text-center space-y-4 p-2">
                <div className="w-16 h-16 bg-gradient-to-br from-brand-400 to-brand-300 text-slate-900 rounded-2xl flex items-center justify-center font-bold text-2xl shadow-lg group-hover:scale-110 transition-transform">
                  2
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-slate-200 mb-2">Start Session</h3>
                  <p className="text-slate-400 text-sm leading-relaxed">Click rent and instantly access an Ubuntu terminal right in your browser window.</p>
                </div>
              </div>
            </div>

            <div className="card bg-slate-800/50 border-slate-700 hover:border-brand-400 transition-all duration-300 relative overflow-hidden group">
              <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-brand-400 to-brand-200"></div>
              <div className="flex flex-col items-center text-center space-y-4 p-2">
                <div className="w-16 h-16 bg-gradient-to-br from-brand-400 to-brand-300 text-slate-900 rounded-2xl flex items-center justify-center font-bold text-2xl shadow-lg group-hover:scale-110 transition-transform">
                  3
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-slate-200 mb-2">Execute & Work</h3>
                  <p className="text-slate-400 text-sm leading-relaxed">Run commands, scripts, and tasks with full terminal access while we track your time.</p>
                </div>
              </div>
            </div>

            <div className="card bg-slate-800/50 border-slate-700 hover:border-brand-400 transition-all duration-300 relative overflow-hidden group">
              <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-brand-400 to-brand-200"></div>
              <div className="flex flex-col items-center text-center space-y-4 p-2">
                <div className="w-16 h-16 bg-gradient-to-br from-brand-400 to-brand-300 text-slate-900 rounded-2xl flex items-center justify-center font-bold text-2xl shadow-lg group-hover:scale-110 transition-transform">
                  4
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-slate-200 mb-2">End & Pay</h3>
                  <p className="text-slate-400 text-sm leading-relaxed">End your session and pay only for minutes used. Credits transfer automatically.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* CTA Section */}
      <div className="layout py-16">
        <div className="max-w-3xl mx-auto text-center card bg-gradient-to-r from-brand-400/10 to-brand-200/10 border-brand-400/50">
          <h2 className="text-3xl font-bold mb-4 text-slate-100">Ready to Get Started?</h2>
          <p className="text-slate-300 mb-6">Join the marketplace and experience the future of cloud computing.</p>
          <div className="flex gap-4 justify-center flex-wrap">
            <Link to="/resources" className="btn">
              Start Renting Now
            </Link>
            <Link to="/list" className="btn-outline">
              Become a Provider
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

function Login() {
  const { login, register, loading, user } = useAuth();
  const navigate = useNavigate();
  useEffect(() => { if (user) navigate('/resources'); }, [user]);
  const [isRegister, setIsRegister] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const submit = async (e) => {
    e.preventDefault();
    try {
      if (isRegister) await register(form.name, form.email, form.password); else await login(form.email, form.password);
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Login failed');
    }
  };
  return (
    <div className="layout py-10 max-w-md">
      <div className="card">
        <h2 className="text-xl font-semibold mb-4">{isRegister ? 'Create Account' : 'Login'}</h2>
        <form onSubmit={submit} className="space-y-3">
          {isRegister && <input className="input" placeholder="Name" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />}
          <input className="input" type="email" placeholder="Email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} />
          <input className="input" type="password" placeholder="Password" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} />
          <button className="btn w-full" disabled={loading}>{loading ? 'Please wait...' : (isRegister ? 'Register' : 'Login')}</button>
        </form>
        <button className="mt-4 text-xs text-brand-300 hover:underline" onClick={() => setIsRegister(!isRegister)}>
          {isRegister ? 'Have an account? Login' : 'Need an account? Register'}
        </button>
      </div>
    </div>
  );
}

function Resources() {
  const { token, user } = useAuth();
  const [resources, setResources] = useState([]);
  useEffect(() => { axios.get(`${API}/api/resources`).then(r => setResources(r.data)); }, []);
  return (
    <div className="layout py-8">
      <h2 className="text-2xl font-semibold mb-4">Available Resources</h2>
      <div className="grid md:grid-cols-3 gap-5">
        {resources.map(r => (
          <div key={r.id} className="card flex flex-col">
            <div className="flex-1 space-y-1">
              <h3 className="font-medium text-lg">{r.name}</h3>
              <p className="text-sm text-slate-400 line-clamp-3">{r.description || 'No description'}</p>
              <span className="badge">{r.pricePerMinute.toFixed(2)} credits / min</span>
              <p className="text-xs text-slate-500">Owner: {r.ownerName}</p>
            </div>
            <div className="flex gap-2 mt-4">
              {user && r.ownerId === user.id ? (
                <>
                  <button className="btn-outline flex-1 opacity-60 cursor-not-allowed" disabled>Your Resource</button>
                  <DeleteResourceButton id={r.id} onDeleted={() => setResources(rs => rs.filter(x => x.id !== r.id))} />
                </>
              ) : (
                <Link to={token ? `/rent/${r.id}` : '/login'} className="btn flex-1">Rent</Link>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function DeleteResourceButton({ id, onDeleted }) {
  const { token } = useAuth();
  const [busy, setBusy] = useState(false);
  const removeIt = async () => {
    if (!confirm('Delete this resource?')) return;
    setBusy(true);
    try {
      await axios.delete(`${API}/api/resources/${id}`, { headers: { Authorization: `Bearer ${token}` } });
      toast.success('Resource removed');
      onDeleted?.();
    } catch (e) {
      toast.error(e?.response?.data?.message || 'Failed to delete');
    } finally { setBusy(false); }
  };
  return <button className="btn-outline" disabled={busy} onClick={removeIt}>{busy ? 'Removing...' : 'Remove'}</button>;
}

function Wallet() {
  const { token, user, refreshUser } = useAuth();
  const [amount, setAmount] = useState('');
  if (!token) return <Navigate to="/login" />;
  const add = async (e) => {
    e.preventDefault();
    const value = Number(amount);
    if (!value || value <= 0) return toast.error('Enter a valid amount');
    try {
      const { data } = await axios.post(`${API}/api/user/wallet/add`, { amount: value }, { headers: { Authorization: `Bearer ${token}` } });
      toast.success('Funds added');
      setAmount('');
      await refreshUser();
    } catch (e) {
      toast.error(e?.response?.data?.message || 'Failed to add funds');
    }
  };
  return (
    <div className="layout py-10 max-w-md">
      <div className="card space-y-3">
        <h2 className="text-xl font-semibold">Wallet</h2>
        <p className="text-sm">Current balance: <span className="font-medium">{user?.wallet?.toFixed(2)}</span></p>
        <form onSubmit={add} className="flex gap-2">
          <input className="input flex-1" type="number" min="1" step="1" placeholder="Amount" value={amount} onChange={e => setAmount(e.target.value)} />
          <button className="btn">Add</button>
        </form>
      </div>
    </div>
  );
}

function ListResource() {
  const { token } = useAuth();
  const navigate = useNavigate();
  if (!token) return <Navigate to="/login" />;
  const [form, setForm] = useState({ name: '', description: '', pricePerMinute: '' });
  const submit = async (e) => {
    e.preventDefault();
    try {
      await axios.post(`${API}/api/resources`, { ...form, pricePerMinute: Number(form.pricePerMinute) }, { headers: { Authorization: `Bearer ${token}` } });
      toast.success('Resource listed');
      navigate('/resources');
    } catch (e) { toast.error(e?.response?.data?.message || 'Failed to list'); }
  };
  return (
    <div className="layout py-10 max-w-lg">
      <div className="card">
        <h2 className="text-xl font-semibold mb-4">List a Resource</h2>
        <form onSubmit={submit} className="space-y-3">
          <input className="input" placeholder="Name" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
          <textarea className="input h-28" placeholder="Description" value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} />
          <input className="input" type="number" min="0" step="0.01" placeholder="Price per minute" value={form.pricePerMinute} onChange={e => setForm({ ...form, pricePerMinute: e.target.value })} />
          <button className="btn w-full">List Resource</button>
        </form>
      </div>
    </div>
  );
}

function RentResourcePage({ resourceId }) {
  const { token, user, refreshUser } = useAuth();
  const [resource, setResource] = useState(null);
  const [sessionId, setSessionId] = useState(null);
  const [elapsed, setElapsed] = useState(0);
  const [running, setRunning] = useState(false);
  const [result, setResult] = useState(null);
  const [socket, setSocket] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    axios.get(`${API}/api/resources`).then(r => {
      const found = r.data.find(x => x.id === resourceId);
      setResource(found);
    });
  }, [resourceId]);

  useEffect(() => {
    let t; if (running) { t = setInterval(() => setElapsed(e => e + 1), 1000); }
    return () => clearInterval(t);
  }, [running]);

  useEffect(() => {
    // Initialize socket connection when session starts
    if (sessionId && running) {
      const newSocket = io(API);
      setSocket(newSocket);

      return () => {
        newSocket.disconnect();
      };
    }
  }, [sessionId, running]);

  const start = async () => {
    try {
      const { data } = await axios.post(`${API}/api/rent/start`, { resourceId }, { headers: { Authorization: `Bearer ${token}` } });
      setSessionId(data.sessionId); setRunning(true); setElapsed(0); setResult(null);
      toast.success('Session started! Terminal is loading...');
    } catch (e) {
      toast.error(e?.response?.data?.message || 'Could not start session');
    }
  };
  const end = async () => {
    try {
      // Disconnect socket first
      if (socket) {
        socket.disconnect();
        setSocket(null);
      }
      
      const { data } = await axios.post(`${API}/api/rent/end`, { sessionId }, { headers: { Authorization: `Bearer ${token}` } });
      setRunning(false); setResult(data);
      await refreshUser();
      toast.success('Session ended');
    } catch (e) {
      toast.error(e?.response?.data?.message || 'Failed to end session');
    }
  };
  if (!token) return <Navigate to="/login" />;
  if (!resource) return <div className="layout py-10">Loading...</div>;
  const minutesDisplay = Math.floor(elapsed / 60);
  const secondsDisplay = elapsed % 60;
  return (
    <div className="layout py-10 max-w-4xl">
      <div className="card space-y-4">
        <div className="flex items-start justify-between">
          <div>
            <h2 className="text-2xl font-semibold">Using: {resource.name}</h2>
            <p className="text-sm text-slate-400 mt-1">{resource.description}</p>
            <span className="badge mt-2">Rate: {resource.pricePerMinute.toFixed(2)} / min</span>
          </div>
          <div className="text-right">
            <div className="text-3xl font-mono tracking-wider text-brand-400">
              {minutesDisplay.toString().padStart(2, '0')}:{secondsDisplay.toString().padStart(2, '0')}
            </div>
            <p className="text-xs text-slate-500 mt-1">Elapsed Time</p>
          </div>
        </div>

        {!sessionId && (
          <div className="space-y-3">
            <p className="text-sm text-slate-300">Click the button below to start your rental session and access the Ubuntu terminal.</p>
            <button className="btn" onClick={start}>Start Session & Launch Terminal</button>
          </div>
        )}
        
        {sessionId && running && (
          <div className="space-y-4">
            <Terminal socket={socket} sessionId={sessionId} />
            <div className="flex gap-3 items-center justify-between">
              <p className="text-xs text-slate-400">Running Ubuntu commands (ls, pwd, cd, etc.)</p>
              <button className="btn-outline" onClick={end}>End Session & Calculate Cost</button>
            </div>
          </div>
        )}

        {result && (
          <div className="mt-4 p-4 rounded-md bg-slate-800 border border-slate-700 text-sm space-y-2">
            <h3 className="font-semibold text-brand-300">Session Complete</h3>
            <p>Duration billed: <span className="font-medium">{result.durationMinutes} minute(s)</span></p>
            <p>Cost: <span className="text-brand-300 font-semibold">{result.cost.toFixed(2)} credits</span></p>
            <p>Remaining Wallet: <span className="font-medium">{result.wallet.toFixed(2)} credits</span></p>
            <button className="btn mt-3" onClick={() => navigate('/resources')}>Back to Resources</button>
          </div>
        )}
      </div>
    </div>
  );
}

function RentWrapper() {
  const resourceId = window.location.pathname.split('/').pop();
  return <RentResourcePage resourceId={resourceId} />;
}

function Footer() {
  return (
    <footer className="bg-slate-900 border-t border-slate-800 mt-auto">
      <div className="layout py-8">
        <div className="flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="text-center md:text-left">
            <Link to="/" className="text-xl font-bold text-brand-400 mb-2 inline-block">CloudMarket</Link>
            <p className="text-slate-400 text-sm">Decentralized cloud resource marketplace</p>
          </div>
          
          <div className="flex gap-8">
            <div>
              <h4 className="text-slate-300 font-semibold text-sm mb-2">Platform</h4>
              <ul className="space-y-1">
                <li><Link to="/resources" className="text-slate-400 text-sm hover:text-brand-300 transition-colors">Browse Resources</Link></li>
                <li><Link to="/list" className="text-slate-400 text-sm hover:text-brand-300 transition-colors">List Resource</Link></li>
                <li><Link to="/wallet" className="text-slate-400 text-sm hover:text-brand-300 transition-colors">Wallet</Link></li>
              </ul>
            </div>
            
            <div>
              <h4 className="text-slate-300 font-semibold text-sm mb-2">Account</h4>
              <ul className="space-y-1">
                <li><Link to="/login" className="text-slate-400 text-sm hover:text-brand-300 transition-colors">Login</Link></li>
                <li><Link to="/login" className="text-slate-400 text-sm hover:text-brand-300 transition-colors">Register</Link></li>
              </ul>
            </div>
          </div>
        </div>
        
        <div className="mt-8 pt-6 border-t border-slate-800 text-center">
          <p className="text-slate-500 text-xs">
            &copy; {new Date().getFullYear()} CloudMarket. Built with MERN Stack. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}

function App() {
  return (
    <AuthProvider>
      <div className="flex flex-col min-h-screen">
        <Toaster position="top-right" />
        <NavBar />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/resources" element={<Resources />} />
          <Route path="/list" element={<ListResource />} />
          <Route path="/wallet" element={<Wallet />} />
          <Route path="/rent/:id" element={<RentWrapper />} />
        </Routes>
        <Footer />
      </div>
    </AuthProvider>
  );
}

export default App;
