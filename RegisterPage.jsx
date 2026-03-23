
import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { supabase } from '@/lib/customSupabaseClient';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/use-toast';
import { motion } from 'framer-motion';
import { Mail, Lock, User, TrendingUp, AlertCircle, Loader2, Check, Timer, ArrowRight } from 'lucide-react';
import { getBackoffDelay } from '@/lib/rateLimitHandler';

const RegisterPage = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  
  const [retryCountdown, setRetryCountdown] = useState(0);
  const [attemptCount, setAttemptCount] = useState(1);
  
  const { register, user } = useAuth();
  const { t } = useLanguage();
  const { toast } = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    if (user) {
      // If user is already logged in (due to auto-login after register), redirect
      navigate('/dashboard');
    }
  }, [user, navigate]);

  useEffect(() => {
    let timer;
    if (retryCountdown > 0) {
      timer = setInterval(() => {
        setRetryCountdown((prev) => (prev <= 1 ? 0 : prev - 1));
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [retryCountdown]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    
    if (retryCountdown > 0) return;

    if (!email || !password || !fullName || !confirmPassword) {
      setError(t('auth.fill_all'));
      return;
    }

    if (password.length < 6) {
      setError(t('auth.pass_min'));
      return;
    }

    if (password !== confirmPassword) {
      setError(t('auth.pass_mismatch'));
      return;
    }

    setLoading(true);
    
    try {
      const { data: authData, error: authError } = await register(email, password, fullName);
      
      if (authError) {
        if (authError.isRateLimit) {
          const delay = getBackoffDelay(attemptCount);
          setRetryCountdown(delay);
          setAttemptCount(prev => prev + 1);
          setError(`Too many attempts. Wait ${delay}s.`);
          setLoading(false);
          return;
        }

        setError(authError.message);
        setLoading(false);
        return;
      } 
      
      setAttemptCount(1);

      if (authData?.user) {
        const userId = authData.user.id;
        try {
          // Create user profile
          const { error: insertError } = await supabase.from('users').insert([{
            id: userId,
            email: email,
            full_name: fullName,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
            balance: 0
          }]);

          if (insertError && insertError.code !== '23505') { // Ignore unique violation
             console.error("Profile creation error:", insertError);
             // Don't fail the whole registration if just the profile insert failed (might be trigger)
          }

          if (authData.session) {
            // Success with auto-login
            toast({ 
              title: t('auth.registration_success'),
              description: "Welcome to CryptoVault!",
            });
            // Navigation handled by useEffect when user state updates
          } else {
            // Success but email confirmation needed (if backend setting wasn't changed)
            toast({ 
              title: "Verification Required", 
              description: "Please check your email to confirm your account."
            });
            // Don't navigate away, let them see the message
          }

        } catch (profileErr) {
          console.error("Profile setup error:", profileErr);
          // Still success auth-wise
          navigate('/dashboard');
        }
      }
    } catch (err) {
      console.error(err);
      setError("An unexpected error occurred during registration.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Helmet>
        <title>{t('auth.create_account')} - CryptoVault</title>
      </Helmet>

      <div className="min-h-screen relative flex items-center justify-center px-6 py-12 overflow-hidden">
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
            <h1 className="text-4xl font-bold text-white mb-2">{t('auth.create_account')}</h1>
            <p className="text-gray-300">{t('auth.join_desc')}</p>
          </div>

          <div className="bg-slate-900/60 backdrop-blur-xl border border-white/10 rounded-2xl p-8 shadow-2xl shadow-black/50">
            {error && (
              <motion.div 
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                className="mb-6 p-4 bg-red-500/10 border border-red-500/50 rounded-lg flex items-start gap-3"
              >
                <AlertCircle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
                <p className="text-sm text-red-200">{error}</p>
              </motion.div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  {t('auth.full_name')}
                </label>
                <div className="relative group">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 group-focus-within:text-cyan-400" />
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 bg-slate-800/50 border border-slate-600 rounded-lg text-white focus:ring-2 focus:ring-cyan-500 transition-all"
                    placeholder="John Doe"
                    required
                    disabled={loading || retryCountdown > 0}
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  {t('auth.email')}
                </label>
                <div className="relative group">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 group-focus-within:text-cyan-400" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 bg-slate-800/50 border border-slate-600 rounded-lg text-white focus:ring-2 focus:ring-cyan-500 transition-all"
                    placeholder="your@email.com"
                    required
                    disabled={loading || retryCountdown > 0}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    {t('auth.password')}
                  </label>
                  <div className="relative group">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 group-focus-within:text-cyan-400" />
                    <input
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full pl-10 pr-4 py-3 bg-slate-800/50 border border-slate-600 rounded-lg text-white focus:ring-2 focus:ring-cyan-500 transition-all"
                      placeholder="••••"
                      required
                      disabled={loading || retryCountdown > 0}
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    {t('auth.confirm_password')}
                  </label>
                  <div className="relative group">
                    <Check className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 group-focus-within:text-cyan-400" />
                    <input
                      type="password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className="w-full pl-10 pr-4 py-3 bg-slate-800/50 border border-slate-600 rounded-lg text-white focus:ring-2 focus:ring-cyan-500 transition-all"
                      placeholder="••••"
                      required
                      disabled={loading || retryCountdown > 0}
                    />
                  </div>
                </div>
              </div>

              <Button
                type="submit"
                disabled={loading || retryCountdown > 0}
                className="w-full bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700 text-white py-4 text-lg font-bold shadow-lg shadow-cyan-500/30 rounded-lg mt-4 flex items-center justify-center gap-2"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    {t('auth.creating_acc')}
                  </>
                ) : retryCountdown > 0 ? (
                  <>
                    <Timer className="w-5 h-5 mr-2" />
                    Retry in {retryCountdown}s
                  </>
                ) : (
                  <>
                    {t('auth.create_acc_btn')} <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </Button>
            </form>

            <div className="mt-8 text-center pt-6 border-t border-white/5">
              <p className="text-gray-400">
                {t('auth.has_account')}{' '}
                <Link to="/login" className="text-cyan-400 hover:text-cyan-300 font-bold transition-colors">
                  {t('auth.sign_in_link')}
                </Link>
              </p>
            </div>
          </div>
        </motion.div>
      </div>
    </>
  );
};

export default RegisterPage;
