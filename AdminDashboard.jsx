
import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/lib/customSupabaseClient';
import Navigation from '@/components/Navigation';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/use-toast';
import UserBalanceModal from '@/components/UserBalanceModal';
import EmailForm from '@/components/EmailForm';
import { Users, Mail, MessageSquare, Edit, RefreshCw, AlertCircle, Loader2, ShieldCheck } from 'lucide-react';
import { motion } from 'framer-motion';

const AdminDashboard = () => {
  const { user, isAdmin, loading } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [users, setUsers] = useState([]);
  const [conversations, setConversations] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [loadingData, setLoadingData] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Task 4: Admin Verification Log
  useEffect(() => {
    if (user) {
      console.log('--- ADMIN DASHBOARD VERIFICATION ---');
      console.log('User ID:', user.id);
      console.log('Email:', user.email);
      console.log('Is Admin:', isAdmin);
      console.log('Auth Loading:', loading);
      console.log('------------------------------------');
      
      if (!loading && !isAdmin) {
        console.warn('Redirecting non-admin user...');
        toast({
            title: "Access Denied",
            description: "You do not have administrative privileges.",
            variant: "destructive"
        });
        navigate('/dashboard');
      }
    } else if (!loading) {
      navigate('/login');
    }
  }, [user, isAdmin, loading, navigate]);

  useEffect(() => {
    if (user && isAdmin) loadAllData();
  }, [user, isAdmin]);

  const loadAllData = async () => {
    setLoadingData(true);
    setIsRefreshing(true);
    try {
      // Run fetches independently so one failure doesn't block the other
      await Promise.allSettled([fetchUsers(), fetchConversations()]);
    } catch (err) {
      console.error("Error loading admin data:", err);
    } finally {
      setLoadingData(false);
      setIsRefreshing(false);
    }
  };

  const fetchUsers = async () => {
    try {
      const { data, error } = await supabase.from('users').select('*').order('created_at', { ascending: false });
      if (error) {
          console.error("Error fetching users:", error);
          toast({
              title: "Error",
              description: "Failed to fetch user list. " + error.message,
              variant: "destructive"
          });
      } else if (data) {
          setUsers(data);
      }
    } catch (err) {
      console.error("Exception fetching users:", err);
    }
  };

  const fetchConversations = async () => {
    try {
      const { data, error } = await supabase.from('chat_messages').select('*').order('created_at', { ascending: false });
      if (error) {
          console.error("Error fetching conversations:", error);
      } else if (data) {
        const grouped = {};
        data.forEach(msg => {
          const otherUserId = msg.sender_id === user.id ? msg.receiver_id : msg.sender_id;
          if (!grouped[otherUserId]) grouped[otherUserId] = [];
          grouped[otherUserId].push({ ...msg, sender: { full_name: 'User' }, receiver: { full_name: 'User' } });
        });
        setConversations(Object.entries(grouped));
      }
    } catch (err) {
      console.error("Exception fetching conversations:", err);
    }
  };

  const handleEditBalance = (user) => {
    setSelectedUser(user);
    setModalOpen(true);
  };

  if (loading) return <div className="min-h-screen bg-slate-900 flex items-center justify-center text-white"><Loader2 className="w-8 h-8 animate-spin" /></div>;
  if (!user || !isAdmin) return null; // Redirects handled in useEffect

  return (
    <>
      <Helmet>
        <title>{t('admin.title')} - CryptoVault</title>
      </Helmet>

      <div className="min-h-screen bg-slate-900">
        <Navigation />

        <div className="pt-24 pb-12 px-6">
          <div className="max-w-7xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-8 flex flex-col md:flex-row md:items-end justify-between gap-4"
            >
              <div>
                <div className="flex items-center gap-3 mb-2">
                    <h1 className="text-4xl font-bold text-white">{t('admin.title')}</h1>
                    <div className="bg-amber-500/10 border border-amber-500/50 rounded-full px-3 py-1 flex items-center gap-1.5">
                        <ShieldCheck className="w-4 h-4 text-amber-500" />
                        <span className="text-xs font-bold text-amber-500 uppercase tracking-wider">Super Admin</span>
                    </div>
                </div>
                <p className="text-gray-400">{t('admin.subtitle')}</p>
              </div>
              
              <Button 
                variant="outline" 
                onClick={loadAllData}
                disabled={isRefreshing}
                className="border-cyan-400/30 text-cyan-400 hover:bg-cyan-400/10 gap-2"
              >
                <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin' : ''}`} />
                {isRefreshing ? t('admin.refreshing') : t('admin.refresh')}
              </Button>
            </motion.div>

            <Tabs defaultValue="users" className="space-y-6">
              <TabsList className="bg-slate-800/50 border border-slate-700 p-1 rounded-xl">
                <TabsTrigger value="users" className="data-[state=active]:bg-cyan-600 data-[state=active]:text-white rounded-lg px-6 py-2">
                  <Users className="w-4 h-4 mr-2" />
                  {t('admin.users')}
                </TabsTrigger>
                <TabsTrigger value="email" className="data-[state=active]:bg-cyan-600 data-[state=active]:text-white rounded-lg px-6 py-2">
                  <Mail className="w-4 h-4 mr-2" />
                  {t('admin.email')}
                </TabsTrigger>
                <TabsTrigger value="chat" className="data-[state=active]:bg-cyan-600 data-[state=active]:text-white rounded-lg px-6 py-2">
                  <MessageSquare className="w-4 h-4 mr-2" />
                  {t('admin.chat')}
                </TabsTrigger>
              </TabsList>

              <TabsContent value="users">
                <div className="bg-slate-800/40 backdrop-blur-sm border border-slate-700 rounded-2xl p-6 shadow-xl">
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="text-2xl font-bold text-white">{t('admin.user_management')}</h2>
                    <span className="text-gray-400 text-sm bg-slate-900 px-3 py-1 rounded-full border border-slate-700">{t('admin.total_users')}: {users.length}</span>
                  </div>
                  
                  <div className="overflow-x-auto">
                    {users.length === 0 ? (
                      <div className="text-center py-12 text-gray-500">{t('admin.no_users')}</div>
                    ) : (
                      <table className="w-full">
                        <thead>
                          <tr className="border-b border-slate-700 text-left">
                            <th className="py-4 px-4 text-gray-400 font-medium">{t('auth.email')}</th>
                            <th className="py-4 px-4 text-gray-400 font-medium">{t('auth.full_name')}</th>
                            <th className="py-4 px-4 text-gray-400 font-medium">{t('dashboard.total_balance')}</th>
                            <th className="text-right py-4 px-4 text-gray-400 font-medium">{t('admin.actions')}</th>
                          </tr>
                        </thead>
                        <tbody>
                          {users.map((userItem) => (
                            <tr key={userItem.id} className="border-b border-slate-700/50 hover:bg-slate-700/30 transition-colors">
                              <td className="py-4 px-4 text-gray-300">
                                {userItem.email}
                                {userItem.id === user.id && <span className="ml-2 text-xs text-amber-500 bg-amber-500/10 px-1.5 py-0.5 rounded">(You)</span>}
                              </td>
                              <td className="py-4 px-4 text-white font-medium">{userItem.full_name || 'N/A'}</td>
                              <td className="py-4 px-4 text-cyan-400 font-mono font-bold">{parseFloat(userItem.balance || 0).toFixed(8)}</td>
                              <td className="py-4 px-4 text-right">
                                <Button size="sm" onClick={() => handleEditBalance(userItem)} className="bg-cyan-500 hover:bg-cyan-600 text-white shadow-lg shadow-cyan-500/20">
                                  <Edit className="w-4 h-4 mr-1" />
                                  {t('admin.edit_balance')}
                                </Button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    )}
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="email">
                <div className="bg-slate-800/40 backdrop-blur-sm border border-slate-700 rounded-2xl p-6 shadow-xl max-w-2xl">
                  <h2 className="text-2xl font-bold text-white mb-6">{t('admin.send_email')}</h2>
                  <EmailForm users={users} />
                </div>
              </TabsContent>

              <TabsContent value="chat">
                <div className="bg-slate-800/40 backdrop-blur-sm border border-slate-700 rounded-2xl p-6 shadow-xl">
                  <h2 className="text-2xl font-bold text-white mb-6">{t('admin.conversations')}</h2>
                  <div className="space-y-4">
                    {conversations.length === 0 ? (
                       <p className="text-gray-500 text-center py-8">{t('admin.no_conversations')}</p>
                    ) : (
                      conversations.map(([userId, messages]) => (
                        <div key={userId} className="bg-slate-900/50 rounded-lg p-4 flex justify-between items-center border border-slate-700 hover:border-cyan-500/50 transition-all">
                          <div>
                            <p className="text-white font-semibold">User ID: {userId.substring(0, 8)}...</p>
                            <p className="text-gray-500 text-sm mt-1">{messages.length} {t('admin.messages_count')}</p>
                          </div>
                          <Button onClick={() => navigate('/chat')} className="bg-cyan-600 hover:bg-cyan-700 text-white">
                            {t('admin.view_chat')}
                          </Button>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </TabsContent>
            </Tabs>
          </div>
        </div>
      </div>

      {selectedUser && (
        <UserBalanceModal
          open={modalOpen}
          onOpenChange={setModalOpen}
          user={selectedUser}
          onUpdate={loadAllData}
        />
      )}
    </>
  );
};

export default AdminDashboard;
