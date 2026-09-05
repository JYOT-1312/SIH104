import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { apiClient } from '../utils/apiClient';
import { ShieldCheck, Mail, AlertTriangle, CheckCircle2, ArrowLeft } from 'lucide-react';

export const ForgotPassword: React.FC = () => {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');
    
    try {
      await apiClient.post('/auth/forgot-password', { email });
      setSuccess('If an account exists, a reset link has been dispatched to your email.');
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to dispatch reset link.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0B0F17] flex items-center justify-center p-4 selection:bg-blue-500/30">
      <div className="max-w-md w-full bg-[#0E1522] border border-white/5 rounded-2xl p-8 shadow-2xl relative overflow-hidden">
        <div className="relative z-10">
          
          <button 
            onClick={() => navigate('/login')}
            className="flex items-center gap-2 text-xs text-slate-400 hover:text-white transition-colors mb-6"
          >
            <ArrowLeft className="w-3 h-3" /> Back to Login
          </button>

          <div className="flex items-center gap-3 mb-8 justify-center">
            <ShieldCheck className="w-8 h-8 text-blue-500" />
            <h1 className="text-2xl font-bold text-white tracking-tight">Recover Access</h1>
          </div>

          <p className="text-xs text-slate-400 text-center mb-6">
            Enter your official SOC email address to request a secure password reset link.
          </p>

          {error && (
            <div className="mb-6 p-3 bg-rose-500/10 border border-rose-500/20 rounded-lg flex items-center gap-3">
              <AlertTriangle className="w-5 h-5 text-rose-400 shrink-0" />
              <p className="text-xs text-rose-300 font-medium">{error}</p>
            </div>
          )}

          {success && (
            <div className="mb-6 p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-lg flex items-center gap-3">
              <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
              <p className="text-xs text-emerald-300 font-medium">{success}</p>
            </div>
          )}

          <form onSubmit={handleReset} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1.5 ml-1">Official Email</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Mail className="h-4 w-4 text-slate-500" />
                </div>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-[#0B0F17] border border-white/10 rounded-xl pl-10 pr-4 py-2.5 text-sm text-slate-200 focus:outline-none focus:border-blue-500/50 focus:ring-1 focus:ring-blue-500/50 transition-all"
                  placeholder="analyst@soc.gov.in"
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-slate-700 hover:bg-slate-600 text-white font-medium text-sm py-2.5 rounded-xl transition-colors disabled:opacity-50 mt-2 border border-white/10"
            >
              {loading ? 'Dispatching...' : 'Send Recovery Link'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
