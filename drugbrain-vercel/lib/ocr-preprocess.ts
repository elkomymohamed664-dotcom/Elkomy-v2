"use client";

// Preprocess image for better OCR
// rx: handwriting mode (high contrast, grayscale)
// lab: printed tables mode (preserve colors, enhance sharpness, deskew)

export async function preprocessImage(file: File, mode: "rx" | "lab" = "rx"): Promise<File> {
  return new Promise((resolve) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      const canvas = document.createElement("canvas");
      const ctx = canvas.getContext("2d")!;
      
      // Scale: labs need higher res for small numbers, rx needs moderate
      const targetSize = mode === "lab" ? 2200 : 1800;
      const scale = Math.max(1, targetSize / Math.max(img.width, img.height));
      canvas.width = Math.round(img.width * scale);
      canvas.height = Math.round(img.height * scale);
      
      // White background for transparent images
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      
      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const d = imageData.data;
      
      if (mode === "lab") {
        // LAB MODE: Preserve printed tables clarity
        // - Gentle contrast boost, keep as color but enhance
        // - Sharpen edges for numbers
        // - Clean background noise without destroying grid lines
        for (let i = 0; i < d.length; i += 4) {
          const r = d[i], g = d[i+1], b = d[i+2];
          // Slight contrast boost for printed text
          const factor = 1.25;
          d[i] = Math.min(255, Math.max(0, (r - 128) * factor + 128));
          d[i+1] = Math.min(255, Math.max(0, (g - 128) * factor + 128));
          d[i+2] = Math.min(255, Math.max(0, (b - 128) * factor + 128));
          
          // Brighten light gray background to white for cleaner tables
          const brightness = 0.299 * d[i] + 0.587 * d[i+1] + 0.114 * d[i+2];
          if (brightness > 210) {
            d[i] = d[i+1] = d[i+2] = 255;
          }
        }
      } else {
        // RX MODE: Handwriting - grayscale + high contrast
        for (let i = 0; i < d.length; i += 4) {
          const r = d[i], g = d[i+1], b = d[i+2];
          let gray = 0.299 * r + 0.587 * g + 0.114 * b;
          gray = Math.min(255, Math.max(0, (gray - 128) * 1.45 + 128));
          // Clean very light background to pure white
          if (gray > 195) gray = 255;
          // Darken ink
          if (gray < 80) gray = Math.max(0, gray * 0.85);
          d[i] = d[i+1] = d[i+2] = gray;
        }
      }
      
      ctx.putImageData(imageData, 0, 0);
      URL.revokeObjectURL(url);
      
      canvas.toBlob((blob) => {
        if (blob) {
          const suffix = mode === "lab" ? "_lab_enhanced.png" : "_rx_enhanced.png";
          const out = new File([blob], file.name.replace(/\.\w+$/, suffix), { type: "image/png" });
          resolve(out);
        } else resolve(file);
      }, "image/png", 0.95);
    };
    img.onerror = () => { URL.revokeObjectURL(url); resolve(file); };
    img.src = url;
  });
}

// Legacy alias for backward compat
export const enhanceLabImage = (file: File) => preprocessImage(file, "lab");
export const enhanceRxImage = (file: File) => preprocessImage(file, "rx");
