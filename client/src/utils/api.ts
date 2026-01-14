const API_URL = '/api';

export async function fetchWithAuth(endpoint: string, options: RequestInit = {}) {
  const token = localStorage.getItem('token');

  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    ...options.headers,
  };

  if (token) {
    (headers as Record<string, string>)['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers,
  });

  return response;
}

export async function getIndustries(): Promise<string[]> {
  const response = await fetch(`${API_URL}/nominations/industries`);
  return response.json();
}

export async function getFunctions(): Promise<string[]> {
  const response = await fetch(`${API_URL}/nominations/functions`);
  return response.json();
}
