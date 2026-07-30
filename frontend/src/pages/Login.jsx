import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { BookOpen, User, Lock, ArrowRight, ShieldCheck, UserCircle, GraduationCap } from 'lucide-react';

const Login = () => {
  const { login } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [credentials, setCredentials] = useState({ username: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!credentials.username || !credentials.password) return;

    setLoading(true);
    setError(null);

    try {
      const resp = await login(credentials.username, credentials.password);
      showToast('Welcome back to Library Hub!', 'success');
      // RootRedirect will route them correctly
      navigate('/');
    } catch (err) {
      console.error(err);
      let msg = 'Invalid username or password.';
      if (!err.response) {
        msg = 'Cannot connect to the backend server. Is it running?';
      } else if (err.response?.data?.detail) {
        msg = err.response.data.detail;
      }
      setError(msg);
      showToast(msg, 'error');
    } finally {
      setLoading(false);
    }
  };

  const fillDemoCredentials = () => {
    setCredentials({ username: 'admin', password: 'admin123' });
  };

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-4 relative overflow-hidden selection:bg-indigo-500 selection:text-white">
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-indigo-600/20 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-600/20 rounded-full blur-3xl pointer-events-none" />

      <div className="w-full max-w-md space-y-8 relative z-10">
        <div className="text-center space-y-3">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-tr from-indigo-600 via-indigo-500 to-violet-500 shadow-xl shadow-indigo-500/30 mb-2">
            <BookOpen className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-3xl font-extrabold text-white tracking-tight">Library Hub</h1>
          <p className="text-sm text-slate-400 font-medium max-w-xs mx-auto">
            Administration Portal
          </p>
        </div>

        <div className="bg-slate-900/80 backdrop-blur-xl border border-slate-800 rounded-3xl p-8 shadow-2xl space-y-6">
          
          {/* Role selection tab style */}
          <div className="flex bg-slate-950/80 rounded-xl p-1 shadow-inner border border-slate-800">
            <button className="flex-1 py-2 px-4 rounded-lg bg-indigo-500/10 text-indigo-400 border border-indigo-500/30 font-semibold text-sm flex items-center justify-center gap-2 shadow-sm transition-all text-shadow">
               <ShieldCheck className="w-4 h-4" /> Admin
            </button>
            <Link to="/student/login" className="flex-1 py-2 px-4 rounded-lg text-slate-400 font-semibold text-sm hover:text-slate-200 transition-colors flex items-center justify-center gap-2 hover:bg-slate-900">
               <GraduationCap className="w-4 h-4" /> Student
            </Link>
          </div>

          {error && (
            <div className="p-3 rounded-lg bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs font-medium text-center">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-1">
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider">
                Username
              </label>
              <div className="relative">
                <User className="w-5 h-5 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  required
                  value={credentials.username}
                  onChange={(e) => setCredentials({ ...credentials, username: e.target.value })}
                  placeholder="Enter staff username"
                  className="w-full pl-11 pr-4 py-3 rounded-2xl bg-slate-950/70 border border-slate-800 text-white text-sm focus:border-indigo-500 focus:outline-none transition-colors"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider">
                Password
              </label>
              <div className="relative">
                <Lock className="w-5 h-5 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  required
                  value={credentials.password}
                  onChange={(e) => setCredentials({ ...credentials, password: e.target.value })}
                  placeholder="••••••••••••"
                  className="w-full pl-11 pr-4 py-3 rounded-2xl bg-slate-950/70 border border-slate-800 text-white text-sm focus:border-indigo-500 focus:outline-none transition-colors"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 px-6 rounded-2xl bg-gradient-to-r from-indigo-600 via-indigo-500 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white text-sm font-semibold transition-all shadow-xl shadow-indigo-600/30 flex items-center justify-center gap-2 group disabled:opacity-50"
            >
              {loading ? 'Authenticating...' : 'Sign In as Admin'}
              {!loading && <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />}
            </button>
          </form>

          <div className="pt-4 border-t border-slate-800/80 text-center">
            <button
              onClick={fillDemoCredentials}
              className="text-xs text-indigo-400 hover:text-indigo-300 font-mono transition-colors"
            >
              Fill Default Admin Credentials
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};

export default Login;
