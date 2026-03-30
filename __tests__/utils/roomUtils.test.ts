import { sortTasksByPriority, getRoomTypeLabel } from '../../src/utils/roomUtils';
import { Task } from '../../src/types/domain.types';
import { RoomStatus, RoomType, TaskStatus } from '../../src/types/enums';

function makeTask(id: string, type: RoomType, priority: number): Task {
  return {
    id,
    roomId: `room-${id}`,
    room: {
      id: `room-${id}`,
      roomNumber: id,
      floor: 1,
      type,
      status: RoomStatus.Dirty,
      branchId: 'branch-001',
    },
    assignedTo: 'user-001',
    status: TaskStatus.Assigned,
    priority,
    branchId: 'branch-001',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
}

describe('roomUtils', () => {
  describe('sortTasksByPriority — PRD sequence COC, COC, RC, COC, COC, GC', () => {
    it('places COC tasks before RC before GC when one of each', () => {
      const tasks = [
        makeTask('gc1', RoomType.GeneralClean, 1),
        makeTask('rc1', RoomType.ReadyClean, 1),
        makeTask('coc1', RoomType.CheckOut, 1),
      ];
      const sorted = sortTasksByPriority(tasks);
      // cycle position 0 = COC, 1 = COC (empty → skip), 2 = RC, then GC at pos 5
      expect(sorted[0].id).toBe('coc1');
      expect(sorted[1].id).toBe('rc1');
      expect(sorted[2].id).toBe('gc1');
    });

    it('interleaves 2 COC + 1 RC + 1 GC following the cycle', () => {
      const tasks = [
        makeTask('coc1', RoomType.CheckOut, 1),
        makeTask('coc2', RoomType.CheckOut, 2),
        makeTask('rc1', RoomType.ReadyClean, 1),
        makeTask('gc1', RoomType.GeneralClean, 1),
      ];
      const sorted = sortTasksByPriority(tasks);
      // Cycle: COC(coc1), COC(coc2), RC(rc1), COC(empty), COC(empty), GC(gc1)
      expect(sorted.map(t => t.id)).toEqual(['coc1', 'coc2', 'rc1', 'gc1']);
    });

    it('within the same type, respects FIFO priority order', () => {
      const tasks = [
        makeTask('coc3', RoomType.CheckOut, 3),
        makeTask('coc1', RoomType.CheckOut, 1),
        makeTask('coc2', RoomType.CheckOut, 2),
      ];
      const sorted = sortTasksByPriority(tasks);
      expect(sorted.map(t => t.id)).toEqual(['coc1', 'coc2', 'coc3']);
    });

    it('handles only RC and GC tasks (no COC)', () => {
      const tasks = [
        makeTask('gc1', RoomType.GeneralClean, 1),
        makeTask('rc1', RoomType.ReadyClean, 1),
        makeTask('rc2', RoomType.ReadyClean, 2),
      ];
      const sorted = sortTasksByPriority(tasks);
      // Cycle skips COC positions (empty), takes RC at pos 2, then GC at pos 5, then RC at pos 2 again
      expect(sorted[0].id).toBe('rc1');
      expect(sorted[1].id).toBe('gc1');
      expect(sorted[2].id).toBe('rc2');
    });

    it('does not mutate the original array', () => {
      const tasks = [makeTask('a', RoomType.GeneralClean, 1)];
      const sorted = sortTasksByPriority(tasks);
      expect(sorted).not.toBe(tasks);
    });
  });

  describe('getRoomTypeLabel', () => {
    it('returns human-readable label for each type', () => {
      expect(getRoomTypeLabel(RoomType.CheckOut)).toBe('Check-Out Clean');
      expect(getRoomTypeLabel(RoomType.ReadyClean)).toBe('Ready Clean');
      expect(getRoomTypeLabel(RoomType.GeneralClean)).toBe('General Clean');
    });
  });
});
