import { QueueItem } from '@/types';
import { Clock, User, MapPin, ChevronRight } from 'lucide-react';

interface QueueItemCardProps {
  item: QueueItem;
  position?: number;
  showActions?: boolean;
  onCancel?: () => void;
  onStart?: () => void;
}

export function QueueItemCard({ item, position, showActions, onCancel, onStart }: QueueItemCardProps) {
  const statusConfig = {
    queuing: {
      bg: 'bg-amber-500/10',
      border: 'border-amber-500/30',
      text: 'text-amber-400',
      label: '排队中',
    },
    called: {
      bg: 'bg-blue-500/10',
      border: 'border-blue-500/30',
      text: 'text-blue-400',
      label: '已叫号',
    },
    charging: {
      bg: 'bg-emerald-500/10',
      border: 'border-emerald-500/30',
      text: 'text-emerald-400',
      label: '充电中',
    },
    completed: {
      bg: 'bg-slate-500/10',
      border: 'border-slate-500/30',
      text: 'text-slate-400',
      label: '已完成',
    },
    cancelled: {
      bg: 'bg-red-500/10',
      border: 'border-red-500/30',
      text: 'text-red-400',
      label: '已取消',
    },
  };

  const config = statusConfig[item.status];

  const formatTime = (timestamp: number) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' });
  };

  const getWaitTime = () => {
    const minutes = Math.floor((Date.now() - item.createdAt) / 1000 / 60);
    if (minutes < 1) return '刚刚';
    if (minutes < 60) return `${minutes}分钟`;
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return `${hours}小时${mins}分钟`;
  };

  return (
    <div className={`${config.bg} ${config.border} border rounded-xl p-4 transition-all duration-300`}>
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-3">
          {position !== undefined && (
            <div className={`w-10 h-10 rounded-full ${config.bg} ${config.text} flex items-center justify-center font-bold text-lg border ${config.border}`}>
              {position}
            </div>
          )}
          <div>
            <div className="flex items-center gap-2">
              <User className="w-4 h-4 text-slate-400" />
              <span className="font-medium text-white">{item.userName}</span>
            </div>
            <p className={`text-xs ${config.text} font-medium mt-1`}>
              #{item.queueNumber} · {config.label}
            </p>
          </div>
        </div>
        <ChevronRight className="w-5 h-5 text-slate-500" />
      </div>

      <div className="flex items-center gap-4 mt-3 text-sm">
        {item.pileName && (
          <div className="flex items-center gap-1.5">
            <MapPin className="w-4 h-4 text-slate-400" />
            <span className="text-slate-300">{item.pileName}</span>
          </div>
        )}
        <div className="flex items-center gap-1.5">
          <Clock className="w-4 h-4 text-slate-400" />
          <span className="text-slate-400">已等{getWaitTime()}</span>
        </div>
        <span className="text-slate-500 text-xs">{formatTime(item.createdAt)}取号</span>
      </div>

      {showActions && item.status === 'queuing' && (
        <div className="flex gap-2 mt-3">
          <button
            onClick={onCancel}
            className="flex-1 py-2 text-sm text-red-400 bg-red-500/10 hover:bg-red-500/20 rounded-lg transition-colors border border-red-500/20"
          >
            取消排队
          </button>
        </div>
      )}

      {showActions && item.status === 'called' && (
        <div className="flex gap-2 mt-3">
          <button
            onClick={onStart}
            className="flex-1 py-2 text-sm text-white bg-emerald-500 hover:bg-emerald-600 rounded-lg transition-colors font-medium"
          >
            开始充电
          </button>
        </div>
      )}
    </div>
  );
}
