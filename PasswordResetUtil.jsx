
import React, { useState } from 'react';
import { supabase } from '@/lib/customSupabaseClient';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Loader2, ShieldAlert, Terminal, CheckCircle2, XCircle } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

const PasswordResetUtil = () => {
  const [loading, setLoading] = useState(false);
  const [logs, setLogs] = useState([]);
  const [status, setStatus] = useState('idle'); // idle, processing, success, error

  const runAdminSetup = async () => {
    setLoading(true);
    setLogs([]);
    setStatus('processing');
    
    try {
      // Direct invocation of the setup edge function
      const { data, error } = await supabase.functions.invoke('setup-admin-user');

      if (error) {
        throw error;
      }

      if (data?.logs) {
        setLogs(data.logs);
      }

      if (!data.success) {
        throw new Error(data.error || 'Setup failed');
      }

      setStatus('success');
    } catch (err) {
      console.error('Setup failed:', err);
      setLogs(prev => [...prev, `[CLIENT ERROR] ${err.message}`]);
      setStatus('error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="w-full bg-slate-900 border-slate-800 text-white">
      <CardHeader>
        <div className="flex items-center gap-2">
          <ShieldAlert className="w-6 h-6 text-yellow-500" />
          <CardTitle>Admin Recovery Tool</CardTitle>
        </div>
        <CardDescription className="text-slate-400">
          This utility restores the default admin account (vpnoffice2025@proton.me).
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-4">
        <Alert className="bg-slate-950 border-yellow-900/50">
          <ShieldAlert className="h-4 w-4 text-yellow-500" />
          <AlertTitle className="text-yellow-500">Warning</AlertTitle>
          <AlertDescription className="text-yellow-200/80 text-xs">
            This will reset the password for <strong>vpnoffice2025@proton.me</strong> to <strong>Office4321</strong>.
            Use this only if you are locked out.
          </AlertDescription>
        </Alert>

        <div className="bg-black/50 rounded-lg border border-slate-800 p-4 font-mono text-xs">
          <div className="flex items-center gap-2 mb-2 text-slate-500 border-b border-slate-800 pb-2">
            <Terminal className="w-3 h-3" />
            <span>Process Logs</span>
          </div>
          <ScrollArea className="h-[200px] w-full">
            {logs.length === 0 ? (
              <span className="text-slate-600 italic">Ready to start...</span>
            ) : (
              <div className="space-y-1">
                {logs.map((log, i) => (
                  <div key={i} className={`flex gap-2 ${
                    log.includes('✅') ? 'text-green-400' :
                    log.includes('❌') || log.includes('ERROR') ? 'text-red-400' :
                    log.includes('⚠️') ? 'text-yellow-400' :
                    'text-slate-300'
                  }`}>
                    {log}
                  </div>
                ))}
              </div>
            )}
          </ScrollArea>
        </div>
      </CardContent>

      <CardFooter className="flex justify-between items-center bg-slate-950/50 p-4 rounded-b-lg">
        <div className="flex items-center gap-2">
            {status === 'success' && <div className="flex items-center gap-1 text-green-400 text-sm"><CheckCircle2 className="w-4 h-4" /> Success</div>}
            {status === 'error' && <div className="flex items-center gap-1 text-red-400 text-sm"><XCircle className="w-4 h-4" /> Failed</div>}
        </div>
        <Button 
          onClick={runAdminSetup} 
          disabled={loading}
          variant={status === 'success' ? 'outline' : 'default'}
          className={status === 'success' ? 'border-green-500 text-green-500 hover:bg-green-500/10' : 'bg-yellow-600 hover:bg-yellow-700 text-white'}
        >
          {loading ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Running Setup...
            </>
          ) : (
            'Execute Recovery'
          )}
        </Button>
      </CardFooter>
    </Card>
  );
};

export default PasswordResetUtil;
