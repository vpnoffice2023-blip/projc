
import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { RefreshCw, Calculator, TrendingUp, AlertCircle, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/use-toast';
import { useLanguage } from '@/contexts/LanguageContext';

const BtcConverter = () => {
  const [btcPrice, setBtcPrice] = useState(null);
  const [usdAmount, setUsdAmount] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [lastUpdated, setLastUpdated] = useState(null);
  const { toast } = useToast();
  const { t } = useLanguage();

  const fetchBtcPrice = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch('https://api.coingecko.com/api/v3/simple/price?ids=bitcoin&vs_currencies=usd');
      if (!response.ok) throw new Error('Failed to fetch price');
      
      const data = await response.json();
      if (data.bitcoin && data.bitcoin.usd) {
        setBtcPrice(data.bitcoin.usd);
        setLastUpdated(new Date());
      } else {
        throw new Error(t('converter.invalid_data'));
      }
    } catch (err) {
      console.error("Error fetching BTC price:", err);
      setError(t('converter.failed_price'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBtcPrice();
    
    // Auto refresh every 30 seconds
    const interval = setInterval(() => {
      fetchBtcPrice();
    }, 30000);

    return () => clearInterval(interval);
  }, []);

  const calculateBtc = () => {
    if (!usdAmount || !btcPrice) return '0.00000000';
    const val = parseFloat(usdAmount);
    if (isNaN(val)) return '0.00000000';
    return (val / btcPrice).toFixed(8);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-slate-800/50 backdrop-blur-sm border border-cyan-400/20 rounded-xl p-6 shadow-lg"
    >
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2">
          <div className="p-2 bg-gradient-to-br from-orange-500 to-yellow-500 rounded-lg">
            <Calculator className="w-5 h-5 text-white" />
          </div>
          <h3 className="text-xl font-bold text-white">{t('converter.title')}</h3>
        </div>
        
        {btcPrice && (
           <div className="text-right">
             <p className="text-xs text-gray-400">{t('converter.current_price')}</p>
             <p className="text-lg font-bold text-cyan-400">${btcPrice.toLocaleString()}</p>
           </div>
        )}
      </div>

      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">{t('converter.amount_usd')}</label>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">$</span>
            <input
              type="number"
              value={usdAmount}
              onChange={(e) => setUsdAmount(e.target.value)}
              placeholder={t('converter.placeholder_usd')}
              className="w-full pl-8 pr-4 py-3 bg-slate-900/50 border border-slate-600 rounded-lg text-white placeholder-gray-500 focus:border-cyan-400 focus:outline-none focus:ring-2 focus:ring-cyan-400/20 transition-all"
            />
          </div>
        </div>

        <div className="bg-slate-900/80 rounded-lg p-4 border border-slate-700">
          <p className="text-sm text-gray-400 mb-1">{t('converter.estimated_btc')}</p>
          <div className="flex items-end gap-2">
            <span className="text-2xl font-mono font-bold text-white">{calculateBtc()}</span>
            <span className="text-orange-500 font-bold mb-1">BTC</span>
          </div>
        </div>

        <div className="flex items-center justify-between text-xs text-gray-500 mt-2">
          <div className="flex items-center gap-1">
            {loading ? (
              <>
                <Loader2 className="w-3 h-3 animate-spin" />
                <span>{t('converter.updating')}</span>
              </>
            ) : error ? (
              <span className="text-red-400 flex items-center gap-1">
                <AlertCircle className="w-3 h-3" />
                {error}
              </span>
            ) : (
              <span>{t('converter.last_updated')}: {lastUpdated?.toLocaleTimeString()}</span>
            )}
          </div>
          <Button 
            variant="ghost" 
            size="sm" 
            onClick={fetchBtcPrice}
            disabled={loading}
            className="h-6 px-2 hover:bg-white/10 text-cyan-400 hover:text-cyan-300"
          >
            <RefreshCw className={`w-3 h-3 mr-1 ${loading ? 'animate-spin' : ''}`} />
            {t('converter.refresh')}
          </Button>
        </div>
      </div>
    </motion.div>
  );
};

export default BtcConverter;
