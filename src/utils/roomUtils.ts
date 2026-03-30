import { Task } from '@/types/domain.types';
import { RoomType } from '@/types/enums';

// PRD cleaning sequence: COC, COC, RC, COC, COC, GC (repeating)
const SEQUENCE: RoomType[] = [
  RoomType.CheckOut,
  RoomType.CheckOut,
  RoomType.ReadyClean,
  RoomType.CheckOut,
  RoomType.CheckOut,
  RoomType.GeneralClean,
];

/**
 * Sorts tasks following the PRD-defined interleaved FIFO sequence:
 * COC, COC, RC, COC, COC, GC (cycle repeats).
 * Within each type, tasks are ordered by their FIFO priority index.
 */
export function sortTasksByPriority(tasks: Task[]): Task[] {
  // Separate into per-type buckets, each sorted ascending by priority
  const buckets: Record<RoomType, Task[]> = {
    [RoomType.CheckOut]: [],
    [RoomType.ReadyClean]: [],
    [RoomType.GeneralClean]: [],
  };

  for (const task of tasks) {
    const type = task.room.type as RoomType;
    if (buckets[type]) buckets[type].push(task);
  }
  for (const bucket of Object.values(buckets)) {
    bucket.sort((a, b) => a.priority - b.priority);
  }

  // Interleave by cycling through SEQUENCE; skip positions whose bucket is empty
  const result: Task[] = [];
  let cyclePos = 0;

  while (true) {
    const anyLeft = Object.values(buckets).some(b => b.length > 0);
    if (!anyLeft) break;

    const type = SEQUENCE[cyclePos % SEQUENCE.length];
    cyclePos++;

    const bucket = buckets[type];
    if (bucket.length > 0) {
      result.push(bucket.shift()!);
    }
  }

  return result;
}

export function getRoomTypeLabel(type: RoomType): string {
  switch (type) {
    case RoomType.CheckOut:  return 'Check-Out Clean';
    case RoomType.ReadyClean: return 'Ready Clean';
    case RoomType.GeneralClean: return 'General Clean';
    default: return type;
  }
}

export function getRoomTypeConfig(type: RoomType): {
  label: string;
  shortLabel: string;
  color: string;
  bgColor: string;
} {
  switch (type) {
    case RoomType.CheckOut:
      return { label: 'Check-Out Clean', shortLabel: 'COC', color: '#3B82F6', bgColor: '#EFF6FF' };
    case RoomType.ReadyClean:
      return { label: 'Ready Clean', shortLabel: 'RC', color: '#F59E0B', bgColor: '#FFFBEB' };
    case RoomType.GeneralClean:
    default:
      return { label: 'General Clean', shortLabel: 'GC', color: '#10B981', bgColor: '#ECFDF5' };
  }
}
