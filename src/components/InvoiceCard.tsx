import { Invoice } from '@/types';
import { Receipt, Clock, Zap, TrendingUp, TrendingDown } from 'lucide-react';
import { formatCurrency, formatDuration, formatDateTime } from '@/utils/invoice';

interface InvoiceCardProps {
  invoice: Invoice;
  expanded?: boolean;
  onToggle?: () => void;
}

export function InvoiceCard({ invoice, expanded, onToggle }: InvoiceCardProps) {
  const isBasePrice = invoice.finalAmount === invoice.basePrice && invoice.calculatedAmount < invoice.basePrice;
  const isCapPrice = invoice.finalAmount === invoice.capPrice && invoice.calculatedAmount > invoice.capPrice;

  return (
    <div
      className="bg-slate-800/50 backdrop-blur-sm rounded-xl border border-slate-700/50 overflow-hidden cursor-pointer hover:border-slate-600/50 transition-all duration-300"
      onClick={onToggle}
    >
      <div className="p-4">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-gradient-to-br from-blue-500/20 to-blue-600/5">
              <Receipt className="w-5 h-5 text-blue-400" />
            </div>
            <div>
              <p className="font-medium text-white">{invoice.userName}</p>
              <p className="text-xs text-slate-400 mt-0.5">{invoice.pileName}</p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-xl font-bold text-white">{formatCurrency(invoice.finalAmount)}</p>
            <p className="text-xs text-slate-400 mt-0.5">{invoice.id.slice(-8)}</p>
          </div>
        </div>

        <div className="flex items-center gap-4 mt-3 text-sm">
          <div className="flex items-center gap-1.5">
            <Clock className="w-4 h-4 text-slate-400" />
            <span className="text-slate-300">{formatDuration(invoice.actualDuration)}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Zap className="w-4 h-4 text-slate-400" />
            <span className="text-slate-300">{invoice.pricingRule}</span>
          </div>
        </div>

        {(isBasePrice || isCapPrice) && (
          <div className={`mt-3 px-3 py-1.5 rounded-lg text-xs flex items-center gap-1.5 ${
            isBasePrice ? 'bg-amber-500/10 text-amber-400' : 'bg-emerald-500/10 text-emerald-400'
          }`}>
            {isBasePrice ? <TrendingUp className="w-3.5 h-3.5" /> : <TrendingDown className="w-3.5 h-3.5" />}
            {isBasePrice ? '已享受起步价保护' : '已享受封顶价优惠'}
          </div>
        )}
      </div>

      {expanded && (
        <div className="border-t border-slate-700/50 p-4 bg-slate-900/50">
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-slate-400">开始时间</span>
              <span className="text-slate-300">{formatDateTime(invoice.startTime)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">结束时间</span>
              <span className="text-slate-300">{formatDateTime(invoice.endTime)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">计费单价</span>
              <span className="text-slate-300">{formatCurrency(invoice.unitPrice)}/分钟</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">原始计算</span>
              <span className="text-slate-300 line-through">{formatCurrency(invoice.calculatedAmount)}</span>
            </div>
            <div className="border-t border-slate-700/50 pt-2 mt-2">
              <div className="flex justify-between">
                <span className="text-slate-300 font-medium">实收金额</span>
                <span className="text-emerald-400 font-bold">{formatCurrency(invoice.finalAmount)}</span>
              </div>
            </div>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-3">
            <div className="bg-slate-800/50 rounded-lg p-3 text-center">
              <p className="text-xs text-slate-400">起步价</p>
              <p className="text-sm font-medium text-amber-400 mt-1">{formatCurrency(invoice.basePrice)}</p>
              <p className="text-xs text-slate-500">{invoice.baseDuration}分钟内</p>
            </div>
            <div className="bg-slate-800/50 rounded-lg p-3 text-center">
              <p className="text-xs text-slate-400">封顶价</p>
              <p className="text-sm font-medium text-emerald-400 mt-1">{formatCurrency(invoice.capPrice)}</p>
              <p className="text-xs text-slate-500">{invoice.capDuration}分钟以上</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
