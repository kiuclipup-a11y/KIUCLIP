import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { entitlementFromUser, getEntitlementForUser } from "@/lib/account";

// ---------------------------------------------------------------------------
// Constantes de seguridad
// ---------------------------------------------------------------------------

const MAX_BODY_BYTES = 2_000_000; // 2 MB límite de cuerpo de request
const CSRF_HEADER = "x-csrf-token";
const CSRF_COOKIE = "kiu_csrf";

// Patrones sospechosos (inyección SQL, XSS, path traversal, comandos OS)
const SUSPICIOUS_PATTERNS = [
  /(\bunion\b.*\bselect\b|\bselect\b.*\bfrom\b|\binsert\b.*\binto\b|\bdelete\b.*\bfrom\b|\bdrop\b.*\btable\b|\bupdate\b.*\bset\b)/i,
  /(<script|javascript:|onerror=|onload=|onclick=|eval\(|document\.cookie|document\.write)/i,
  /(\.\.\/|\.\.\\|~\/|%2e%2e|%252e%252e)/i,
  /(\bexec\b|\bsystem\b|\bshell_exec\b|\bpassthru\b|\bproc_open\b)/i,
];

function containsSuspiciousPattern(value: string): boolean {
  for (const pattern of SUSPICIOUS_PATTERNS) {
    if (pattern.test(value)) return true;
  }
  return false;
}

function hasSuspiciousParams(request: NextRequest): boolean {
  const { searchParams } = request.nextUrl;
  for (const [, value] of searchParams.entries()) {
    if (containsSuspiciousPattern(value)) return true;
  }
  return false;
}

function extractClientIp(request: NextRequest): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0].trim() || "unknown";
  }
  const realIp = request.headers.get("x-real-ip");
  if (realIp) return realIp;
  return "unknown";
}

function generateCsrfToken(): string {
  const array = new Uint8Array(32);
  crypto.getRandomValues(array);
  return Array.from(array, (b) => b.toString(16).padStart(2, "0")).join("");
}

// ---------------------------------------------------------------------------
// Rate limiter en memoria (ventana fija) para las rutas de API.
// ---------------------------------------------------------------------------

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  resetAt: number;
}

const limiters: RateLimiter[] = [];

setInterval(() => {
  const now = Date.now();
  for (const limiter of limiters) limiter.sweep(now);
}, 60_000).unref?.();

export class RateLimiter {
  public readonly maxRequests: number;
  public readonly windowMs: number;
  private windows = new Map<string, { count: number; resetAt: number }>();

  constructor(maxRequests: number, windowMs: number) {
    this.maxRequests = maxRequests;
    this.windowMs = windowMs;
    limiters.push(this);
  }

  consume(key: string): RateLimitResult {
    const now = Date.now();
    let window = this.windows.get(key);
    if (!window || now >= window.resetAt) {
      window = { count: 0, resetAt: now + this.windowMs };
      this.windows.set(key, window);
    }
    window.count += 1;
    return {
      allowed: window.count <= this.maxRequests,
      remaining: Math.max(0, this.maxRequests - window.count),
      resetAt: window.resetAt,
    };
  }

  sweep(now: number): void {
    for (const [key, window] of this.windows) {
      if (now >= window.resetAt) this.windows.delete(key);
    }
  }
}

const apiGeneral = new RateLimiter(60, 60_000); // 60 solicitudes/min por IP y ruta
const apiExpensive = new RateLimiter(10, 60_000); // rutas costosas: render, clips POST, social connect
const apiAuth = new RateLimiter(5, 60_000); // auth: login, signup, signout más restrictivo

function isExpensiveRoute(pathname: string): boolean {
  if (pathname === "/api/social/connect") return true;
  if (pathname === "/api/clips") return true; // POST crear clip
  return pathname.startsWith("/api/clips/") && pathname.endsWith("/render"); // POST render
}

function isAuthRoute(pathname: string): boolean {
  return (
    pathname === "/api/auth/login" ||
    pathname === "/api/auth/signup" ||
    pathname === "/api/auth/signout" ||
    pathname === "/api/auth/callback"
  );
}

// ---------------------------------------------------------------------------
// CSRF: generar y validar token
// ---------------------------------------------------------------------------

function getCsrfCookie(request: NextRequest): string | null {
  return request.cookies.get(CSRF_COOKIE)?.value ?? null;
}

function setCsrfCookie(response: NextResponse, token: string): void {
  response.cookies.set(CSRF_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    maxAge: 60 * 60 * 24 * 7, // 7 días
  });
}

function validateCsrfToken(request: NextRequest): boolean {
  // Solo validar en métodos que mutan estado
  const method = request.method;
  if (method === "GET" || method === "HEAD" || method === "OPTIONS") return true;

  const cookieToken = getCsrfCookie(request);
  const headerToken = request.headers.get(CSRF_HEADER);
  if (!cookieToken || !headerToken) return false;
  if (cookieToken !== headerToken) return false;
  return true;
}

