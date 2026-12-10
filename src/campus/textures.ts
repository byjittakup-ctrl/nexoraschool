import * as THREE from 'three';

function finalizeColorTexture(
  canvas: HTMLCanvasElement,
  maxAnisotropy: number
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  tex.needsUpdate = true;
  return tex;
}

export function createThaiFlagTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 340;
  const ctx = canvas.getContext('2d')!;

  // Standard Thai Tricolor ratio 1 : 1 : 2 : 1 : 1 (total 6 parts)
  const h = canvas.height;
  const unit = h / 6;

  ctx.fillStyle = '#D91C2B'; // Red
  ctx.fillRect(0, 0, canvas.width, unit);

  ctx.fillStyle = '#FFFFFF'; // White
  ctx.fillRect(0, unit, canvas.width, unit);

  ctx.fillStyle = '#1B2D6E'; // Deep Navy Blue
  ctx.fillRect(0, unit * 2, canvas.width, unit * 2);

  ctx.fillStyle = '#FFFFFF'; // White
  ctx.fillRect(0, unit * 4, canvas.width, unit);

  ctx.fillStyle = '#D91C2B'; // Red
  ctx.fillRect(0, unit * 5, canvas.width, unit);

  return finalizeColorTexture(canvas, maxAnisotropy);
}

function fitCenteredText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  startSize: number,
  minSize: number,
  fontWeight: number
): number {
  let size = startSize;
  while (size > minSize) {
    ctx.font = `${fontWeight} ${size}px "Prompt", "Sarabun", sans-serif`;
    if (ctx.measureText(text).width <= maxWidth) {
      break;
    }
    size -= 2;
  }
  ctx.font = `${fontWeight} ${size}px "Prompt", "Sarabun", sans-serif`;
  return size;
}

export function createSchoolSignTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1280;
  canvas.height = 320;
  const ctx = canvas.getContext('2d')!;

  // Deep royal navy backdrop
  const grad = ctx.createLinearGradient(0, 0, 0, canvas.height);
  grad.addColorStop(0, '#162858');
  grad.addColorStop(1, '#0F1C40');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Gold border trim
  ctx.strokeStyle = '#F5C443';
  ctx.lineWidth = 12;
  ctx.strokeRect(18, 18, canvas.width - 36, canvas.height - 36);

  // Cute golden open book + star emblem at top
  ctx.save();
  ctx.translate(canvas.width / 2, 68);
  ctx.fillStyle = '#F6C84C';
  // Book pages
  ctx.beginPath();
  ctx.moveTo(0, 16);
  ctx.quadraticCurveTo(-22, 3, -42, 10);
  ctx.lineTo(-38, -12);
  ctx.quadraticCurveTo(-18, -18, 0, -4);
  ctx.quadraticCurveTo(18, -18, 38, -12);
  ctx.lineTo(42, 10);
  ctx.quadraticCurveTo(22, 3, 0, 16);
  ctx.fill();

  // Star above book
  ctx.beginPath();
  for (let i = 0; i < 5; i++) {
    const angle = (i * 4 * Math.PI) / 5 - Math.PI / 2;
    const r = 14;
    const x = Math.cos(angle) * r;
    const y = -28 + Math.sin(angle) * r;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Thai School Name auto-fitted neatly within gold frame
  ctx.fillStyle = '#FFE074';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  fitCenteredText(ctx, 'โรงเรียนสาธิตเน็กโซรา', canvas.width - 140, 82, 44, 700);
  ctx.fillText('โรงเรียนสาธิตเน็กโซรา', canvas.width / 2, 174);

  // English subtitle
  ctx.fillStyle = '#E2E8F0';
  fitCenteredText(ctx, 'NEXORA DEMONSTRATION SCHOOL', canvas.width - 180, 30, 18, 600);
  ctx.fillText('NEXORA DEMONSTRATION SCHOOL', canvas.width / 2, 248);

  return finalizeColorTexture(canvas, maxAnisotropy);
}

export function createBannerSignTexture(
  title: string,
  bgColor: string,
  textColor: string,
  borderColor: string,
  maxAnisotropy: number,
  aspectRatio = 5.2
): THREE.CanvasTexture {
  const height = 256;
  const width = Math.max(640, Math.round(height * aspectRatio));
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = bgColor;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Outer trim & subtle inner accent line
  ctx.strokeStyle = borderColor;
  ctx.lineWidth = 14;
  ctx.strokeRect(12, 12, canvas.width - 24, canvas.height - 24);

  ctx.fillStyle = textColor;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  fitCenteredText(ctx, title, canvas.width - 120, 124, 52, 700);
  ctx.fillText(title, canvas.width / 2, canvas.height / 2 + 2);

  return finalizeColorTexture(canvas, maxAnisotropy);
}

