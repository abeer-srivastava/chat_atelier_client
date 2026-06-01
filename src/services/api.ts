import axios, { type InternalAxiosRequestConfig, type AxiosResponse } from 'axios';
import type { Session, ChatMessage, Faq, AnalyticsSummary } from '../types';

const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api/v1';

const axiosInstance = axios.create({
  baseURL: BASE_URL,
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
});

/* ---------- Request Interceptor ---------- */
axiosInstance.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const raw = sessionStorage.getItem('chat_session');
    if (raw) {
      try {
        const session: Session = JSON.parse(raw);
        if (session.token) {
          config.headers.Authorization = `Bearer ${session.token}`;
        }
      } catch { /* ignore */ }
    }
    return config;
  },
  (error) => Promise.reject(error),
);

/* ---------- Response Interceptor ---------- */
axiosInstance.interceptors.response.use(
  (response: AxiosResponse) => response,
  (error) => {
    if (error.response?.status === 401) {
      sessionStorage.removeItem('chat_session');
    }
    return Promise.reject(error);
  },
);

/* ============================================================
   API Object — all methods on a single exported object
   ============================================================ */
export const api = {
  async createSession(tenantId: string): Promise<Session> {
    const { data } = await axiosInstance.post<Session>('/sessions', { tenantId });
    return data;
  },

  async getSession(sessionId: string): Promise<Session> {
    const { data } = await axiosInstance.get<Session>(`/sessions/${sessionId}`);
    return data;
  },

  async getMessages(sessionId: string): Promise<ChatMessage[]> {
    const { data } = await axiosInstance.get<ChatMessage[]>(`/sessions/${sessionId}/messages`);
    return data;
  },

  async submitCsat(sessionId: string, score: number): Promise<void> {
    await axiosInstance.post(`/sessions/${sessionId}/csat`, { score });
  },

  async getFaqs(): Promise<Faq[]> {
    const { data } = await axiosInstance.get<Faq[]>('/faqs');
    return data;
  },

  async createFaq(faq: Partial<Faq>): Promise<Faq> {
    const { data } = await axiosInstance.post<Faq>('/faqs', faq);
    return data;
  },

  async updateFaq(id: string, updates: Partial<Faq>): Promise<Faq> {
    const { data } = await axiosInstance.put<Faq>(`/faqs/${id}`, updates);
    return data;
  },

  async deleteFaq(id: string): Promise<void> {
    await axiosInstance.delete(`/faqs/${id}`);
  },

  async getAnalytics(): Promise<AnalyticsSummary> {
    const { data } = await axiosInstance.get<AnalyticsSummary>('/analytics/summary');
    return data;
  },

  async createTenant(name: string): Promise<{ id: string; apiKey: string }> {
    const { data } = await axiosInstance.post<{ id: string; apiKey: string }>('/tenants', { name });
    return data;
  },
};

export default axiosInstance;
