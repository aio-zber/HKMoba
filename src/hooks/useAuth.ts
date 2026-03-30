import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '@/store/rootReducer';
import { AppDispatch } from '@/store';
import { loginThunk, logout } from '@/store/slices/authSlice';

export function useAuth() {
  const dispatch = useDispatch<AppDispatch>();
  const auth = useSelector((state: RootState) => state.auth);

  const login = (email: string, password: string) =>
    dispatch(loginThunk({ email, password }));

  const signOut = () => dispatch(logout());

  return {
    user: auth.user,
    role: auth.role,
    branchId: auth.branchId,
    isAuthenticated: auth.isAuthenticated,
    isLoading: auth.isLoading,
    error: auth.error,
    login,
    signOut,
  };
}
