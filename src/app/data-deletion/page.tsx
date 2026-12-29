export const metadata = {
  title: "Eliminación de Datos de Usuario — KIU CLIP",
  description:
    "Instrucciones para solicitar la eliminación de tu cuenta y datos personales en KIU CLIP, incluidos datos vinculados con Meta (Facebook e Instagram).",
};

export default function DataDeletionPage() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center p-6 bg-white text-black">
      <article className="max-w-2xl w-full space-y-6">
        <h1 className="text-2xl font-bold text-center">
          Eliminación de Datos de Usuario — KIU CLIP
        </h1>

        <p className="text-sm">
          En <strong>KIU CLIP</strong> respetamos tu privacidad. Puedes desconectar tus cuentas de
          redes sociales y solicitar la eliminación total de tus datos en cualquier momento.
        </p>

        <section>
          <h2 className="text-lg font-semibold mt-4">
            1. Qué datos almacenamos al conectar Facebook o Instagram
          </h2>
          <ul className="list-disc list-inside text-sm space-y-1 mt-2">
            <li>Identificador básico de la cuenta o página vinculada.</li>
            <li>Tokens de acceso OAuth necesarios únicamente para publicar clips por ti.</li>
            <li>Metadatos de publicaciones creadas o programadas desde KIU CLIP.</li>
          </ul>
          <p className="text-sm mt-2">
            No vendemos ni compartimos tus datos con terceros con fines publicitarios.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold mt-4">
            2. Desconectar tu cuenta desde KIU CLIP
          </h2>
          <ol className="list-decimal list-inside text-sm space-y-1 mt-2">
            <li>Inicia sesión en <strong>KIU CLIP</strong>.</li>
            <li>Ve a la sección <strong>Configuración</strong>.</li>
            <li>En el bloque de redes conectadas, pulsa <strong>Desconectar</strong> en Facebook o Instagram.</li>
            <li>El token de acceso se elimina de inmediato de nuestra base de datos.</li>
          </ol>
        </section>

        <section>
          <h2 className="text-lg font-semibold mt-4">
            3. Revocar el acceso desde tu cuenta de Facebook
          </h2>
          <ol className="list-decimal list-inside text-sm space-y-1 mt-2">
            <li>Abre tu cuenta de Facebook y entra en <strong>Configuración y privacidad → Configuración</strong>.</li>
            <li>Ve a <strong>Apps y sitios web</strong>.</li>
            <li>Busca <strong>KIU CLIP</strong> y pulsa <strong>Eliminar</strong>.</li>
          </ol>
        </section>

        <section>
          <h2 className="text-lg font-semibold mt-4">
            4. Solicitar la eliminación total de tu cuenta y datos
          </h2>
          <p className="text-sm mt-2">
            Si deseas borrar por completo tu cuenta, clips, configuraciones de marca y cualquier dato
            asociado, envía un correo a{" "}
            <a href="mailto:kiuclip@outlook.com" className="text-purple-600 underline">
              kiuclip@outlook.com
            </a>{" "}
            con:
          </p>
          <ul className="list-disc list-inside text-sm space-y-1 mt-2">
            <li><strong>Asunto:</strong> Eliminación de datos — KIU CLIP</li>
            <li><strong>Correo electrónico:</strong> el mismo correo con el que te registraste en KIU CLIP.</li>
          </ul>
          <p className="text-sm mt-2">
            Procesaremos tu solicitud y te enviaremos confirmación en un plazo máximo de{" "}
            <strong>30 días</strong> (salvo los datos que deban conservarse por obligación legal o fiscal).
          </p>
        </section>

        <section className="pt-4 border-t border-gray-200 text-sm space-y-1">
          <p>
            Documentación relacionada:{" "}
            <a href="/privacy" className="text-purple-600 underline">
              Política de Privacidad
            </a>{" "}
            ·{" "}
            <a href="/terms" className="text-purple-600 underline">
              Condiciones del Servicio
            </a>{" "}
            ·{" "}
            <a href="/devoluciones" className="text-purple-600 underline">
              Devoluciones y Reembolsos
            </a>{" "}
            ·{" "}
            <a href="/legal" className="text-purple-600 underline">
              Contrato Legal
            </a>
          </p>
        </section>

        <p className="text-xs text-gray-500 mt-8">
          Última actualización: diciembre 2026 · Contacto:{" "}
          <a href="mailto:kiuclip@outlook.com" className="underline">
            kiuclip@outlook.com
          </a>
        </p>
      </article>
    </main>
  );
}
