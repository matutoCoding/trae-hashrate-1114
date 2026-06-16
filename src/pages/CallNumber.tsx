import { useState } from 'react';
import { useChargingStore } from '@/store/useChargingStore';
import { QueueItemCard } from '@/components/QueueItemCard';
import { getGroupQueue, getNextItemToCall } from '@/utils/queue';
import { Bell, Play, Square, Clock, Users } from 'lucide-react';

export default function CallNumber() {
  const { groups, piles, queue, callNext, startCharging, endCharging, isAdmin } = useChargingStore();
  const [selectedGroup, setSelectedGroup] = useState(groups[0]?.id || '');

  const currentGroup = groups.find(g => g.id === selectedGroup);
  const groupPiles = piles.filter(p => p.groupId === selectedGroup && p.status !== 'maintenance');
  const groupQueue = getGroupQueue(selectedGroup, queue);
  const nextItem = getNextItemToCall(selectedGroup, queue);
  const calledItems = queue.filter(q => q.groupId === selectedGroup && q.status === 'called');
  const chargingItems = queue.filter(q => q.groupId === selectedGroup && q.status === 'charging');

  const idlePiles = groupPiles.filter(p => p.status === 'idle');

  const handleCallNext = () => {
    if (idlePiles.length === 0 || !nextItem) return;
    callNext(selectedGroup, idlePiles[0].id);
  };

  const handleStartCharging = (queueItemId: string) => {
    startCharging(queueItemId);
  };

  const handleEndCharging = (pileId: string) => {
    endCharging(pileId);
  };

  return (
    <div className="p-4 md:p-6 space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-white">叫号管理</h2>
        <p className="text-slate-400 mt-1">多窗口并行叫号，智能调度</p>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-2">
        {groups.map(group => (
          <button
            key={group.id}
            onClick={() => setSelectedGroup(group.id)}
            className={`px-4 py-2.5 rounded-xl font-medium whitespace-nowrap transition-all duration-200 ${
              selectedGroup === group.id
                ? 'bg-blue-500 text-white shadow-lg shadow-blue-500/25'
                : 'bg-slate-800 text-slate-400 hover:text-white hover:bg-slate-700'
            }`}
          >
            {group.name}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-slate-800/50 rounded-xl p-4 border border-slate-700/50">
          <div className="flex items-center gap-2 text-slate-400 text-sm">
            <Users className="w-4 h-4" />
            排队中
          </div>
          <p className="text-2xl font-bold text-amber-400 mt-2">{groupQueue.length}</p>
        </div>
        <div className="bg-slate-800/50 rounded-xl p-4 border border-slate-700/50">
          <div className="flex items-center gap-2 text-slate-400 text-sm">
            <Bell className="w-4 h-4" />
            已叫号
          </div>
          <p className="text-2xl font-bold text-blue-400 mt-2">{calledItems.length}</p>
        </div>
        <div className="bg-slate-800/50 rounded-xl p-4 border border-slate-700/50">
          <div className="flex items-center gap-2 text-slate-400 text-sm">
            <Play className="w-4 h-4" />
            充电中
          </div>
          <p className="text-2xl font-bold text-emerald-400 mt-2">{chargingItems.length}</p>
        </div>
        <div className="bg-slate-800/50 rounded-xl p-4 border border-slate-700/50">
          <div className="flex items-center gap-2 text-slate-400 text-sm">
            <Clock className="w-4 h-4" />
            空闲桩
          </div>
          <p className="text-2xl font-bold text-slate-300 mt-2">{idlePiles.length}</p>
        </div>
      </div>

      {isAdmin && nextItem && idlePiles.length > 0 && (
        <div className="bg-gradient-to-r from-blue-500/20 to-emerald-500/20 rounded-2xl p-6 border border-blue-500/30">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-slate-400 text-sm">下一位叫号</p>
              <div className="flex items-center gap-3 mt-2">
                <span className="text-3xl font-bold text-white">#{nextItem.queueNumber}</span>
                <span className="text-lg text-slate-300">{nextItem.userName}</span>
              </div>
            </div>
            <button
              onClick={handleCallNext}
              className="px-8 py-4 bg-gradient-to-r from-blue-500 to-emerald-500 hover:from-blue-600 hover:to-emerald-600 text-white font-bold text-lg rounded-xl transition-all duration-300 shadow-lg shadow-blue-500/25 hover:shadow-blue-500/40 flex items-center gap-2"
            >
              <Bell className="w-5 h-5" />
              叫号
            </button>
          </div>
        </div>
      )}

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-white">排队队列</h3>
            <span className="text-sm text-slate-400">{groupQueue.length} 人等待</span>
          </div>

          {groupQueue.length > 0 ? (
            <div className="space-y-3 max-h-96 overflow-y-auto pr-2">
              {groupQueue.map((item, index) => (
                <QueueItemCard
                  key={item.id}
                  item={item}
                  position={index + 1}
                  showActions={isAdmin && index === 0}
                  onStart={() => handleStartCharging(item.id)}
                />
              ))}
            </div>
          ) : (
            <div className="bg-slate-800/50 rounded-xl p-12 text-center border border-slate-700/50">
              <Users className="w-12 h-12 text-slate-600 mx-auto mb-3" />
              <p className="text-slate-500">暂无排队车辆</p>
            </div>
          )}
        </div>

        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-white">充电桩状态</h3>
            <span className="text-sm text-slate-400">{currentGroup?.pileCount} 个桩位</span>
          </div>

          <div className="space-y-3">
            {groupPiles.map(pile => (
              <div
                key={pile.id}
                className={`p-4 rounded-xl border transition-all ${
                  pile.status === 'idle'
                    ? 'bg-emerald-500/5 border-emerald-500/20'
                    : pile.status === 'charging'
                    ? 'bg-blue-500/5 border-blue-500/20'
                    : 'bg-amber-500/5 border-amber-500/20'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium text-white">{pile.name}</p>
                    <p className={`text-sm mt-1 ${
                      pile.status === 'idle' ? 'text-emerald-400' :
                      pile.status === 'charging' ? 'text-blue-400' : 'text-amber-400'
                    }`}>
                      {pile.status === 'idle' ? '空闲可用' :
                       pile.status === 'charging' ? `充电中 - ${pile.currentUserName}` : '维护中'}
                    </p>
                  </div>

                  {isAdmin && pile.status === 'charging' && (
                    <button
                      onClick={() => handleEndCharging(pile.id)}
                      className="px-4 py-2 bg-red-500/20 hover:bg-red-500/30 text-red-400 rounded-lg text-sm font-medium transition-colors flex items-center gap-2"
                    >
                      <Square className="w-4 h-4" />
                      结束充电
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {calledItems.length > 0 && (
        <div className="space-y-3">
          <h3 className="text-lg font-semibold text-white">已叫号待充电</h3>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-3">
            {calledItems.map(item => (
              <div
                key={item.id}
                className="bg-blue-500/10 border border-blue-500/30 rounded-xl p-4 animate-pulse"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-white font-medium">#{item.queueNumber} {item.userName}</p>
                    <p className="text-sm text-blue-400 mt-1">{item.pileName}</p>
                  </div>
                  {isAdmin && (
                    <button
                      onClick={() => handleStartCharging(item.id)}
                      className="px-4 py-2 bg-emerald-500 hover:bg-emerald-600 text-white rounded-lg text-sm font-medium transition-colors"
                    >
                      开始充电
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
