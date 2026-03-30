import offlineReducer, {
  setIsOnline,
  enqueue,
  dequeue,
  incrementRetry,
  moveToDeadLetter,
  clearDeadLetters,
} from '../../src/store/slices/offlineSlice';
import { OfflineAction } from '../../src/types/api.types';

const makeAction = (id: string): OfflineAction => ({
  id,
  type: 'START_TASK',
  payload: { task_id: 'task-001' },
  endpoint: '/tasks/task-001/start',
  method: 'POST',
  timestamp: Date.now(),
  retryCount: 0,
});

const initialState = { isOnline: true, queue: [], deadLetters: [] };

describe('offlineSlice', () => {
  it('returns initial state', () => {
    expect(offlineReducer(undefined, { type: '@@INIT' })).toEqual(initialState);
  });

  it('setIsOnline updates connectivity flag', () => {
    const result = offlineReducer(initialState, setIsOnline(false));
    expect(result.isOnline).toBe(false);
  });

  it('enqueue adds action to queue', () => {
    const action = makeAction('a1');
    const result = offlineReducer(initialState, enqueue(action));
    expect(result.queue).toHaveLength(1);
    expect(result.queue[0].id).toBe('a1');
  });

  it('enqueue ignores duplicate IDs', () => {
    const action = makeAction('a1');
    const state = offlineReducer(initialState, enqueue(action));
    const result = offlineReducer(state, enqueue(action));
    expect(result.queue).toHaveLength(1);
  });

  it('dequeue removes action by id', () => {
    const state = { ...initialState, queue: [makeAction('a1'), makeAction('a2')] };
    const result = offlineReducer(state, dequeue('a1'));
    expect(result.queue).toHaveLength(1);
    expect(result.queue[0].id).toBe('a2');
  });

  it('incrementRetry increases retryCount', () => {
    const state = { ...initialState, queue: [makeAction('a1')] };
    const result = offlineReducer(state, incrementRetry('a1'));
    expect(result.queue[0].retryCount).toBe(1);
  });

  it('moveToDeadLetter removes from queue and adds to deadLetters', () => {
    const state = { ...initialState, queue: [makeAction('a1')] };
    const result = offlineReducer(state, moveToDeadLetter('a1'));
    expect(result.queue).toHaveLength(0);
    expect(result.deadLetters).toHaveLength(1);
    expect(result.deadLetters[0].id).toBe('a1');
  });

  it('clearDeadLetters empties deadLetters', () => {
    const state = { ...initialState, deadLetters: [makeAction('a1')] };
    const result = offlineReducer(state, clearDeadLetters());
    expect(result.deadLetters).toHaveLength(0);
  });
});
