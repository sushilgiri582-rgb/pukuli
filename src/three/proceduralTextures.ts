import * as THREE from 'three';

function makeCanvas(size = 256): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  return [canvas, ctx];
}

function finalizeColorTexture(
  canvas: HTMLCanvasElement,
  anisotropy: number,
  repeat = 1
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeat, repeat);
  tex.anisotropy = anisotropy;
  tex.needsUpdate = true;
  return tex;
}

export function createVelvetTexture(
  hexColor: string,
  anisotropy: number,
  seed = 1
): THREE.CanvasTexture {
  const size = 256;
  const [canvas, ctx] = makeCanvas(size);
  const base = new THREE.Color(hexColor);
  ctx.fillStyle = `#${base.getHexString()}`;
  ctx.fillRect(0, 0, size, size);

  // Soft velvet pile sheen gradient
  const grad = ctx.createRadialGradient(
    size * 0.45,
    size * 0.35,
    size * 0.05,
    size * 0.5,
    size * 0.5,
    size * 0.72
  );
  const highlight = base.clone().offsetHSL(0, -0.04, 0.1);
  const shadow = base.clone().offsetHSL(0, 0.02, -0.08);
  grad.addColorStop(0, `rgba(${highlight.r * 255}, ${highlight.g * 255}, ${highlight.b * 255}, 0.32)`);
  grad.addColorStop(1, `rgba(${shadow.r * 255}, ${shadow.g * 255}, ${shadow.b * 255}, 0.35)`);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  // Fine plush micro-fiber noise
  let s = seed * 1337;
  const rand = () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
  for (let i = 0; i < 4200; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const alpha = 0.025 + rand() * 0.045;
    ctx.fillStyle = rand() > 0.5 ? `rgba(255,245,235,${alpha})` : `rgba(0,0,0,${alpha * 1.4})`;
    ctx.fillRect(x, y, 2, 1.5);
  }
  return finalizeColorTexture(canvas, anisotropy, 1);
}

export function createLinenTexture(
  hexColor: string,
  anisotropy: number,
  warmTint = '#D7CBB8'
): THREE.CanvasTexture {
  const size = 256;
  const [canvas, ctx] = makeCanvas(size);
  ctx.fillStyle = hexColor;
  ctx.fillRect(0, 0, size, size);

  ctx.strokeStyle = warmTint;
  ctx.globalAlpha = 0.24;
  ctx.lineWidth = 1;
  for (let i = 0; i < size; i += 4) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, size);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(size, i);
    ctx.stroke();
  }
  ctx.globalAlpha = 0.08;
  ctx.fillStyle = '#000000';
  for (let i = 0; i < size; i += 8) {
    ctx.fillRect(0, i, size, 1);
  }
  return finalizeColorTexture(canvas, anisotropy, 1);
}

export function createBrushedGoldTexture(
  hexColor: string,
  anisotropy: number
): THREE.CanvasTexture {
  const size = 256;
  const [canvas, ctx] = makeCanvas(size);
  const base = new THREE.Color(hexColor);
  ctx.fillStyle = `#${base.getHexString()}`;
  ctx.fillRect(0, 0, size, size);

  // Subtle horizontal brushed champagne silk lines
  for (let y = 0; y < size; y++) {
    const wave = Math.sin(y * 0.42) * 0.5 + 0.5;
    const fine = Math.sin(y * 1.9) * 0.5 + 0.5;
    const alpha = 0.03 + (wave * 0.05 + fine * 0.03);
    ctx.fillStyle = y % 2 === 0 ? `rgba(255,244,214,${alpha})` : `rgba(85,55,15,${alpha * 0.9})`;
    ctx.fillRect(0, y, size, 1);
  }

  // Soft diagonal foil sheen
  const sheen = ctx.createLinearGradient(0, 0, size, size);
  sheen.addColorStop(0, 'rgba(255,240,205,0.22)');
  sheen.addColorStop(0.5, 'rgba(255,250,235,0.03)');
  sheen.addColorStop(1, 'rgba(90,62,20,0.2)');
  ctx.fillStyle = sheen;
  ctx.fillRect(0, 0, size, size);

  return finalizeColorTexture(canvas, anisotropy, 1);
}

export function createSatinRibbonTexture(
  hexColor: string,
  anisotropy: number
): THREE.CanvasTexture {
  const size = 128;
  const [canvas, ctx] = makeCanvas(size);
  ctx.fillStyle = hexColor;
  ctx.fillRect(0, 0, size, size);

  // Center luminous satin sheen
  const grad = ctx.createLinearGradient(0, 0, size, 0);
  grad.addColorStop(0, 'rgba(0,0,0,0.18)');
  grad.addColorStop(0.2, 'rgba(255,255,255,0.16)');
  grad.addColorStop(0.5, 'rgba(255,255,255,0.28)');
  grad.addColorStop(0.8, 'rgba(255,255,255,0.14)');
  grad.addColorStop(1, 'rgba(0,0,0,0.2)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  return finalizeColorTexture(canvas, anisotropy, 1);
}

export function createContactShadowTexture(): THREE.CanvasTexture {
  const size = 256;
  const [canvas, ctx] = makeCanvas(size);
  const grad = ctx.createRadialGradient(
    size / 2,
    size / 2,
    size * 0.08,
    size / 2,
    size / 2,
    size * 0.49
  );
  grad.addColorStop(0, 'rgba(8, 4, 2, 0.72)');
  grad.addColorStop(0.45, 'rgba(10, 5, 2, 0.36)');
  grad.addColorStop(0.75, 'rgba(10, 5, 2, 0.1)');
  grad.addColorStop(1, 'rgba(10, 5, 2, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createGlowSpriteTexture(innerColor = '#FFF3CC', midColor = '#F3B454'): THREE.CanvasTexture {
  const size = 128;
  const [canvas, ctx] = makeCanvas(size);
  const grad = ctx.createRadialGradient(size / 2, size / 2, 2, size / 2, size / 2, size / 2);
  grad.addColorStop(0, '#FFFFFF');
  grad.addColorStop(0.18, innerColor);
  grad.addColorStop(0.45, midColor + '88');
  grad.addColorStop(0.76, midColor + '22');
  grad.addColorStop(1, 'rgba(255,200,110,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createSnowflakeTexture(): THREE.CanvasTexture {
  const size = 64;
  const [canvas, ctx] = makeCanvas(size);
  const grad = ctx.createRadialGradient(size / 2, size / 2, 1, size / 2, size / 2, size / 2);
  grad.addColorStop(0, 'rgba(255, 255, 255, 0.95)');
  grad.addColorStop(0.35, 'rgba(235, 243, 255, 0.65)');
  grad.addColorStop(0.75, 'rgba(215, 230, 255, 0.18)');
  grad.addColorStop(1, 'rgba(215, 230, 255, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createBarkTexture(anisotropy: number): THREE.CanvasTexture {
  const size = 128;
  const [canvas, ctx] = makeCanvas(size);
  ctx.fillStyle = '#3B2618';
  ctx.fillRect(0, 0, size, size);
  for (let i = 0; i < 64; i++) {
    const x = (i * 19) % size;
    const w = 1 + (i % 4);
    ctx.fillStyle = i % 2 === 0 ? 'rgba(25,14,8,0.45)' : 'rgba(92,62,38,0.28)';
    ctx.fillRect(x, 0, w, size);
  }
  return finalizeColorTexture(canvas, anisotropy, 1);
}
