
import React, { useState, useEffect } from 'react';
import { supabase } from '@/lib/customSupabaseClient';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/use-toast';
import { Loader2, AlertCircle } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';

const UserBalanceModal = ({ open, onOpenChange, user, onUpdate }) => {
  const [balance, setBalance] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const { toast } = useToast();
  const { t } = useLanguage();

  useEffect(() => {
    if (user && open) {
      // Ensure we display the number correctly, handling string/number types
      setBalance(user.balance !== undefined && user.balance !== null ? user.balance.toString() : '0');
      setError(null);
    }
  }, [user, open]);

  const updateWithRetry = async (numericBalance, attempt = 0) => {
    try {
      const { error: updateError } = await supabase
        .from('users')
        .update({ balance: numericBalance })
        .eq('id', user.id);

      if (updateError) throw updateError;
      return true;
    } catch (err) {
      // Retry on recursion error or 500s, up to 3 times with exponential backoff
      if (attempt < 3 && (err.code === '42P17' || err.message?.includes('recursion') || err.status >= 500)) {
        const delay = 1000 * Math.pow(2, attempt);
        console.log(`Update failed, retrying in ${delay}ms... (Attempt ${attempt + 1})`);
        await new Promise(resolve => setTimeout(resolve, delay));
        return updateWithRetry(numericBalance, attempt + 1);
      }
      throw err;
    }
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const numericBalance = parseFloat(balance);
      if (isNaN(numericBalance) || numericBalance < 0) {
        throw new Error(t('admin.balance_error_neg'));
      }

      console.log(`Updating balance for user ${user.id} to ${numericBalance}`);

      await updateWithRetry(numericBalance);

      toast({
        title: t('admin.balance_updated'),
        description: `${t('admin.balance_updated_desc')} ${user.email}`,
      });

      if (onUpdate) onUpdate();
      onOpenChange(false);
    } catch (err) {
      console.error('Error updating balance:', err);
      
      let errorMessage = err.message || t('admin.update_fail');
      
      // Handle specific RLS recursion error code
      if (err.code === '42P17' || err.message?.includes('recursion')) {
        errorMessage = "System Error: Database policy recursion detected. Please contact support.";
      }
      
      setError(errorMessage);
      
      toast({
        title: "Update Failed",
        description: errorMessage,
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="bg-slate-900 border border-slate-700 text-white sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{t('admin.update_balance_title')}</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleUpdate} className="space-y-4 py-4">
          <div className="space-y-2">
            <p className="text-sm text-gray-400">{t('chat.user')}: <span className="text-white">{user?.email}</span></p>
            <p className="text-sm text-gray-400">{t('admin.current_balance')}: <span className="text-cyan-400 font-mono">{user?.balance} BTC</span></p>
          </div>

          <div className="space-y-2">
            <label htmlFor="balance" className="text-sm font-medium">{t('admin.new_balance')}</label>
            <input
              id="balance"
              type="number"
              step="0.00000001"
              value={balance}
              onChange={(e) => setBalance(e.target.value)}
              className="w-full px-3 py-2 bg-slate-800 border border-slate-600 rounded-md focus:outline-none focus:ring-2 focus:ring-cyan-500 text-white font-mono"
              placeholder="0.00000000"
              disabled={loading}
            />
          </div>

          {error && (
            <div className="flex items-center gap-2 text-red-400 text-sm bg-red-400/10 p-2 rounded border border-red-400/20">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <DialogFooter className="mt-4">
            <Button
              type="button"
              variant="ghost"
              onClick={() => onOpenChange(false)}
              className="text-gray-400 hover:text-white hover:bg-slate-800"
              disabled={loading}
            >
              {t('admin.cancel')}
            </Button>
            <Button
              type="submit"
              className="bg-cyan-600 hover:bg-cyan-700 text-white"
              disabled={loading}
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  {t('admin.updating')}
                </>
              ) : (
                t('admin.save_changes')
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default UserBalanceModal;
