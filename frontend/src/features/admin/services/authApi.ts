import { api } from '../../../services/api';

export const login = async (email: string, password: string): Promise<string> => {
  const response = await api.post<{token: string}>('/auth/login', { email, password });
  return response.data.token;
};
