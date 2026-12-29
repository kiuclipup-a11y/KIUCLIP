# KIU CLIP

Plataforma de creación, edición y publicación de clips de video con dos planes de suscripción:

- **Kiu** — $7/mes, hasta 3 capturas, publicación directa solamente.
- **Kiu Pro** — $20/mes, hasta 6 capturas, calendario y programación de publicaciones.

## Estructura del proyecto

```
kiu-clip/
├── public/              # Páginas HTML estáticas y recursos del frontend
│   ├── kiuclip.html     # Aplicación principal (shell de vistas)
│   ├── app.js           # Lógica del frontend (navegación, planes, logout)
│   ├── sw.js            # Service Worker
│   ├── manifest.json    # PWA manifest
│   ├── icons/           # Iconos PWA
│   └── *.html           # Vistas independientes (Inicio, Clips, Publicaciones, etc.)
├── src/
│   ├── app/             # Rutas Next.js (API, login, paywall, dashboard, legal)
│   │   ├── api/         # Endpoints de API (auth, paypal, clips, publicaciones, etc.)
│   │   ├── login/       # Página de login
│   │   ├── paywall/     # Página de suscripción
│   │   └── dashboard/   # Panel de administración
│   ├── lib/             # Utilidades de backend
│   │   ├── account.ts   # Planes, entitlements, roles (superadmin/admin)
│   │   ├── url-safety.ts# Protección SSRF para fetch externas
│   │   ├── supabase.ts  # Cliente Supabase
│   │   ├── proxy.ts     # Middleware de proxy: rate limiting, CSRF, auth
│   │   └── ...          # clip-engine, social-publish, publication-processor, etc.
├── scripts/             # Worker de procesamiento y utilidades
├── supabase/
│   └── migrations/      # Migraciones SQL de base de datos (22 archivos)
├── next.config.ts       # Configuración Next.js y headers de seguridad
├── .env.example         # Plantilla de variables de entorno (copia a .env.local)
└── package.json
```

## Planes y precios

Definidos en `src/lib/account.ts`:

| Plan | Precio mensual | Capturas | Funcionalidades |
|------|---------------|----------|-----------------|
| Kiu | $7 | 3 | Publicación directa solamente |
| Kiu Pro | $20 | 6 | Calendario, programación, auto-publicación por carpeta |

La prueba gratuita dura 24 horas. Los planes y estados se almacenan en `app_metadata` de Supabase (controlado por el servidor).

## Requisitos del servidor

El motor de clips necesita dos herramientas del sistema que **no vienen con `npm install`**:

- **ffmpeg + ffprobe** — corte de video, vertical 9:16 (720×1280), miniaturas, grabación de directos.
- **yt-dlp** — descarga de videos y captura de directos públicos de YouTube, Facebook, Kick y Twitch mediante URL.

Comprobar en el servidor:

```bash
ffmpeg -version
ffprobe -version
yt-dlp --version
```

Ejemplo en Linux (Debian/Ubuntu):

```bash
sudo apt-get update && sudo apt-get install -y ffmpeg python3-pip
pip3 install --user yt-dlp
```

## Variables de entorno

Copia `.env.example` a `.env.local` y rellena con tus propios valores. Nunca subas `.env.local` a control de versiones (está en `.gitignore`).

```bash
cp .env.example .env.local
```

## Seguridad

- Headers de seguridad: CSP, X-Frame-Options DENY, X-Content-Type-Options, HSTS, Referrer-Policy, Permissions-Policy
- Rate limiting por IP y ruta en `/api/` (60 req/min general, 10 req/min costosas, 5 req/min auth)
- Protección CSRF con token en cookie para métodos que mutan estado (POST/PUT/PATCH/DELETE)
- Límite de cuerpo de request: 2 MB
- Detección de patrones sospechosos (SQL injection, XSS, path traversal)
- Protección SSRF para URLs externas (`src/lib/url-safety.ts`)
- Cookies seguras: HttpOnly, SameSite=Strict, Secure en producción

Ver `SECURITY.md` para la política completa.

## Instalación y desarrollo

```bash
npm install
cp .env.example .env.local
# Edita .env.local con tus valores reales
npm run dev
```

Abre [http://localhost:3000](http://localhost:3000). La aplicación principal está en `/kiuclip.html`.

## Despliegue

1. Ejecuta todas las migraciones SQL, en orden, en el editor SQL de tu proyecto Supabase (`supabase/migrations/`).
2. Configura las variables de entorno en tu proveedor de hosting.
3. Instala ffmpeg y yt-dlp en el servidor.
4. Despliega la app Next.js (Vercel, Docker, o tu propio servidor).

## Páginas legales

- `/terminos` — Términos de Uso
- `/privacidad` — Política de Privacidad
- `/devoluciones` — Política de Devoluciones y Reembolsos

## Scripts disponibles

- `npm run dev` — servidor de desarrollo
- `npm run build` — build de producción
- `npm run start` — servidor de producción
- `npm run lint` — ESLint
- `npm run worker` — worker de procesamiento
