
import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { motion } from 'framer-motion';
import { Mail, Lock, TrendingUp, ArrowRight, Loader2, Terminal, AlertTriangle, KeyRound, Wrench } from 'lucide-react';
import PasswordResetUtil from '@/components/PasswordResetUtil';

const LoginPage = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [debugLog, setDebugLog] = useState([]);
  const [showDebug, setShowDebug] = useState(false);
  const [errorState, setErrorState] = useState(null);
  
  // Forgot Password State
  const [resetEmail, setResetEmail] = useState('');
  const [resetOpen, setResetOpen] = useState(false);
  const [resetLoading, setResetLoading] = useState(false);
  
  // Admin Setup Util State
  const [showAdminUtil, setShowAdminUtil] = useState(false);
  
  const { login, user, resetPassword } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();

  useEffect(() => {
    if (user) {
      addToLog(`User detected (ID: ${user.id}). Redirecting to dashboard...`, 'success');
      setTimeout(() => navigate('/dashboard'), 500);
    }
  }, [user, navigate]);

  const addToLog = (message, type = 'info') => {
    const timestamp = new Date().toLocaleTimeString();
    setDebugLog(prev => [...prev, { timestamp, message, type }]);
    console.log(`[LoginPage] ${message}`);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorState(null);
    
    if (!email || !password) {
      const msg = 'Validation failed: Email or password missing';
      addToLog(msg, 'error');
      setErrorState(msg);
      return;
    }

    setLoading(true);
    setDebugLog([]); // Clear previous logs
    addToLog(`Initiating login sequence for: ${email}`);
    
    try {
      const result = await login(email, password);
      
      if (result.error) {
        handleLoginError(result.error);
      } else if (result.data?.user) {
        addToLog(`Login successful. User ID: ${result.data.user.id}`, 'success');
        addToLog('Checking session state...', 'info');
      } else {
        const msg = 'Login completed but no session returned. This is unexpected.';
        addToLog(msg, 'warning');
        setErrorState(msg);
        setShowDebug(true);
      }
    } catch (err) {
      const msg = `Unexpected exception: ${err.message}`;
      addToLog(msg, 'error');
      setErrorState(msg);
      setShowDebug(true);
    } finally {
      setLoading(false);
    }
  };

  const handleLoginError = (error) => {
    const msg = error.message || 'Unknown error occurred';
    addToLog(`Login failed: ${msg}`, 'error');
    if (error.code) addToLog(`Error Code: ${error.code}`, 'error');
    
    // Categorize error for user
    if (msg.includes('Invalid login credentials')) {
      setErrorState("Invalid email or password. If you haven't registered, please sign up first.");
    } else if (msg.includes('Email not confirmed')) {
      setErrorState("Please confirm your email address before logging in.");
    } else if (msg.includes('Too many requests')) {
      setErrorState("Too many login attempts. Please wait a moment.");
    } else {
      setErrorState(msg);
    }
    
    setShowDebug(true); // Auto-show debug on error
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    if (!resetEmail) return;

    setResetLoading(true);
    addToLog(`Requesting password reset for: ${resetEmail}`);
    
    try {
      const { error } = await resetPassword(resetEmail);
      if (error) {
        addToLog(`Reset failed: ${error.message}`, 'error');
      } else {
        addToLog('Password reset email sent.', 'success');
        setResetOpen(false);
        setResetEmail('');
      }
    } finally {
      setResetLoading(false);
    }
  };

  return (
    <>
      <Helmet>
        <title>{t('auth.sign_in')} - CryptoVault</title>
      </Helmet>

      <div className="min-h-screen relative flex flex-col items-center justify-center px-6 py-12 overflow-hidden bg-slate-950">
        {/* Background */}
        <div 
          className="absolute inset-0 z-0"
          style={{
            backgroundImage: 'url(https://images.unsplash.com/photo-1640340435016-1964cf4e723b?w=1920&q=80)',
            backgroundSize: 'cover',
            backgroundPosition: 'center'
          }}
        />
        <div className="absolute inset-0 bg-slate-900/80 backdrop-blur-sm z-0"></div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-md relative z-10"
        >
          <div className="text-center mb-8">
            <Link to="/" className="inline-flex items-center gap-2 mb-6 group">
              <div className="bg-gradient-to-br from-cyan-400 to-blue-600 p-2 rounded-lg group-hover:scale-110 transition-transform">
                <TrendingUp className="w-8 h-8 text-white" />
              </div>
              <span className="text-2xl font-bold bg-gradient-to-r from-cyan-400 to-blue-600 bg-clip-text text-transparent">
                CryptoVault
              </span>
            </Link>
            <h1 className="text-4xl font-bold text-white mb-2">{t('auth.welcome_back')}</h1>
            <p className="text-gray-300">{t('auth.sign_in_desc')}</p>
          </div>

          <div className="bg-slate-900/60 backdrop-blur-xl border border-white/10 rounded-2xl p-8 shadow-2xl shadow-black/50">
            {errorState && (
              <div className="mb-6 p-4 bg-red-500/10 border border-red-500/50 rounded-lg flex gap-3 items-start">
                <AlertTriangle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
                <p className="text-sm text-red-200">{errorState}</p>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label htmlFor="email" className="block text-sm font-medium text-gray-300 mb-2">
                  {t('auth.email')}
                </label>
                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Mail className="h-5 w-5 text-gray-400 group-focus-within:text-cyan-400 transition-colors" />
                  </div>
                  <input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="block w-full pl-10 pr-3 py-3 bg-slate-800/50 border border-slate-600 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-transparent text-white placeholder-gray-500 transition-all"
                    placeholder="admin@cryptovault.de"
                    required
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between items-center mb-2">
                    <label htmlFor="password" className="block text-sm font-medium text-gray-300">
                        {t('auth.password')}
                    </label>
                    
                    <Dialog open={resetOpen} onOpenChange={setResetOpen}>
                        <DialogTrigger asChild>
                            <button type="button" className="text-sm text-cyan-400 hover:text-cyan-300 hover:underline transition-colors">
                                Forgot password?
                            </button>
                        </DialogTrigger>
                        <DialogContent className="bg-slate-900 border-slate-800 text-white sm:max-w-md">
                            <DialogHeader>
                                <DialogTitle className="flex items-center gap-2">
                                    <KeyRound className="w-5 h-5 text-cyan-500" />
                                    Reset Password
                                </DialogTitle>
                                <DialogDescription className="text-gray-400">
                                    Enter your email address and we'll send you a link to reset your password.
                                </DialogDescription>
                            </DialogHeader>
                            <form onSubmit={handleResetPassword} className="space-y-4 py-4">
                                <div className="space-y-2">
                                    <Label htmlFor="reset-email" className="text-gray-300">Email Address</Label>
                                    <Input
                                        id="reset-email"
                                        type="email"
                                        placeholder="Enter your email"
                                        value={resetEmail}
                                        onChange={(e) => setResetEmail(e.target.value)}
                                        className="bg-slate-800 border-slate-700 text-white"
                                        required
                                    />
                                </div>
                                <DialogFooter>
                                    <Button type="submit" disabled={resetLoading} className="w-full bg-cyan-600 hover:bg-cyan-700">
                                        {resetLoading ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
                                        Send Reset Link
                                    </Button>
                                </DialogFooter>
                            </form>
                        </DialogContent>
                    </Dialog>
                </div>
                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Lock className="h-5 w-5 text-gray-400 group-focus-within:text-cyan-400 transition-colors" />
                  </div>
                  <input
                    id="password"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="block w-full pl-10 pr-3 py-3 bg-slate-800/50 border border-slate-600 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-transparent text-white placeholder-gray-500 transition-all"
                    placeholder="••••••••"
                    required
                  />
                </div>
              </div>

              <Button
                type="submit"
                disabled={loading}
                className="w-full bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700 text-white py-4 text-lg font-bold shadow-lg shadow-cyan-500/30 rounded-lg transition-all hover:scale-[1.02]"
              >
                {loading ? (
                  <>
                    <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                    {t('auth.signing_in')}
                  </>
                ) : (
                  <>
                    {t('auth.sign_in')} <ArrowRight className="ml-2 h-5 w-5" />
                  </>
                )}
              </Button>
            </form>

            <div className="mt-8 text-center pt-6 border-t border-white/5">
              <p className="text-gray-400">
                {t('auth.no_account')}{' '}
                <Link to="/register" className="text-cyan-400 hover:text-cyan-300 font-bold transition-colors">
                  {t('auth.sign_up_link')}
                </Link>
              </p>
            </div>
            
            {/* Debug Toggle */}
            <div className="mt-4 flex justify-between items-center px-2">
              <button 
                type="button"
                onClick={() => setShowDebug(!showDebug)}
                className="text-xs text-slate-600 hover:text-slate-400 flex items-center gap-1 transition-colors"
              >
                <Terminal className="w-3 h-3" />
                {showDebug ? 'Hide Debug' : 'Show Debug'}
              </button>

              {/* Secret Admin Recovery Toggle */}
               <button 
                type="button"
                onClick={() => { setShowDebug(true); setShowAdminUtil(!showAdminUtil); }}
                className="text-xs text-slate-800 hover:text-slate-600 flex items-center gap-1 transition-colors"
                title="Admin Recovery"
              >
                <Wrench className="w-3 h-3" />
              </button>
            </div>
          </div>
        </motion.div>

        {/* Debug Console */}
        {showDebug && (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="w-full max-w-3xl mt-8 relative z-10 space-y-4"
          >
             {/* Admin Utility */}
            {showAdminUtil && (
                <PasswordResetUtil />
            )}

            <div className="bg-black/90 text-green-400 p-4 rounded-xl border border-slate-800 font-mono text-sm shadow-2xl overflow-hidden">
                <div className="flex items-center gap-2 border-b border-slate-800 pb-2 mb-2">
                <Terminal className="w-4 h-4" />
                <span className="font-bold">Debug Console</span>
                </div>
                <div className="max-h-40 overflow-y-auto space-y-1">
                {debugLog.length === 0 ? (
                    <p className="opacity-50 italic">Waiting for actions...</p>
                ) : (
                    debugLog.map((log, i) => (
                    <div key={i} className={`flex gap-3 ${
                        log.type === 'error' ? 'text-red-400' : 
                        log.type === 'success' ? 'text-cyan-400' : 
                        log.type === 'warning' ? 'text-yellow-400' : 'text-gray-300'
                    }`}>
                        <span className="opacity-50 shrink-0">[{log.timestamp}]</span>
                        <span>{log.message}</span>
                    </div>
                    ))
                )}
                </div>
                <div className="mt-2 pt-2 border-t border-slate-800 text-xs text-gray-500">
                  Tip: If User ID not found, register first as <strong>admin@cryptovault.de</strong> or the specified admin email.
                </div>
            </div>
          </motion.div>
        )}
      </div>
    </>
  );
};

export default LoginPage;
