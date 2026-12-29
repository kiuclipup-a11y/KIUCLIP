/* eslint-disable @typescript-eslint/no-require-imports */
const sharp = require('sharp');
const fs = require('fs');
const path = require('path');

const src = path.join(__dirname, '..', 'public', 'logo.png');
const outDir = path.join(__dirname, '..', 'public', 'icons');

// Cuánto del icono ocupa el logo (0.85 = deja un 15% de margen alrededor)
const LOGO_FRAC = 0.85;

if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true });

const sizes = [72, 96, 128, 144, 152, 180, 192, 384, 512];

(async () => {
  for (const size of sizes) {
    const logoMax = Math.round(size * LOGO_FRAC);

    // Logo reducido manteniendo su aspecto, dentro de un cuadrado de logoMax
    const logoBuffer = await sharp(src)
      .resize(logoMax, logoMax, { fit: 'inside', background: { r: 0, g: 0, b: 0, alpha: 0 } })
      .png()
      .toBuffer();

    // Canvas transparente del tamaño final, logo centrado con gravity
    await sharp({
      create: {
        width: size,
        height: size,
        channels: 4,
        background: { r: 0, g: 0, b: 0, alpha: 0 }
      }
    })
      .composite([{ input: logoBuffer, gravity: 'center' }])
      .png()
      .toFile(path.join(outDir, `icon-${size}x${size}.png`));
    console.log('generado icon-' + size + 'x' + size + '.png (logo al ' + Math.round(LOGO_FRAC * 100) + '%, centrado)');
  }

  const maskSize = 512;
  const maskLogoMax = Math.round(maskSize * LOGO_FRAC);

  const maskLogoBuffer = await sharp(src)
    .resize(maskLogoMax, maskLogoMax, { fit: 'inside', background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .png()
    .toBuffer();

  await sharp({
    create: {
      width: maskSize,
      height: maskSize,
      channels: 4,
      background: { r: 0, g: 0, b: 0, alpha: 0 }
    }
  })
    .composite([{ input: maskLogoBuffer, gravity: 'center' }])
    .png()
    .toFile(path.join(outDir, 'maskable-512x512.png'));
  console.log('generado maskable-512x512.png (logo al ' + Math.round(LOGO_FRAC * 100) + '%, centrado)');
})();
