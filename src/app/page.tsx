"use client";
import { useState, useEffect, useRef } from "react";
import type { PointerEvent as ReactPointerEvent } from "react";
import { useRouter } from "next/navigation";

function Toggle({ on, setOn }: { on: boolean; setOn: (v: boolean) => void }) {
  return (
    <button onClick={() => setOn(!on)} className={`relative w-12 h-6 rounded-full transition ${on ? "bg-fuchsia-500" : "bg-white/20"}`} aria-label="Anual">
      <span className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white transition ${on ? "translate-x-6" : ""}`} />
    </button>
  );
}

function PlanCard({ name, monthly, features, accent, onChoose, ctaLabel }: { name: string; monthly: number; features: string[]; accent: string; onChoose: (billing: "monthly" | "annual") => void; ctaLabel?: string }) {
  const [annual, setAnnual] = useState(false);
  const annualTotal = monthly * 12 * 0.9;
  const savings = monthly * 12 * 0.1;
  return (
    <div className="glass rounded-2xl p-8 text-left relative">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-semibold">{name}</h2>
        <div className="flex items-center gap-2 text-xs text-purple-900/80 dark:text-purple-100/80">
          <span>Mensual</span>
          <Toggle on={annual} setOn={setAnnual} />
          <span>Anual</span>
        </div>
      </div>
      <p className="text-3xl font-bold mt-2">
        {annual ? `$${annualTotal.toFixed(2)}` : `$${monthly}`}
        <span className="text-base font-normal">{annual ? "/año" : "/mes"}</span>
      </p>
      {annual && <p className="text-sm text-emerald-300 mt-1">Ahorras ${savings.toFixed(2)} (10%)</p>}
      {!annual && monthly === 7 && <p className="text-sm text-purple-900/70 dark:text-purple-100/70 mt-1">10% de descuento pagando el año completo</p>}
      <ul className="mt-6 space-y-2 text-sm">
        {features.map((f) => (<li key={f}>• {f}</li>))}
      </ul>
        {ctaLabel ? (
          <button onClick={() => onChoose(annual ? "annual" : "monthly")} className={`mt-8 w-full rounded-xl py-3 font-medium glass ${accent} hover:scale-[1.02] hover:shadow-lg transition-transform`}>
            {ctaLabel}
          </button>
        ) : (
          <button onClick={() => onChoose(annual ? "annual" : "monthly")} className={`mt-8 w-full rounded-xl py-3 font-medium glass ${accent} hover:scale-[1.02] hover:shadow-lg transition-transform`}>
            Iniciar prueba gratis (24 h)
          </button>
        )}
    </div>
  );
}

const SHOTS = [
  { src: "/img/screens/inicio.png", title: "Panel de inicio", caption: "Captura tus directos desde YouTube, Facebook, Kick y Twitch en un solo lugar." },
  { src: "/img/screens/en-directo.png", title: "En directo", caption: "Captura tu transmisión en tiempo real desde su enlace público." },
  { src: "/img/screens/clips.png", title: "Clips", caption: "Momentos detectados y listos para editar y publicar." },
  { src: "/img/screens/mi-marca.png", title: "Mi marca", caption: "Logo, subtítulos y estilo aplicados automáticamente." },
];

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

const circularOffset = (i: number, pos: number, total: number) => {
  let v = (((i - pos) % total) + total) % total;
  if (v > total / 2) v -= total;
  return v;
};

function ShowcaseAccordion() {
  const [pos, setPos] = useState(Math.floor(SHOTS.length / 2));
  const [dragging, setDragging] = useState(false);
  const startX = useRef(0);
  const startPos = useRef(0);
  const moved = useRef(0);
  const total = SHOTS.length;
  const STEP = 30;
  const active = ((Math.round(pos) % total) + total) % total;

  useEffect(() => {
    if (dragging) return;
    const id = setInterval(() => setPos((p) => (p + 1) % total), 3200);
    return () => clearInterval(id);
  }, [dragging, total]);

  const onPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    startX.current = e.clientX;
    startPos.current = pos;
    moved.current = 0;
    setDragging(true);
  };

  const onPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!dragging) return;
    const dx = e.clientX - startX.current;
    moved.current = Math.max(moved.current, Math.abs(dx));
    const step = (e.currentTarget.clientWidth || 1) * (STEP / 100);
    setPos(clamp(startPos.current - dx / step, 0, total - 1));
  };

  const endDrag = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!dragging) return;
    setDragging(false);
    setPos((p) => Math.round(clamp(p, 0, total - 1)));
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
  };

  return (
    <div className="mt-14">
      <div
        className="relative h-52 sm:h-64 md:h-72 overflow-hidden touch-pan-y select-none cursor-grab active:cursor-grabbing [perspective:1200px] [container-type:inline-size]"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
      >
        {SHOTS.map((shot, i) => {
          const offset = circularOffset(i, pos, total);
          const distance = Math.abs(offset);
          const scale = Math.max(0.62, 1 - distance * 0.16);
          const opacity = distance > 1.5 ? 0 : Math.max(0.35, 1 - distance * 0.35);
          const zIndex = 50 - Math.round(distance * 10);
          return (
            <button
              key={shot.src}
              type="button"
              onClick={() => {
                if (moved.current <= 6) setPos(i);
              }}
              aria-label={`Ver ${shot.title}`}
              aria-pressed={i === active}
              className={`absolute left-1/2 top-1/2 h-[90%] w-[56cqw] max-w-[540px] overflow-hidden rounded-xl ring-1 md:rounded-2xl shadow-2xl shadow-black/40 will-change-transform ${
                i === active ? "ring-fuchsia-400/50" : "ring-white/10"
              }`}
              style={{
                zIndex,
                opacity,
                transform: `translate(-50%, -50%) translateX(${offset * STEP}cqw) rotateY(${-offset * 6}deg) scale(${scale})`,
                transition: dragging
                  ? "opacity 0.4s ease"
                  : "transform 0.6s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.5s ease",
              }}
            >
              <img
                src={shot.src}
                alt={shot.title}
                draggable={false}
                className="h-full w-full object-cover"
              />
              <span className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent" />
              <span
                className={`pointer-events-none absolute inset-x-0 bottom-0 p-3 text-left transition-opacity duration-300 md:p-4 ${
                  i === active ? "opacity-100" : "opacity-0"
                }`}
              >
                <span className="block text-sm font-semibold text-white md:text-base">{shot.title}</span>
                <span className="mt-0.5 hidden text-xs text-white/75 md:block">{shot.caption}</span>
              </span>
            </button>
          );
        })}
      </div>
      <div className="mt-4 flex items-center justify-center gap-2">
        {SHOTS.map((shot, i) => (
          <button
            key={shot.src}
            type="button"
            onClick={() => setPos(i)}
            aria-label={`Ver ${shot.title}`}
            className={`h-2 rounded-full transition-all duration-300 ${
              i === active ? "w-6 bg-fuchsia-400" : "w-2 bg-white/30 hover:bg-white/60"
            }`}
          />
        ))}
      </div>
      <p className="mt-3 text-center text-xs text-purple-900/50 dark:text-purple-100/40">Se mueve solo · arrastra para explorar</p>
    </div>
  );
}

export default function Home() {
  const [dark, setDark] = useState(true);
  const router = useRouter();
  const goRegister = (plan: "kiu" | "kiu_pro", billing: "monthly" | "annual") => {
    router.push(`/login?mode=register&plan=${plan}&billing=${billing}`);
  };
  const goToSection = (id: string) => {
    const el = document.getElementById(id);
    if (!el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const top = el.getBoundingClientRect().top + window.scrollY - 24;
    window.scrollTo({ top, behavior: reduce ? "auto" : "smooth" });
    window.history.replaceState(null, "", `#${id}`);
    if (!reduce && typeof el.animate === "function") {
      el.animate(
        [
          { boxShadow: "0 0 0 0 rgba(217,70,239,0)" },
          { boxShadow: "0 0 0 6px rgba(217,70,239,0.35)" },
          { boxShadow: "0 0 0 0 rgba(217,70,239,0)" },
        ],
        { duration: 1500, easing: "cubic-bezier(0.22, 1, 0.36, 1)" }
      );
    }
  };
  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
    document.body.style.background = dark
      ? "radial-gradient(1200px 600px at 50% -10%, #5b21b6 0%, #1e0a3c 35%, #0b0614 70%)"
      : "radial-gradient(1200px 600px at 50% -10%, #c4b5fd 0%, #ede9fe 35%, #f5f3ff 70%)";
    document.body.style.color = dark ? "#f5f3ff" : "#1e0a3c";
  }, [dark]);

  return (
    <main className="min-h-screen px-6 py-16 relative">
      <nav className="absolute top-6 left-6 right-6 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <img src="/img/logo.png" alt="KIU CLIP" className="h-10 w-auto" />
          <span className="text-xl font-bold bg-gradient-to-r from-purple-700 to-fuchsia-600 dark:from-purple-300 dark:to-fuchsia-200 bg-clip-text text-transparent">KIU CLIP</span>
        </div>
        <div className="flex items-center gap-3">
          <button type="button" onClick={() => goToSection("como-funciona")} className="glass rounded-xl px-4 py-2 text-sm font-medium hover:bg-white/10 transition">Cómo funciona</button>
          <button onClick={() => setDark(!dark)} className="glass rounded-xl px-4 py-2 text-sm font-medium hover:bg-white/10 transition">{dark ? "☀ Claro" : "🌙 Oscuro"}</button>
          <button onClick={() => router.push("/login")} className="glass rounded-xl px-5 py-2 text-sm font-medium hover:bg-white/10 transition">Iniciar Sesión</button>
        </div>
      </nav>

      <section className="mx-auto max-w-5xl text-center mt-16">
        <h1 className="text-5xl md:text-6xl font-bold tracking-tight bg-gradient-to-r from-purple-700 via-fuchsia-600 to-slate-700 dark:from-purple-300 dark:via-fuchsia-200 dark:to-slate-200 bg-clip-text text-transparent">
          Convierte horas en clips virales
        </h1>
        <p className="mt-4 text-lg text-purple-900/80 dark:text-purple-100/80">KIU CLIP analiza tus transmisiones y genera clips listos para publicar.</p>

        <div className="mt-12 grid md:grid-cols-2 gap-6">
          <PlanCard name="Kiu" monthly={7} accent="bg-purple-500/80 hover:bg-purple-500" onChoose={(billing) => goRegister("kiu", billing)}
            features={["CLIP completo: captura, análisis, detección y generación","Hasta 3 capturas simultáneas","Editor y revisión editorial","Distribución y calendario editorial","Almacenamiento prudente para el plan","Sin tokens ni cobro por clip"]} />
          <PlanCard name="Kiu Pro" monthly={20} accent="bg-fuchsia-500/80 hover:bg-fuchsia-500" ctaLabel="Obtener Pro" onChoose={(billing) => goRegister("kiu_pro", billing)}
            features={["Todo lo de Kiu","Hasta 6 capturas simultáneas","Editor y revisión editorial avanzada","Distribución y calendario editorial","Mayor capacidad de producción","Sin tokens ni cobro por clip"]} />
        </div>

        <ShowcaseAccordion />

        <section id="como-funciona" className="mt-20 scroll-mt-24 rounded-3xl text-left">
          <h2 className="text-3xl font-bold text-center">Cómo funciona</h2>
          <div className="mt-8 grid md:grid-cols-2 gap-6">
            <div className="glass rounded-2xl p-6">
              <h3 className="text-xl font-semibold">Kiu — CLIP</h3>
              <p className="text-sm mt-2 text-purple-900/80 dark:text-purple-100/80">Captura la transmisión, analiza audio/video, detecta momentos por puntuación editorial, genera clips editables y los publica en canales conectados. Sin IA externa obligatoria.</p>
              <ul className="mt-4 text-sm space-y-1">
                <li>• Fuentes: 3 simultáneas</li>
                <li>• Editor: recorte, subtítulos, formatos</li>
                <li>• Revisión y aprobación humana</li>
                <li>• Publicación directa</li>
              </ul>
            </div>
            <div className="glass rounded-2xl p-6">
              <h3 className="text-xl font-semibold">Kiu Pro — CLIP</h3>
              <p className="text-sm mt-2 text-purple-900/80 dark:text-purple-100/80">Todo Kiu más: hasta 6 capturas simultáneas, programación en calendario, publicación automática y mayor capacidad de producción.</p>
              <ul className="mt-4 text-sm space-y-1">
                <li>• Fuentes: 6 simultáneas</li>
                <li>• Calendario editorial y estadísticas</li>
                <li>• Programación y auto-publicación</li>
                <li>• Mayor capacidad de producción</li>
              </ul>
            </div>
          </div>
        </section>

        <footer className="mt-20 pt-8 border-t border-purple-900/15 dark:border-white/15 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs text-purple-900/70 dark:text-purple-100/70">
          <a href="/privacy" className="hover:underline">Política de Privacidad</a>
          <a href="/terms" className="hover:underline">Condiciones del Servicio</a>
          <a href="/data-deletion" className="hover:underline">Eliminación de datos</a>
          <a href="/devoluciones" className="hover:underline">Devoluciones y Reembolsos</a>
          <a href="/legal" className="hover:underline">Contrato Legal</a>
          <a href="mailto:kiuclip@outlook.com" className="hover:underline">kiuclip@outlook.com</a>
        </footer>
      </section>
    </main>
  );
}
