"use client";
import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import { useRouter, useSearchParams } from "next/navigation";
import {
  entitlementFromUser,
  isPlan,
  PLAN_INFO,
  type Billing,
  type Plan,
} from "@/lib/account";

function LoginInner() {
  const params = useSearchParams();
  const router = useRouter();

  const planParam = params.get("plan");
  const plan: Plan = isPlan(planParam) ? planParam : "kiu";
  const billing: Billing = params.get("billing") === "annual" ? "annual" : "monthly";
  const nextParam = params.get("next") || "";
  const safeNext = nextParam.startsWith("/") && !nextParam.startsWith("//")
    ? nextParam
    : "/kiuclip.html";

  const [mode, setMode] = useState<"login" | "register" | "forgot" | "reset">(
    params.get("mode") === "register" ? "register" : "login"
  );
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [msg, setMsg] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const hash = window.location.hash || "";
    const wantsReset =
      params.get("mode") === "reset" || hash.includes("type=recovery");
    if (!wantsReset) return;
    supabase.auth.getSession().then(({ data }) => {
      if (data.session) setMode("reset");
    });
  }, [params]);

  const cleanupStaleServiceWorker = async () => {
    try {
      if ("caches" in window) {
        const keys = await caches.keys();
        await Promise.all(
          keys.filter((k) => k !== "kiu-clip-v4").map((k) => caches.delete(k))
        );
      }
      if ("serviceWorker" in navigator) {
        const regs = await navigator.serviceWorker.getRegistrations();
        await Promise.all(
          regs.map(async (reg) => {
            await reg.unregister();
          })
        );
      }
    } catch {
      // No bloquear el inicio de sesión si el navegador restringe caches/SW.
    }
  };

  useEffect(() => {
    void cleanupStaleServiceWorker();
  }, []);

  const navigateAfterAuth = async (target: string) => {
    const pathOnly = target.split("?")[0];
    if (pathOnly.endsWith(".html")) {
      await cleanupStaleServiceWorker();
      window.location.assign(target);
      return;
    }
    router.push(target);
    router.refresh();
  };

  const bindReferralFromCookie = async () => {
    try {
      const match = document.cookie.match(/(?:^|;\s*)kiu_ref_code=([^;]+)/);
      if (!match) return;
      const csrf = document.cookie.match(/(?:^|;\s*)kiu_csrf_v2=([^;]+)/)?.[1];
      await fetch("/api/me/referral/bind", {
        method: "POST",
        headers: { "Content-Type": "application/json", ...(csrf ? { "X-CSRF-TOKEN": decodeURIComponent(csrf) } : {}) },
        body: JSON.stringify({ code: decodeURIComponent(match[1]) }),
      });
    } catch {
      // El referido nunca bloquea el inicio de sesión.
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setMsg("");
    if ((mode === "register" || mode === "reset") && password !== confirm) {
      setError("Las contraseñas no coinciden");
      return;
    }

    setLoading(true);
    try {
      if (mode === "forgot") {
        if (!email) {
          setError("Ingresa tu correo");
          return;
        }
        const { error } = await supabase.auth.resetPasswordForEmail(email, {
          redirectTo: `${window.location.origin}/login?mode=reset`,
        });
        if (error) {
          setError(error.message);
          return;
        }
        setMsg("Te enviamos un enlace para restablecer tu contraseña.");
        return;
      }

      if (mode === "reset") {
        if (password.length < 6) {
          setError("La contraseña debe tener al menos 6 caracteres");
          return;
        }
        const { error } = await supabase.auth.updateUser({ password });
        if (error) {
          setError(error.message);
          return;
        }
        setMsg("Contraseña actualizada. Ya puedes iniciar sesión.");
        setMode("login");
        setPassword("");
        setConfirm("");
        return;
      }

      if (mode === "login") {
        const { data, error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) {
          setError(error.message);
          return;
        }
        const entitlement = entitlementFromUser(data.user);
        await bindReferralFromCookie();
        await navigateAfterAuth(entitlement.entitled ? safeNext : "/paywall");
      } else {
        const res = await fetch("/api/auth/register", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, password, plan, billing }),
        });
        const json = await res.json().catch(() => ({}));
        if (!res.ok) {
          setError(json.error || "No se pudo crear la cuenta");
          return;
        }
        const { data, error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) {
          setError(error.message);
          return;
        }
        const entitlement = entitlementFromUser(data.user);
        await bindReferralFromCookie();
        await navigateAfterAuth(entitlement.entitled ? safeNext : "/paywall");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen flex items-center justify-center px-6">
      <form onSubmit={handleSubmit} className="glass rounded-2xl p-8 max-w-md w-full space-y-4">
        <img src="/img/logo.png" alt="KIU CLIP" className="h-12 w-auto object-contain mx-auto" />
        <h1 className="text-2xl font-bold text-center">
          {mode === "login"
            ? "Iniciar sesión"
            : mode === "register"
              ? "Crear cuenta"
              : mode === "forgot"
                ? "Restablecer contraseña"
                : "Nueva contraseña"}
        </h1>

        {mode === "register" && (
          <div className="rounded-xl border border-fuchsia-400/40 bg-fuchsia-500/10 px-4 py-3 text-sm text-center">
            Plan <span className="font-semibold">{PLAN_INFO[plan].name}</span> · prueba gratis de 24 h
          </div>
        )}

        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Email"
          required
          className="w-full rounded-xl bg-white/10 border border-white/20 px-4 py-3 outline-none"
        />
        {mode !== "forgot" && mode !== "reset" && (
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Contraseña"
            required
            className="w-full rounded-xl bg-white/10 border border-white/20 px-4 py-3 outline-none"
          />
        )}
        {mode === "reset" && (
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Nueva contraseña"
            required
            className="w-full rounded-xl bg-white/10 border border-white/20 px-4 py-3 outline-none"
          />
        )}
        {(mode === "register" || mode === "reset") && (
          <input
            type="password"
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            placeholder="Repetir contraseña"
            required
            className="w-full rounded-xl bg-white/10 border border-white/20 px-4 py-3 outline-none"
          />
        )}
        {error && <p className="text-red-400 text-sm">{error}</p>}
        {msg && <p className="text-green-400 text-sm">{msg}</p>}
        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-xl bg-purple-500/80 hover:bg-purple-500 py-3 font-medium glass disabled:opacity-60"
        >
          {loading
            ? "Un momento..."
            : mode === "login"
              ? "Entrar"
              : mode === "register"
                ? "Crear cuenta y empezar"
                : mode === "forgot"
                  ? "Enviar enlace"
                  : "Guardar contraseña"}
        </button>
        {(mode === "login" || mode === "register") && (
          <p className="text-sm text-center">
            {mode === "login" ? "¿No tienes cuenta?" : "¿Ya tienes cuenta?"}{" "}
            <button
              type="button"
              onClick={() => setMode(mode === "login" ? "register" : "login")}
              className="text-fuchsia-300 hover:underline"
            >
              {mode === "login" ? "Crear cuenta" : "Iniciar sesión"}
            </button>
          </p>
        )}
        {mode === "login" && (
          <p className="text-sm text-center">
            <button
              type="button"
              onClick={() => setMode("forgot")}
              className="text-fuchsia-300 hover:underline"
            >
              ¿Olvidaste tu contraseña?
            </button>
          </p>
        )}
        {(mode === "forgot" || mode === "reset") && (
          <p className="text-sm text-center">
            <button
              type="button"
              onClick={() => setMode("login")}
              className="text-fuchsia-300 hover:underline"
            >
              Volver a iniciar sesión
            </button>
          </p>
        )}
        <p className="text-sm text-center text-purple-200/70">
          <Link href="/" className="hover:underline">
            Volver a los planes
          </Link>
        </p>
      </form>
    </main>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<main className="min-h-screen" />}>
      <LoginInner />
    </Suspense>
  );
}
