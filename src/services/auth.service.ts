import { Config } from '@/constants/config';
import { User, AuthTokens } from '@/types/domain.types';
import { MOCK_CREDENTIALS, MOCK_USERS } from '@/mocks/data/users';
import { apiClient } from '@/api/client';
import { ENDPOINTS } from '@/api/endpoints';

interface LoginResult {
  user: User;
  token: string;
  refreshToken: string;
  expiresAt: number;
}

function makeMockToken(userId: string): AuthTokens {
  return {
    token: `mock-jwt-${userId}-${Date.now()}`,
    refreshToken: `mock-refresh-${userId}`,
    // 8 hours from now
    expiresAt: Math.floor(Date.now() / 1000) + 8 * 3600,
  };
}

async function login(email: string, password: string): Promise<LoginResult> {
  if (Config.USE_MOCK) {
    await new Promise<void>(r => setTimeout(r, 600)); // simulate latency
    const creds = MOCK_CREDENTIALS[email.toLowerCase()];
    if (!creds || creds.password !== password) {
      throw new Error('Invalid email or password');
    }
    const user = MOCK_USERS.find(u => u.id === creds.userId);
    if (!user) throw new Error('User not found');
    const tokens = makeMockToken(user.id);
    return { user, ...tokens };
  }

  const response = await apiClient.post(ENDPOINTS.AUTH.LOGIN, { email, password });
  const dto = response.data;
  const user: User = {
    id: dto.user.id,
    name: dto.user.name,
    email: dto.user.email,
    role: dto.user.role,
    branchId: dto.user.branch_id,
    isActive: dto.user.is_active,
  };
  return {
    user,
    token: dto.token,
    refreshToken: dto.refresh_token,
    expiresAt: dto.expires_at,
  };
}

async function refreshToken(refreshTok: string): Promise<{ token: string; expiresAt: number }> {
  if (Config.USE_MOCK) {
    return {
      token: `mock-jwt-refreshed-${Date.now()}`,
      expiresAt: Math.floor(Date.now() / 1000) + 8 * 3600,
    };
  }
  const response = await apiClient.post(ENDPOINTS.AUTH.REFRESH, { refresh_token: refreshTok });
  return { token: response.data.token, expiresAt: response.data.expires_at };
}

async function logout(): Promise<void> {
  if (Config.USE_MOCK) return;
  await apiClient.post(ENDPOINTS.AUTH.LOGOUT).catch(() => {});
}

export const authService = { login, refreshToken, logout };
