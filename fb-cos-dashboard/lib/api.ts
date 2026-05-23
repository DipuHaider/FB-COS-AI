const BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

async function req<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE_URL}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || `HTTP ${res.status}`);
  }
  if (res.status === 204) return undefined as T;
  return res.json() as Promise<T>;
}

// Pages
export const api = {
  pages: {
    list: (isActive?: boolean) =>
      req(`/api/pages${isActive !== undefined ? `?is_active=${isActive}` : ''}`),
    get: (id: string) => req(`/api/pages/${id}`),
    create: (body: object) => req('/api/pages', { method: 'POST', body: JSON.stringify(body) }),
    update: (id: string, body: object) => req(`/api/pages/${id}`, { method: 'PATCH', body: JSON.stringify(body) }),
    verifyToken: (id: string) => req(`/api/pages/${id}/verify-token`, { method: 'POST' }),
  },

  content: {
    list: (params: Record<string, string | undefined>) => {
      const qs = Object.entries(params)
        .filter(([, v]) => v !== undefined)
        .map(([k, v]) => `${k}=${encodeURIComponent(v!)}`)
        .join('&');
      return req(`/api/content${qs ? `?${qs}` : ''}`);
    },
    get: (id: string) => req(`/api/content/${id}`),
    update: (id: string, body: object) => req(`/api/content/${id}`, { method: 'PATCH', body: JSON.stringify(body) }),
    delete: (id: string) => req(`/api/content/${id}`, { method: 'DELETE' }),
  },

  ai: {
    nicheResearch: (page_id: string) =>
      req('/api/ai/niche-research', { method: 'POST', body: JSON.stringify({ page_id }) }),
    generatePlan: (page_id: string, start_date: string) =>
      req('/api/ai/generate-plan', { method: 'POST', body: JSON.stringify({ page_id, start_date }) }),
    generateCaption: (content_calendar_id: string) =>
      req('/api/ai/generate-caption', { method: 'POST', body: JSON.stringify({ content_calendar_id }) }),
    generateImagePrompt: (content_calendar_id: string) =>
      req('/api/ai/generate-image-prompt', { method: 'POST', body: JSON.stringify({ content_calendar_id }) }),
  },

  scheduler: {
    post: (id: string, publishNow = false) =>
      req(`/api/scheduler/post/${id}`, { method: 'POST', body: JSON.stringify({ publish_now: publishNow }) }),
  },

  analytics: {
    pull: (page_id: string, days = 7) => req(`/api/analytics/${page_id}?days=${days}`),
    summary: (page_id: string) => req(`/api/analytics/${page_id}/summary`),
  },
};
