export async function trimTransparentPng(blob: Blob): Promise<File> {
  const objectUrl = URL.createObjectURL(blob);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = () =>
        reject(new Error("Failed to decode background-removed PNG."));
      image.src = objectUrl;
    });

    const width = img.naturalWidth;
    const height = img.naturalHeight;
    if (!width || !height) {
      throw new Error("Processed image has invalid dimensions.");
    }

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    if (!ctx) {
      throw new Error("Canvas 2D context is unavailable on this device.");
    }

    ctx.drawImage(img, 0, 0, width, height);
    const { data } = ctx.getImageData(0, 0, width, height);

    let hasTransparentPixel = false;
    let minX = width;
    let minY = height;
    let maxX = -1;
    let maxY = -1;

    for (let y = 0; y < height; y++) {
      const rowOffset = y * width * 4;
      for (let x = 0; x < width; x++) {
        const alpha = data[rowOffset + x * 4 + 3];
        if (alpha === 0) {
          hasTransparentPixel = true;
        }
        if (alpha > 15) {
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
        }
      }
    }

    if (!hasTransparentPixel) {
      throw new Error(
        "Background removal did not produce transparent pixels (alpha === 0). Please try a clearer photo or turn off Auto-Remove Background."
      );
    }

    if (maxX < minX || maxY < minY) {
      throw new Error(
        "No visible bottle subject was detected after background removal."
      );
    }

    const cropW = maxX - minX + 1;
    const cropH = maxY - minY + 1;
    const marginX = Math.max(2, Math.round(cropW * 0.02));
    const marginY = Math.max(2, Math.round(cropH * 0.02));

    const outCanvas = document.createElement("canvas");
    outCanvas.width = cropW + marginX * 2;
    outCanvas.height = cropH + marginY * 2;
    const outCtx = outCanvas.getContext("2d");
    if (!outCtx) {
      throw new Error("Failed to initialize output canvas.");
    }

    outCtx.drawImage(
      canvas,
      minX,
      minY,
      cropW,
      cropH,
      marginX,
      marginY,
      cropW,
      cropH
    );

    const trimmedBlob = await new Promise<Blob>((resolve, reject) => {
      outCanvas.toBlob(
        (b) => {
          if (b) resolve(b);
          else reject(new Error("Failed to export trimmed PNG."));
        },
        "image/png",
        1
      );
    });

    return new File([trimmedBlob], "bottle-cutout.png", { type: "image/png" });
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}
