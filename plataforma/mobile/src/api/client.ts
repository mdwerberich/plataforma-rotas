import axios from 'axios';
import * as SecureStore from 'expo-secure-store';

// ⚙️ Troque pelo IP da sua máquina quando testar no celular físico
// Ex: 'http://192.168.1.10:8000/api/v1'
// Para emulador Android: 'http://10.0.2.2:8000/api/v1'
// Para web/expo go no mesmo computador: 'http://localhost:8000/api/v1'
export const API_BASE_URL = 'http://192.168.0.198:8000/api/v1';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
});

// Injeta o token JWT em todas as requisições autenticadas
api.interceptors.request.use(async (config) => {
  const token = await SecureStore.getItemAsync('access_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default api;
