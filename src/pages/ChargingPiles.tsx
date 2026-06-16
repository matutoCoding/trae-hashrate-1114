import { useState } from 'react';
import { useChargingStore } from '@/store/useChargingStore';
import { ChargingPileCard } from '@/components/ChargingPileCard';
import { getAllGroupLoads, getTransferableItems } from '@/utils/loadBalance';
import { Zap, ArrowRightLeft, TrendingDown, Users, Activity } from 'lucide-react';

export default function ChargingPiles() {
  const { groups, piles, queue, transferQueueItem, isAdmin, endCharging } = useChargingStore();
  const [selectedGroup, setSelectedGroup] = useState<string | null>(null);
  const [showTransferModal, setShowTransferModal] = useState(false);
  const [transferFrom, setTransferFrom] = useState('');
  const [transferTo, setTransferTo] = useState('');

  const groupLoads = getAllGroupLoads(groups, piles, queue);
  const mostIdleGroup = groupLoads[0];
  const busiestGroup = groupLoads[groupLoads.length - 1];

  const selectedGroupData = groups.find(g => g.id === selectedGroup);
  const selectedPiles = selectedGroup ? piles.filter(p => p.groupId === selectedGroup) : piles;

  const handleEndCharging = (pileId: string) => {
    endCharging(pileId);
  };

  const handleTransfer = (itemId: string) => {
    transferQueueItem(itemId, transferTo);
    setShowTransferModal(false);
  };

  const transferableItems = transferFrom && transferTo
    ? getTransferableItems(transferFrom, transferTo, groups, piles, queue)
    : [];

  const totalPiles = piles.length;
  const totalIdle = piles.filter(p => p.status === 'idle').length;
  const totalCharging = piles.filter(p => p.status === 'charging').length;
  const totalMaintenance = piles.filter(p => p.status === 'maintenance').length;

  return (
    <div className="p-4 md:p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-white">充电桩管理</h2>
          <p className="text-slate-400 mt-1">实时监控和管理充电桩状态</p>
        </div>

        {isAdmin && (
          <button
            onClick={() => setShowTransferModal(true)}
            className="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-white rounded-xl font-medium transition-colors flex items-center gap-2 border border-slate-700"
          >
            <ArrowRightLeft className="w-4 h-4" />
            跨组调剂
          </button>
        )}
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-slate-800/50 rounded-xl p-4 border border-slate-700/50">
          <div className="flex items-center gap-2 text-slate-400 text-sm">
            <Zap className="w-4 h-4" />
            总桩数
          </div>
          <p className="text-2xl font-bold text-white mt-2">{totalPiles}</p>
        </div>
        <div className="bg-emerald-500/5 rounded-xl p-4 border border-emerald-500/20">
          <div className="flex items-center gap-2 text-emerald-400 text-sm">
            <Activity className="w-4 h-4" />
            空闲
          </div>
          <p className="text-2xl font-bold text-emerald-400 mt-2">{totalIdle}</p>
        </div>
        <div className="bg-blue-500/5 rounded-xl p-4 border border-blue-500/20">
          <div className="flex items-center gap-2 text-blue-400 text-sm">
            <Zap className="w-4 h-4" />
            充电中
          </div>
          <p className="text-2xl font-bold text-blue-400 mt-2">{totalCharging}</p>
        </div>
        <div className="bg-amber-500/5 rounded-xl p-4 border border-amber-500/20">
          <div className="flex items-center gap-2 text-amber-400 text-sm">
            <Activity className="w-4 h-4" />
            维护中
          </div>
          <p className="text-2xl font-bold text-amber-400 mt-2">{totalMaintenance}</p>
        </div>
      </div>

      <div className="space-y-3">
        <h3 className="text-lg font-semibold text-white">充电组负载</h3>
        <div className="grid md:grid-cols-3 gap-4">
          {groupLoads.map((group, index) => (
            <div
              key={group.groupId}
              onClick={() => setSelectedGroup(selectedGroup === group.groupId ? null : group.groupId)}
              className={`p-5 rounded-xl border cursor-pointer transition-all duration-300 ${
                selectedGroup === group.groupId
                  ? 'bg-blue-500/10 border-blue-500/50 shadow-lg shadow-blue-500/10'
                  : 'bg-slate-800/50 border-slate-700/50 hover:border-slate-600/50'
              }`}
            >
              <div className="flex items-center justify-between mb-3">
                <span className="font-semibold text-white">{group.groupName}</span>
                <span className={`text-xs px-2 py-1 rounded-full ${
                  index === 0
                    ? 'bg-emerald-500/20 text-emerald-400'
                    : index === groupLoads.length - 1
                    ? 'bg-amber-500/20 text-amber-400'
                    : 'bg-slate-700 text-slate-400'
                }`}>
                  {index === 0 ? '最空闲' : index === groupLoads.length - 1 ? '最繁忙' : '正常'}
                </span>
              </div>

              <div className="w-full h-3 bg-slate-700 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${
                    group.loadScore < 0.3 ? 'bg-emerald-500' :
                    group.loadScore < 0.7 ? 'bg-amber-500' : 'bg-red-500'
                  }`}
                  style={{ width: `${Math.min(group.loadScore * 100, 100)}%` }}
                />
              </div>

              <div className="grid grid-cols-3 gap-2 mt-4 text-center text-sm">
                <div>
                  <p className="text-emerald-400 font-bold">{group.idlePileCount}</p>
                  <p className="text-xs text-slate-500">空闲</p>
                </div>
                <div>
                  <p className="text-blue-400 font-bold">{group.chargingPileCount}</p>
                  <p className="text-xs text-slate-500">充电</p>
                </div>
                <div>
                  <p className="text-amber-400 font-bold">{group.queueLength}</p>
                  <p className="text-xs text-slate-500">排队</p>
                </div>
              </div>

              <div className="mt-3 pt-3 border-t border-slate-700/50 text-center">
                <span className="text-xs text-slate-400">
                  预计等待 <span className="text-white font-medium">{group.estimatedWaitTime}分钟</span>
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {busiestGroup && mostIdleGroup && busiestGroup.loadScore - mostIdleGroup.loadScore > 0.3 && (
        <div className="bg-gradient-to-r from-amber-500/10 to-emerald-500/10 rounded-xl p-5 border border-amber-500/30">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-amber-500/20 rounded-lg">
              <ArrowRightLeft className="w-5 h-5 text-amber-400" />
            </div>
            <div className="flex-1">
              <p className="font-medium text-white">负载不均衡</p>
              <p className="text-sm text-slate-400 mt-0.5">
                {busiestGroup.groupName} 负载较高，建议将部分排队车辆调剂至 {mostIdleGroup.groupName}
              </p>
            </div>
            {isAdmin && (
              <button
                onClick={() => {
                  setTransferFrom(busiestGroup.groupId);
                  setTransferTo(mostIdleGroup.groupId);
                  setShowTransferModal(true);
                }}
                className="px-4 py-2 bg-amber-500 hover:bg-amber-600 text-white rounded-lg text-sm font-medium transition-colors"
              >
                立即调剂
              </button>
            )}
          </div>
        </div>
      )}

      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold text-white">
            {selectedGroupData ? selectedGroupData.name : '全部充电桩'}
          </h3>
          <span className="text-sm text-slate-400">共 {selectedPiles.length} 个</span>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {selectedPiles.map(pile => (
            <ChargingPileCard
              key={pile.id}
              pile={pile}
              onAction={isAdmin && pile.status === 'charging' ? () => handleEndCharging(pile.id) : undefined}
              actionLabel={pile.status === 'charging' ? '结束充电' : undefined}
            />
          ))}
        </div>
      </div>

      {showTransferModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-slate-900 rounded-2xl p-6 max-w-md w-full border border-slate-700">
            <h3 className="text-xl font-bold text-white mb-4">跨组调剂</h3>

            <div className="space-y-4">
              <div>
                <label className="block text-sm text-slate-400 mb-2">调出充电组</label>
                <select
                  value={transferFrom}
                  onChange={e => setTransferFrom(e.target.value)}
                  className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                >
                  <option value="">选择调出组</option>
                  {groups.map(g => (
                    <option key={g.id} value={g.id}>{g.name}</option>
                  ))}
                </select>
              </div>

              <div className="flex justify-center">
                <ArrowRightLeft className="w-5 h-5 text-slate-500" />
              </div>

              <div>
                <label className="block text-sm text-slate-400 mb-2">调入充电组</label>
                <select
                  value={transferTo}
                  onChange={e => setTransferTo(e.target.value)}
                  className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                >
                  <option value="">选择调入组</option>
                  {groups.filter(g => g.id !== transferFrom).map(g => (
                    <option key={g.id} value={g.id}>{g.name}</option>
                  ))}
                </select>
              </div>
            </div>

            {transferableItems.length > 0 ? (
              <div className="mt-5 space-y-2">
                <p className="text-sm text-slate-400">可调剂的排队车辆 ({transferableItems.length})</p>
                <div className="space-y-2 max-h-48 overflow-y-auto">
                  {transferableItems.map(item => (
                    <div
                      key={item.id}
                      className="flex items-center justify-between p-3 bg-slate-800 rounded-lg border border-slate-700"
                    >
                      <div>
                        <p className="text-white text-sm">#{item.queueNumber} {item.userName}</p>
                      </div>
                      <button
                        onClick={() => handleTransfer(item.id)}
                        className="px-3 py-1.5 bg-blue-500 hover:bg-blue-600 text-white text-xs rounded-lg transition-colors"
                      >
                        调剂
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            ) : transferFrom && transferTo ? (
              <p className="mt-5 text-center text-sm text-slate-500 py-4">
                暂无可调剂的排队车辆
              </p>
            ) : null}

            <div className="flex gap-3 mt-6">
              <button
                onClick={() => setShowTransferModal(false)}
                className="flex-1 py-3 bg-slate-800 hover:bg-slate-700 text-white rounded-xl font-medium transition-colors"
              >
                取消
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
