import { ChargingGroup, ChargingPile, QueueItem, GroupLoadInfo } from '@/types';

export function calculateGroupLoad(
  group: ChargingGroup,
  piles: ChargingPile[],
  queue: QueueItem[]
): GroupLoadInfo {
  const groupPiles = piles.filter(p => p.groupId === group.id);
  const idlePileCount = groupPiles.filter(p => p.status === 'idle').length;
  const chargingPileCount = groupPiles.filter(p => p.status === 'charging').length;
  const queueLength = queue.filter(
    q => q.groupId === group.id && q.status === 'queuing'
  ).length;

  const totalPiles = groupPiles.filter(p => p.status !== 'maintenance').length;
  const utilization = totalPiles > 0 ? chargingPileCount / totalPiles : 0;

  const queuePressure = queueLength / Math.max(totalPiles, 1);

  const loadScore = utilization * 0.6 + queuePressure * 0.4;

  const avgChargeTime = 30;
  const estimatedWaitTime = queueLength * avgChargeTime / Math.max(totalPiles, 1);

  return {
    groupId: group.id,
    groupName: group.name,
    idlePileCount,
    chargingPileCount,
    queueLength,
    loadScore: Math.round(loadScore * 100) / 100,
    estimatedWaitTime: Math.round(estimatedWaitTime),
  };
}

export function selectOptimalGroup(
  groups: ChargingGroup[],
  piles: ChargingPile[],
  queue: QueueItem[]
): string | null {
  const activeGroups = groups.filter(g => g.status === 'active');
  if (activeGroups.length === 0) return null;

  const loadInfos = activeGroups.map(g => calculateGroupLoad(g, piles, queue));

  loadInfos.sort((a, b) => a.loadScore - b.loadScore);

  return loadInfos[0].groupId;
}

export function canTransferToGroup(
  fromGroupId: string,
  toGroupId: string,
  groups: ChargingGroup[],
  piles: ChargingPile[],
  queue: QueueItem[],
  threshold: number = 0.3
): boolean {
  const fromGroup = groups.find(g => g.id === fromGroupId);
  const toGroup = groups.find(g => g.id === toGroupId);

  if (!fromGroup || !toGroup) return false;
  if (toGroup.status !== 'active') return false;

  const fromLoad = calculateGroupLoad(fromGroup, piles, queue);
  const toLoad = calculateGroupLoad(toGroup, piles, queue);

  return fromLoad.loadScore - toLoad.loadScore > threshold;
}

export function getTransferableItems(
  fromGroupId: string,
  toGroupId: string,
  groups: ChargingGroup[],
  piles: ChargingPile[],
  queue: QueueItem[],
  maxTransfer: number = 3
): QueueItem[] {
  if (!canTransferToGroup(fromGroupId, toGroupId, groups, piles, queue)) {
    return [];
  }

  const queuingItems = queue
    .filter(q => q.groupId === fromGroupId && q.status === 'queuing')
    .sort((a, b) => a.createdAt - b.createdAt);

  return queuingItems.slice(0, maxTransfer);
}

export function getAllGroupLoads(
  groups: ChargingGroup[],
  piles: ChargingPile[],
  queue: QueueItem[]
): GroupLoadInfo[] {
  return groups
    .filter(g => g.status === 'active')
    .map(g => calculateGroupLoad(g, piles, queue))
    .sort((a, b) => a.loadScore - b.loadScore);
}
