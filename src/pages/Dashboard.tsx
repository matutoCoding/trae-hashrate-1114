import { StatCard } from '@/components/StatCard';
import { ChargingPileCard } from '@/components/ChargingPileCard';
import { QueueItemCard } from '@/components/QueueItemCard';
import { useChargingStore } from '@/store/useChargingStore';
import { getAllGroupLoads } from '@/utils/loadBalance';
import { Zap, Users, Clock, Receipt } from 'lucide-react';
import { useMemo } from 'react';

export default function Dashboard() {
  const { groups, piles, queue, invoices, billingRule } = useChargingStore();

  const stats = useMemo(() => {
    const totalPiles = piles.length;
    const chargingPiles = piles.filter(p => p.status === 'charging').length;
    const idlePiles = piles.filter(p => p.status === 'idle').length;
    const queuingCount = queue.filter(q => q.status === 'queuing').length;
    const todayInvoices = invoices.filter(
      inv => inv.createdAt > Date.now() - 24 * 60 * 60 * 1000
    );
    const todayRevenue = todayInvoices.reduce((sum, inv) => sum + inv.finalAmount, 0);
    const todayCharges = todayInvoices.length;
    const avgDuration = todayInvoices.length > 0
      ? todayInvoices.reduce((sum, inv) => sum + inv.actualDuration, 0) / todayInvoices.length
      : 0;

    return {
      totalPiles,
      chargingPiles,
      idlePiles,
      queuingCount,
      todayRevenue,
      todayCharges,
      avgDuration: Math.round(avgDuration),
      utilization: totalPiles > 0 ? Math.round((chargingPiles / totalPiles) * 100) : 0,
    };
  }, [piles, queue, invoices]);

  const groupLoads = useMemo(() => {
    return getAllGroupLoads(groups, piles, queue);
  }, [groups, piles, queue]);

  const recentQueue = useMemo(() => {
    return queue
      .filter(q => q.status === 'queuing' || q.status === 'called')
      .sort((a, b) => b.createdAt - a.createdAt)
      .slice(0, 5);
  }, [queue]);

  return (
    <div className="p-4 md:p-6 space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-white">运营概览</h2>
        <p className="text-slate-400 mt-1">实时监控充电站运营状态</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard
          title="充电桩总数"
          value={stats.totalPiles}
          icon={Zap}
          color="blue"
          trend={`${stats.chargingPiles} 个充电中`}
          trendUp={true}
        />
        <StatCard
          title="排队人数"
          value={stats.queuingCount}
          icon={Users}
          color="amber"
          trend={`${stats.idlePiles} 个空闲`}
          trendUp={false}
        />
        <StatCard
          title="今日充电"
          value={stats.todayCharges}
          icon={Clock}
          color="green"
          trend={`平均${stats.avgDuration}分钟`}
          trendUp={true}
        />
        <StatCard
          title="今日营收"
          value={`¥${stats.todayRevenue.toFixed(2)}`}
          icon={Receipt}
          color="purple"
          trend={`利用率${stats.utilization}%`}
          trendUp={true}
        />
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-4">
          <div>
            <h3 className="text-lg font-semibold text-white">充电桩状态</h3>
            <p className="text-sm text-slate-400 mt-0.5">实时监控各充电桩运行状态</p>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
            {piles.map(pile => (
              <ChargingPileCard key={pile.id} pile={pile} />
            ))}
          </div>
        </div>

        <div className="space-y-4">
          <div>
            <h3 className="text-lg font-semibold text-white">负载分布</h3>
            <p className="text-sm text-slate-400 mt-0.5">各充电组负载情况</p>
          </div>
          <div className="space-y-3">
            {groupLoads.map((group, index) => (
              <div
                key={group.groupId}
                className="bg-slate-800/50 rounded-xl p-4 border border-slate-700/50"
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="font-medium text-white">{group.groupName}</span>
                  <span className={`text-sm font-medium ${
                    index === 0 ? 'text-emerald-400' : index === groupLoads.length - 1 ? 'text-amber-400' : 'text-slate-400'
                  }`}>
                    {index === 0 ? '最空闲' : index === groupLoads.length - 1 ? '最繁忙' : ''}
                  </span>
                </div>
                <div className="w-full h-2 bg-slate-700 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${
                      group.loadScore < 0.3 ? 'bg-emerald-500' :
                      group.loadScore < 0.7 ? 'bg-amber-500' : 'bg-red-500'
                    }`}
                    style={{ width: `${Math.min(group.loadScore * 100, 100)}%` }}
                  />
                </div>
                <div className="flex justify-between text-xs text-slate-400 mt-2">
                  <span>空闲 {group.idlePileCount} 个</span>
                  <span>排队 {group.queueLength} 人</span>
                  <span>预计等{group.estimatedWaitTime}分钟</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="space-y-4">
          <div>
            <h3 className="text-lg font-semibold text-white">实时排队</h3>
            <p className="text-sm text-slate-400 mt-0.5">当前排队和叫号中的车辆</p>
          </div>
          {recentQueue.length > 0 ? (
            <div className="space-y-3">
              {recentQueue.map((item, i) => (
                <QueueItemCard key={item.id} item={item} position={i + 1} />
              ))}
            </div>
          ) : (
            <div className="bg-slate-800/50 rounded-xl p-8 text-center border border-slate-700/50">
              <Users className="w-12 h-12 text-slate-600 mx-auto mb-3" />
              <p className="text-slate-500">暂无排队车辆</p>
            </div>
          )}
        </div>

        <div className="space-y-4">
          <div>
            <h3 className="text-lg font-semibold text-white">计费规则</h3>
            <p className="text-sm text-slate-400 mt-0.5">当前生效的计费标准</p>
          </div>
          <div className="bg-gradient-to-br from-blue-500/10 to-emerald-500/10 rounded-xl p-5 border border-blue-500/20">
            <h4 className="font-semibold text-white">{billingRule.name}</h4>
            <div className="grid grid-cols-3 gap-4 mt-4">
              <div className="text-center">
                <p className="text-2xl font-bold text-amber-400">¥{billingRule.basePrice}</p>
                <p className="text-xs text-slate-400 mt-1">起步价</p>
                <p className="text-xs text-slate-500">{billingRule.baseDuration}分钟内</p>
              </div>
              <div className="text-center border-x border-slate-700/50">
                <p className="text-2xl font-bold text-blue-400">¥{billingRule.unitPrice}</p>
                <p className="text-xs text-slate-400 mt-1">单价</p>
                <p className="text-xs text-slate-500">每分钟</p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold text-emerald-400">¥{billingRule.capPrice}</p>
                <p className="text-xs text-slate-400 mt-1">封顶价</p>
                <p className="text-xs text-slate-500">{billingRule.capDuration}分钟以上</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
