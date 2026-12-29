export const metadata = {
  title: "Política de Devoluciones y Reembolsos — KIU CLIP",
  description: "Política de devoluciones, cancelaciones y reembolsos de KIU CLIP",
};

export default function DevolucionesPage() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center p-6 bg-white text-black">
      <article className="max-w-2xl w-full space-y-6">
        <h1 className="text-2xl font-bold text-center">
          Política de Devoluciones y Reembolsos — KIU CLIP
        </h1>

        <p className="text-sm">
          Esta política describe cómo funcionan las cancelaciones, devoluciones y reembolsos de las suscripciones
          de <strong>KIU CLIP</strong>.
        </p>

        <section>
          <h2 className="text-lg font-semibold mt-4">1. Planes y precios</h2>
          <ul className="list-disc list-inside text-sm space-y-1">
            <li><strong>Kiu</strong> — $7/mes, hasta 3 capturas, publicación directa.</li>
            <li><strong>Kiu Pro</strong> — $20/mes, hasta 6 capturas, calendario y programación de publicaciones.</li>
          </ul>
          <p className="text-sm">
            Las suscripciones pueden ser mensuales o anuales (con un 10 % de descuento en el plan anual).
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold mt-4">2. Prueba gratuita</h2>
          <p className="text-sm">
            Los nuevos usuarios disponen de una prueba gratuita de 24 horas tras el registro. Al finalizar la
            prueba, se requiere una suscripción activa para seguir usando el servicio.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold mt-4">3. Renovación automática</h2>
          <p className="text-sm">
            Las suscripciones se renuevan automáticamente al final de cada período (mensual o anual) mediante
            PayPal. Se te notificará antes de cada renovación cuando sea posible.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold mt-4">4. Cancelación</h2>
          <p className="text-sm">
            Puedes cancelar tu suscripción en cualquier momento desde la sección &quot;Plan y suscripción&quot; de la
            aplicación. La cancelación entra en efecto al finalizar el período de pago ya abonado. No se
            reembolsan porciones no utilizadas del período actual.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold mt-4">5. Reembolsos</h2>
          <p className="text-sm">
            Por regla general, los pagos de suscripción no son reembolsables. No obstante, se evaluarán casos
            excepcionales, como:
          </p>
          <ul className="list-disc list-inside text-sm space-y-1">
            <li>Cobros duplicados por error del sistema.</li>
            <li>Cobros tras una cancelación ya procesada.</li>
            <li>Imposibilidad técnica comprobada de usar el servicio por causas imputables a KIU CLIP.</li>
          </ul>
          <p className="text-sm">
            Para solicitar un reembolso, contacta al soporte de KIU CLIP con los detalles del pago (fecha, monto,
            ID de transacción de PayPal y correo de la cuenta). Cada solicitud se evalúa de forma individual.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold mt-4">6. Cambios de plan</h2>
          <p className="text-sm">
            Puedes cambiar de plan en cualquier momento. El cambio de plan se aplica al finalizar el período
            actual, salvo que se indique lo contrario en la aplicación. No se generan reembolsos por cambios de
            plan a un nivel inferior durante un período ya pagado.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold mt-4">7. Suspensión o terminación de cuenta</h2>
          <p className="text-sm">
            Si tu cuenta es suspendida o terminada por infracción de los Términos de Uso, no habrá derecho a
            reembolso por el tiempo restante de la suscripción.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold mt-4">8. Contacto</h2>
          <p className="text-sm">
            Para dudas sobre esta política, cancelaciones o reembolsos, contacta al soporte de KIU CLIP a través
            de los canales disponibles en la aplicación.
          </p>
        </section>

        <p className="text-xs text-gray-500 mt-8">
          Última actualización: diciembre 2026
        </p>
      </article>
    </main>
  );
}
