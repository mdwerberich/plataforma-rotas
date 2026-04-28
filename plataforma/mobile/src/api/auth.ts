import api from './client';
import { LoginResponse, User } from '../types';

export async function login(email: string, password: string): Promise<LoginResponse> {
  // A API usa OAuth2PasswordRequestForm — envia como form-data
  const params = new URLSearchParams();
  params.append('username', email);
  params.append('password', password);

  const response = await api.post<LoginResponse>('/auth/login', params, {
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
  });
  return response.data;
}

export async function getMe(): Promise<User> {
  const response = await api.get<User>('/auth/me');
  return response.data;
}

export async function changePassword(currentPassword: string, newPassword: string): Promise<void> {
  await api.post('/auth/me/change-password', {
    current_password: currentPassword,
    new_password: newPassword,
  });
}
