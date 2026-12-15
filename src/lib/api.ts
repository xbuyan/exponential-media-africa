const configuredApiBaseUrl = import.meta.env.VITE_API_BASE_URL?.trim() ?? '';

const API_BASE_URL = configuredApiBaseUrl.replace(/\/+$/, '');

export function apiUrl(path: string): string {
  if (!path.startsWith('/') || path.startsWith('//')) {
    throw new Error('API paths must be absolute paths on the configured API host.');
  }

  return `${API_BASE_URL}${path}`;
}
