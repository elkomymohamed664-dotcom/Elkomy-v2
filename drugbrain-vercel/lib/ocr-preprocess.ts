"use client";

// Preprocess image for better OCR
// rx: handwriting mode (crop black bars, upscale, high contrast)
// lab: printed tables mode (preserve colors, enhance sharpness)

function cropBlackBars(imageData: ImageData, w: number, h: number): { x:number, y:number, w:number, h:number } | null {
  const d = imageData.data;
  // Sample border darkness: if average brightness < 35 on edge, it's black bar / shadow
  const isDark = (r:number,g:number,b:number) => (0.299*r+0.587*g+0.114*b) < 35;
  // Find first non-black column from left/right and row from top/bottom
  let left = 0, right = w-1, top = 0, bottom = h-1;

  // Scan from left: if >70% of column is dark, it's padding
  for (let x=0; x < w*0.3; x++) {
    let darkCount = 0;
    for (let y= h*0.2; y < h*0.8; y+=4) {
      const i = (y*w + x)*4;
      if (isDark(d[i], d[i+1], d[i+2])) darkCount++;
    }
    const samples = Math.floor((h*0.6)/4);
    if (darkCount / samples > 0.65) left = x+1;
    else break;
  }
  for (let x=w-1; x > w*0.7; x--) {
    let darkCount = 0;
    for (let y= h*0.2; y < h*0.8; y+=4) {
      const i = (y*w + x)*4;
      if (isDark(d[i], d[i+1], d[i+2])) darkCount++;
    }
    const samples = Math.floor((h*0.6)/4);
    if (darkCount / samples > 0.65) right = x-1;
    else break;
  }
  for (let y=0; y < h*0.3; y++) {
    let darkCount = 0;
    for (let x= w*0.2; x < w*0.8; x+=4) {
      const i = (y*w + x)*4;
      if (isDark(d[i], d[i+1], d[i+2])) darkCount++;
    }
    const samples = Math.floor((w*0.6)/4);
    if (darkCount / samples > 0.65) top = y+1;
    else break;
  }
  for (let y=h-1; y > h*0.7; y--) {
    let darkCount = 0;
    for (let x= w*0.2; x < w*0.8; x+=4) {
      const i = (y*w + x)*4;
      if (isDark(d[i], d[i+1], d[i+2])) darkCount++;
    }
    const samples = Math.floor((w*0.6)/4);
    if (darkCount / samples > 0.65) bottom = y-1;
    else break;
  }
  const cw = right - left + 1;
  const ch = bottom - top + 1;
  // Only crop if we actually found significant bars (>2% each side)
  if (left > w*0.015 || (w-1-right) > w*0.015 || top > h*0.015 || (h-1-bottom) > h*0.015) {
    // Ensure we keep at least 50% of image
    if (cw > w*0.5 && ch > h*0.5) return { x:left, y:top, w:cw, h:ch };
  }
  return null;
}

