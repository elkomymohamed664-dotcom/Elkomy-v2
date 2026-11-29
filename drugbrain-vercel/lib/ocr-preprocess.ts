"use client";

// Preprocess image for better OCR (handwriting)
// Returns a new File-like Blob (as File) with enhanced contrast
export async function preprocessImage(file: File): Promise<File> {
  return new Promise((resolve) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      const canvas = document.createElement("canvas");
      const ctx = canvas.getContext("2d")!;
      // Scale up small images for better OCR (2x)
      const scale = Math.max(1, 1800 / Math.max(img.width, img.height));
      canvas.width = img.width * scale;
      canvas.height = img.height * scale;
      // Draw
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      // Get data for filtering
      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const d = imageData.data;
      // Simple filter: grayscale + increase contrast + threshold
      for (let i = 0; i < d.length; i += 4) {
        const r = d[i], g = d[i+1], b = d[i+2];
        // grayscale luminance
        let gray = 0.299*r + 0.587*g + 0.114*b;
        // increase contrast
        gray = Math.min(255, Math.max(0, (gray - 128) * 1.4 + 128));
        // slight threshold to clean background
        // keep as grayscale
        d[i]=d[i+1]=d[i+2]=gray;
      }
      ctx.putImageData(imageData, 0, 0);
      URL.revokeObjectURL(url);
      canvas.toBlob((blob) => {
        if (blob) {
          const out = new File([blob], file.name.replace(/\.\w+$/, "_enhanced.png"), { type: "image/png" });
          resolve(out);
        } else resolve(file);
      }, "image/png", 0.95);
    };
    img.onerror = () => { URL.revokeObjectURL(url); resolve(file); };
    img.src = url;
  });
}
