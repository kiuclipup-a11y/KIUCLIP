export const CSRF_HEADER = "x-csrf-token";
export const CSRF_COOKIE = "kiu_csrf";

export function isMutatingMethod(method: string): boolean {
  return method === "POST" || method === "PUT" || method === "PATCH" || method === "DELETE";
}

export function isCsrfExemptApiPath(pathname: string): boolean {
  // Webhooks externos y cron (autenticados por firma/token propio).
  if (pathname === "/api/paypal/webhook") return true;
  if (pathname.startsWith("/api/cron/")) return true;
  // OAuth callback llega por redirect del proveedor (GET).
  if (pathname === "/api/social/callback") return true;
  return false;
}

export function isAuthApiPath(pathname: string): boolean {
  return (
    pathname === "/api/auth/login" ||
    pathname === "/api/auth/signup" ||
    pathname === "/api/auth/signout" ||
    pathname === "/api/auth/callback" ||
    pathname === "/api/auth/register"
  );
}

export function validateCsrfTokens(cookieToken: string | null | undefined, headerToken: string | null | undefined): boolean {
  if (!cookieToken || !headerToken) return false;
  if (cookieToken.length !== headerToken.length) return false;
  let diff = 0;
  for (let i = 0; i < cookieToken.length; i++) {
    diff |= cookieToken.charCodeAt(i) ^ headerToken.charCodeAt(i);
  }
  return diff === 0;
}

export function shouldValidateCsrf(method: string, pathname: string): boolean {
  if (!isMutatingMethod(method)) return false;
  if (!pathname.startsWith("/api/")) return false;
  if (isCsrfExemptApiPath(pathname)) return false;
  if (isAuthApiPath(pathname)) return false;
  return true;
}
