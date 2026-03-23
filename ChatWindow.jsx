
import React from 'react';
import { motion } from 'framer-motion';
import { AlertCircle } from 'lucide-react';

const ChatWindow = ({ messages, currentUserId, error }) => {
  if (error) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-red-400 space-y-2">
        <AlertCircle className="w-12 h-12 opacity-50" />
        <p className="font-medium">{error}</p>
        <p className="text-sm text-gray-500">Please contact support if this persists.</p>
      </div>
    );
  }

  if (!messages || messages.length === 0) {
    return (
      <div className="flex items-center justify-center h-full text-gray-400">
        <p>No messages yet. Start the conversation!</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {messages.map((message, index) => {
        const isCurrentUser = message.sender_id === currentUserId;
        
        return (
          <motion.div
            key={message.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.05 }}
            className={`flex ${isCurrentUser ? 'justify-end' : 'justify-start'}`}
          >
            <div className={`max-w-[70%] ${isCurrentUser ? 'order-2' : 'order-1'}`}>
              <div
                className={`rounded-lg px-4 py-3 ${
                  isCurrentUser
                    ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white'
                    : 'bg-slate-700 text-gray-100'
                }`}
              >
                <p className="text-sm font-medium mb-1 opacity-80">
                  {message.sender?.full_name || 'User'}
                </p>
                <p className="whitespace-pre-wrap">{message.message}</p>
              </div>
              <p className="text-xs text-gray-500 mt-1 px-2">
                {new Date(message.created_at).toLocaleString()}
              </p>
            </div>
          </motion.div>
        );
      })}
    </div>
  );
};

export default ChatWindow;
