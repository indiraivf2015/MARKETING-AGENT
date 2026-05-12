// Tiny fetch wrapper. Reads token from Zustand store, redirects to /login on 401.

import { useAuthStore } from "./auth-store";

const API_URL = import.meta.env.VITE_API_URL || "";  // empty → use Vite proxy

export class ApiError extends Error {
  constructor(public status: number, public body: any) {
    super(body?.error || `HTTP ${status}`);
  }
}

async function request<T = any>(path: string, init: RequestInit = {}): Promise<T> {
  const token = useAuthStore.getState().token;
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...((init.headers as Record<string, string>) || {}),
  };
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`${API_URL}${path}`, { ...init, headers });
  const text = await res.text();
  const body = text ? JSON.parse(text) : null;
  if (!res.ok) {
    if (res.status === 401) {
      useAuthStore.getState().logout();
      if (window.location.pathname !== "/login") window.location.href = "/login";
    }
    throw new ApiError(res.status, body);
  }
  return body as T;
}

export const api = {
  // Auth
  login: (email: string, password: string) =>
    request<{ token: string; user: any }>("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    }),
  me: () => request<{ user: any }>("/api/auth/me"),

  // Leads
  listLeads: (params: Record<string, string> = {}) => {
    const qs = new URLSearchParams(params).toString();
    return request<{ leads: any[]; total: number }>(`/api/leads${qs ? `?${qs}` : ""}`);
  },
  createLead: (data: any) =>
    request<{ lead: any }>("/api/leads", { method: "POST", body: JSON.stringify(data) }),
  getLead: (id: string) => request<{ lead: any }>(`/api/leads/${id}`),
  updateLead: (id: string, data: any) =>
    request<{ lead: any }>(`/api/leads/${id}`, { method: "PATCH", body: JSON.stringify(data) }),

  // Calls
  listCalls: (params: Record<string, string> = {}) => {
    const qs = new URLSearchParams(params).toString();
    return request<{ calls: any[] }>(`/api/calls${qs ? `?${qs}` : ""}`);
  },
  triggerCall: (leadId: string, language?: "hi" | "en") =>
    request("/api/calls", { method: "POST", body: JSON.stringify({ leadId, language }) }),
  getCall: (id: string) => request<{ call: any }>(`/api/calls/${id}`),

  // Appointments
  listAppointments: (params: Record<string, string> = {}) => {
    const qs = new URLSearchParams(params).toString();
    return request<{ appointments: any[] }>(`/api/appointments${qs ? `?${qs}` : ""}`);
  },
  createAppointment: (data: any) =>
    request("/api/appointments", { method: "POST", body: JSON.stringify(data) }),
  updateAppointment: (id: string, data: any) =>
    request(`/api/appointments/${id}`, { method: "PATCH", body: JSON.stringify(data) }),

  // Messages
  listMessages: (params: Record<string, string> = {}) => {
    const qs = new URLSearchParams(params).toString();
    return request<{ messages: any[] }>(`/api/messages${qs ? `?${qs}` : ""}`);
  },
  sendMessage: (data: any) =>
    request("/api/messages", { method: "POST", body: JSON.stringify(data) }),

  // Campaigns + research
  listCampaigns: () => request<{ campaigns: any[] }>("/api/campaigns"),
  listResearch: () => request<{ reports: any[] }>("/api/research"),
  runResearch: (body: { query?: string } = {}) =>
    request<{ report: any; dryRun: boolean }>("/api/research/run", {
      method: "POST",
      body: JSON.stringify(body),
    }),
  promoteOpportunity: (opportunityId: string) =>
    request<{ opportunity: any; campaign: any }>(
      `/api/research/opportunities/${encodeURIComponent(opportunityId)}/promote`,
      { method: "POST" },
    ),
};
