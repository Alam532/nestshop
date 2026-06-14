'use client';

import { useState, useEffect, useRef, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { MessageCircle, Send, ArrowLeft } from 'lucide-react';
import Navbar from '@/components/Navbar';
import { useAuthStore } from '@/store/authStore';
import { connectSocket } from '@/lib/socket';
import api from '@/lib/api';

interface Message {
  _id?: string;
  sender: { _id: string; name: string; avatar: string } | string;
  text: string;
  createdAt?: string;
  read?: boolean;
}

interface Chat {
  _id: string;
  participants: Array<{ _id: string; name: string; avatar: string; role: string; storeName?: string }>;
  product?: { _id: string; name: string; images: string[] };
  lastMessage: string;
  lastMessageAt: string;
  messages: Message[];
}

function ChatContent() {
  const { user } = useAuthStore();
  const router = useRouter();
  const searchParams = useSearchParams();
  const [chats, setChats] = useState<Chat[]>([]);
  const [activeChat, setActiveChat] = useState<Chat | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!user) { router.push('/login'); return; }
    api.get('/chat').then(r => {
      setChats(r.data);
      const chatId = searchParams.get('id');
      if (chatId) {
        const found = r.data.find((c: Chat) => c._id === chatId);
        if (found) openChat(found);
      }
    }).finally(() => setLoading(false));
  }, [user]);

  const openChat = async (chat: Chat) => {
    setActiveChat(chat);
    const { data } = await api.get(`/chat/${chat._id}`);
    setMessages(data.messages || []);

    const socket = connectSocket(user!._id);
    socket.emit('joinChat', chat._id);
    socket.off('newMessage');
    socket.on('newMessage', (msg: Message) => {
      setMessages(prev => [...prev, msg]);
    });
  };

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendMessage = async () => {
    if (!input.trim() || !activeChat || sending) return;
    setSending(true);
    const text = input.trim();
    setInput('');
    try {
      const { data: msg } = await api.post(`/chat/${activeChat._id}/message`, { text });
      setMessages(prev => [...prev, msg]);

      const receiver = activeChat.participants.find(p => p._id !== user!._id);
      const socket = connectSocket(user!._id);
      socket.emit('sendMessage', { chatId: activeChat._id, message: msg, receiverId: receiver?._id });

      setChats(prev => prev.map(c => c._id === activeChat._id ? { ...c, lastMessage: text, lastMessageAt: new Date().toISOString() } : c));
    } catch {} finally {
      setSending(false);
    }
  };

  const getOther = (chat: Chat) => chat.participants.find(p => p._id !== user?._id);

  if (!user) return null;

  return (
    <div className="min-h-screen">
      <Navbar />
      <div className="max-w-6xl mx-auto px-4 pt-20 pb-4 h-screen flex flex-col">
        <h1 className="text-2xl font-bold text-white mb-4 flex items-center gap-2 pt-4">
          <MessageCircle size={24} className="text-purple-400" /> Messages
        </h1>

        <div className="flex gap-4 flex-1 overflow-hidden">
          {/* Chat list */}
          <aside className={`${activeChat ? 'hidden md:flex' : 'flex'} flex-col w-full md:w-72 glass rounded-2xl overflow-hidden flex-shrink-0`}>
            {loading ? (
              <div className="space-y-2 p-3">
                {[...Array(5)].map((_, i) => <div key={i} className="shimmer h-16 rounded-xl" />)}
              </div>
            ) : chats.length === 0 ? (
              <div className="flex-1 flex flex-col items-center justify-center p-8 text-center text-slate-500">
                <MessageCircle size={36} className="mb-3 opacity-30" />
                <p className="text-sm">No conversations yet</p>
              </div>
            ) : (
              <div className="overflow-y-auto flex-1">
                {chats.map(chat => {
                  const other = getOther(chat);
                  return (
                    <button key={chat._id} onClick={() => openChat(chat)}
                      className={`w-full p-4 text-left hover:bg-white/5 transition border-b border-white/5 ${activeChat?._id === chat._id ? 'bg-purple-500/10' : ''}`}>
                      <div className="flex gap-3 items-center">
                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-white text-sm font-bold flex-shrink-0">
                          {(other?.storeName || other?.name || '?').charAt(0).toUpperCase()}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-white truncate">{other?.storeName || other?.name}</p>
                          <p className="text-xs text-slate-500 truncate">{chat.lastMessage || 'No messages yet'}</p>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </aside>

          {/* Chat window */}
          {activeChat ? (
            <div className="flex-1 glass rounded-2xl flex flex-col overflow-hidden">
              {/* Header */}
              <div className="p-4 border-b border-white/10 flex items-center gap-3">
                <button onClick={() => setActiveChat(null)} className="md:hidden text-slate-400 hover:text-white">
                  <ArrowLeft size={18} />
                </button>
                <div className="w-9 h-9 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-white text-sm font-bold">
                  {(getOther(activeChat)?.storeName || getOther(activeChat)?.name || '?').charAt(0).toUpperCase()}
                </div>
                <div>
                  <p className="font-medium text-white text-sm">{getOther(activeChat)?.storeName || getOther(activeChat)?.name}</p>
                  {activeChat.product && <p className="text-xs text-slate-500">Re: {activeChat.product.name}</p>}
                </div>
              </div>

              {/* Messages */}
              <div className="flex-1 overflow-y-auto p-4 space-y-3">
                <AnimatePresence initial={false}>
                  {messages.map((msg, i) => {
                    const senderId = typeof msg.sender === 'object' ? msg.sender._id : msg.sender;
                    const isMe = senderId === user._id;
                    return (
                      <motion.div key={msg._id || i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                        className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                        <div className={`max-w-xs lg:max-w-md px-4 py-2.5 rounded-2xl text-sm ${isMe ? 'bg-gradient-to-r from-purple-600 to-pink-500 text-white rounded-br-sm' : 'glass text-slate-200 rounded-bl-sm'}`}>
                          <p>{msg.text}</p>
                          {msg.createdAt && <p className={`text-xs mt-1 ${isMe ? 'text-white/60' : 'text-slate-500'}`}>{new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>}
                        </div>
                      </motion.div>
                    );
                  })}
                </AnimatePresence>
                <div ref={bottomRef} />
              </div>

              {/* Input */}
              <div className="p-4 border-t border-white/10">
                <div className="flex gap-2">
                  <input value={input} onChange={e => setInput(e.target.value)} onKeyDown={e => e.key === 'Enter' && !e.shiftKey && sendMessage()}
                    placeholder="Type a message..." maxLength={500}
                    className="flex-1 px-4 py-3 glass rounded-xl text-white text-sm placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-purple-500" />
                  <button onClick={sendMessage} disabled={!input.trim() || sending}
                    className="w-11 h-11 bg-gradient-to-r from-purple-600 to-pink-500 rounded-xl flex items-center justify-center hover:opacity-90 disabled:opacity-40 transition">
                    <Send size={16} className="text-white" />
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="hidden md:flex flex-1 glass rounded-2xl items-center justify-center text-slate-600 flex-col gap-3">
              <MessageCircle size={48} className="opacity-20" />
              <p className="text-sm">Select a conversation to start chatting</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function ChatPage() {
  return <Suspense><ChatContent /></Suspense>;
}
