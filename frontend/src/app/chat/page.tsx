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

const cardStyle = { background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)' };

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
    socket.on('newMessage', (msg: Message) => setMessages(prev => [...prev, msg]));
  };

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);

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
    } catch {} finally { setSending(false); }
  };

  const getOther = (chat: Chat) => chat.participants.find(p => p._id !== user?._id);
  if (!user) return null;

  return (
    <div className="min-h-screen">
      <Navbar />
      <div className="max-w-6xl mx-auto px-4 pt-20 pb-4 h-screen flex flex-col">
        <div className="flex items-center gap-3 py-4">
          <MessageCircle size={22} className="text-violet-400" />
          <h1 className="text-2xl font-black text-white tracking-tight">Messages</h1>
        </div>

        <div className="flex gap-4 flex-1 overflow-hidden">
          {/* Chat list */}
          <aside className={`${activeChat ? 'hidden md:flex' : 'flex'} flex-col w-full md:w-72 rounded-2xl overflow-hidden flex-shrink-0`} style={cardStyle}>
            <div className="p-4" style={{ borderBottom: '1px solid rgba(255,255,255,0.07)' }}>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Conversations</p>
            </div>
            {loading ? (
              <div className="space-y-2 p-3">
                {[...Array(5)].map((_, i) => <div key={i} className="shimmer h-16 rounded-xl" />)}
              </div>
            ) : chats.length === 0 ? (
              <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
                <MessageCircle size={36} className="mb-3 text-slate-700" />
                <p className="text-sm text-slate-600 font-medium">No conversations yet</p>
                <p className="text-xs text-slate-700 mt-1">Start chatting with sellers</p>
              </div>
            ) : (
              <div className="overflow-y-auto flex-1">
                {chats.map(chat => {
                  const other = getOther(chat);
                  const isActive = activeChat?._id === chat._id;
                  return (
                    <button key={chat._id} onClick={() => openChat(chat)}
                      className="w-full p-4 text-left transition-all duration-200"
                      style={{
                        borderBottom: '1px solid rgba(255,255,255,0.04)',
                        background: isActive ? 'rgba(124,58,237,0.12)' : 'transparent',
                        borderLeft: isActive ? '2px solid #7c3aed' : '2px solid transparent',
                      }}
                      onMouseEnter={e => { if (!isActive) (e.currentTarget as HTMLElement).style.background = 'rgba(255,255,255,0.04)'; }}
                      onMouseLeave={e => { if (!isActive) (e.currentTarget as HTMLElement).style.background = 'transparent'; }}
                    >
                      <div className="flex gap-3 items-center">
                        <div className="w-10 h-10 rounded-full flex items-center justify-center text-white text-sm font-bold flex-shrink-0 shadow-lg"
                          style={{ background: 'linear-gradient(135deg, #7c3aed, #ec4899)' }}>
                          {(other?.storeName || other?.name || '?').charAt(0).toUpperCase()}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-semibold text-white truncate">{other?.storeName || other?.name}</p>
                          <p className="text-xs text-slate-600 truncate">{chat.lastMessage || 'No messages yet'}</p>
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
            <div className="flex-1 rounded-2xl flex flex-col overflow-hidden" style={cardStyle}>
              {/* Header */}
              <div className="p-4 flex items-center gap-3" style={{ borderBottom: '1px solid rgba(255,255,255,0.07)' }}>
                <button onClick={() => setActiveChat(null)} className="md:hidden text-slate-500 hover:text-white transition-colors">
                  <ArrowLeft size={18} />
                </button>
                <div className="w-9 h-9 rounded-full flex items-center justify-center text-white text-sm font-bold shadow-lg"
                  style={{ background: 'linear-gradient(135deg, #7c3aed, #ec4899)' }}>
                  {(getOther(activeChat)?.storeName || getOther(activeChat)?.name || '?').charAt(0).toUpperCase()}
                </div>
                <div>
                  <p className="font-semibold text-white text-sm">{getOther(activeChat)?.storeName || getOther(activeChat)?.name}</p>
                  {activeChat.product && <p className="text-xs text-slate-600">Re: {activeChat.product.name}</p>}
                </div>
                <div className="ml-auto w-2 h-2 rounded-full bg-green-400 animate-pulse" />
              </div>

              {/* Messages */}
              <div className="flex-1 overflow-y-auto p-4 space-y-3">
                <AnimatePresence initial={false}>
                  {messages.map((msg, i) => {
                    const senderId = typeof msg.sender === 'object' ? msg.sender._id : msg.sender;
                    const isMe = senderId === user._id;
                    return (
                      <motion.div
                        key={msg._id || i}
                        initial={{ opacity: 0, y: 10, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        transition={{ duration: 0.2 }}
                        className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}
                      >
                        <div
                          className="max-w-xs lg:max-w-sm px-4 py-2.5 rounded-2xl text-sm"
                          style={{
                            background: isMe
                              ? 'linear-gradient(135deg, #7c3aed, #ec4899)'
                              : 'rgba(255,255,255,0.06)',
                            borderBottomRightRadius: isMe ? '4px' : '16px',
                            borderBottomLeftRadius: isMe ? '16px' : '4px',
                            border: isMe ? 'none' : '1px solid rgba(255,255,255,0.08)',
                            boxShadow: isMe ? '0 4px 16px rgba(124,58,237,0.3)' : 'none',
                          }}
                        >
                          <p className="text-white leading-relaxed">{msg.text}</p>
                          {msg.createdAt && (
                            <p className={`text-[11px] mt-1 ${isMe ? 'text-white/50' : 'text-slate-600'}`}>
                              {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </p>
                          )}
                        </div>
                      </motion.div>
                    );
                  })}
                </AnimatePresence>
                <div ref={bottomRef} />
              </div>

              {/* Input */}
              <div className="p-4" style={{ borderTop: '1px solid rgba(255,255,255,0.07)' }}>
                <div className="flex gap-2">
                  <input
                    value={input}
                    onChange={e => setInput(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && !e.shiftKey && sendMessage()}
                    placeholder="Type a message..."
                    maxLength={500}
                    className="flex-1 px-4 py-3 rounded-xl text-white text-sm placeholder-slate-600 outline-none transition-all duration-250"
                    style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)' }}
                    onFocus={e => { e.currentTarget.style.borderColor = 'rgba(124,58,237,0.4)'; }}
                    onBlur={e => { e.currentTarget.style.borderColor = 'rgba(255,255,255,0.08)'; }}
                  />
                  <motion.button
                    whileTap={{ scale: 0.9 }}
                    onClick={sendMessage}
                    disabled={!input.trim() || sending}
                    className="w-12 h-12 rounded-xl flex items-center justify-center transition-all duration-200 disabled:opacity-40"
                    style={{ background: 'linear-gradient(135deg, #7c3aed, #ec4899)', boxShadow: '0 4px 16px rgba(124,58,237,0.35)' }}
                  >
                    <Send size={16} className="text-white" />
                  </motion.button>
                </div>
              </div>
            </div>
          ) : (
            <div className="hidden md:flex flex-1 rounded-2xl items-center justify-center flex-col gap-4" style={cardStyle}>
              <div className="w-16 h-16 rounded-2xl flex items-center justify-center" style={{ background: 'rgba(124,58,237,0.12)', border: '1px solid rgba(124,58,237,0.2)' }}>
                <MessageCircle size={28} className="text-violet-400" />
              </div>
              <div className="text-center">
                <p className="text-white font-bold">Your Messages</p>
                <p className="text-slate-600 text-sm mt-1">Select a conversation to start chatting</p>
              </div>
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
