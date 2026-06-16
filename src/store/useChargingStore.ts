import { create } from 'zustand';
import {
  ChargingGroup,
  ChargingPile,
  QueueItem,
  BillingRule,
  Invoice,
  ChargingRecord,
} from '@/types';
import {
  mockChargingGroups,
  mockChargingPiles,
  mockQueue,
  mockBillingRule,
  mockInvoices,
} from '@/data/mockData';
import { selectOptimalGroup, canTransferToGroup } from '@/utils/loadBalance';
import { createQueueItem, callNextInQueue } from '@/utils/queue';
import { createInvoice } from '@/utils/invoice';

interface ChargingState {
  groups: ChargingGroup[];
  piles: ChargingPile[];
  queue: QueueItem[];
  billingRule: BillingRule;
  invoices: Invoice[];
  records: ChargingRecord[];
  currentUserId: string | null;
  currentUserName: string | null;
  isAdmin: boolean;

  takeQueueNumber: (userName: string) => QueueItem | null;
  callNext: (groupId: string, pileId: string) => QueueItem | null;
  startCharging: (queueItemId: string) => boolean;
  endCharging: (pileId: string) => Invoice | null;
  transferQueueItem: (itemId: string, toGroupId: string) => boolean;
  updateBillingRule: (rule: Partial<BillingRule>) => void;
  setCurrentUser: (userId: string | null, userName: string | null) => void;
  setIsAdmin: (isAdmin: boolean) => void;
  getQueueItem: (userId: string) => QueueItem | null;
  cancelQueue: (itemId: string) => boolean;
}

export const useChargingStore = create<ChargingState>((set, get) => ({
  groups: mockChargingGroups,
  piles: mockChargingPiles,
  queue: mockQueue,
  billingRule: mockBillingRule,
  invoices: mockInvoices,
  records: [],
  currentUserId: null,
  currentUserName: null,
  isAdmin: false,

  takeQueueNumber: (userName: string) => {
    const { groups, piles, queue } = get();
    const optimalGroupId = selectOptimalGroup(groups, piles, queue);

    if (!optimalGroupId) return null;

    const userId = `user-${Date.now()}`;
    const item = createQueueItem(userId, userName, optimalGroupId);

    set(state => ({
      queue: [...state.queue, item],
      currentUserId: userId,
      currentUserName: userName,
    }));

    return item;
  },

  callNext: (groupId: string, pileId: string) => {
    const { piles, queue } = get();
    const pile = piles.find(p => p.id === pileId);

    if (!pile || pile.status !== 'idle') return null;

    const calledItem = callNextInQueue(groupId, pile, queue);
    if (!calledItem) return null;

    set(state => ({
      queue: state.queue.map(q =>
        q.id === calledItem.id ? calledItem : q
      ),
    }));

    return calledItem;
  },

  startCharging: (queueItemId: string) => {
    const { queue, piles } = get();
    const item = queue.find(q => q.id === queueItemId);

    if (!item || item.status !== 'called' || !item.pileId) return false;

    const pile = piles.find(p => p.id === item.pileId);
    if (!pile || pile.status !== 'idle') return false;

    const now = Date.now();

    set(state => ({
      queue: state.queue.map(q =>
        q.id === queueItemId ? { ...q, status: 'charging' } : q
      ),
      piles: state.piles.map(p =>
        p.id === item.pileId
          ? {
              ...p,
              status: 'charging',
              currentUserId: item.userId,
              currentUserName: item.userName,
              startTime: now,
            }
          : p
      ),
    }));

    return true;
  },

  endCharging: (pileId: string) => {
    const { piles, billingRule, invoices, queue } = get();
    const pile = piles.find(p => p.id === pileId);

    if (!pile || pile.status !== 'charging' || !pile.startTime || !pile.currentUserId) {
      return null;
    }

    const endTime = Date.now();
    const durationMinutes = (endTime - pile.startTime) / 1000 / 60;

    const record: ChargingRecord = {
      id: `record-${Date.now()}`,
      userId: pile.currentUserId,
      userName: pile.currentUserName ?? '',
      pileId: pile.id,
      pileName: pile.name,
      groupId: pile.groupId,
      startTime: pile.startTime,
      endTime,
      durationMinutes,
      kwh: durationMinutes * (pile.power ?? 7) / 60,
    };

    const invoice = createInvoice(record, billingRule);

    set(state => ({
      piles: state.piles.map(p =>
        p.id === pileId
          ? { ...p, status: 'idle', currentUserId: undefined, currentUserName: undefined, startTime: undefined }
          : p
      ),
      queue: state.queue.map(q =>
        q.userId === pile.currentUserId && q.status === 'charging'
          ? { ...q, status: 'completed' }
          : q
      ),
      records: [...state.records, record],
      invoices: [invoice, ...state.invoices],
    }));

    return invoice;
  },

  transferQueueItem: (itemId: string, toGroupId: string) => {
    const { queue, groups, piles } = get();
    const item = queue.find(q => q.id === itemId);

    if (!item || item.status !== 'queuing') return false;
    if (!canTransferToGroup(item.groupId, toGroupId, groups, piles, queue)) {
      return false;
    }

    set(state => ({
      queue: state.queue.map(q =>
        q.id === itemId ? { ...q, groupId: toGroupId } : q
      ),
    }));

    return true;
  },

  updateBillingRule: (rule: Partial<BillingRule>) => {
    set(state => ({
      billingRule: { ...state.billingRule, ...rule },
    }));
  },

  setCurrentUser: (userId: string | null, userName: string | null) => {
    set({ currentUserId: userId, currentUserName: userName });
  },

  setIsAdmin: (isAdmin: boolean) => {
    set({ isAdmin });
  },

  getQueueItem: (userId: string) => {
    const { queue } = get();
    return queue.find(q => q.userId === userId && q.status !== 'completed' && q.status !== 'cancelled') || null;
  },

  cancelQueue: (itemId: string) => {
    const { queue } = get();
    const item = queue.find(q => q.id === itemId);

    if (!item || item.status !== 'queuing') return false;

    set(state => ({
      queue: state.queue.map(q =>
        q.id === itemId ? { ...q, status: 'cancelled' } : q
      ),
    }));

    return true;
  },
}));
