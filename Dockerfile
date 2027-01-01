FROM node:22-bookworm-slim

# Herramientas necesarias para capturar directos y armar los clips.
RUN apt-get update && apt-get install -y --no-install-recommends \
      ffmpeg \
      python3 \
      python3-pip \
      ca-certificates \
      curl \
    && pip3 install --break-system-packages --no-cache-dir yt-dlp \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY . .
RUN npm run build

ENV NODE_ENV=production \
    MEDIA_STORAGE=local \
    MEDIA_LOCAL_DIR=/app/data/media \
    PORT=3000

RUN mkdir -p /app/data/media
EXPOSE 3000

CMD ["npm", "run", "start"]
