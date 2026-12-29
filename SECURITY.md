# Política de Seguridad — KIU CLIP

## Soporte reportado de vulnerabilidades

Si descubres una vulnerabilidad de seguridad en KIU CLIP, por favor repórtala de forma responsable. No publiques detalles públicos hasta que el equipo haya tenido tiempo de investigar y corregir el problema.

Contacta a través de los canales oficiales del proyecto.

## Medidas de seguridad implementadas

### Headers de seguridad (`next.config.ts`)

- **Content-Security-Policy** — restringe scripts, estilos, imágenes, fuentes y conexiones a orígenes de confianza.
- **X-Frame-Options: DENY** — previene clickbjacking mediante incrustación en iframes.
- **X-Content-Type-Options: nosniff** — evita MIME sniffing.
- **Strict-Transport-Security** — fuerza HTTPS en producción (max-age 1 año, includeSubDomains, preload).
- **Referrer-Policy: strict-origin-when-cross-origin** — limita información enviada en el referer.
- **Permissions-Policy** — desactiva cámara, micrófono y geolocalización por defecto.
- **X-DNS-Prefetch-Control: off** — desactiva pre-resolución DNS.
- **X-Download-Options: noopen** — evita apertura automática de descargas en IE.

### Rate limiting (`src/proxy.ts`)

Límites por IP y ruta en todos los endpoints `/api/`:

| Tipo de ruta | Límite | Ventana |
|-------------|--------|---------|
| General | 60 solicitudes | 1 minuto |
| Costosas (render, clips POST, social connect) | 10 solicitudes | 1 minuto |
| Autenticación (login, signup, signout) | 5 solicitudes | 1 minuto |

Cuando se supera el límite, se responde con HTTP 429 y cabecera `Retry-After`.

### Protección CSRF

Todos los métodos que mutan estado (POST, PUT, PATCH, DELETE) en rutas API requieren un token CSRF válido enviado tanto en cookie (`kiu_csrf`, HttpOnly, SameSite=Strict) como en el header `X-CSRF-TOKEN`. Los tokens se generan aleatoriamente con `crypto.getRandomValues`.

### Límite de tamaño de cuerpo

Los cuerpos de request POST/PUT/PATCH están limitados a 2 MB. Solicitudes más grandes reciben HTTP 413.

### Detección de patrones sospechosos

Los parámetros de consulta (query params) se analizan en busca de patrones de:

- Inyección SQL (`UNION SELECT`, `INSERT INTO`, `DROP TABLE`, etc.)
- XSS (`<script`, `javascript:`, `onerror=`, `eval(`, `document.cookie`, etc.)
- Path traversal (`../`, `..\\`, `%2e%2e`, etc.)
- Ejecución de comandos OS (`exec`, `system`, `shell_exec`, etc.)

Cualquier coincidencia resulta en HTTP 400.

### Protección SSRF (`src/lib/url-safety.ts`)

Todas las fetch externas a URLs proporcionadas por el usuario se validan para:

- Permitir solo protocolo `http:` y `https:`
- Rechazar credenciales embebidas en la URL
- Rechazar direcciones IP privadas (RFC 1918, loopback, link-local, multicast)
- Rechazar metadatos de cloud (`metadata.google.internal`, `169.254.169.254`)
- Seguir redirecciones manualmente (máximo 5 saltos) validando cada salto

### Cookies seguras

- `kiu_csrf`: HttpOnly, SameSite=Strict, Secure en producción, expiración 7 días.
- Cookies de Supabase gestionadas por `@supabase/ssr` con flags apropiados.

### Autenticación y autorización

- Sesiones gestionadas por Supabase Auth.
- Planes y roles almacenados en `app_metadata` (solo escribible desde servidor con service role).
- Endpoints protegidos verifican autenticación antes de permitir acceso.
- Superadmin detectado por email o `app_metadata.role`.

## Responsabilidades del operador

- Nunca subas `.env.local` ni archivos con secretos reales a control de versiones.
- Rotación de claves: si se sospecha compromiso, regenera inmediatamente todas las claves en `.env.local` y revoca las anteriores en los proveedores correspondientes (Supabase, PayPal, OAuth de redes sociales).
- Mantén ffmpeg y yt-dlp actualizados en el servidor.
- Aplica las migraciones SQL de `supabase/migrations/` antes de desplegar en producción.
- Supervisa los logs de rate limiting (HTTP 429) para detectar posibles abusos.

## Qué NO está cubierto

- Seguridad física del servidor donde se despliega.
- Seguridad de la cuenta de Supabase del cliente (contraseñas, claves de API del panel).
- Seguridad de cuentas OAuth de terceros (Google, TikTok, Instagram, Facebook).
