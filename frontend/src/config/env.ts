declare const __API_BASE_URL__: string | undefined;

export function getApiBaseUrl(): string {
  if (typeof __API_BASE_URL__ !== 'undefined') {
    return __API_BASE_URL__;
  }
  return 'http://localhost:3000/api/v1';
}