export function createWayfindingTexture(
  lines: string[],
  maxAnisotropy: number
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 640;
  canvas.height = 320;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#0F295C';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.strokeStyle = '#F5C443';
  ctx.lineWidth = 10;
  ctx.strokeRect(10, 10, canvas.width - 20, canvas.height - 20);

  // Header bar
  ctx.fillStyle = '#1E3A8A';
  ctx.fillRect(16, 16, canvas.width - 32, 54);
  ctx.fillStyle = '#FFE074';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '700 32px "Prompt", "Sarabun", sans-serif';
  ctx.fillText('ป้ายบอกทาง · โรงเรียนสาธิตเน็กโซรา', canvas.width / 2, 44);

  const count = Math.max(1, lines.length);
  const startY = 108;
  const stepY = count > 1 ? 150 / (count - 1) : 0;

  lines.forEach((line, idx) => {
    const y = count === 1 ? 185 : startY + idx * stepY;
    ctx.fillStyle = idx % 2 === 0 ? '#FFFFFF' : '#BAE6FD';
    ctx.textAlign = 'left';
    fitCenteredText(ctx, line, canvas.width - 72, 38, 22, 600);
    ctx.fillText(line, 36, y);
  });

  return finalizeColorTexture(canvas, maxAnisotropy);
}

export function createGrassTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  // Mowed lawn stripes
  const stripeCount = 8;
  const stripeW = canvas.width / stripeCount;
  for (let i = 0; i < stripeCount; i++) {
    ctx.fillStyle = i % 2 === 0 ? '#67B848' : '#5CAE3E';
    ctx.fillRect(i * stripeW, 0, stripeW, canvas.height);
  }

  // Subtle organic low-poly speckles
  for (let i = 0; i < 420; i++) {
    const x = (Math.sin(i * 12.9898) * 43758.5453) % 1;
    const y = (Math.sin(i * 78.233) * 43758.5453) % 1;
    const px = Math.abs(x) * canvas.width;
    const py = Math.abs(y) * canvas.height;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(130, 212, 85, 0.25)' : 'rgba(56, 130, 38, 0.16)';
    ctx.fillRect(px, py, 6, 6);
  }

  const tex = finalizeColorTexture(canvas, maxAnisotropy);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 4);
  return tex;
}

export function createPaverTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#DBD4C8';
  ctx.fillRect(0, 0, 256, 256);

  ctx.strokeStyle = 'rgba(148, 138, 124, 0.35)';
  ctx.lineWidth = 2;
  const step = 32;
  for (let y = 0; y <= 256; y += step) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(256, y);
    ctx.stroke();
  }
  for (let x = 0; x <= 256; x += step) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 256);
    ctx.stroke();
  }

  const tex = finalizeColorTexture(canvas, maxAnisotropy);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(10, 10);
  return tex;
}

export function createRoadTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  // Asphalt base
  ctx.fillStyle = '#4B525E';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Subtle edge curbs/shoulders
  ctx.fillStyle = '#5F6775';
  ctx.fillRect(0, 0, canvas.width, 12);
  ctx.fillRect(0, canvas.height - 12, canvas.width, 12);

  // Solid outer lane borders
  ctx.fillStyle = '#E2E8F0';
  ctx.fillRect(0, 20, canvas.width, 4);
  ctx.fillRect(0, canvas.height - 24, canvas.width, 4);

  // Double yellow center line
  ctx.fillStyle = '#F5B82E';
  ctx.fillRect(0, canvas.height / 2 - 5, canvas.width, 4);
  ctx.fillRect(0, canvas.height / 2 + 2, canvas.width, 4);

  // Dashed lane dividers
  ctx.fillStyle = '#F1F5F9';
  for (let x = 0; x < canvas.width; x += 64) {
    ctx.fillRect(x + 12, 72, 34, 4);
    ctx.fillRect(x + 12, canvas.height - 76, 34, 4);
  }

  const tex = finalizeColorTexture(canvas, maxAnisotropy);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.repeat.set(4, 1);
  return tex;
}

export function createContactShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createRadialGradient(64, 64, 8, 64, 64, 62);
  grad.addColorStop(0, 'rgba(15, 23, 42, 0.35)');
  grad.addColorStop(0.6, 'rgba(15, 23, 42, 0.14)');
  grad.addColorStop(1, 'rgba(15, 23, 42, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);

  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}
