export const metadata = {
  title: "Términos de Uso — KIU CLIP",
  description: "Términos y condiciones de uso de KIU CLIP",
};

export default function TerminosPage() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center p-6 bg-white text-black">
      <article className="max-w-2xl w-full space-y-6">
        <h1 className="text-2xl font-bold text-center">Términos de Uso — KIU CLIP</h1>

        <p className="text-sm">
          Estos términos rigen el uso de la plataforma <strong>KIU CLIP</strong>. Al registrarte o usar el servicio
          aceptas estas condiciones. Si no estás de acuerdo, no uses la plataforma.
        </p>

        <section>
          <h2 className="text-lg font-semibold mt-4">1. Aceptación de los términos</h2>
          <p className="text-sm">
            Al crear una cuenta en KIU CLIP declaras tener al menos 13 años (o la edad mínima exigida por tu país)
            y aceptar estos Términos de Uso, la Política de Privacidad y la Política de Devoluciones y Reembolsos.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold mt-4">2. Descripción del servicio</h2>
          <p className="text-sm">
            KIU CLIP permite crear, editar y publicar clips de video. Ofrece dos planes de suscripción:
          </p>
          <ul className="list-disc list-inside text-sm space-y-1">
            <li><strong>Kiu</strong> — $7/mes, hasta 3 capturas, publicación directa.</li>
            <li><strong>Kiu Pro</strong> — $20/mes, hasta 6 capturas, calendario y programación de publicaciones.</li>
          </ul>
          <p className="text-sm">
            El servicio requiere ffmpeg y yt-dlp instalados en el servidor donde se despliega. KIU CLIP no se
            responsabiliza de la disponibilidad de esas herramientas en entornos de terceros.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold mt-4">3. Cuentas y contraseñas</h2>
          <p className="text-sm">
            Eres responsable de mantener la confidencialidad de tu contraseña y de toda actividad que ocurra bajo
            tu cuenta. Notifica inmediatamente cualquier uso no autorizado.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold mt-4">4. Suscripciones y pagos</h2>
          <p className="text-sm">
            Los pagos se procesan a través de PayPal. Las suscripciones se renuevan automáticamente hasta que
            las canceles. Puedes cancelar en cualquier momento desde la sección &quot;Plan y suscripción&quot; de la
            aplicación. La cancelación entra en efecto al finalizar el período de pago actual.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold mt-4">5. Uso aceptable</h2>
          <p className="text-sm">
            Te comprometes a no usar KIU CLIP para:
          </p>
          <ul className="list-disc list-inside text-sm space-y-1">
            <li>Publicar contenido ilegal, violento, discriminatorio o pornográfico.</li>
            <li>Intentar acceso no autorizado a servidores, bases de datos o cuentas de otros usuarios.</li>
            <li>Realizar ingeniería inversa, descompilación o extracción del código fuente.</li>
            <li>Enviar spam o solicitudes automatizadas que sobrecarguen los servidores.</li>
          </ul>
        </section>

        <section>
          <h2 className="text-lg font-semibold mt-4">6. Limitación de responsabilidad</h2>
          <p className="text-sm">
            KIU CLIP se proporciona &quot;tal cual&quot; sin garantías de ningún tipo. En la medida permitida por la ley,
            KIU CLIP no será responsable de daños indirectos, incidentales o consecuentes derivados del uso o
            la imposibilidad de usar el servicio.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold mt-4">7. Modificaciones y terminación</h2>
          <p className="text-sm">
            KIU CLIP puede modificar estos términos en cualquier momento. Los cambios se notificarán dentro de
            la aplicación. KIU CLIP puede suspender o terminar cuentas que infrinjan estos términos, sin
            previo aviso ni reembolso por períodos no consumidos.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold mt-4">8. Ley aplicable</h2>
          <p className="text-sm">
            Estos términos se rigen por las leyes del país de residencia del operador de la plataforma. Cualquier
            disputa se resolverá en los tribunales competentes de dicha jurisdicción.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold mt-4">9. Contacto</h2>
          <p className="text-sm">
            Para consultas sobre estos términos o soporte, escríbenos a{" "}
            <a href="mailto:kiuclip@outlook.com" className="text-purple-600 underline">
              kiuclip@outlook.com
            </a>
            . Consulta también nuestra{" "}
            <a href="/privacy" className="text-purple-600 underline">
              Política de Privacidad
            </a>{" "}
            y las instrucciones de{" "}
            <a href="/data-deletion" className="text-purple-600 underline">
              Eliminación de datos de usuario
            </a>
            .
          </p>
        </section>

        <p className="text-xs text-gray-500 mt-8">
          Última actualización: diciembre 2026
        </p>
      </article>
    </main>
  );
}
