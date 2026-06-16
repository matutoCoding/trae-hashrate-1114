export interface ChargingGroup {
  id: string;
  name: string;
  pileCount: number;
  status: 'active' | 'maintenance';
}

export interface ChargingPile {
  id: string;
  groupId: string;
  name: string;
  status: 'idle' | 'charging' | 'maintenance';
  currentUserId?: string;
  currentUserName?: string;
  startTime?: number;
  power?: number;
}

export type QueueStatus = 'queuing' | 'called' | 'charging' | 'completed' | 'cancelled';

export interface QueueItem {
  id: string;
  userId: string;
  userName: string;
  groupId: string;
  status: QueueStatus;
  queueNumber: number;
  createdAt: number;
  calledAt?: number;
  pileId?: string;
  pileName?: string;
}

export interface ChargingRecord {
  id: string;
  userId: string;
  userName: string;
  pileId: string;
  pileName: string;
  groupId: string;
  startTime: number;
  endTime?: number;
  durationMinutes?: number;
  kwh?: number;
}

export interface BillingRule {
  id: string;
  name: string;
  basePrice: number;
  baseDuration: number;
  unitPrice: number;
  capPrice: number;
  capDuration: number;
}

export interface Invoice {
  id: string;
  recordId: string;
  userName: string;
  pileName: string;
  basePrice: number;
  baseDuration: number;
  unitPrice: number;
  capPrice: number;
  capDuration: number;
  actualDuration: number;
  calculatedAmount: number;
  finalAmount: number;
  pricingRule: string;
  createdAt: number;
  startTime: number;
  endTime: number;
  isBasePrice: boolean;
  isCapPrice: boolean;
}

export interface GroupLoadInfo {
  groupId: string;
  groupName: string;
  idlePileCount: number;
  chargingPileCount: number;
  queueLength: number;
  loadScore: number;
  estimatedWaitTime: number;
}
