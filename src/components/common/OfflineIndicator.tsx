import React from 'react';
import { WifiOff } from 'lucide-react';
import { useOnlineStatus } from '../../hooks/useOnlineStatus';

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div className="fixed bottom-20 left-4 z-50 flex items-center gap-2 rounded-2xl border border-amber-400/40 bg-amber-500/95 px-3.5 py-2 text-xs font-bold text-slate-950 shadow-xl backdrop-blur-md">
      <WifiOff className="h-4 w-4 animate-pulse" />
      <span>وضع عدم الاتصال — يتم استخدام البيانات المحفوظة</span>
    </div>
  );
};
