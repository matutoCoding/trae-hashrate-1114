import { BillingRule } from '@/types';

export interface BillingResult {
  calculatedAmount: number;
  finalAmount: number;
  pricingRule: string;
  basePrice: number;
  baseDuration: number;
  unitPrice: number;
  capPrice: number;
  capDuration: number;
  actualDuration: number;
  isBasePrice: boolean;
  isCapPrice: boolean;
}

export function calculateChargingFee(
  durationMinutes: number,
  rule: BillingRule
): BillingResult {
  const { basePrice, baseDuration, unitPrice, capPrice, capDuration } = rule;

  const calculatedAmount = durationMinutes * unitPrice;

  let finalAmount = calculatedAmount;
  let pricingRule = '按时长计费';
  let isBasePrice = false;
  let isCapPrice = false;

  if (durationMinutes <= baseDuration || calculatedAmount < basePrice) {
    finalAmount = basePrice;
    pricingRule = `起步价（${baseDuration}分钟内/不足${basePrice.toFixed(2)}元）`;
    isBasePrice = true;
  } else if (calculatedAmount >= capPrice || durationMinutes >= capDuration) {
    finalAmount = capPrice;
    pricingRule = `封顶价（${capDuration}分钟及以上/达到${capPrice.toFixed(2)}元）`;
    isCapPrice = true;
  } else {
    pricingRule = `标准计费（${durationMinutes.toFixed(1)}分钟 × ${unitPrice.toFixed(2)}元/分钟）`;
  }

  return {
    calculatedAmount: Math.round(calculatedAmount * 100) / 100,
    finalAmount: Math.round(finalAmount * 100) / 100,
    pricingRule,
    basePrice,
    baseDuration,
    unitPrice,
    capPrice,
    capDuration,
    actualDuration: Math.round(durationMinutes * 10) / 10,
    isBasePrice,
    isCapPrice,
  };
}

export function validateBillingRule(rule: BillingRule): string[] {
  const errors: string[] = [];

  if (rule.basePrice <= 0) {
    errors.push('起步价必须大于0');
  }
  if (rule.baseDuration <= 0) {
    errors.push('起步时长必须大于0');
  }
  if (rule.unitPrice <= 0) {
    errors.push('单价必须大于0');
  }
  if (rule.capPrice <= 0) {
    errors.push('封顶价必须大于0');
  }
  if (rule.capDuration <= 0) {
    errors.push('封顶时长必须大于0');
  }
  if (rule.capPrice <= rule.basePrice) {
    errors.push('封顶价必须大于起步价');
  }
  if (rule.capDuration <= rule.baseDuration) {
    errors.push('封顶时长必须大于起步时长');
  }
  if (rule.baseDuration * rule.unitPrice > rule.basePrice) {
    errors.push('起步时长×单价不应超过起步价');
  }
  if (rule.capDuration * rule.unitPrice < rule.capPrice) {
    errors.push('封顶时长×单价不应低于封顶价');
  }

  return errors;
}

export function getBillingBoundaryExamples(rule: BillingRule) {
  return {
    baseBoundary: {
      duration: rule.baseDuration,
      fee: calculateChargingFee(rule.baseDuration, rule),
    },
    capBoundary: {
      duration: rule.capDuration,
      fee: calculateChargingFee(rule.capDuration, rule),
    },
    belowBase: {
      duration: rule.baseDuration * 0.5,
      fee: calculateChargingFee(rule.baseDuration * 0.5, rule),
    },
    aboveCap: {
      duration: rule.capDuration * 1.5,
      fee: calculateChargingFee(rule.capDuration * 1.5, rule),
    },
    midRange: {
      duration: (rule.baseDuration + rule.capDuration) / 2,
      fee: calculateChargingFee((rule.baseDuration + rule.capDuration) / 2, rule),
    },
  };
}
