import authReducer, { logout, clearError, updateToken } from '../../src/store/slices/authSlice';
import { UserRole } from '../../src/types/enums';
import { User } from '../../src/types/domain.types';

const mockUser: User = {
  id: 'user-001',
  name: 'Test RA',
  email: 'ra@hotel.com',
  role: UserRole.RoomAttendant,
  branchId: 'branch-001',
  isActive: true,
};

const initialState = {
  user: null,
  token: null,
  refreshToken: null,
  expiresAt: null,
  role: null,
  branchId: null,
  isAuthenticated: false,
  isLoading: false,
  error: null,
};

describe('authSlice', () => {
  it('returns initial state', () => {
    expect(authReducer(undefined, { type: '@@INIT' })).toEqual(initialState);
  });

  it('logout clears all auth state', () => {
    const loggedInState = {
      ...initialState,
      user: mockUser,
      token: 'some-token',
      refreshToken: 'some-refresh',
      expiresAt: 9999999999,
      role: UserRole.RoomAttendant,
      branchId: 'branch-001',
      isAuthenticated: true,
    };
    const result = authReducer(loggedInState, logout());
    expect(result.isAuthenticated).toBe(false);
    expect(result.token).toBeNull();
    expect(result.user).toBeNull();
    expect(result.role).toBeNull();
  });

  it('clearError resets error to null', () => {
    const stateWithError = { ...initialState, error: 'Invalid password' };
    const result = authReducer(stateWithError, clearError());
    expect(result.error).toBeNull();
  });

  it('updateToken sets new token and expiresAt', () => {
    const state = { ...initialState, token: 'old-token', expiresAt: 1000 };
    const result = authReducer(state, updateToken({ token: 'new-token', expiresAt: 9999 }));
    expect(result.token).toBe('new-token');
    expect(result.expiresAt).toBe(9999);
  });
});