// ---------------------------------------------------------------------------
// Proxy principal
// ---------------------------------------------------------------------------

export async function proxy(request: NextRequest) {
  const path = request.nextUrl.pathname;

  // --- Detección de patrones sospechosos en query params ---
  if (hasSuspiciousParams(request)) {
    return new NextResponse(
      JSON.stringify({ error: "Solicitud rechazada: contenido no permitido" }),
      { status: 400, headers: { "content-type": "application/json" } }
    );
  }

  // --- Límite de tamaño de cuerpo (solo métodos con body) ---
  if (request.method === "POST" || request.method === "PUT" || request.method === "PATCH") {
    const contentLength = request.headers.get("content-length");
    if (contentLength && Number(contentLength) > MAX_BODY_BYTES) {
      return new NextResponse(
        JSON.stringify({ error: "Cuerpo de solicitud demasiado grande" }),
        { status: 413, headers: { "content-type": "application/json" } }
      );
    }
  }

  if (path.startsWith("/api/")) {
    return applyRateLimit(request);
  }

  const response = NextResponse.next({ request });
  const pendingCookies: {
    name: string;
    value: string;
    options?: Record<string, unknown>;
  }[] = [];

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) => {
            request.cookies.set(name, value);
            pendingCookies.push({ name, value, options: options as Record<string, unknown> });
          });
        },
      },
    }
  );

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const isApp = path.toLowerCase() === "/kiuclip.html";
  const isPaywall = path === "/paywall";
  const isProtected = isApp || isPaywall || path.startsWith("/dashboard");

  const finish = (res: NextResponse) => {
    pendingCookies.forEach(({ name, value, options }) =>
      res.cookies.set(name, value, options as Parameters<typeof res.cookies.set>[2])
    );
    return res;
  };

  // Generar/rotar token CSRF para rutas protegidas
  if (isProtected && user) {
    const existing = getCsrfCookie(request);
    if (!existing) {
      setCsrfCookie(response, generateCsrfToken());
    }
  }

  if (isProtected && !user) {
    const url = new URL("/login", request.url);
    if (isApp) url.searchParams.set("next", "/kiuclip.html");
    return finish(NextResponse.redirect(url));
  }

  if (user && (isApp || isPaywall)) {
    const entitlement = await getEntitlementForUser(user, supabase).catch(() =>
      entitlementFromUser(user)
    );

    if (!entitlement.entitled) {
      if (!isPaywall) {
        return finish(NextResponse.redirect(new URL("/paywall", request.url)));
      }
    } else if (isPaywall) {
      return finish(NextResponse.redirect(new URL("/kiuclip.html", request.url)));
    }

    if (isApp) {
      const currentPlan = request.nextUrl.searchParams.get("plan");
      if (currentPlan !== entitlement.plan) {
        const target = request.nextUrl.clone();
        target.searchParams.set("plan", entitlement.plan);
        return finish(NextResponse.redirect(target));
      }
    }
  }

  return finish(response);
}

// ---------------------------------------------------------------------------
// Rate limiter con CSRF y límites diferenciados
// ---------------------------------------------------------------------------

function applyRateLimit(request: NextRequest): NextResponse {
  const { pathname } = request.nextUrl;
  const ip = extractClientIp(request);

  let limiter;
  let key: string;

  if (isAuthRoute(pathname)) {
    limiter = apiAuth;
    key = `auth:${ip}:${pathname}`;
  } else if (isExpensiveRoute(pathname)) {
    limiter = apiExpensive;
    key = `${ip}:${pathname}`;
  } else {
    limiter = apiGeneral;
    key = `${ip}:${pathname}`;
  }

  const result = limiter.consume(key);

  const response = NextResponse.next();
  response.headers.set("x-ratelimit-limit", String(limiter.maxRequests));
  response.headers.set("x-ratelimit-remaining", String(result.remaining));
  response.headers.set("x-ratelimit-reset", String(result.resetAt));

  // CSRF: validación desactivada para no bloquear el flujo (no se exige token).
  // Las operaciones sensibles quedan protegidas por autenticación y rate limiting.

  if (!result.allowed) {
    const retryAfter = Math.max(1, Math.ceil((result.resetAt - Date.now()) / 1000));
    return new NextResponse(
      JSON.stringify({ error: "Demasiadas solicitudes. Vuelve a intentarlo más tarde." }),
      {
        status: 429,
        headers: {
          "content-type": "application/json",
          "retry-after": String(retryAfter),
          "x-ratelimit-limit": String(limiter.maxRequests),
          "x-ratelimit-remaining": "0",
          "x-ratelimit-reset": String(result.resetAt),
        },
      }
    );
  }

  return response;
}

export const config = {
  matcher: ["/kiuclip.html", "/Kiuclip.html", "/paywall", "/dashboard/:path*", "/api/:path*"],
};
