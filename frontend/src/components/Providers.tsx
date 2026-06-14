'use client';

import { useEffect } from 'react';
import { useAuthStore } from '@/store/authStore';
import { connectSocket } from '@/lib/socket';
import toast from 'react-hot-toast';
import { Bell } from 'lucide-react';

export default function Providers({ children }: { children: React.ReactNode }) {
  const { initAuth, user } = useAuthStore();

  useEffect(() => {
    initAuth();
  }, [initAuth]);

  useEffect(() => {
    if (!user) return;
    const socket = connectSocket(user._id);
    socket.on('notification', (notif: { title: string; message: string }) => {
      toast.custom((t) => (
        <div className={`glass rounded-xl p-4 flex gap-3 items-start max-w-sm ${t.visible ? 'animate-enter' : 'animate-leave'}`}>
          <div className="w-8 h-8 rounded-full bg-purple-600/20 flex items-center justify-center flex-shrink-0">
            <Bell size={14} className="text-purple-400" />
          </div>
          <div>
            <p className="font-semibold text-white text-sm">{notif.title}</p>
            <p className="text-slate-400 text-xs mt-0.5">{notif.message}</p>
          </div>
        </div>
      ), { duration: 5000 });
    });
    return () => { socket.off('notification'); };
  }, [user]);

  return <>{children}</>;
}
