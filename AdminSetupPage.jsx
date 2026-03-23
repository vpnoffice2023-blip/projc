
import React, { useState } from 'react';
import { supabase } from '@/lib/customSupabaseClient';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { ShieldAlert, Loader2, CheckCircle2, XCircle, Terminal, KeyRound, Wrench } from 'lucide-react';
import { Link } from 'react-router-dom';

const AdminSetupPage = () => {
  const [email, setEmail] = useState('vpnoffice2025@proton.me');
  const [password, setPassword] = useState('Office4321');
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState(null); // { type: 'success' | 'error', message: string }
  const [resetLink, setResetLink] = useState('');

  const handleSetup = async () => {
    setLoading(true);
    setStatus(null);
    setResetLink('');

    try {
      const { data, error } = await supabase.functions.invoke('setup-admin-account', {
        body: { email, password }
      });

      if (error) throw error;
      if (!data.success) throw new Error(data.error);

      setStatus({ type: 'success', message: data.message });
    } catch (err) {
      console.error('Setup failed:', err);
      setStatus({ type: 'error', message: err.message || 'Failed to setup admin account' });
    } finally {
      setLoading(false);
    }
  };

  const handleResetGenerate = async () => {
    setLoading(true);
    setStatus(null);
    setResetLink('');

    try {
      const { data, error } = await supabase.functions.invoke('send-password-reset', {
        body: { email }
      });

      if (error) throw error;
      if (!data.success) throw new Error(data.error);

      setStatus({ type: 'success', message: 'Recovery link generated successfully.' });
      setResetLink(data.link);
    } catch (err) {
      console.error('Reset generation failed:', err);
      setStatus({ type: 'error', message: err.message || 'Failed to generate reset link' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-4">
      <div className="max-w-md w-full space-y-8">
        <div className="text-center">
          <Wrench className="mx-auto h-12 w-12 text-amber-500" />
          <h2 className="mt-6 text-3xl font-extrabold text-white">System Initialization</h2>
          <p className="mt-2 text-sm text-gray-400">
            Configure the primary administrator account for CryptoVault.
          </p>
        </div>

        <Card className="bg-slate-900 border-slate-800 text-white shadow-2xl">
          <CardHeader>
            <div className="flex items-center gap-2">
              <ShieldAlert className="w-5 h-5 text-amber-500" />
              <CardTitle>Super Admin Configuration</CardTitle>
            </div>
            <CardDescription className="text-slate-400">
              This tool bypasses standard auth controls to restore access.
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-4">
            <Alert className="bg-amber-950/30 border-amber-900/50">
              <ShieldAlert className="h-4 w-4 text-amber-500" />
              <AlertTitle className="text-amber-500">Warning</AlertTitle>
              <AlertDescription className="text-amber-200/80 text-xs">
                Executing setup will <strong>revoke admin privileges</strong> from all other users and force-reset the password for the account below.
              </AlertDescription>
            </Alert>

            <div className="space-y-3">
              <div className="space-y-1">
                <Label htmlFor="email" className="text-slate-300">Target Email</Label>
                <Input
                  id="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="bg-slate-950 border-slate-700 text-white font-mono"
                />
              </div>
              <div className="space-y-1">
                <Label htmlFor="password" className="text-slate-300">New Password</Label>
                <Input
                  id="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="bg-slate-950 border-slate-700 text-white font-mono"
                />
              </div>
            </div>

            {status && (
              <div className={`p-3 rounded-md text-sm flex items-start gap-2 ${
                status.type === 'success' ? 'bg-green-500/10 text-green-400 border border-green-500/20' : 'bg-red-500/10 text-red-400 border border-red-500/20'
              }`}>
                {status.type === 'success' ? <CheckCircle2 className="w-5 h-5 shrink-0" /> : <XCircle className="w-5 h-5 shrink-0" />}
                <div>
                  <p className="font-semibold">{status.type === 'success' ? 'Operation Successful' : 'Operation Failed'}</p>
                  <p className="text-xs opacity-90 mt-1">{status.message}</p>
                </div>
              </div>
            )}

            {resetLink && (
              <div className="mt-4 p-3 bg-slate-950 rounded border border-slate-700">
                <p className="text-xs text-slate-400 mb-2">Emergency Recovery Link:</p>
                <div className="flex items-center gap-2 bg-black p-2 rounded border border-slate-800">
                  <Terminal className="w-3 h-3 text-cyan-500" />
                  <code className="text-xs text-cyan-400 break-all select-all font-mono">
                    {resetLink}
                  </code>
                </div>
                <p className="text-[10px] text-slate-500 mt-2">Copy and paste this link into your browser to log in and change password.</p>
              </div>
            )}
          </CardContent>

          <CardFooter className="flex flex-col gap-3">
            <Button 
              onClick={handleSetup} 
              disabled={loading}
              className="w-full bg-amber-600 hover:bg-amber-700 text-white font-bold"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Wrench className="w-4 h-4 mr-2" />}
              Run Admin Setup & Reset
            </Button>
            
            <div className="flex gap-2 w-full">
                <Button 
                    onClick={handleResetGenerate} 
                    disabled={loading}
                    variant="outline"
                    className="flex-1 border-slate-700 text-slate-300 hover:bg-slate-800 hover:text-white"
                >
                    <KeyRound className="w-4 h-4 mr-2" />
                    Generate Recovery Link
                </Button>
                <Link to="/login" className="flex-1">
                     <Button 
                        variant="ghost"
                        className="w-full text-slate-400 hover:text-white"
                    >
                        Back to Login
                    </Button>
                </Link>
            </div>
          </CardFooter>
        </Card>
      </div>
    </div>
  );
};

export default AdminSetupPage;