export async function preprocessImage(file: File, mode: "rx" | "lab" = "rx"): Promise<File> {
  return new Promise((resolve) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      // First pass: draw at original size to detect black bars
      const tmpCanvas = document.createElement("canvas");
      const tmpCtx = tmpCanvas.getContext("2d")!;
      tmpCanvas.width = img.width;
      tmpCanvas.height = img.height;
      tmpCtx.drawImage(img, 0, 0);
      let sx = 0, sy = 0, sw = img.width, sh = img.height;
      try {
        const tmpData = tmpCtx.getImageData(0, 0, img.width, img.height);
        const crop = cropBlackBars(tmpData, img.width, img.height);
        if (crop) {
          sx = crop.x; sy = crop.y; sw = crop.w; sh = crop.h;
        }
      } catch {}

      const canvas = document.createElement("canvas");
      const ctx = canvas.getContext("2d")!;

      // Scale: labs 2200, rx 3000+ for landline-phone blurry handwriting (user: حتى لو تليفون أرضي)
      const targetSize = mode === "lab" ? 2200 : 3200; // max for worst phone
      const scale = Math.max(1.4, targetSize / Math.max(sw, sh)); // always upscale 1.4x even if already large
      canvas.width = Math.round(sw * scale);
      canvas.height = Math.round(sh * scale);

      // White background
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      // Draw cropped region scaled
      ctx.drawImage(img, sx, sy, sw, sh, 0, 0, canvas.width, canvas.height);

      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const d = imageData.data;

      if (mode === "lab") {
        // LAB: gentle contrast, clean background
        for (let i = 0; i < d.length; i += 4) {
          const r = d[i], g = d[i+1], b = d[i+2];
          const factor = 1.25;
          d[i] = Math.min(255, Math.max(0, (r - 128) * factor + 128));
          d[i+1] = Math.min(255, Math.max(0, (g - 128) * factor + 128));
          d[i+2] = Math.min(255, Math.max(0, (b - 128) * factor + 128));
          const brightness = 0.299 * d[i] + 0.587 * d[i+1] + 0.114 * d[i+2];
          if (brightness > 210) d[i] = d[i+1] = d[i+2] = 255;
        }
      } else {
        // RX: aggressive for landline-phone (very blurry/dark) — stronger contrast + shadow kill
        for (let i = 0; i < d.length; i += 4) {
          const r = d[i], g = d[i+1], b = d[i+2];
          let gray = 0.299 * r + 0.587 * g + 0.114 * b;
          gray = (gray - 100) * 2.0 + 128; // 2.0 contrast for faint landline
          gray = Math.max(0, Math.min(255, gray));
          if (gray > 175) gray = 255; // kill light gray background/shadow
          else if (gray < 65) gray = Math.max(0, gray * 0.75); // deepen ink
          else if (gray > 150 && gray < 175) gray = 255;
          d[i] = d[i+1] = d[i+2] = gray;
        }
        ctx.putImageData(imageData, 0, 0);
        // Sharpen: convolution for handwriting clarity (stronger than lab)
        try {
          const w = canvas.width, h = canvas.height;
          const src = ctx.getImageData(0, 0, w, h);
          const dst = ctx.createImageData(w, h);
          const s = src.data, d2 = dst.data;
          // Sharpen kernel: [0,-1,0,-1,5,-1,0,-1,0] - strength 0.6
          for (let y = 1; y < h - 1; y++) {
            for (let x = 1; x < w - 1; x++) {
              const idx = (y * w + x) * 4;
              let sum = 0;
              for (let ky = -1; ky <= 1; ky++) {
                for (let kx = -1; kx <= 1; kx++) {
                  const kidx = ((y + ky) * w + (x + kx)) * 4;
                  const kv = ky === 0 && kx === 0 ? 5 : ky === 0 || kx === 0 ? -1 : 0;
                  sum += s[kidx] * kv;
                }
              }
              const v = Math.max(0, Math.min(255, sum));
              // Blend 60% sharpen + 40% original for natural look
              d2[idx] = d2[idx+1] = d2[idx+2] = Math.round(v * 0.6 + s[idx] * 0.4);
              d2[idx+3] = 255;
            }
          }
          // copy borders
          for (let x = 0; x < w; x++) { for (let y of [0, h-1]) { const i=(y*w+x)*4; d2[i]=s[i]; d2[i+1]=s[i+1]; d2[i+2]=s[i+2]; d2[i+3]=255; } }
          for (let y = 0; y < h; y++) { for (let x of [0, w-1]) { const i=(y*w+x)*4; d2[i]=s[i]; d2[i+1]=s[i+1]; d2[i+2]=s[i+2]; d2[i+3]=255; } }
          ctx.putImageData(dst, 0, 0);
        } catch {}
      }
      URL.revokeObjectURL(url);

      canvas.toBlob((blob) => {
        if (blob) {
          const suffix = mode === "lab" ? "_lab_enhanced.png" : "_rx_enhanced.png";
          const out = new File([blob], file.name.replace(/\.\w+$/, suffix), { type: "image/png" });
          resolve(out);
        } else resolve(file);
      }, "image/png", 0.92);
    };
    img.onerror = () => { URL.revokeObjectURL(url); resolve(file); };
    img.src = url;
  });
}

// Legacy alias
export const enhanceLabImage = (file: File) => preprocessImage(file, "lab");
export const enhanceRxImage = (file: File) => preprocessImage(file, "rx");
