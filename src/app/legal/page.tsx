export const metadata = {
  title: "Términos Legales — KIU CLIP",
  description: "Contrato de usuario: Términos de Uso, Privacidad, Devoluciones y Reembolsos",
};

export default function LegalPage() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center p-6 bg-white text-black">
      <article className="max-w-3xl w-full space-y-8 border border-gray-200 rounded-2xl p-8 bg-white shadow-lg">
        <header className="text-center space-y-2">
          <h1 className="text-2xl font-bold">CONTRATO DE USUARIO DE KIU CLIP</h1>
          <p className="text-sm text-gray-600">
            Plataforma de creación, edición y publicación de clips de video
          </p>
          <p className="text-xs text-gray-500">
            Última actualización: diciembre de 2026 · Versión 1.0
          </p>
        </header>

        <p className="text-sm leading-relaxed">
          Este Contrato de Usuario ({" "}          <strong>&quot;el Contrato&quot;</strong>) rige tu acceso y uso de la plataforma
          <strong>KIU CLIP</strong> ({" "}<strong>&quot;el Servicio&quot;</strong>), operada por KIU CLIP ({" "}<strong>&quot;nosotros&quot;</strong>,
          {" "}<strong>&quot;la Plataforma&quot;</strong> o {" "}<strong>&quot;KIU&quot;</strong>). Al registrarte, crear una cuenta, suscribirte
          o usar el Servicio en cualquier forma, aceptas quedar vinculado por este Contrato, incluida la
          <a href="/terminos" className="text-purple-600 underline">Política de Términos de Uso</a>, la{" "}
          <a href="/privacidad" className="text-purple-600 underline">Política de Privacidad</a> y la{" "}
          <a href="/devoluciones" className="text-purple-600 underline">Política de Devoluciones y Reembolsos</a>.
          Si no estás de acuerdo con todos y cada uno de los términos, no accedas ni uses el Servicio.
        </p>

        <section className="space-y-4">
          <h2 className="text-lg font-bold border-b border-gray-100 pb-1">1. Definiciones</h2>
          <ul className="list-disc list-inside text-sm space-y-2 text-gray-700">
            <li>
              <strong>Usuario:</strong> toda persona que se registre o acceda al Servicio.
            </li>
            <li>
              <strong>Cuenta:</strong> credenciales de acceso (correo electrónico y contraseña) asociadas a un Usuario.
            </li>
            <li>
              <strong>Suscripción:</strong> plan de pago recurrente (mensual o anual) que otorga acceso a funciones
              premium del Servicio.
            </li>
            <li>
              <strong>Contenido de Usuario:</strong> todo video, audio, imagen, texto u otro material que subas, crees o
              publiques a través del Servicio.
            </li>
            <li>
              <strong>Kiu:</strong> plan base de $7/mes con hasta 3 capturas y publicación directa.
            </li>
            <li>
              <strong>Kiu Pro:</strong> plan premium de $20/mes con hasta 6 capturas, calendario y programación de
              publicaciones.
            </li>
          </ul>
        </section>

        <section className="space-y-4">
          <h2 className="text-lg font-bold border-b border-gray-100 pb-1">2. Aceptación y Capacidad</h2>
          <p className="text-sm leading-relaxed text-gray-700">
            Debes tener al menos 13 años (o la edad mínima exigida por las leyes de tu país) para crear una cuenta.
            Al marcar la casilla de aceptación en el proceso de suscripción y/o al usar el Servicio, declaras que
            cumple con ese requisito y que acepta este Contrato en su totalidad. Este Contrato constituye un
            acuerdo vinculante entre tú y KIU CLIP.
          </p>
        </section>

        <section className="space-y-4">
          <h2 className="text-lg font-bold border-b border-gray-100 pb-1">3. Descripción del Servicio y Planes</h2>
          <p className="text-sm leading-relaxed text-gray-700">
            KIU CLIP es una plataforma digital para crear, editar y publicar clips de video. El Servicio se ofrece
            bajo los siguientes planes de suscripción:
          </p>
          <table className="w-full text-sm border-collapse border border-gray-200">
            <thead>
              <tr className="bg-gray-50">
                <th className="p-2 border border-gray-200 text-left">Plan</th>
                <th className="p-2 border border-gray-200 text-left">Precio</th>
                <th className="p-2 border border-gray-200 text-left">Capturas</th>
                <th className="p-2 border border-gray-200 text-left">Funcionalidades</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td className="p-2 border border-gray-200 font-semibold">Kiu</td>
                <td className="p-2 border border-gray-200">$7 / mes</td>
                <td className="p-2 border border-gray-200">Hasta 3</td>
                <td className="p-2 border border-gray-200">Publicación directa solamente</td>
              </tr>
              <tr>
                <td className="p-2 border border-gray-200 font-semibold">Kiu Pro</td>
                <td className="p-2 border border-gray-200">$20 / mes</td>
                <td className="p-2 border border-gray-200">Hasta 6</td>
                <td className="p-2 border border-gray-200">Calendario, programación y auto-publicación por carpeta</td>
              </tr>
            </tbody>
          </table>
          <p className="text-sm leading-relaxed text-gray-700 mt-2">
            Las suscripciones pueden ser mensuales o anuales (con un 10 % de descuento en el plan anual). El Servicio
            requiere ffmpeg y yt-dlp instalados en el servidor donde se despliega; KIU CLIP no garantiza la
            disponibilidad de esas herramientas en entornos de terceros.
          </p>
        </section>

        <section className="space-y-4">
          <h2 className="text-lg font-bold border-b border-gray-100 pb-1">4. Prueba Gratuita</h2>
          <p className="text-sm leading-relaxed text-gray-700">
            Los nuevos usuarios disponen de una prueba gratuita de 24 horas tras el registro. Al finalizar la prueba,
            se requiere una suscripción activa de pago para seguir usando el Servicio. KIU CLIP puede modificar o
            retirar la prueba gratuita en cualquier momento sin previo aviso.
          </p>
        </section>

        <section className="space-y-4">
          <h2 className="text-lg font-bold border-b border-gray-100 pb-1">5. Pagos y Renovación Automática</h2>
          <p className="text-sm leading-relaxed text-gray-700">
            Los pagos se procesan a través de PayPal. Al suscribirte, autorizas expresamente a KIU CLIP y a PayPal a
            cobrar la tarifa de tu plan en el ciclo de facturación seleccionado (mensual o anual). La suscripción se
            renueva automáticamente al finalizar cada período hasta que la canceles.
          </p>
          <ul className="list-disc list-inside text-sm space-y-1 text-gray-700">
            <li>Se te notificará antes de cada renovación cuando sea técnicamente posible.</li>
            <li>Eres responsable de mantener actualizada tu información de pago en PayPal.</li>
            <li>Los impuestos aplicables, si los hay, son de tu responsabilidad.</li>
            <li>KIU CLIP no tiene acceso a tus datos financieros completos; estos son gestionados por PayPal.</li>
          </ul>
        </section>

        <section className="space-y-4">
          <h2 className="text-lg font-bold border-b border-gray-100 pb-1">6. Cancelación de Suscripción</h2>
          <p className="text-sm leading-relaxed text-gray-700">
            Puedes cancelar tu suscripción en cualquier momento desde la sección &quot;Plan y suscripción&quot; de la
            aplicación. La cancelación entra en efecto al finalizar el período de pago ya abonado. No se reembolsan
            porciones no utilizadas del período actual. Tras la cancelación, tu cuenta pasará al plan gratuito o
            perderá acceso a las funciones premium según corresponda.
          </p>
        </section>

        <section className="space-y-4">
          <h2 className="text-lg font-bold border-b border-gray-100 pb-1">7. Reembolsos</h2>
          <p className="text-sm leading-relaxed text-gray-700">
            Por regla general, los pagos de suscripción no son reembolsables. Se evaluarán casos excepcionales de
            forma individual, tales como:
          </p>
          <ul className="list-disc list-inside text-sm space-y-1 text-gray-700">
            <li>Cobros duplicados por error del sistema.</li>
            <li>Cobros tras una cancelación ya procesada.</li>
            <li>Imposibilidad técnica comprobada de usar el Servicio por causas imputables a KIU CLIP.</li>
          </ul>
          <p className="text-sm leading-relaxed text-gray-700">
            Para solicitar un reembolso, contacta al soporte con los detalles del pago (fecha, monto, ID de
            transacción de PayPal y correo de la cuenta). Cada solicitud se evalúa de forma individual y la decisión
            de KIU CLIP es final.
          </p>
        </section>

        <section className="space-y-4">
          <h2 className="text-lg font-bold border-b border-gray-100 pb-1">8. Cuentas, Contraseñas y Seguridad</h2>
          <p className="text-sm leading-relaxed text-gray-700">
            Eres responsable de mantener la confidencialidad de tu contraseña y de toda actividad que ocurra bajo tu
            cuenta. Debes notificar inmediatamente cualquier uso no autorizado. KIU CLIP no se hace responsable por
            pérdidas o daños derivados del uso no autorizado de tu cuenta.
          </p>
        </section>

        <section className="space-y-4">
          <h2 className="text-lg font-bold border-b border-gray-100 pb-1">9. Contenido de Usuario y Licencia</h2>
          <p className="text-sm leading-relaxed text-gray-700">
            Tú conservas la titularidad de tu Contenido de Usuario. Al subir o publicar contenido a través del
            Servicio, otorgas a KIU CLIP una licencia no exclusiva, mundial y libre de regalías para almacenar,
            procesar, transcoder y mostrar tu contenido únicamente para el funcionamiento del Servicio.
          </p>
          <p className="text-sm leading-relaxed text-gray-700">
            Te comprometes a no subir contenido que:
          </p>
          <ul className="list-disc list-inside text-sm space-y-1 text-gray-700">
            <li>Sea ilegal, violento, discriminatorio, pornográfico o infrinja derechos de terceros.</li>
            <li>Vulnere derechos de autor, marcas u otros derechos de propiedad intelectual de otros.</li>
            <li>Contenga virus, malware o cualquier código dañino.</li>
            <li>Se utilice para suplantar la identidad de otra persona o entidad.</li>
          </ul>
        </section>

        <section className="space-y-4">
          <h2 className="text-lg font-bold border-b border-gray-100 pb-1">10. Uso Aceptable y Conducta Prohibida</h2>
          <p className="text-sm leading-relaxed text-gray-700">
            Te comprometes a no usar el Servicio para:
          </p>
          <ul className="list-disc list-inside text-sm space-y-1 text-gray-700">
            <li>Realizar ingeniería inversa, descompilación o extracción del código fuente de la Plataforma.</li>
            <li>Intentar acceso no autorizado a servidores, bases de datos o cuentas de otros usuarios.</li>
            <li>Enviar spam o solicitudes automatizadas que sobrecarguen los servidores.</li>
            <li>Publicar contenido ilegal o que infrinja estas condiciones.</li>
          </ul>
          <p className="text-sm leading-relaxed text-gray-700">
            KIU CLIP puede suspender o terminar cuentas que infrinjan estas reglas, sin previo aviso ni reembolso por
            períodos no consumidos.
          </p>
        </section>

        <section className="space-y-4">
          <h2 className="text-lg font-bold border-b border-gray-100 pb-1">11. Propiedad Intelectual</h2>
          <p className="text-sm leading-relaxed text-gray-700">
            Todo el software, diseño, imágenes, textos, logos, marcas y contenido de la Plataforma son propiedad de
            KIU CLIP o de sus licenciantes. Queda prohibida su reproducción, distribución o modificación sin
            autorización previa por escrito.
          </p>
        </section>

        <section className="space-y-4">
          <h2 className="text-lg font-bold border-b border-gray-100 pb-1">12. Limitación de Responsabilidad</h2>
          <p className="text-sm leading-relaxed text-gray-700">
            El Servicio se proporciona &quot;tal cual&quot; y &quot;según disponibilidad&quot;, sin garantías de ningún tipo, expresas o
            implícitas. En la medida permitida por la ley, KIU CLIP no será responsable de:
          </p>
          <ul className="list-disc list-inside text-sm space-y-1 text-gray-700">
            <li>Daños indirectos, incidentales, especiales o consecuentes.</li>
            <li>Pérdida de datos, ganancias, reputación o oportunidades de negocio.</li>
            <li>Interrupciones del servicio, errores, virus o fallos técnicos.</li>
            <li>Acciones de terceros, incluidos proveedores de pago y redes sociales.</li>
          </ul>
          <p className="text-sm leading-relaxed text-gray-700">
            La responsabilidad total acumulada de KIU CLIP no excederá el monto que hayas pagado por el Servicio en
            los tres (3) meses anteriores al reclamo.
          </p>
        </section>

        <section className="space-y-4">
          <h2 className="text-lg font-bold border-b border-gray-100 pb-1">13. Indemnización</h2>
          <p className="text-sm leading-relaxed text-gray-700">
            Aceptas indemnizar y mantener indemne a KIU CLIP, sus directores, empleados y agentes, frente a cualquier
            reclamo, demanda, daño, pérdida o gasto (incluidos honorarios legales) que surjan de tu uso del Servicio,
            tu violación de este Contrato o la infracción de derechos de terceros por tu parte.
          </p>
        </section>

        <section className="space-y-4">
          <h2 className="text-lg font-bold border-b border-gray-100 pb-1">14. Modificaciones al Contrato y al Servicio</h2>
          <p className="text-sm leading-relaxed text-gray-700">
            KIU CLIP puede modificar este Contrato, los planes, los precios o el Servicio en cualquier momento. Los
            cambios se notificarán dentro de la aplicación o por correo electrónico. El uso continuado del Servicio
            tras la notificación de cambios constituye aceptación de los nuevos términos.
          </p>
        </section>

        <section className="space-y-4">
          <h2 className="text-lg font-bold border-b border-gray-100 pb-1">15. Terminación</h2>
          <p className="text-sm leading-relaxed text-gray-700">
            KIU CLIP puede suspender o terminar tu cuenta y el acceso al Servicio en cualquier momento, con o sin
            causa, y sin previo aviso. Tras la terminación, no tendrás derecho a reembolso por el tiempo restante de
            la suscripción.
          </p>
        </section>

        <section className="space-y-4">
          <h2 className="text-lg font-bold border-b border-gray-100 pb-1">16. Ley Aplicable y Jurisdicción</h2>
          <p className="text-sm leading-relaxed text-gray-700">
            Este Contrato se rige por las leyes del país de residencia del operador de la Plataforma. Cualquier disputa
            derivada de este Contrato o del uso del Servicio se resolverá en los tribunales competentes de dicha
            jurisdicción.
          </p>
        </section>

        <section className="space-y-4">
          <h2 className="text-lg font-bold border-b border-gray-100 pb-1">17. Contacto y Soporte</h2>
          <p className="text-sm leading-relaxed text-gray-700">
            Para dudas, solicitudes de privacidad, eliminación de datos, cancelaciones o reembolsos, contacta al
            soporte de KIU CLIP en{" "}
            <a href="mailto:kiuclip@outlook.com" className="text-purple-600 underline">
              kiuclip@outlook.com
            </a>{" "}
            o revisa las instrucciones en{" "}
            <a href="/data-deletion" className="text-purple-600 underline">
              /data-deletion
            </a>
            .
          </p>
        </section>

        <footer className="pt-4 border-t border-gray-100 text-center text-xs text-gray-500">
          KIU CLIP · Contrato de Usuario v1.0 · diciembre 2026
        </footer>
      </article>
    </main>
  );
}
