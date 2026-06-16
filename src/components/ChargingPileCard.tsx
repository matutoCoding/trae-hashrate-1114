import { ChargingPile } from '@/types';
import { Zap, Clock, User, Wrench } from 'lucide-react';

interface ChargingPileCardProps {
  pile: ChargingPile;
  onAction?: () => void;
  actionLabel?: string;
}

export function ChargingPileCard({ pile, onAction, actionLabel }: ChargingPileCardProps) {
  const statusConfig = {
    idle: {
      bg: 'bg-emerald-500/10',
      border: 'border-emerald-500/30',
      text: 'text-emerald-400',
      dot: 'bg-emerald-400',
      label: '空闲',
      pulse: false,
    },
    charging: {
      bg: 'bg-blue-500/10',
      border: 'border-blue-500/30',
      text: 'text-blue-400',
      dot: 'bg-blue-400',
      label: '充电中',
      pulse: true,
    },
    maintenance: {
      bg: 'bg-amber-500/10',
      border: 'border-amber-500/30',
      text: 'text-amber-400',
      dot: 'bg-amber-400',
      label: '维护中',
      pulse: false,
    },
  };

  const config = statusConfig[pile.status];

  const getChargingTime = () => {
    if (!pile.startTime || pile.status !== 'charging') return null;
    const minutes = Math.floor((Date.now() - pile.startTime) / 1000 / 60);
    if (minutes < 60) return `${minutes}分钟`;
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return `${hours}小时${mins}分钟`;
  };

  return (
    <div className={`${config.bg} ${config.border} border rounded-xl p-4 transition-all duration-300 hover:shadow-lg`}>
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-2">
          <Zap className={`w-5 h-5 ${config.text}`} />
          <span className="font-semibold text-white">{pile.name}</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className={`w-2 h-2 rounded-full ${config.dot} ${config.pulse ? 'animate-pulse' : ''}`} />
          <span className={`text-xs ${config.text} font-medium`}>{config.label}</span>
        </div>
      </div>

      {pile.status === 'charging' && (
        <div className="space-y-2 mb-3">
          <div className="flex items-center gap-2 text-sm">
            <User className="w-4 h-4 text-slate-400" />
            <span className="text-slate-300">{pile.currentUserName}</span>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <Clock className="w-4 h-4 text-slate-400" />
            <span className="text-slate-300">已充电 {getChargingTime()}</span>
          </div>
          {pile.power && (
            <div className="flex items-center gap-2 text-sm">
              <Zap className="w-4 h-4 text-slate-400" />
              <span className="text-slate-300">{pile.power} kW</span>
            </div>
          )}
        </div>
      )}

      {pile.status === 'maintenance' && (
        <div className="flex items-center gap-2 text-sm mb-3">
          <Wrench className="w-4 h-4 text-amber-400" />
          <span className="text-amber-300">设备维护中</span>
        </div>
      )}

      {pile.status === 'idle' && (
        <div className="text-sm text-slate-400 mb-3">
          充电桩可用，等待车辆接入
        </div>
      )}

      {onAction && (
        <button
          onClick={onAction}
          className={`w-full py-2 rounded-lg font-medium text-sm transition-all duration-200 ${
            pile.status === 'idle'
              ? 'bg-emerald-500 hover:bg-emerald-600 text-white'
              : pile.status === 'charging'
              ? 'bg-red-500/20 hover:bg-red-500/30 text-red-400 border border-red-500/30'
              : 'bg-slate-700 text-slate-500 cursor-not-allowed'
          }`}
          disabled={pile.status === 'maintenance'}
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
}
