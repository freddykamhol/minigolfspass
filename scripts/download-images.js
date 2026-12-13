import https from 'https';
import http from 'http';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const BASE = 'https://www.minigolfspass.de/wp-content/uploads/2024/09/';
const outputDir = path.join(__dirname, '../src/assets/images');

const images = {
  // Main images (root)
  'hero.jpg': `${BASE}DJI_20240907134825_0148_D-2048x1152.jpg`,
  'anlage.jpg': `${BASE}DJI_20240907132825_0121_D-2048x1152.jpg`,
  'galerie.jpg': `${BASE}DJI_20240907135525_0156_D.jpg`,
  'veranstaltungen.jpg': `${BASE}Veranstaltungen.jpg`,
  'rg2022.png': `${BASE}RG-2022.png`,
  'rg2023.png': `${BASE}RG-2023.png`,
  'logo.png': `${BASE}cropped-Logo-NEU_PNG-300x300.png`,
  'biergarten.jpg': `${BASE}Karte-vor-Biergarten.jpg`,
};

// Lane images
const lanes = Array.from({ length: 18 }, (_, i) => `Bahn${i + 1}`);
lanes.forEach(lane => {
  images[`lanes/${lane}.jpg`] = `${BASE}${lane}-1024x576.jpg`;
});

// Gallery images by category
const galerie2024 = [
  'Veranstaltungen.jpg',
  'Karte-vor-Biergarten.jpg',
  'DJI_20240907135525_0156_D.jpg',
  'DJI_20240907134825_0148_D.jpg',
  'DJI_20240907132825_0121_D.jpg',
  'Foto-01.05.24-10-59-25-scaled.jpg',
  'Foto-01.05.24-10-59-19-scaled.jpg',
  'Foto-01.05.24-10-59-15-scaled.jpg',
  'PHOTO-2024-09-07-22-41-39.jpg',
  'Foto-31.08.24-14-22-39-scaled.jpg',
  'Foto-27.04.24-14-22-39-scaled.jpg',
  'Foto-12.07.24-14-22-39-scaled.jpg',
];
galerie2024.forEach(img => {
  images[`galerie/saison-2024/${img}`] = `${BASE}${img}`;
});

const hochwasser = Array.from({ length: 12 }, (_, i) => `Hochwasser-${i + 1}_2324-scaled.jpeg`);
hochwasser.forEach(img => {
  images[`galerie/hochwasser/${img}`] = `${BASE}${img}`;
});

const saison2022 = Array.from({ length: 12 }, (_, i) => `2022Saison-${i + 1}.jpeg`);
saison2022.forEach(img => {
  images[`galerie/saison-2022/${img}`] = `${BASE}${img}`;
});

const schwarzlicht = Array.from({ length: 12 }, (_, i) => `Schwarzlicht_2021-${i + 1}-scaled.jpeg`);
schwarzlicht.forEach(img => {
  images[`galerie/schwarzlicht-2021/${img}`] = `${BASE}${img}`;
});

function ensureDir(filePath) {
  const dir = path.dirname(filePath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

function download(url, relativePath) {
  return new Promise((resolve, reject) => {
    const filePath = path.join(outputDir, relativePath);
    ensureDir(filePath);

    if (fs.existsSync(filePath)) {
      console.log(`✓ ${relativePath} (exists)`);
      resolve();
      return;
    }

    const file = fs.createWriteStream(filePath);
    const protocol = url.startsWith('https:') ? https : http;

    protocol.get(url, (response) => {
      if (response.statusCode === 301 || response.statusCode === 302) {
        file.close();
        download(response.headers.location, relativePath).then(resolve).catch(reject);
        return;
      }

      if (response.statusCode !== 200) {
        file.close();
        fs.unlink(filePath, () => {});
        reject(new Error(`HTTP ${response.statusCode}`));
        return;
      }

      response.pipe(file);
      file.on('finish', () => {
        file.close();
        console.log(`✓ ${relativePath}`);
        resolve();
      });
    }).on('error', (err) => {
      fs.unlink(filePath, () => {});
      reject(err);
    });
  });
}

async function main() {
  console.log(`Downloading ${Object.keys(images).length} images...\n`);

  let success = 0;
  let failed = 0;

  for (const [relativePath, url] of Object.entries(images)) {
    try {
      await download(url, relativePath);
      success++;
    } catch (err) {
      console.error(`✗ ${relativePath}: ${err.message}`);
      failed++;
    }
  }

  console.log(`\nDone: ${success} succeeded, ${failed} failed`);
  console.log(`Images saved to: ${outputDir}`);
}

main().catch(console.error);