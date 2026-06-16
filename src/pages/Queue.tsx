import { useState } from 'react';
import { useChargingStore } from '@/store/useChargingStore';
import { QueueItemCard } from '@/components/QueueItemCard';
import { getQueuePosition, formatWaitTime, getWaitTimeEstimate } from '@/utils/queue';
import { selectOptimalGroup, getAllGroupLoads } from '@/utils/loadBalance';
import { UserPlus, Clock, MapPin, CheckCircle, Sparkles } from 'lucide-react';

export default function Queue() {
  const {
    groups,
    piles,
    queue,
    currentUserId,
    currentUserName,
    takeQueueNumber,
    getQueueItem,
    cancelQueue,
    billingRule,
  } = useChargingStore();

  const [userName, setUserName] = useState('');
  const [showSuccess, setShowSuccess] = useState(false);
  const [newQueueItem, setNewQueueItem] = useState<ReturnType<typeof takeQueueNumber>>(null);

  const myQueueItem = currentUserId ? getQueueItem(currentUserId) : null;
  const myPosition = myQueueItem ? getQueuePosition(myQueueItem, queue) : 0;
  const estimatedWait = getWaitTimeEstimate(myPosition);

  const optimalGroupId = selectOptimalGroup(groups, piles, queue);
  const groupLoads = getAllGroupLoads(groups, piles, queue);
  const optimalGroup = groups.find(g => g.id === optimalGroupId);

  const handleTakeNumber = () => {
    if (!userName.trim()) return;

    const item = takeQueueNumber(userName.trim());
    if (item) {
      setNewQueueItem(item);
      setShowSuccess(true);
      setUserName('');
      setTimeout(() => setShowSuccess(false), 3000);
    }
  };

  const handleCancel = () => {
    if (myQueueItem) {
      cancelQueue(myQueueItem.id);
    }
  };

  return (
    <div className="p-4 md:p-6 max-w-2xl mx-auto space-y-6">
      <div className="text-center">
        <h2 className="text-2xl font-bold text-white">取号排队</h2>
        <p className="text-slate-400 mt-1">智能分配到最空闲的充电组</p>
      </div>

      {showSuccess && newQueueItem && (
        <div className="bg-gradient-to-r from-emerald-500/20 to-blue-500/20 border border-emerald-500/30 rounded-2xl p-6 text-center animate-pulse">
          <CheckCircle className="w-16 h-16 text-emerald-400 mx-auto mb-3" />
          <h3 className="text-xl font-bold text-white">取号成功！</h3>
          <p className="text-3xl font-bold text-amber-400 mt-2">#{newQueueItem.queueNumber}</p>
          <p className="text-slate-300 mt-2">
            已分配至 <span className="text-emerald-400 font-medium">{optimalGroup?.name}</span>
          </p>
        </div>
      )}

      {myQueueItem && myQueueItem.status !== 'completed' && myQueueItem.status !== 'cancelled' ? (
        <div className="space-y-4">
          <div className="bg-gradient-to-br from-blue-500/10 to-emerald-500/10 rounded-2xl p-6 border border-blue-500/20">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 rounded-xl bg-blue-500/20 flex items-center justify-center">
                <UserPlus className="w-6 h-6 text-blue-400" />
              </div>
              <div>
                <p className="text-slate-400 text-sm">我的排队号</p>
                <p className="text-2xl font-bold text-white">#{myQueueItem.queueNumber}</p>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4 text-center">
              <div>
                <p className="text-2xl font-bold text-amber-400">{myPosition}</p>
                <p className="text-xs text-slate-400 mt-1">当前排位</p>
              </div>
              <div className="border-x border-slate-700/50">
                <p className="text-2xl font-bold text-emerald-400">
                  {myQueueItem.status === 'called' ? '已叫号' : myQueueItem.status === 'charging' ? '充电中' : '排队中'}
                </p>
                <p className="text-xs text-slate-400 mt-1">当前状态</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-blue-400">{formatWaitTime(estimatedWait)}</p>
                <p className="text-xs text-slate-400 mt-1">预计等待</p>
              </div>
            </div>

            {myQueueItem.pileName && (
              <div className="mt-4 flex items-center gap-2 p-3 bg-emerald-500/10 rounded-xl border border-emerald-500/20">
                <MapPin className="w-5 h-5 text-emerald-400" />
                <span className="text-emerald-300">请前往 {myQueueItem.pileName} 充电</span>
              </div>
            )}
          </div>

          {myQueueItem.status === 'queuing' && (
            <button
              onClick={handleCancel}
              className="w-full py-3 rounded-xl text-red-400 bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 font-medium transition-colors"
            >
              取消排队
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          <div className="bg-slate-800/50 rounded-2xl p-6 border border-slate-700/50">
            <label className="block text-sm font-medium text-slate-300 mb-2">
              车主姓名
            </label>
            <input
              type="text"
              value={userName}
              onChange={e => setUserName(e.target.value)}
              placeholder="请输入您的姓名"
              className="w-full px-4 py-3 bg-slate-900/50 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500/50 transition-all"
            />

            <div className="mt-4 p-4 bg-emerald-500/10 rounded-xl border border-emerald-500/20">
              <div className="flex items-center gap-2 mb-2">
                <Sparkles className="w-5 h-5 text-emerald-400" />
                <span className="text-emerald-300 font-medium">智能分配</span>
              </div>
              <p className="text-sm text-slate-400">
                系统将自动把您分配到
                <span className="text-emerald-400 font-medium"> {optimalGroup?.name} </span>
                （当前最空闲）
              </p>
            </div>

            <button
              onClick={handleTakeNumber}
              disabled={!userName.trim()}
              className="w-full mt-6 py-4 bg-gradient-to-r from-blue-500 to-emerald-500 hover:from-blue-600 hover:to-emerald-600 disabled:from-slate-600 disabled:to-slate-700 disabled:cursor-not-allowed text-white font-bold text-lg rounded-xl transition-all duration-300 shadow-lg shadow-blue-500/25 hover:shadow-blue-500/40"
            >
              立即取号
            </button>
          </div>
        </div>
      )}

      <div className="space-y-3">
        <h3 className="text-lg font-semibold text-white">各充电组状态</h3>
        <div className="space-y-2">
          {groupLoads.map((group, index) => (
            <div
              key={group.groupId}
              className={`p-4 rounded-xl border transition-all ${
                group.groupId === optimalGroupId
                  ? 'bg-emerald-500/10 border-emerald-500/30'
                  : 'bg-slate-800/50 border-slate-700/50'
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <span className="font-medium text-white">{group.groupName}</span>
                  {group.groupId === optimalGroupId && (
                    <span className="text-xs px-2 py-0.5 bg-emerald-500/20 text-emerald-400 rounded-full">
                      推荐
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-4 text-sm">
                  <span className="text-slate-400">
                    <span className="text-emerald-400">{group.idlePileCount}</span> 空闲
                  </span>
                  <span className="text-slate-400">
                    <span className="text-amber-400">{group.queueLength}</span> 排队
                  </span>
                </div>
              </div>
              <div className="w-full h-1.5 bg-slate-700 rounded-full mt-3 overflow-hidden">
                <div
                  className={`h-full rounded-full ${
                    index === 0 ? 'bg-emerald-500' : 'bg-amber-500'
                  }`}
                  style={{ width: `${Math.min(group.loadScore * 100, 100)}%` }}
                />
              </div>
              <div className="flex justify-end mt-2">
                <span className="text-xs text-slate-500">
                  预计等待 {group.estimatedWaitTime} 分钟
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-slate-800/50 rounded-xl p-5 border border-slate-700/50">
        <h4 className="font-medium text-white mb-3">
          <Clock className="w-4 h-4 inline mr-2 text-blue-400" />
          计费说明
        </h4>
        <div className="grid grid-cols-3 gap-3 text-center text-sm">
          <div className="p-3 bg-slate-900/50 rounded-lg">
            <p className="text-amber-400 font-bold">¥{billingRule.basePrice}</p>
            <p className="text-xs text-slate-500 mt-1">起步价</p>
          </div>
          <div className="p-3 bg-slate-900/50 rounded-lg">
            <p className="text-blue-400 font-bold">¥{billingRule.unitPrice}</p>
            <p className="text-xs text-slate-500 mt-1">每分钟</p>
          </div>
          <div className="p-3 bg-slate-900/50 rounded-lg">
            <p className="text-emerald-400 font-bold">¥{billingRule.capPrice}</p>
            <p className="text-xs text-slate-500 mt-1">封顶</p>
          </div>
        </div>
      </div>
    </div>
  );
}
