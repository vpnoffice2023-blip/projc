
import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { Link, useNavigate } from 'react-router-dom';
import { supabase } from '@/lib/customSupabaseClient';
import { Button } from '@/components/ui/button';
import Navigation from '@/components/Navigation';
import BtcConverter from '@/components/BtcConverter';
import { motion } from 'framer-motion';
import { Wallet, TrendingUp, Calendar, MessageSquare, ArrowUpRight, ArrowDownRight, Loader2, AlertCircle, ShieldCheck } from 'lucide-react';

const UserDashboard = () => {
  const { user, userProfile, loading: authLoading } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();
  const [btcPrice, setBtcPrice] = useState(0); 
  const [realtimeBalance, setRealtimeBalance] = useState(0);
  const [balanceLoading, setBalanceLoading] = useState(true);
  const [balanceError, setBalanceError] = useState(null);

  useEffect(() => {
    if (!authLoading && !user) navigate('/login');
  }, [user, authLoading, navigate]);

  useEffect(() => {
    const fetchPrice = async () => {
      try {
        const response = await fetch('https://api.coingecko.com/api/v3/simple/price?ids=bitcoin&vs_currencies=usd');
        const data = await response.json();
        if (data.bitcoin?.usd) setBtcPrice(data.bitcoin.usd);
      } catch (e) {
        setBtcPrice(45000); // Fallback
      }
    };
    fetchPrice();
  }, []);

  useEffect(() => {
    if (user?.id) {
      const fetchBalance = async () => {
        setBalanceLoading(true);
        try {
          const { data, error } = await supabase.from('users').select('balance').eq('id', user.id).single();
          if (data) setRealtimeBalance(parseFloat(data.balance || 0));
        } catch (err) {
          setBalanceError(true);
        } finally {
          setBalanceLoading(false);
        }
      };
      fetchBalance();

      const channel = supabase
        .channel(`user-balance-${user.id}`)
        .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'users', filter: `id=eq.${user.id}` }, 
        (payload) => {
          if (payload.new?.balance !== undefined) setRealtimeBalance(parseFloat(payload.new.balance));
        })
        .subscribe();
      return () => supabase.removeChannel(channel);
    }
  }, [user?.id]);

  if (authLoading) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-cyan-400 animate-spin" />
      </div>
    );
  }

  const usdValue = realtimeBalance * btcPrice;
  const recentActivity = [
    { type: 'deposit', amount: 0.05, date: '2026-01-25' },
    { type: 'withdrawal', amount: 0.02, date: '2026-01-20' },
  ];

  return (
    <>
      <Helmet>
        <title>{t('dashboard.welcome')} - CryptoVault</title>
      </Helmet>

      <div className="min-h-screen bg-slate-900">
        <Navigation />

        <div className="pt-28 pb-12 px-6">
          <div className="max-w-7xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-8"
            >
              <h1 className="text-4xl font-bold text-white mb-2">{t('dashboard.welcome')}, {userProfile?.full_name}!</h1>
              <p className="text-gray-400">{t('dashboard.portfolio_overview')}</p>
            </motion.div>

            <div className="grid md:grid-cols-3 gap-8 mb-8">
              {/* Main Balance Card */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="md:col-span-2 bg-gradient-to-br from-cyan-600 to-blue-700 rounded-2xl p-8 shadow-xl relative overflow-hidden group"
              >
                <div className="absolute top-0 right-0 p-8 opacity-10 transform group-hover:scale-110 transition-transform duration-500">
                  <Wallet className="w-32 h-32 text-white" />
                </div>
                
                <div className="relative z-10">
                  <p className="text-white/80 mb-2 font-medium">{t('dashboard.total_balance')}</p>
                  <h2 className="text-5xl font-bold text-white mb-2 font-mono tracking-tight">
                    {balanceLoading ? t('dashboard.loading_balance') : `${realtimeBalance.toFixed(8)} BTC`}
                  </h2>
                  <p className="text-2xl text-white/90 font-light">
                    ≈ ${usdValue.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-4 mt-8 relative z-10">
                  <div className="bg-white/10 backdrop-blur-sm rounded-lg p-4">
                    <div className="flex items-center gap-2 text-white/80 mb-1">
                      <ArrowUpRight className="w-4 h-4" />
                      <span className="text-sm">{t('dashboard.change_24h')}</span>
                    </div>
                    <p className="text-xl font-semibold text-white">+3.45%</p>
                  </div>
                  <div className="bg-white/10 backdrop-blur-sm rounded-lg p-4">
                    <div className="flex items-center gap-2 text-white/80 mb-1">
                      <TrendingUp className="w-4 h-4" />
                      <span className="text-sm">{t('dashboard.btc_price')}</span>
                    </div>
                    <p className="text-xl font-semibold text-white">${btcPrice.toLocaleString()}</p>
                  </div>
                </div>
              </motion.div>

              <div className="md:col-span-1">
                 <BtcConverter />
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-8">
              {/* Profile */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="bg-slate-800/40 backdrop-blur-sm border border-slate-700 rounded-2xl p-6 hover:border-cyan-500/30 transition-all"
              >
                <div className="flex items-center gap-3 mb-6">
                  <div className="p-2 bg-cyan-500/10 rounded-lg">
                     <ShieldCheck className="w-6 h-6 text-cyan-400" />
                  </div>
                  <h3 className="text-2xl font-bold text-white">{t('dashboard.profile_info')}</h3>
                </div>
                
                <div className="space-y-4">
                  <div className="bg-slate-900/50 p-4 rounded-xl">
                    <p className="text-gray-400 text-sm mb-1">{t('auth.full_name')}</p>
                    <p className="text-white text-lg font-medium">{userProfile?.full_name}</p>
                  </div>
                  <div className="bg-slate-900/50 p-4 rounded-xl">
                    <p className="text-gray-400 text-sm mb-1">{t('auth.email')}</p>
                    <p className="text-white text-lg font-medium">{userProfile?.email}</p>
                  </div>
                </div>
              </motion.div>

              {/* Actions */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="bg-slate-800/40 backdrop-blur-sm border border-slate-700 rounded-2xl p-6 hover:border-cyan-500/30 transition-all"
              >
                <h3 className="text-2xl font-bold text-white mb-6">{t('dashboard.quick_actions')}</h3>
                <div className="space-y-3">
                  <Link to="/chat">
                    <Button className="w-full bg-slate-700 hover:bg-cyan-600 text-white justify-start text-lg py-6 transition-all duration-300">
                      <MessageSquare className="w-5 h-5 mr-3" />
                      {t('dashboard.chat_support')}
                    </Button>
                  </Link>
                  <Link to="/crypto-education">
                    <Button variant="ghost" className="w-full border border-slate-600 text-gray-300 hover:bg-slate-700 hover:text-white justify-start text-lg py-6">
                      <TrendingUp className="w-5 h-5 mr-3" />
                      {t('dashboard.learn_crypto')}
                    </Button>
                  </Link>
                </div>
              </motion.div>
            </div>
            
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="mt-8 bg-slate-800/40 backdrop-blur-sm border border-slate-700 rounded-2xl p-6"
            >
              <h3 className="text-2xl font-bold text-white mb-6">{t('dashboard.recent_activity')}</h3>
              <div className="space-y-3">
                {recentActivity.map((activity, index) => (
                  <div key={index} className="flex items-center justify-between p-4 bg-slate-900/50 rounded-xl border border-slate-800 hover:border-cyan-500/30 transition-all">
                    <div className="flex items-center gap-4">
                      <div className={`p-2 rounded-lg ${activity.type === 'deposit' ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'}`}>
                        {activity.type === 'deposit' ? <ArrowDownRight className="w-5 h-5" /> : <ArrowUpRight className="w-5 h-5" />}
                      </div>
                      <div>
                        <p className="text-white font-medium capitalize">{t(`dashboard.${activity.type}`)}</p>
                        <p className="text-gray-400 text-sm">{activity.date}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className={`font-mono font-bold ${activity.type === 'deposit' ? 'text-green-400' : 'text-red-400'}`}>
                        {activity.type === 'deposit' ? '+' : '-'}{activity.amount} BTC
                      </p>
                      <p className="text-gray-500 text-xs uppercase">{t('dashboard.completed')}</p>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </>
  );
};

export default UserDashboard;
