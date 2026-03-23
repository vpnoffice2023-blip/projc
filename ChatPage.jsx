
import React, { useState, useEffect, useRef } from 'react';
import { Helmet } from 'react-helmet';
import { useAuth } from '@/contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { supabase, checkSupabaseConfig } from '@/lib/supabase';
import Navigation from '@/components/Navigation';
import ChatWindow from '@/components/ChatWindow';
import ChatInput from '@/components/ChatInput';
import { motion } from 'framer-motion';
import { useToast } from '@/components/ui/use-toast';
import { useLanguage } from '@/contexts/LanguageContext';

const ChatPage = () => {
  const { user, isAdmin, loading } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const { t } = useLanguage();
  const [messages, setMessages] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [users, setUsers] = useState([]);
  const [chatError, setChatError] = useState(null);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    if (!loading && !user) {
      navigate('/login');
    }
  }, [user, loading, navigate]);

  useEffect(() => {
    if (user && checkSupabaseConfig()) {
      if (isAdmin) {
        fetchUsers();
      } else {
        fetchMessages();
      }
      
      // Subscribe to new messages only if no critical error
      let subscription;
      try {
        subscription = supabase
          .channel('chat_messages')
          .on('postgres_changes', 
            { 
              event: '*', 
              schema: 'public', 
              table: 'chat_messages' 
            }, 
            (payload) => {
              if (payload.eventType === 'INSERT') {
                fetchMessages();
              }
            }
          )
          .subscribe();
      } catch (err) {
        console.error("Failed to subscribe to chat updates:", err);
      }

      return () => {
        if (subscription) subscription.unsubscribe();
      };
    }
  }, [user, isAdmin, selectedUser]);

  const fetchUsers = async () => {
    try {
      // Note: This assumes a 'users' table exists in public schema. 
      // If it doesn't, this will also fail gracefully.
      const { data, error } = await supabase
        .from('users')
        .select('*')
        .neq('id', user.id)
        .order('full_name');

      if (error) throw error;
      setUsers(data || []);
      
      if (data && data.length > 0 && !selectedUser) {
        setSelectedUser(data[0]);
      }
    } catch (error) {
      console.error('Error fetching users:', error);
      // Don't block the UI if users fetch fails, just show empty list
    }
  };

  const fetchMessages = async () => {
    try {
      setChatError(null);
      
      // Removed foreign key expansion as relationships are not defined in schema
      let query = supabase
        .from('chat_messages')
        .select('*')
        .order('created_at', { ascending: true });

      if (isAdmin && selectedUser) {
        query = query.or(`sender_id.eq.${selectedUser.id},receiver_id.eq.${selectedUser.id}`);
      } else if (!isAdmin) {
        query = query.or(`sender_id.eq.${user.id},receiver_id.eq.${user.id}`);
      }

      const { data, error } = await query;

      if (error) throw error;

      // Manually attach sender/receiver stubs to prevent UI crashes since we can't join tables
      const enrichedData = data?.map(msg => ({
        ...msg,
        sender: { full_name: msg.sender_id === user.id ? t('chat.you') : t('chat.user') },
        receiver: { full_name: msg.receiver_id === user.id ? t('chat.you') : t('chat.user') }
      }));

      setMessages(enrichedData || []);
      
      // Mark messages as read
      if (!isAdmin && data && data.length > 0) {
        markAsRead();
      }
    } catch (error) {
      console.error('Error fetching messages:', error);
      // Check if it's a missing table error (Postgres code 42P01) or generic
      if (error.code === '42P01' || error.message?.includes('does not exist')) {
        setChatError(t('chat.maintenance'));
      } else {
        setChatError(t('chat.load_fail'));
      }
    }
  };

  const markAsRead = async () => {
    try {
      await supabase
        .from('chat_messages')
        .update({ is_read: true })
        .eq('receiver_id', user.id)
        .eq('is_read', false);
    } catch (error) {
      console.error('Error marking messages as read:', error);
    }
  };

  const sendMessage = async (messageText) => {
    if (!messageText.trim()) return;
    
    if (chatError) {
       toast({
        title: t('chat.unavailable'),
        description: chatError,
        variant: "destructive"
      });
      return;
    }

    if (!checkSupabaseConfig()) {
      toast({
        title: t('common.error'),
        description: t('common.system_config_error'),
        variant: "destructive"
      });
      return;
    }

    try {
      let receiverId;
      
      if (isAdmin) {
        if (!selectedUser) {
          toast({
            title: t('common.error'),
            description: t('chat.select_user'),
            variant: "destructive"
          });
          return;
        }
        receiverId = selectedUser.id;
      } else {
        // Get admin user
        const { data: adminData } = await supabase
          .from('admin_users')
          .select('user_id')
          .limit(1)
          .single();
        
        if (!adminData) {
          toast({
            title: t('common.error'),
            description: t('chat.no_admin'),
            variant: "destructive"
          });
          return;
        }
        receiverId = adminData.user_id;
      }

      const { error } = await supabase
        .from('chat_messages')
        .insert({
          sender_id: user.id,
          receiver_id: receiverId,
          message: messageText
        });

      if (error) throw error;

      fetchMessages();
    } catch (error) {
      console.error('Error sending message:', error);
      if (error.code === '42P01' || error.message?.includes('does not exist')) {
         setChatError(t('chat.maintenance'));
         toast({
            title: t('common.error'),
            description: t('chat.maintenance'),
            variant: "destructive"
         });
      } else {
        toast({
          title: t('common.error'),
          description: t('chat.send_fail'),
          variant: "destructive"
        });
      }
    }
  };

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900 flex items-center justify-center">
        <div className="text-white text-xl">{t('common.loading')}</div>
      </div>
    );
  }

  return (
    <>
      <Helmet>
        <title>{t('chat.title')} - CryptoVault</title>
        <meta name="description" content="Chat with support team or manage user conversations." />
      </Helmet>

      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900">
        <Navigation />

        <div className="pt-24 pb-12 px-6">
          <div className="max-w-6xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-8"
            >
              <h1 className="text-4xl font-bold text-white mb-2">
                {isAdmin ? t('chat.admin_title') : t('chat.title')}
              </h1>
              <p className="text-gray-400">
                {isAdmin ? t('chat.admin_subtitle') : t('chat.subtitle')}
              </p>
            </motion.div>

            <div className="grid md:grid-cols-4 gap-6 h-[600px]">
              {/* User List (Admin only) */}
              {isAdmin && (
                <div className="bg-slate-800/50 backdrop-blur-sm border border-cyan-400/20 rounded-xl p-4 overflow-y-auto">
                  <h3 className="text-lg font-semibold text-white mb-4">{t('chat.users_list')}</h3>
                  <div className="space-y-2">
                    {users.map((u) => (
                      <button
                        key={u.id}
                        onClick={() => setSelectedUser(u)}
                        className={`w-full text-left p-3 rounded-lg transition-colors ${
                          selectedUser?.id === u.id
                            ? 'bg-cyan-500 text-white'
                            : 'bg-slate-900/50 text-gray-300 hover:bg-slate-900/70'
                        }`}
                      >
                        <p className="font-medium">{u.full_name || 'User'}</p>
                        <p className="text-xs opacity-75">{u.email}</p>
                      </button>
                    ))}
                    {users.length === 0 && (
                       <p className="text-gray-500 text-sm">{t('chat.no_users')}</p>
                    )}
                  </div>
                </div>
              )}

              {/* Chat Window */}
              <div className={`${isAdmin ? 'md:col-span-3' : 'md:col-span-4'} flex flex-col bg-slate-800/50 backdrop-blur-sm border border-cyan-400/20 rounded-xl overflow-hidden`}>
                <div className="flex-1 overflow-y-auto p-6">
                  <ChatWindow 
                    messages={messages} 
                    currentUserId={user.id} 
                    error={chatError}
                  />
                  <div ref={messagesEndRef} />
                </div>
                <div className="border-t border-slate-700 p-4">
                  <ChatInput 
                    onSend={sendMessage} 
                    disabled={!!chatError}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default ChatPage;
