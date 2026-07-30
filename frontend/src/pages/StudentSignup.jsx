import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../services/api';
import { useToast } from '../context/ToastContext';
import { BookOpen, User, Lock, ArrowRight, ShieldCheck, GraduationCap, IdCard } from 'lucide-react';

const StudentSignup = () => {
  const [formData, setFormData] = useState({
    student_id: '',
    email: '',
    password: '',
    confirm_password: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const navigate = useNavigate();
  const { showToast } = useToast();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    if (!formData.email.toLowerCase().endsWith('@iic.edu.np')) {
      setError('Only official @iic.edu.np student email addresses are allowed.');
      return;
    }

    if (formData.password !== formData.confirm_password) {
      setError('Passwords do not match.');
      return;
    }

    setLoading(true);
    try {
      const response = await api.post('/auth/student/activate/', formData);
      showToast(response.data.detail || 'Activation successful! You can now log in.', 'success');
      navigate('/student/login');
    } catch (err) {
      console.error(err);
      let errorMsg = 'An error occurred during activation.';
      if (err.response?.data?.detail) {
          errorMsg = err.response.data.detail;
      } else if (err.message) {
          errorMsg = err.message;
      }
      setError(errorMsg);
      showToast(errorMsg, 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-4 relative overflow-hidden selection:bg-indigo-500 selection:text-white">
      <div className="absolute top-1/4 right-1/4 w-96 h-96 bg-emerald-600/20 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 left-1/4 w-96 h-96 bg-cyan-600/20 rounded-full blur-3xl pointer-events-none" />

      <div className="w-full max-w-md space-y-8 relative z-10">
        <div className="text-center space-y-3">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-tr from-emerald-600 via-emerald-500 to-cyan-500 shadow-xl shadow-emerald-500/30 mb-2">
            <BookOpen className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-3xl font-extrabold text-white tracking-tight">Library Hub</h1>
          <p className="text-sm text-slate-400 font-medium max-w-xs mx-auto">
            Student Account Activation
          </p>
        </div>

        <div className="bg-slate-900/80 backdrop-blur-xl border border-slate-800 rounded-3xl p-8 shadow-2xl space-y-6">
          
          <div className="flex bg-slate-950/80 rounded-xl p-1 shadow-inner border border-slate-800">
            <Link to="/login" className="flex-1 py-2 px-4 rounded-lg text-slate-400 font-semibold text-sm hover:text-slate-200 transition-colors flex items-center justify-center gap-2 hover:bg-slate-900">
               <ShieldCheck className="w-4 h-4" /> Admin
            </Link>
            <Link to="/student/login" className="flex-1 py-2 px-4 rounded-lg text-slate-400 font-semibold text-sm hover:text-slate-200 transition-colors flex items-center justify-center gap-2 hover:bg-slate-900">
               <GraduationCap className="w-4 h-4" /> Log In
            </Link>
          </div>

          {error && (
            <div className="p-3 rounded-lg bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs font-medium text-center">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1">
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider">
                Student ID
              </label>
              <div className="relative">
                <IdCard className="w-5 h-5 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  name="student_id"
                  type="text"
                  required
                  value={formData.student_id}
                  onChange={handleChange}
                  placeholder="e.g. STU1234"
                  className="w-full pl-11 pr-4 py-3 rounded-2xl bg-slate-950/70 border border-slate-800 text-white text-sm focus:border-emerald-500 focus:outline-none transition-colors"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider">
                Official College Email
              </label>
              <div className="relative">
                <User className="w-5 h-5 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  name="email"
                  type="email"
                  required
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="student@iic.edu.np"
                  className="w-full pl-11 pr-4 py-3 rounded-2xl bg-slate-950/70 border border-slate-800 text-white text-sm focus:border-emerald-500 focus:outline-none transition-colors"
                />
              </div>
            </div>

            <div className="space-y-1 flex gap-4">
               <div className="w-1/2 space-y-1">
                 <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider">
                   Password
                 </label>
                 <div className="relative">
                   <Lock className="w-5 h-5 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                   <input
                     name="password"
                     type="password"
                     required
                     value={formData.password}
                     onChange={handleChange}
                     placeholder="••••••••"
                     className="w-full pl-11 pr-4 py-3 rounded-2xl bg-slate-950/70 border border-slate-800 text-white text-sm focus:border-emerald-500 focus:outline-none transition-colors"
                   />
                 </div>
               </div>
               
               <div className="w-1/2 space-y-1">
                 <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider">
                   Confirm
                 </label>
                 <div className="relative">
                   <Lock className="w-5 h-5 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                   <input
                     name="confirm_password"
                     type="password"
                     required
                     value={formData.confirm_password}
                     onChange={handleChange}
                     placeholder="••••••••"
                     className="w-full pl-11 pr-4 py-3 rounded-2xl bg-slate-950/70 border border-slate-800 text-white text-sm focus:border-emerald-500 focus:outline-none transition-colors"
                   />
                 </div>
               </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 px-6 mt-4 rounded-2xl bg-gradient-to-r from-emerald-600 via-emerald-500 to-cyan-600 hover:from-emerald-500 hover:to-cyan-500 text-white text-sm font-semibold transition-all shadow-xl shadow-emerald-600/30 flex items-center justify-center gap-2 group disabled:opacity-50"
            >
              {loading ? 'Activating...' : 'Activate Account'}
              {!loading && <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />}
            </button>
          </form>

        </div>
      </div>
    </div>
  );
};

export default StudentSignup;
