import {
  ChargingGroup,
  ChargingPile,
  QueueItem,
  BillingRule,
  Invoice,
  ChargingRecord,
} from '@/types';

export const mockChargingGroups: ChargingGroup[] = [
  { id: 'group-1', name: 'A区充电组', pileCount: 4, status: 'active' },
  { id: 'group-2', name: 'B区充电组', pileCount: 4, status: 'active' },
  { id: 'group-3', name: 'C区充电组', pileCount: 4, status: 'active' },
];

export const mockChargingPiles: ChargingPile[] = [
  { id: 'pile-1-1', groupId: 'group-1', name: 'A1号桩', status: 'charging', currentUserId: 'user-1', currentUserName: '张先生', startTime: Date.now() - 25 * 60 * 1000, power: 7.2 },
  { id: 'pile-1-2', groupId: 'group-1', name: 'A2号桩', status: 'charging', currentUserId: 'user-2', currentUserName: '李女士', startTime: Date.now() - 15 * 60 * 1000, power: 6.8 },
  { id: 'pile-1-3', groupId: 'group-1', name: 'A3号桩', status: 'idle', power: 7.0 },
  { id: 'pile-1-4', groupId: 'group-1', name: 'A4号桩', status: 'idle', power: 7.0 },
  { id: 'pile-2-1', groupId: 'group-2', name: 'B1号桩', status: 'charging', currentUserId: 'user-3', currentUserName: '王先生', startTime: Date.now() - 40 * 60 * 1000, power: 6.5 },
  { id: 'pile-2-2', groupId: 'group-2', name: 'B2号桩', status: 'charging', currentUserId: 'user-4', currentUserName: '赵女士', startTime: Date.now() - 10 * 60 * 1000, power: 7.0 },
  { id: 'pile-2-3', groupId: 'group-2', name: 'B3号桩', status: 'charging', currentUserId: 'user-5', currentUserName: '陈先生', startTime: Date.now() - 35 * 60 * 1000, power: 6.2 },
  { id: 'pile-2-4', groupId: 'group-2', name: 'B4号桩', status: 'maintenance', power: 7.0 },
  { id: 'pile-3-1', groupId: 'group-3', name: 'C1号桩', status: 'idle', power: 7.0 },
  { id: 'pile-3-2', groupId: 'group-3', name: 'C2号桩', status: 'idle', power: 7.0 },
  { id: 'pile-3-3', groupId: 'group-3', name: 'C3号桩', status: 'idle', power: 7.0 },
  { id: 'pile-3-4', groupId: 'group-3', name: 'C4号桩', status: 'idle', power: 7.0 },
];

export const mockQueue: QueueItem[] = [
  { id: 'queue-1', userId: 'user-6', userName: '刘先生', groupId: 'group-1', status: 'queuing', queueNumber: 1001, createdAt: Date.now() - 8 * 60 * 1000 },
  { id: 'queue-2', userId: 'user-7', userName: '周女士', groupId: 'group-1', status: 'queuing', queueNumber: 1002, createdAt: Date.now() - 5 * 60 * 1000 },
  { id: 'queue-3', userId: 'user-8', userName: '吴先生', groupId: 'group-2', status: 'queuing', queueNumber: 1003, createdAt: Date.now() - 12 * 60 * 1000 },
  { id: 'queue-4', userId: 'user-9', userName: '郑女士', groupId: 'group-2', status: 'queuing', queueNumber: 1004, createdAt: Date.now() - 6 * 60 * 1000 },
  { id: 'queue-5', userId: 'user-10', userName: '孙先生', groupId: 'group-2', status: 'queuing', queueNumber: 1005, createdAt: Date.now() - 3 * 60 * 1000 },
];

export const mockBillingRule: BillingRule = {
  id: 'rule-1',
  name: '标准计费规则',
  basePrice: 5.0,
  baseDuration: 15,
  unitPrice: 0.4,
  capPrice: 60.0,
  capDuration: 180,
};

const generateMockInvoices = (): Invoice[] => {
  const invoices: Invoice[] = [];
  const users = ['张先生', '李女士', '王先生', '赵女士', '陈先生', '刘先生', '周女士', '吴先生'];
  const piles = ['A1号桩', 'A2号桩', 'B1号桩', 'B2号桩', 'C1号桩'];
  
  for (let i = 0; i < 12; i++) {
    const duration = [5, 10, 20, 30, 45, 60, 90, 120, 150, 200, 240, 300][i];
    const startTime = Date.now() - (i + 1) * 3600 * 1000;
    const endTime = startTime + duration * 60 * 1000;
    
    const calculatedAmount = duration * 0.4;
    let finalAmount = calculatedAmount;
    let pricingRule = '标准计费';
    let isBasePrice = false;
    let isCapPrice = false;
    
    if (duration <= 15 || calculatedAmount < 5) {
      finalAmount = 5;
      pricingRule = '起步价';
      isBasePrice = true;
    } else if (calculatedAmount >= 60 || duration >= 180) {
      finalAmount = 60;
      pricingRule = '封顶价';
      isCapPrice = true;
    }
    
    invoices.push({
      id: `INV-202401${String(i + 1).padStart(3, '0')}`,
      recordId: `record-${i + 1}`,
      userName: users[i % users.length],
      pileName: piles[i % piles.length],
      basePrice: 5.0,
      baseDuration: 15,
      unitPrice: 0.4,
      capPrice: 60.0,
      capDuration: 180,
      actualDuration: duration,
      calculatedAmount: Math.round(calculatedAmount * 100) / 100,
      finalAmount: finalAmount,
      pricingRule: pricingRule,
      createdAt: endTime,
      startTime,
      endTime,
      isBasePrice,
      isCapPrice,
    });
  }
  
  return invoices;
};

export const mockInvoices: Invoice[] = generateMockInvoices();

export const mockChargingRecords: ChargingRecord[] = [];
