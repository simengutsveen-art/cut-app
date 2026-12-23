/* global document */
/**
 * Tegner fjordbakgrunnen bak hele appen (src/assets/fjord.jpg): himmel, fjellrygger i dis, vann og
 * mose. Bildet er generert, så det trenger ingen lisens. Kjør: npm run images:background
 */
import { writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { chromium } from '@playwright/test';

const OUT = fileURLToPath(new URL('../src/assets/fjord.jpg', import.meta.url));

/** Kjøres i nettleseren og returnerer bildet som data-URL. */
function drawScene({ seed, horizon, warm, dark }) {
  const W = 390;
  const H = 844;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  const image = ctx.createImageData(W, H);
  const hash = (x, y) => {
    let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(seed, 1274126177);
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
  };
  const valueNoise = (x, y) => {
    const a = Math.floor(x);
    const b = Math.floor(y);
    let u = x - a;
    let v = y - b;
    u = u * u * (3 - 2 * u);
    v = v * v * (3 - 2 * v);
    return (
      (hash(a, b) * (1 - u) + hash(a + 1, b) * u) * (1 - v) +
      (hash(a, b + 1) * (1 - u) + hash(a + 1, b + 1) * u) * v
    );
  };
  const fbm = (x, y, octaves) => {
    let sum = 0;
    let amp = 0.5;
    let total = 0;
    for (let i = 0; i < octaves; i++) {
      sum += amp * valueNoise(x, y);
      total += amp;
      amp *= 0.5;
      x = x * 2.03 + 17;
      y = y * 2.03 + 9;
    }
    return sum / total;
  };
  const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
  const clamp = (t) => Math.max(0, Math.min(1, t));

  const shore = H * horizon;
  const fog = mix([150, 168, 176], [214, 190, 164], warm * 0.55);
  const ridges = Array.from({ length: 5 }, (_, k) =>
    Array.from({ length: W }, (_, x) => {
      const s = Math.abs(x / W - (0.56 - 0.03 * k)) * 2;
      return (
        shore -
        (28 + k * 12) -
        Math.pow(s, 1.25) * (95 + k * 52) -
        (fbm(x / (95 - k * 8) + k * 31, k * 7, 6) - 0.45) * (150 + k * 12)
      );
    }),
  );
  const rock = [
    [126, 146, 156],
    [98, 120, 131],
    [73, 95, 106],
    [52, 72, 82],
    [34, 50, 57],
  ];
  const land = (x, y) => {
    let p = mix([82, 104, 120], fog, clamp(y / shore) ** 1.5);
    p = mix(p, [205, 212, 212], clamp((fbm(x / 150, y / 52, 5) - 0.46) * 2.1) * 0.55);
    for (let k = 0; k < 5; k++) {
      if (y <= ridges[k][x]) continue;
      const depth = y - ridges[k][x];
      const n = fbm(x / 16 + k * 50 + depth / 40, y / 30 - x / 50, 4);
      const lit = [rock[k][0] + 48, rock[k][1] + 48, rock[k][2] + 44];
      p = mix(rock[k], lit, clamp((n - 0.42) * 2.2) * (0.75 - 0.08 * k));
      if (k > 2) p = mix(p, [40, 60, 44], clamp(depth / 190) * 0.55);
      p = mix(p, fog, clamp(1 - (shore - y) / (105 - k * 13)) * (0.75 - 0.12 * k));
    }
    return p;
  };

  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      let p;
      if (y < shore) {
        p = land(x, y);
      } else {
        const e = y - shore;
        const mirrored = Math.max(0, shore - e * 0.9 + (fbm(x / 40, y / 3, 2) - 0.5) * 14);
        p = mix(land(x, mirrored), [38, 56, 66], 0.42 + clamp(e / 260) * 0.3);
        p = p.map((v) => v + (fbm(x / 60, y / 2.4, 3) - 0.5) * 26);
        const ground = H * 0.86 - (fbm(x / 70 + 90, 3, 5) - 0.4) * 95 - Math.abs(x / W - 0.55) * 70;
        if (y > ground) {
          const n = fbm(x / 7, y / 9, 4);
          const b = fbm(x / 40, y / 30, 3);
          p = mix([20, 30, 20], [104, 116, 52], clamp((n - 0.35) * 1.9) * b * 1.5);
          p = mix(p, [38, 54, 56], clamp(1 - (y - ground) / 14) * 0.5);
        }
      }
      const shade =
        1 -
        dark -
        0.16 * Math.pow(Math.abs(x / W - 0.5) * 2, 2) -
        (y < 170 ? 0.2 * (1 - y / 170) : 0);
      const i = (y * W + x) * 4;
      for (let j = 0; j < 3; j++) image.data[i + j] = p[j] * shade;
      image.data[i + 3] = 255;
    }
  }
  ctx.putImageData(image, 0, 0);

  const big = document.createElement('canvas');
  big.width = W * 2;
  big.height = H * 2;
  const bigCtx = big.getContext('2d');
  bigCtx.imageSmoothingQuality = 'high';
  bigCtx.drawImage(canvas, 0, 0, big.width, big.height);
  return big.toDataURL('image/jpeg', 0.8);
}

const browser = await chromium.launch();
try {
  const page = await browser.newPage();
  const url = await page.evaluate(drawScene, { seed: 23, horizon: 0.6, warm: 0.25, dark: 0.12 });
  await writeFile(OUT, Buffer.from(url.split(',')[1], 'base64'));
  console.log(`Skrev ${OUT}`);
} finally {
  await browser.close();
}
