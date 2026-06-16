import { useState } from 'react';
import { useChargingStore } from '@/store/useChargingStore';
import { InvoiceCard } from '@/components/InvoiceCard';
import { getInvoiceSummary, formatCurrency, formatDuration } from '@/utils/invoice';
import { Receipt, TrendingUp, Clock, Users, Filter } from 'lucide-react';

export default function Invoices() {
  const { invoices, billingRule } = useChargingStore();
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [filterType, setFilterType] = useState<'all' | 'base' | 'standard' | 'cap'>('all');

  const summary = getInvoiceSummary(invoices);

  const filteredInvoices = invoices.filter(inv => {
    if (filterType === 'all') return true;
    if (filterType === 'base') return inv.isBasePrice;
    if (filterType === 'cap') return inv.isCapPrice;
    if (filterType === 'standard') return !inv.isBasePrice && !inv.isCapPrice;
    return true;
  });

  const filteredSummary = getInvoiceSummary(filteredInvoices);

  const filters = [
    { key: 'all', label: `全部 (${summary.totalInvoices})` },
    { key: 'base', label: `起步价 (${summary.basePriceCount})` },
    { key: 'standard', label: `标准价 (${summary.standardPriceCount})` },
    { key: 'cap', label: `封顶价 (${summary.capPriceCount})` },
  ];

  return (
    <div className="p-4 md:p-6 space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-white">账单中心</h2>
        <p className="text-slate-400 mt-1">查看所有充电账单和费用明细</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-slate-800/50 rounded-xl p-4 border border-slate-700/50">
          <div className="flex items-center gap-2 text-slate-400 text-sm">
            <Receipt className="w-4 h-4" />
            {filterType === 'all' ? '总账单数' : '筛选后账单'}
          </div>
          <p className="text-2xl font-bold text-white mt-2">{filteredSummary.totalInvoices}</p>
        </div>
        <div className="bg-gradient-to-br from-emerald-500/10 to-emerald-600/5 rounded-xl p-4 border border-emerald-500/20">
          <div className="flex items-center gap-2 text-emerald-400 text-sm">
            <TrendingUp className="w-4 h-4" />
            {filterType === 'all' ? '总营收' : '筛选营收'}
          </div>
          <p className="text-2xl font-bold text-emerald-400 mt-2">
            {formatCurrency(filteredSummary.totalAmount)}
          </p>
        </div>
        <div className="bg-gradient-to-br from-blue-500/10 to-blue-600/5 rounded-xl p-4 border border-blue-500/20">
          <div className="flex items-center gap-2 text-blue-400 text-sm">
            <Clock className="w-4 h-4" />
            {filterType === 'all' ? '总时长' : '筛选时长'}
          </div>
          <p className="text-2xl font-bold text-blue-400 mt-2">
            {formatDuration(filteredSummary.totalDuration)}
          </p>
        </div>
        <div className="bg-gradient-to-br from-purple-500/10 to-purple-600/5 rounded-xl p-4 border border-purple-500/20">
          <div className="flex items-center gap-2 text-purple-400 text-sm">
            <Users className="w-4 h-4" />
            平均客单价
          </div>
          <p className="text-2xl font-bold text-purple-400 mt-2">
            {filteredSummary.totalInvoices > 0 ? formatCurrency(filteredSummary.totalAmount / filteredSummary.totalInvoices) : '¥0.00'}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-4">
        <div className="bg-amber-500/5 rounded-xl p-4 border border-amber-500/20">
          <div className="flex items-center justify-between">
            <span className="text-sm text-slate-400">起步价订单</span>
            <span className="text-xs px-2 py-0.5 bg-amber-500/20 text-amber-400 rounded-full">
              {summary.basePriceCount} 单
            </span>
          </div>
          <p className="text-sm text-slate-500 mt-2">短时间充电按起步价收取</p>
        </div>
        <div className="bg-blue-500/5 rounded-xl p-4 border border-blue-500/20">
          <div className="flex items-center justify-between">
            <span className="text-sm text-slate-400">标准价订单</span>
            <span className="text-xs px-2 py-0.5 bg-blue-500/20 text-blue-400 rounded-full">
              {summary.standardPriceCount} 单
            </span>
          </div>
          <p className="text-sm text-slate-500 mt-2">按时长正常计费</p>
        </div>
        <div className="bg-emerald-500/5 rounded-xl p-4 border border-emerald-500/20">
          <div className="flex items-center justify-between">
            <span className="text-sm text-slate-400">封顶价订单</span>
            <span className="text-xs px-2 py-0.5 bg-emerald-500/20 text-emerald-400 rounded-full">
              {summary.capPriceCount} 单
            </span>
          </div>
          <p className="text-sm text-slate-500 mt-2">长时间充电按封顶价优惠</p>
        </div>
      </div>

      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold text-white">账单列表</h3>
          <div className="flex items-center gap-1 p-1 bg-slate-800 rounded-lg border border-slate-700">
            {filters.map(f => (
              <button
                key={f.key}
                onClick={() => setFilterType(f.key as typeof filterType)}
                className={`px-3 py-1.5 text-sm rounded-md font-medium transition-colors ${
                  filterType === f.key
                    ? 'bg-blue-500 text-white'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        {filteredInvoices.length > 0 ? (
          <div className="space-y-3">
            {filteredInvoices.map(invoice => (
              <InvoiceCard
                key={invoice.id}
                invoice={invoice}
                expanded={expandedId === invoice.id}
                onToggle={() => setExpandedId(expandedId === invoice.id ? null : invoice.id)}
              />
            ))}
          </div>
        ) : (
          <div className="bg-slate-800/50 rounded-xl p-12 text-center border border-slate-700/50">
            <Receipt className="w-12 h-12 text-slate-600 mx-auto mb-3" />
            <p className="text-slate-500">暂无账单记录</p>
          </div>
        )}
      </div>
    </div>
  );
}
