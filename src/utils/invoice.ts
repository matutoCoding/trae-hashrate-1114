import { Invoice, ChargingRecord, BillingRule } from '@/types';
import { calculateChargingFee } from './billing';

export function generateInvoiceId(): string {
  return `INV-${Date.now()}-${Math.random().toString(36).substr(2, 6).toUpperCase()}`;
}

export function createInvoice(
  record: ChargingRecord,
  rule: BillingRule
): Invoice {
  const durationMinutes = record.durationMinutes ?? 0;
  const billingResult = calculateChargingFee(durationMinutes, rule);

  return {
    id: generateInvoiceId(),
    recordId: record.id,
    userName: record.userName,
    pileName: record.pileName,
    basePrice: billingResult.basePrice,
    baseDuration: billingResult.baseDuration,
    unitPrice: billingResult.unitPrice,
    capPrice: billingResult.capPrice,
    capDuration: billingResult.capDuration,
    actualDuration: billingResult.actualDuration,
    calculatedAmount: billingResult.calculatedAmount,
    finalAmount: billingResult.finalAmount,
    pricingRule: billingResult.pricingRule,
    createdAt: Date.now(),
    startTime: record.startTime,
    endTime: record.endTime ?? Date.now(),
    isBasePrice: billingResult.isBasePrice,
    isCapPrice: billingResult.isCapPrice,
  };
}

export function formatCurrency(amount: number): string {
  return `¥${amount.toFixed(2)}`;
}

export function formatDuration(minutes: number): string {
  if (minutes < 60) {
    return `${Math.round(minutes)}分钟`;
  }
  const hours = Math.floor(minutes / 60);
  const mins = Math.round(minutes % 60);
  return mins > 0 ? `${hours}小时${mins}分钟` : `${hours}小时`;
}

export function formatDateTime(timestamp: number): string {
  const date = new Date(timestamp);
  return date.toLocaleString('zh-CN', {
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function getInvoiceSummary(invoices: Invoice[]) {
  const totalAmount = invoices.reduce((sum, inv) => sum + inv.finalAmount, 0);
  const totalDuration = invoices.reduce((sum, inv) => sum + inv.actualDuration, 0);
  const basePriceCount = invoices.filter(inv => 
    inv.finalAmount === inv.basePrice
  ).length;
  const capPriceCount = invoices.filter(inv => 
    inv.finalAmount === inv.capPrice
  ).length;

  return {
    totalInvoices: invoices.length,
    totalAmount: Math.round(totalAmount * 100) / 100,
    totalDuration: Math.round(totalDuration * 10) / 10,
    basePriceCount,
    capPriceCount,
    standardPriceCount: invoices.length - basePriceCount - capPriceCount,
  };
}
