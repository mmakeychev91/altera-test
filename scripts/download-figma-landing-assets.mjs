/**
 * Скачивает ассеты с локального сервера Figma Desktop (порт 3845).
 *
 * Перед запуском: открыть файл в Figma Desktop, выделить фрейм «Пк» (или весь макет),
 * чтобы плагин/MCP отдал актуальные URL — иначе будет 404.
 *
 *   yarn assets:figma
 *   # или: node scripts/download-figma-landing-assets.mjs
 */

import fs from 'fs';
import http from 'node:http';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const outDir = path.join(__dirname, '../src/img/landing');

/** Имя файла (без расширения) → URL из ответа get_design_context */
const manifest = [
  ['hero-bg', 'http://127.0.0.1:3845/assets/a162c4953279e7ad2ca07aa01507a684f15fa251.png'],
  ['about-back', 'http://127.0.0.1:3845/assets/19c85a141a7ef31444ef055c363f5d6cd8adca16.png'],
  ['about-front', 'http://127.0.0.1:3845/assets/27a03bcbd59d019c3d3e51abc9e820df3aac96ba.png'],
  ['icon-play', 'http://127.0.0.1:3845/assets/f10a123cc8c6cf68d74b8150a52a5edad1d67408.svg'],
  ['tour-1', 'http://127.0.0.1:3845/assets/29baed2c76ad9e03188d5e9b8bb406d153e7c9fd.png'],
  ['tour-2', 'http://127.0.0.1:3845/assets/c228a1c9b1100904e58e969a4aa93d929ecd275c.png'],
  ['tour-3', 'http://127.0.0.1:3845/assets/90a760aab700eceef48f819ff796c672b47ca9b5.png'],
  ['offer-1', 'http://127.0.0.1:3845/assets/63d0ad6e427c9e869ad2aaafb7a252b795fbd171.png'],
  ['offer-2', 'http://127.0.0.1:3845/assets/4e6d426bc7d6da8266fdaea65a1775a6309edb32.png'],
  ['offer-3', 'http://127.0.0.1:3845/assets/8a115cc4034f8818983f22e251ed486ff3154ce1.png'],
  ['offer-4', 'http://127.0.0.1:3845/assets/269f951c3b15dd6a3dcb45897d74986262effd22.png'],
  ['blog-1', 'http://127.0.0.1:3845/assets/1b413e3d14ab1c922f24e55c7dbacc3c80e15fa9.png'],
  ['blog-2', 'http://127.0.0.1:3845/assets/18ba9669a1bc8decba5260940d7ab2a71f3cdc5d.png'],
  ['blog-3', 'http://127.0.0.1:3845/assets/98731cd5cd44c1b6622355919c757447c530d776.png'],
  ['blog-4', 'http://127.0.0.1:3845/assets/9c42e17f8d483b87f46868e7bae1adfe8b0c8f88.png'],
  ['gallery-1', 'http://127.0.0.1:3845/assets/91a552ac43ad95e44866ad614f275f5e33a61f73.png'],
  ['gallery-2', 'http://127.0.0.1:3845/assets/b3cc7f3d87bd0fcbadbcf510edd12c52a5d6f393.png'],
  ['gallery-3', 'http://127.0.0.1:3845/assets/f4905e7fc3dc4c81b843a67506307920a8fdf5a7.png'],
  ['gallery-4', 'http://127.0.0.1:3845/assets/fad6c15fe746445ea19a5f295b041dfdd271a8ca.png'],
  ['gallery-5', 'http://127.0.0.1:3845/assets/c310dd8586952f3be79be36717c6519fb6048d16.png'],
  ['gallery-6', 'http://127.0.0.1:3845/assets/d8d1876a2e4041b46f0e124e979a222266ad3eed.png'],
  ['icon-arrow-down', 'http://127.0.0.1:3845/assets/190014f7833a7eec6f8d4fe56787471596dd45bd.svg'],
  ['icon-date', 'http://127.0.0.1:3845/assets/61a75251a3de7d3f11ce2411820cf9b414b698e0.svg'],
  ['icon-star', 'http://127.0.0.1:3845/assets/b484df04e5150af015faf00185700b3f113ce1e3.svg'],
  ['icon-zoom', 'http://127.0.0.1:3845/assets/a3fd3da76f56fc8637f9d28f96dd56e5dfa880b1.svg'],
  ['icon-hand', 'http://127.0.0.1:3845/assets/31f72cc64213042aaef9da9a9ce7b4e419d9dd6e.svg'],
  ['icon-telegram', 'http://127.0.0.1:3845/assets/47b54ae9e0af8db99a1fb734d71759d72302dc7f.svg'],
  ['icon-vk', 'http://127.0.0.1:3845/assets/454660ec0e108ff19d44bc52cddb7735258232fd.svg'],
  ['icon-bullet', 'http://127.0.0.1:3845/assets/e7f2f87768a1aeed4f3fc75b63d409110e021683.svg'],
  ['icon-bullet-alt', 'http://127.0.0.1:3845/assets/338df2235701f7760c86345279b270795d8fded5.svg'],
  ['icon-guide', 'http://127.0.0.1:3845/assets/59ec797ebc89da646d99e22f57b563afa326fe7c.svg'],
  ['icon-safe', 'http://127.0.0.1:3845/assets/8563658e4206bbdd88b957ae7d689e507607f8d8.svg'],
  ['icon-price', 'http://127.0.0.1:3845/assets/385128923f3107dd6b6851ce7082a73482ee0b65.svg'],
];

function sniffExt(buffer) {
  if (buffer.length >= 3 && buffer[0] === 0xff && buffer[1] === 0xd8) return '.jpg';
  if (buffer.length >= 8 && buffer.toString('ascii', 0, 8) === '\x89PNG\r\n\x1a\n') return '.png';
  const head = buffer.toString('utf8', 0, Math.min(256, buffer.length)).trimStart();
  if (head.startsWith('<svg') || head.startsWith('<?xml')) return '.svg';
  return '.bin';
}

function getBuffer(url) {
  return new Promise((resolve, reject) => {
    http
      .get(url, (res) => {
        if (res.statusCode !== 200) {
          reject(new Error(`HTTP ${res.statusCode} для ${url}`));
          res.resume();
          return;
        }
        const chunks = [];
        res.on('data', (c) => chunks.push(c));
        res.on('end', () => resolve(Buffer.concat(chunks)));
      })
      .on('error', reject);
  });
}

async function main() {
  fs.mkdirSync(outDir, { recursive: true });

  /** @type {Record<string, string>} */
  const written = {};

  for (const [baseName, url] of manifest) {
    const buf = await getBuffer(url);
    const ext = sniffExt(buf);
    const filePath = path.join(outDir, `${baseName}${ext}`);
    fs.writeFileSync(filePath, buf);
    written[`${baseName}${ext}`] = url;
    console.log('OK', path.relative(path.join(__dirname, '..'), filePath), buf.length, 'bytes');
  }

  const mapPath = path.join(outDir, 'exported-files.json');
  fs.writeFileSync(mapPath, `${JSON.stringify(written, null, 2)}\n`);
  console.log('\nКарта файлов:', path.relative(path.join(__dirname, '..'), mapPath));
}

main().catch((e) => {
  console.error(e.message || e);
  console.error(
    '\nУбедитесь: Figma Desktop запущен, файл открыт, фрейм выделен; затем снова вызовите get_design_context и при необходимости обновите URL в этом скрипте.'
  );
  process.exit(1);
});
