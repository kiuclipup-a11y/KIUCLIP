# KIUCLIP — Alcance actual del producto

## Flujo principal
1. El usuario pega la URL pública de un directo de YouTube, Facebook, Kick o Twitch.
2. KIUCLIP captura la transmisión mediante el procesador de URL.
3. El motor genera clips para revisar y editar.
4. El usuario publica como YouTube Shorts, TikTok, Instagram Reels o Facebook Reels, según sus conexiones y permisos.

## Fuera de alcance
- Integraciones con software local de emisión, agentes externos y controles de producción audiovisual.
- Dirección audiovisual autónoma, escenas, cámaras y producciones independientes de KIUCLIP.

La plataforma recibe únicamente el enlace público de la transmisión.

## Requisitos operativos
- El worker de procesamiento debe disponer de FFmpeg, FFprobe y yt-dlp instalados.
- La captura depende de que el enlace sea público y de que la plataforma permita obtener el flujo.
- Los clips y publicaciones siguen usando las colas y los procesadores existentes.
