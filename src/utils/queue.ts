import { QueueItem, ChargingPile } from '@/types';

let queueCounter = 1000;

export function generateQueueNumber(): number {
  queueCounter += 1;
  return queueCounter;
}

export function createQueueItem(
  userId: string,
  userName: string,
  groupId: string
): QueueItem {
  const now = Date.now();
  return {
    id: `queue-${now}-${Math.random().toString(36).substr(2, 9)}`,
    userId,
    userName,
    groupId,
    status: 'queuing',
    queueNumber: generateQueueNumber(),
    createdAt: now,
  };
}

export function getQueuePosition(item: QueueItem, queue: QueueItem[]): number {
  const groupQueue = queue
    .filter(q => q.groupId === item.groupId && q.status === 'queuing')
    .sort((a, b) => a.createdAt - b.createdAt);

  return groupQueue.findIndex(q => q.id === item.id) + 1;
}

export function getGroupQueue(groupId: string, queue: QueueItem[]): QueueItem[] {
  return queue
    .filter(q => q.groupId === groupId && q.status === 'queuing')
    .sort((a, b) => a.createdAt - b.createdAt);
}

export function callNextInQueue(
  groupId: string,
  pile: ChargingPile,
  queue: QueueItem[]
): QueueItem | null {
  const groupQueue = getGroupQueue(groupId, queue);

  if (groupQueue.length === 0) return null;

  const nextItem = groupQueue[0];
  const now = Date.now();

  return {
    ...nextItem,
    status: 'called',
    calledAt: now,
    pileId: pile.id,
    pileName: pile.name,
  };
}

export function getNextItemToCall(
  groupId: string,
  queue: QueueItem[]
): QueueItem | null {
  const groupQueue = getGroupQueue(groupId, queue);
  return groupQueue.length > 0 ? groupQueue[0] : null;
}

export function getWaitTimeEstimate(
  position: number,
  avgChargeMinutes: number = 30
): number {
  return position * avgChargeMinutes;
}

export function formatWaitTime(minutes: number): string {
  if (minutes < 1) return '即将叫号';
  if (minutes < 60) return `约${Math.round(minutes)}分钟`;
  const hours = Math.floor(minutes / 60);
  const mins = Math.round(minutes % 60);
  return mins > 0 ? `约${hours}小时${mins}分钟` : `约${hours}小时`;
}

export function getCalledItems(queue: QueueItem[]): QueueItem[] {
  return queue.filter(q => q.status === 'called');
}
