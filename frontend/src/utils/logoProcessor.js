/**
 * Automatically removes solid outer background (white/uniform corner color)
 * via edge flood-fill and trims transparent margins so only the logo remains.
 */
export async function processLogoFile(file, { removeBackground = true } = {}) {
  if (!file || file.type === 'image/svg+xml' || file.name.toLowerCase().endsWith('.svg')) {
    return file;
  }

  const imageUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Gagal membaca file gambar logo'));
      el.src = imageUrl;
    });

    const maxDim = 1200;
    const scale = Math.min(1, maxDim / Math.max(img.naturalWidth || 1, img.naturalHeight || 1));
    const w = Math.max(1, Math.round(img.naturalWidth * scale));
    const h = Math.max(1, Math.round(img.naturalHeight * scale));

    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    ctx.drawImage(img, 0, 0, w, h);

    const imgData = ctx.getImageData(0, 0, w, h);
    const data = imgData.data;

    if (removeBackground) {
      const cornerCoords = [
        [0, 0],
        [w - 1, 0],
        [0, h - 1],
        [w - 1, h - 1]
      ];
      const opaqueCorners = cornerCoords
        .map(([cx, cy]) => {
          const idx = (cy * w + cx) * 4;
          return { r: data[idx], g: data[idx + 1], b: data[idx + 2], a: data[idx + 3] };
        })
        .filter((c) => c.a > 200);

      if (opaqueCorners.length > 0) {
        const bg = opaqueCorners[0];
        const visited = new Uint8Array(w * h);
        const queue = new Int32Array(w * h);
        let head = 0;
        let tail = 0;

        const colorDist = (idx) => {
          const dr = data[idx] - bg.r;
          const dg = data[idx + 1] - bg.g;
          const db = data[idx + 2] - bg.b;
          return Math.sqrt(dr * dr + dg * dg + db * db);
        };

        const enqueueIfBg = (x, y) => {
          if (x < 0 || x >= w || y < 0 || y >= h) return;
          const p = y * w + x;
          if (visited[p]) return;
          const idx = p * 4;
          if (data[idx + 3] < 16) {
            visited[p] = 1;
            queue[tail++] = p;
            return;
          }
          const d = colorDist(idx);
          if (d <= 48) {
            visited[p] = 1;
            data[idx + 3] = 0;
            queue[tail++] = p;
          } else if (d <= 78) {
            visited[p] = 1;
            const ratio = (d - 48) / 30;
            data[idx + 3] = Math.round(data[idx + 3] * ratio);
          }
        };

        for (let x = 0; x < w; x += 1) {
          enqueueIfBg(x, 0);
          enqueueIfBg(x, h - 1);
        }
        for (let y = 1; y < h - 1; y += 1) {
          enqueueIfBg(0, y);
          enqueueIfBg(w - 1, y);
        }

        while (head < tail) {
          const p = queue[head++];
          const px = p % w;
          const py = (p - px) / w;
          enqueueIfBg(px - 1, py);
          enqueueIfBg(px + 1, py);
          enqueueIfBg(px, py - 1);
          enqueueIfBg(px, py + 1);
        }

        ctx.putImageData(imgData, 0, 0);
      }
    }

    // Trim transparent margins tightly around the logo
    let minX = w;
    let minY = h;
    let maxX = -1;
    let maxY = -1;
    for (let y = 0; y < h; y += 1) {
      for (let x = 0; x < w; x += 1) {
        if (data[(y * w + x) * 4 + 3] > 12) {
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
        }
      }
    }

    let outCanvas = canvas;
    if (maxX >= minX && maxY >= minY) {
      const pad = 2;
      const sx = Math.max(0, minX - pad);
      const sy = Math.max(0, minY - pad);
      const sw = Math.min(w - sx, maxX - minX + 1 + pad * 2);
      const sh = Math.min(h - sy, maxY - minY + 1 + pad * 2);
      outCanvas = document.createElement('canvas');
      outCanvas.width = sw;
      outCanvas.height = sh;
      outCanvas.getContext('2d').drawImage(canvas, sx, sy, sw, sh, 0, 0, sw, sh);
    }

    const blob = await new Promise((resolve) => outCanvas.toBlob(resolve, 'image/png'));
    if (!blob) return file;

    const baseName = file.name.replace(/\.[^.]+$/, '');
    return new File([blob], `${baseName}_clean.png`, { type: 'image/png' });
  } finally {
    URL.revokeObjectURL(imageUrl);
  }
}
