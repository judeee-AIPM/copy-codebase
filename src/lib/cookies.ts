const prefix = 'brydge';

function isBrowser(): boolean {
  return typeof document !== 'undefined';
}
type COOKIENAMES =
  | 'locale'
  | 'access-token'
  | 'refresh-token'
  | 'sidebar-state';

export function getCookie(name: COOKIENAMES): any | null {
  if (!isBrowser()) return null;

  const value = `; ${document.cookie}`;
  const parts = value.split(`; ${prefix}:${name}=`);

  if (parts.length === 2) {
    try {
      const cookieValue = parts.pop()?.split(';').shift();
      return cookieValue ? JSON.parse(cookieValue) : null; // Parse JSON
    } catch (error) {
      console.error('Error parsing cookie:', error);
      return null; // Handle parsing errors gracefully
    }
  }

  return null;
}

export function setCookie(name: COOKIENAMES, value: any, days = 7): void {
  if (!isBrowser()) return null;
  let expires = '';

  if (days) {
    const date = new Date();
    date.setTime(date.getTime() + days * 24 * 60 * 60 * 1000); // Days in milliseconds
    expires = `; expires=${date.toUTCString()}`;
  }

  document.cookie = `${prefix}:${name}=${JSON.stringify(value)}${expires}; path=/`;
}

export function deleteCookie(name: COOKIENAMES): void {
  if (!isBrowser()) return null;
  document.cookie = `${prefix}:${name}=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/`;
}
