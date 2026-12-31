"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import {
  entitlementFromUser,
  PLAN_INFO,
  priceFor,
  type Billing,
  type Plan,
} from "@/lib/account";

export default function PaywallPage() {
  const router = useRouter();
  const [plan, setPlan] = useState<Plan>("kiu");
  const [billing, setBilling] = useState<Billing>("monthly");
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let active = true;
    (async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) {
        router.replace("/login?next=/paywall");
        return;
      }
      if (!active) return;
      const ent = entitlementFromUser(user);
      setPlan(ent.plan);
      setBilling(ent.billing);

      const params = new URLSearchParams(window.location.search);
      if (params.get("subscription") === "canceled") {
        setError("Cancelaste la suscripción en PayPal. Puedes intentarlo de nuevo.");
      } else if (params.get("error") === "subscription-pending") {
        setStatus("Tu suscripción quedó pendiente de confirmación. Si ya pagaste, espera unos segundos y recarga.");
      } else if (params.get("error")) {
        setError("No se pudo completar la suscripción. Intenta de nuevo.");
      }
    })();
    return () => {
      active = false;
    };
  }, [router]);

  const subscribe = async () => {
    setError("");
    if (!acceptedTerms) {
      setError("Debes aceptar los Términos de Uso y la Política de Privacidad antes de suscribirte.");
      return;
    }
    setStatus("Preparando tu suscripción en PayPal...");
    setLoading(true);
    try {
      const csrf = document.cookie.match(/(?:^|;\s*)kiu_csrf_v2=([^;]+)/)?.[1];
      const res = await fetch("/api/paypal/create-subscription", {
        method: "POST",
        headers: { "Content-Type": "application/json", ...(csrf ? { "X-CSRF-TOKEN": decodeURIComponent(csrf) } : {}) },
        body: JSON.stringify({ plan, billing }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data?.approveUrl) {
        setStatus("");
        setError(data?.error || "No se pudo iniciar la suscripción");
        return;
      }
      window.location.href = data.approveUrl as string;
    } catch {
      setStatus("");
      setError("No se pudo conectar con el servidor. Intenta de nuevo.");
    } finally {
      setLoading(false);
    }
  };

  const price = priceFor(plan, billing);
  const planName = PLAN_INFO[plan].name;

  return (
    <main className="min-h-screen flex items-center justify-center px-6 py-10">
      <div className="glass rounded-2xl p-8 max-w-md w-full space-y-5">
        <div className="flex items-center justify-between">
          <img src="/img/logo.png" alt="KIU CLIP" className="h-10 w-auto object-contain" />
          <a href="/api/auth/signout" className="text-sm text-purple-200/70 hover:underline">
            Salir
          </a>
        </div>

        <div className="text-center space-y-2">
          <h1 className="text-2xl font-bold">Tu prueba gratis de 24 h terminó</h1>
          <p className="text-sm text-purple-200/80">
            Elige tu plan y suscríbete con PayPal. Renovación automática mensual o anual; puedes cancelar cuando quieras.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3">
          {(["kiu", "kiu_pro"] as Plan[]).map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => setPlan(p)}
              className={`rounded-xl border px-4 py-3 text-left transition ${
                plan === p
                  ? "border-fuchsia-400/70 bg-fuchsia-500/15"
                  : "border-white/20 bg-white/5 hover:bg-white/10"
              }`}
            >
              <span className="font-semibold block">{PLAN_INFO[p].name}</span>
              <span className="text-xs text-purple-200/80">
                ${PLAN_INFO[p].monthly}/mes
              </span>
            </button>
          ))}
        </div>

        <div className="grid grid-cols-2 gap-3">
          {(["monthly", "annual"] as Billing[]).map((b) => (
            <button
              key={b}
              type="button"
              onClick={() => setBilling(b)}
              className={`rounded-xl border px-4 py-3 text-left transition ${
                billing === b
                  ? "border-fuchsia-400/70 bg-fuchsia-500/15"
                  : "border-white/20 bg-white/5 hover:bg-white/10"
              }`}
            >
              <span className="font-semibold block">
                {b === "annual" ? "Anual" : "Mensual"}
              </span>
              <span className="text-xs text-purple-200/80">
                ${priceFor(plan, b).toFixed(2)}
                {b === "annual" ? " /año (10% dto.)" : " /mes"}
              </span>
            </button>
          ))}
        </div>

        <div className="rounded-xl border border-white/20 bg-white/5 px-4 py-3 text-sm flex items-center justify-between">
          <span>{planName}</span>
          <span className="font-semibold">
            ${price.toFixed(2)} / {billing === "annual" ? "año" : "mes"}
          </span>
        </div>

        <div className="flex items-start gap-2 text-xs text-purple-200/70 leading-relaxed">
          <input
            type="checkbox"
            id="accept-terms"
            checked={acceptedTerms}
            onChange={(e) => setAcceptedTerms(e.target.checked)}
            className="mt-1 rounded border-white/30 bg-white/5"
          />
          <label htmlFor="accept-terms" className="cursor-pointer select-none">
            Acepto los <a href="/terminos" className="text-fuchsia-300 underline underline-offset-2 hover:text-fuchsia-200">Términos de Uso</a>, la <a href="/privacidad" className="text-fuchsia-300 underline underline-offset-2 hover:text-fuchsia-200">Política de Privacidad</a> y la <a href="/devoluciones" className="text-fuchsia-300 underline underline-offset-2 hover:text-fuchsia-200">Política de Devoluciones y Reembolsos</a>.
          </label>
        </div>

        <button
          type="button"
          onClick={subscribe}
          disabled={loading || !acceptedTerms}
          className={`w-full rounded-xl font-semibold py-3 transition disabled:opacity-60 ${
            acceptedTerms
              ? "bg-[#ffc439] text-black hover:brightness-105"
              : "border border-white/20 bg-white/5 text-purple-200/60"
          }`}
        >
          {loading ? "Redirigiendo a PayPal..." : "Suscribirse con PayPal"}
        </button>

        {status && <p className="text-sm text-emerald-300 text-center">{status}</p>}
        {error && <p className="text-sm text-red-400 text-center">{error}</p>}

        <p className="text-xs text-center text-purple-200/60">
          Pago y renovación procesados por PayPal. Tu acceso se activa al confirmarse la suscripción.
        </p>
      </div>
    </main>
  );
}
