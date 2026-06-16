import { useState, useMemo } from 'react';
import { useChargingStore } from '@/store/useChargingStore';
import { getBillingBoundaryExamples, validateBillingRule } from '@/utils/billing';
import { formatCurrency, formatDuration } from '@/utils/invoice';
import { Settings, DollarSign, Clock, TrendingUp, TrendingDown, Minus, Info, AlertTriangle, CheckCircle2 } from 'lucide-react';

export default function BillingConfig() {
  const { billingRule, updateBillingRule, isAdmin } = useChargingStore();
  const [localRule, setLocalRule] = useState(billingRule);
  const [isEditing, setIsEditing] = useState(false);

  const examples = useMemo(() => getBillingBoundaryExamples(localRule), [localRule]);
  const errors = useMemo(() => validateBillingRule(localRule), [localRule]);

  const handleChange = (key: keyof typeof localRule, value: number) => {
    setLocalRule(prev => ({ ...prev, [key]: value }));
  };

  const handleSave = () => {
    if (errors.length > 0) return;
    updateBillingRule(localRule);
    setIsEditing(false);
  };

  const handleCancel = () => {
    setLocalRule(billingRule);
    setIsEditing(false);
  };

  const basePriceY = 140 - (localRule.basePrice / localRule.capPrice) * 120;
  const capPriceY = 140 - 120;

  return (
    <div className="p-4 md:p-6 max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-white">计费规则设置</h2>
          <p className="text-slate-400 mt-1">配置起步价、单价和封顶价</p>
        </div>
        {isAdmin && !isEditing && (
          <button
            onClick={() => setIsEditing(true)}
            className="px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-xl font-medium transition-colors flex items-center gap-2"
          >
            <Settings className="w-4 h-4" />
            编辑规则
          </button>
        )}
      </div>

      {errors.length > 0 && isEditing && (
        <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-4 space-y-2">
          <div className="flex items-center gap-2 text-red-400 font-medium">
            <AlertTriangle className="w-5 h-5" />
            规则校验不通过
          </div>
          <ul className="text-sm text-red-300 space-y-1">
            {errors.map((err, i) => (
              <li key={i} className="flex items-start gap-2">
                <Minus className="w-4 h-4 mt-0.5 flex-shrink-0" />
                {err}
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="bg-slate-800/50 rounded-2xl p-6 border border-slate-700/50">
        <h3 className="text-lg font-semibold text-white mb-6">{billingRule.name}</h3>

        <div className="grid md:grid-cols-3 gap-6">
          <div className="p-5 bg-gradient-to-br from-amber-500/10 to-amber-600/5 rounded-xl border border-amber-500/20">
            <div className="flex items-center gap-2 mb-4">
              <div className="p-2 bg-amber-500/20 rounded-lg">
                <TrendingUp className="w-5 h-5 text-amber-400" />
              </div>
              <span className="text-white font-medium">起步价</span>
            </div>

            {isEditing ? (
              <div className="space-y-4">
                <div>
                  <label className="text-xs text-slate-400">起步价格 (元)</label>
                  <input
                    type="number"
                    value={localRule.basePrice}
                    onChange={e => handleChange('basePrice', Number(e.target.value))}
                    className="w-full mt-1 px-3 py-2 bg-slate-900/50 border border-slate-700 rounded-lg text-white text-2xl font-bold focus:outline-none focus:ring-2 focus:ring-amber-500/50"
                  />
                </div>
                <div>
                  <label className="text-xs text-slate-400">起步时长 (分钟)</label>
                  <input
                    type="number"
                    value={localRule.baseDuration}
                    onChange={e => handleChange('baseDuration', Number(e.target.value))}
                    className="w-full mt-1 px-3 py-2 bg-slate-900/50 border border-slate-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-amber-500/50"
                  />
                </div>
              </div>
            ) : (
              <div>
                <p className="text-3xl font-bold text-amber-400">
                  {formatCurrency(localRule.basePrice)}
                </p>
                <p className="text-sm text-slate-400 mt-2">
                  {localRule.baseDuration} 分钟内按起步价收取
                </p>
              </div>
            )}
          </div>

          <div className="p-5 bg-gradient-to-br from-blue-500/10 to-blue-600/5 rounded-xl border border-blue-500/20">
            <div className="flex items-center gap-2 mb-4">
              <div className="p-2 bg-blue-500/20 rounded-lg">
                <DollarSign className="w-5 h-5 text-blue-400" />
              </div>
              <span className="text-white font-medium">计费单价</span>
            </div>

            {isEditing ? (
              <div>
                <label className="text-xs text-slate-400">单价 (元/分钟)</label>
                <input
                  type="number"
                  step="0.01"
                  value={localRule.unitPrice}
                  onChange={e => handleChange('unitPrice', Number(e.target.value))}
                  className="w-full mt-1 px-3 py-2 bg-slate-900/50 border border-slate-700 rounded-lg text-white text-2xl font-bold focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                />
              </div>
            ) : (
              <div>
                <p className="text-3xl font-bold text-blue-400">
                  {formatCurrency(localRule.unitPrice)}
                </p>
                <p className="text-sm text-slate-400 mt-2">每分钟计费</p>
              </div>
            )}
          </div>

          <div className="p-5 bg-gradient-to-br from-emerald-500/10 to-emerald-600/5 rounded-xl border border-emerald-500/20">
            <div className="flex items-center gap-2 mb-4">
              <div className="p-2 bg-emerald-500/20 rounded-lg">
                <TrendingDown className="w-5 h-5 text-emerald-400" />
              </div>
              <span className="text-white font-medium">封顶价</span>
            </div>

            {isEditing ? (
              <div className="space-y-4">
                <div>
                  <label className="text-xs text-slate-400">封顶价格 (元)</label>
                  <input
                    type="number"
                    value={localRule.capPrice}
                    onChange={e => handleChange('capPrice', Number(e.target.value))}
                    className="w-full mt-1 px-3 py-2 bg-slate-900/50 border border-slate-700 rounded-lg text-white text-2xl font-bold focus:outline-none focus:ring-2 focus:ring-emerald-500/50"
                  />
                </div>
                <div>
                  <label className="text-xs text-slate-400">封顶时长 (分钟)</label>
                  <input
                    type="number"
                    value={localRule.capDuration}
                    onChange={e => handleChange('capDuration', Number(e.target.value))}
                    className="w-full mt-1 px-3 py-2 bg-slate-900/50 border border-slate-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/50"
                  />
                </div>
              </div>
            ) : (
              <div>
                <p className="text-3xl font-bold text-emerald-400">
                  {formatCurrency(localRule.capPrice)}
                </p>
                <p className="text-sm text-slate-400 mt-2">
                  {localRule.capDuration} 分钟以上按封顶价收取
                </p>
              </div>
            )}
          </div>
        </div>

        {isEditing && (
          <div className="flex gap-3 mt-6">
            <button
              onClick={handleCancel}
              className="flex-1 py-3 bg-slate-800 hover:bg-slate-700 text-white rounded-xl font-medium transition-colors"
            >
              取消
            </button>
            <button
              onClick={handleSave}
              disabled={errors.length > 0}
              className="flex-1 py-3 bg-blue-500 hover:bg-blue-600 disabled:bg-slate-600 disabled:cursor-not-allowed text-white rounded-xl font-medium transition-colors"
            >
              保存规则
            </button>
          </div>
        )}
      </div>

      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <Info className="w-5 h-5 text-blue-400" />
          <h3 className="text-lg font-semibold text-white">边界场景示例</h3>
        </div>

        <div className="grid md:grid-cols-3 gap-4">
          <div className="bg-slate-800/50 rounded-xl p-5 border border-amber-500/30">
            <div className="flex items-center gap-2 mb-3">
              <CheckCircle2 className="w-5 h-5 text-amber-400" />
              <span className="font-medium text-white">低于起步时长</span>
            </div>
            <p className="text-sm text-slate-400">
              充电 {examples.belowBase.duration} 分钟
            </p>
            <div className="mt-3 p-3 bg-slate-900/50 rounded-lg">
              <div className="flex justify-between text-sm">
                <span className="text-slate-400">原价计算</span>
                <span className="text-slate-500 line-through">
                  {formatCurrency(examples.belowBase.fee.calculatedAmount)}
                </span>
              </div>
              <div className="flex justify-between text-sm mt-1">
                <span className="text-slate-400">实际收取</span>
                <span className="text-amber-400 font-bold">
                  {formatCurrency(examples.belowBase.fee.finalAmount)}
                </span>
              </div>
              <p className="text-xs text-amber-400/70 mt-2">
                {examples.belowBase.fee.pricingRule}
              </p>
            </div>
          </div>

          <div className="bg-slate-800/50 rounded-xl p-5 border border-blue-500/30">
            <div className="flex items-center gap-2 mb-3">
              <CheckCircle2 className="w-5 h-5 text-blue-400" />
              <span className="font-medium text-white">标准计费区间</span>
            </div>
            <p className="text-sm text-slate-400">
              充电 {examples.midRange.duration} 分钟
            </p>
            <div className="mt-3 p-3 bg-slate-900/50 rounded-lg">
              <div className="flex justify-between text-sm">
                <span className="text-slate-400">计费方式</span>
                <span className="text-blue-400 font-bold">
                  {formatCurrency(examples.midRange.fee.finalAmount)}
                </span>
              </div>
              <p className="text-xs text-blue-400/70 mt-2">
                {examples.midRange.fee.pricingRule}
              </p>
            </div>
          </div>

          <div className="bg-slate-800/50 rounded-xl p-5 border border-emerald-500/30">
            <div className="flex items-center gap-2 mb-3">
              <CheckCircle2 className="w-5 h-5 text-emerald-400" />
              <span className="font-medium text-white">超过封顶时长</span>
            </div>
            <p className="text-sm text-slate-400">
              充电 {examples.aboveCap.duration} 分钟
            </p>
            <div className="mt-3 p-3 bg-slate-900/50 rounded-lg">
              <div className="flex justify-between text-sm">
                <span className="text-slate-400">原价计算</span>
                <span className="text-slate-500 line-through">
                  {formatCurrency(examples.aboveCap.fee.calculatedAmount)}
                </span>
              </div>
              <div className="flex justify-between text-sm mt-1">
                <span className="text-slate-400">实际收取</span>
                <span className="text-emerald-400 font-bold">
                  {formatCurrency(examples.aboveCap.fee.finalAmount)}
                </span>
              </div>
              <p className="text-xs text-emerald-400/70 mt-2">
                {examples.aboveCap.fee.pricingRule}
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-slate-800/50 rounded-2xl p-6 border border-slate-700/50">
        <h3 className="text-lg font-semibold text-white mb-4">
          <Clock className="w-5 h-5 inline mr-2 text-blue-400" />
          计费阶梯图示
        </h3>

        <div className="relative h-64 bg-slate-900/50 rounded-xl p-4">
          <div className="absolute left-16 right-4 bottom-8 top-4">
            <svg className="w-full h-full" viewBox="0 0 400 180" preserveAspectRatio="none">
              <line x1="0" y1="140" x2="400" y2="140" stroke="#334155" strokeWidth="1" />
              <line x1="0" y1="0" x2="0" y2="140" stroke="#334155" strokeWidth="1" />

              <line x1="60" y1="0" x2="60" y2="140" stroke="#475569" strokeWidth="1" strokeDasharray="4" />
              <line x1="300" y1="0" x2="300" y2="140" stroke="#475569" strokeWidth="1" strokeDasharray="4" />

              <path
                d={`M 0 ${basePriceY} L 60 ${basePriceY} L 300 20 L 400 20`}
                fill="none"
                stroke="#3B82F6"
                strokeWidth="2"
              />

              <rect x="0" y={basePriceY} width="60" height={140 - basePriceY} fill="#F59E0B" fillOpacity="0.2" />
              <rect x="60" y="20" width="240" height={140 - 20} fill="#3B82F6" fillOpacity="0.05" />
              <rect x="300" y="20" width="100" height="120" fill="#10B981" fillOpacity="0.2" />

              <circle cx="60" cy={basePriceY} r="4" fill="#F59E0B" />
              <circle cx="300" cy="20" r="4" fill="#10B981" />
            </svg>
          </div>

          <div className="absolute left-0 bottom-0 w-full flex justify-between px-16 text-xs text-slate-500">
            <span>0</span>
            <span>{localRule.baseDuration}分钟</span>
            <span>{localRule.capDuration}分钟</span>
            <span>时长</span>
          </div>

          <div className="absolute left-0 top-4 bottom-8 flex flex-col justify-between text-xs text-slate-500 w-14 text-right pr-2">
            <span>{formatCurrency(localRule.capPrice)}</span>
            <span>{formatCurrency(localRule.basePrice)}</span>
            <span>¥0</span>
          </div>

          <div className="absolute right-4 top-4 space-y-2">
            <div className="flex items-center gap-2 text-xs">
              <span className="w-3 h-3 bg-amber-500/30 border border-amber-500/50 rounded"></span>
              <span className="text-slate-400">起步价</span>
            </div>
            <div className="flex items-center gap-2 text-xs">
              <span className="w-3 h-3 bg-blue-500/30 border border-blue-500/50 rounded"></span>
              <span className="text-slate-400">标准计费</span>
            </div>
            <div className="flex items-center gap-2 text-xs">
              <span className="w-3 h-3 bg-emerald-500/30 border border-emerald-500/50 rounded"></span>
              <span className="text-slate-400">封顶价</span>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-blue-500/5 rounded-xl p-5 border border-blue-500/20">
        <h4 className="font-medium text-white mb-3">
          <Info className="w-4 h-4 inline mr-2 text-blue-400" />
          规则说明
        </h4>
        <ul className="space-y-2 text-sm text-slate-400">
          <li className="flex items-start gap-2">
            <span className="text-amber-400 mt-0.5">•</span>
            充电时长 ≤ {localRule.baseDuration} 分钟或费用不足 {formatCurrency(localRule.basePrice)} 时，按起步价 {formatCurrency(localRule.basePrice)} 收取
          </li>
          <li className="flex items-start gap-2">
            <span className="text-blue-400 mt-0.5">•</span>
            充电时长在 {localRule.baseDuration}-{localRule.capDuration} 分钟之间，按 {formatCurrency(localRule.unitPrice)}/分钟 标准计费
          </li>
          <li className="flex items-start gap-2">
            <span className="text-emerald-400 mt-0.5">•</span>
            充电时长 ≥ {localRule.capDuration} 分钟或费用超过 {formatCurrency(localRule.capPrice)} 时，按封顶价 {formatCurrency(localRule.capPrice)} 收取
          </li>
        </ul>
      </div>
    </div>
  );
}
