export const metadata = {
  title: "Política de Privacidad — KIU CLIP",
  description: "Política de privacidad y protección de datos de KIU CLIP",
};

export default function PrivacidadPage() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center p-6 bg-white text-black">
      <article className="max-w-2xl w-full space-y-6">
        <h1 className="text-2xl font-bold text-center">Política de Privacidad — KIU CLIP</h1>

        <p className="text-sm">
          Esta política explica qué datos recogemos, cómo los usamos y con quién los compartemos al usar
          <strong>KIU CLIP</strong>.
        </p>

        <section>
          <h2 className="text-lg font-semibold mt-4">1. Responsable del tratamiento</h2>
          <p className="text-sm">
            El responsable del tratamiento de tus datos es el operador de la plataforma KIU CLIP. Puedes contactar
            en{" "}
            <a href="mailto:kiuclip@outlook.com" className="text-purple-600 underline">
              kiuclip@outlook.com
            </a>{" "}
            o a través de los canales de soporte de la aplicación.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold mt-4">2. Datos que recogemos</h2>
          <p className="text-sm">Recogemos:</p>
          <ul className="list-disc list-inside text-sm space-y-1">
            <li>Correo electrónico y contraseña (cifrada) al registrarte.</li>
            <li>Datos de suscripción: plan, ciclo de facturación, estado de pago y fechas de período.</li>
            <li>Información de uso: vistas visitadas, acciones realizadas dentro de la aplicación.</li>
            <li>Cookies y tokens de sesión para mantener tu sesión iniciada.</li>
            <li>Datos de conexión OAuth si vinculas cuentas de YouTube, TikTok, Instagram o Facebook.</li>
          </ul>
        </section>

        <section>
          <h2 className="text-lg font-semibold mt-4">3. Finalidad del tratamiento</h2>
          <ul className="list-disc list-inside text-sm space-y-1">
            <li>Crear y gestionar tu cuenta de usuario.</li>
            <li>Procesar pagos y suscripciones a través de PayPal.</li>
            <li>Proveer el servicio de creación, edición y publicación de clips.</li>
            <li>Enviar notificaciones relacionadas con tu cuenta o suscripción.</li>
            <li>Prevenir fraudes y asegurar la plataforma.</li>
          </ul>
        </section>

        <section>
          <h2 className="text-lg font-semibold mt-4">4. Base legal</h2>
          <p className="text-sm">
            El tratamiento de tus datos se basa en la ejecución de un contrato (términos de uso), el consentimiento
            del usuario (cuando corresponda) y el interés legítimo del operador para mantener la seguridad del
            servicio.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold mt-4">5. Destinatarios de los datos</h2>
          <ul className="list-disc list-inside text-sm space-y-1">
            <li><strong>Supabase</strong>: autenticación y base de datos de usuarios.</li>
            <li><strong>PayPal</strong>: procesamiento de pagos y suscripciones.</li>
            <li><strong>Proveedores OAuth</strong> (Google, TikTok, Instagram, Facebook): vinculación de cuentas sociales.</li>
          </ul>
          <p className="text-sm">
            No vendemos tus datos personales a terceros.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold mt-4">6. Transferencias internacionales</h2>
          <p className="text-sm">
            Algunos proveedores (Supabase, PayPal, plataformas OAuth) pueden estar ubicados fuera de tu país. Al
            usar KIU CLIP aceptas que tus datos puedan ser transferidos y procesados en otros territorios bajo sus
            propias políticas de privacidad.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold mt-4">7. Tus derechos</h2>
          <p className="text-sm">
            Puedes solicitar en cualquier momento:
          </p>
          <ul className="list-disc list-inside text-sm space-y-1">
            <li>Acceso a tus datos personales.</li>
            <li>Rectificación de datos inexactos.</li>
            <li>Supresión de tu cuenta y datos (derecho al olvido).</li>
            <li>Portabilidad de tus datos.</li>
            <li>Limitación u oposición al tratamiento.</li>
          </ul>
          <p className="text-sm">
            Envía tu solicitud a{" "}
            <a href="mailto:kiuclip@outlook.com" className="text-purple-600 underline">
              kiuclip@outlook.com
            </a>
            . Responderemos en un plazo máximo de 30 días. Para instrucciones paso a paso sobre cómo eliminar tus
            datos (incluidos los vinculados con Facebook o Instagram), visita{" "}
            <a href="/data-deletion" className="text-purple-600 underline">
              Eliminación de datos de usuario
            </a>
            .
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold mt-4">8. Retención de datos</h2>
          <p className="text-sm">
            Conservamos tus datos mientras mantengas una cuenta activa. Tras la eliminación de la cuenta, los
            datos se bloquean durante el tiempo necesario para cumplir obligaciones legales y luego se borran de
            forma segura.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold mt-4">9. Seguridad de los datos</h2>
          <p className="text-sm">
            Utilizamos cifrado en tránsito (HTTPS) y en reposo, cookies seguras (HttpOnly, SameSite), rate limiting
            y protección contra inyecciones. Sin embargo, ninguna transmisión por Internet es 100 % segura.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold mt-4">10. Cambios a esta política</h2>
          <p className="text-sm">
            Podemos actualizar esta política. Los cambios se notifican dentro de la aplicación. Se recomienda
            revisarla periódicamente.
          </p>
        </section>

        <p className="text-xs text-gray-500 mt-8">
          Última actualización: diciembre 2026
        </p>
      </article>
    </main>
  );
}
