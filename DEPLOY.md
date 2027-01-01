# KIUCLIP / CLIP — cómo probar y cómo publicar para clientes

## 1. Prueba real en tu computadora (ya tiene ffmpeg y yt-dlp)

1. Copia `.env.example` a `.env.local` y completa tus datos de Supabase.
2. Agrega en `.env.local`:
   ```
   MEDIA_STORAGE=local
   MEDIA_LOCAL_DIR=./data/media
   APP_URL=http://localhost:3000
   ```
3. En una terminal: `npm run dev`
4. En otra terminal: `npm run worker`
5. Abre `http://localhost:3000/kiuclip.html` y prueba capturar un directo.

Los logos, marcos, miniaturas y clips se guardan en `data/media/`, separados por carpeta de usuario. Supabase solo guarda cuentas, planes y datos de texto.

## 2. Publicación para clientes (servidor alquilado / VPS)

Vercel sirve bien la web, pero **no incluye las herramientas para cortar videos** ni espacio para guardarlos. Para vender, se contrata un servidor pequeño en la nube (VPS) con Docker:

1. Contrata un servidor con Docker (puede ser el más básico; 40–80 GB de disco para empezar).
2. Copia este proyecto al servidor y crea `.env.local` con las variables reales.
3. Define `MEDIA_STORAGE=local`, `NEXT_PUBLIC_APP_URL=https://tu-dominio` y `WORKER_TOKEN` igual en la web y en el worker.
4. Ejecuta: `docker compose up -d --build`

Eso levanta:
- **app**: la web KIUCLIP con ffmpeg y yt-dlp instalados.
- **worker**: procesa los trabajos en segundo plano.
- **kiu_media**: volumen persistente con los archivos de todos los clientes, separados por usuario.

## 3. Reglas para vender

- Cada cliente ve y descarga **solo sus propios archivos** (`/api/media/...` exige sesión y verifica la carpeta del usuario).
- Límite de espacio por plan: Kiu = `MEDIA_QUOTA_MB` (2 GB), Kiu Pro = `MEDIA_PRO_QUOTA_MB` (5 GB).
- Límites de capturas por plan: Kiu = 3, Kiu Pro = 6 (en `src/lib/account.ts`).
- Mantén **Supabase en plan de pago** antes de vender: solo guarda cuentas y datos chicos, así evitas cortes por tráfico.
- Haz copias periódicas del volumen `kiu_media`: ahí están los videos y marcos de los clientes.
- Dominio propio: apunta el DNS al servidor y configura HTTPS (por ejemplo con Caddy o Nginx + Let's Encrypt). No es obligatorio para empezar.
