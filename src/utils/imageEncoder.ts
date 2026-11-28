export interface EncodedPhotoResult {
  jpegDataUrl: string;
  width: number;
  height: number;
  byteSize: number;
  wasConvertedFromHeic: boolean;
  originalFormat: string;
}

function isHeicFile(file: File): boolean {
  const lowerName = file.name.toLowerCase();
  const lowerType = file.type.toLowerCase();
  return (
    lowerType.includes('heic') ||
    lowerType.includes('heif') ||
    lowerName.endsWith('.heic') ||
    lowerName.endsWith('.heif')
  );
}

async function decodeImageSource(blob: Blob): Promise<{
  draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void;
  width: number;
  height: number;
  cleanup: () => void;
}> {
  if ('createImageBitmap' in globalThis) {
    try {
      const bitmap = await createImageBitmap(blob, {
        imageOrientation: 'from-image',
      });
      return {
        width: bitmap.width,
        height: bitmap.height,
        draw: (ctx, w, h) => ctx.drawImage(bitmap, 0, 0, w, h),
        cleanup: () => bitmap.close(),
      };
    } catch {
      // Fall back to HTMLImageElement below
    }
  }

  const objectUrl = URL.createObjectURL(blob);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Browser could not decode image directly'));
      el.src = objectUrl;
    });
    return {
      width: img.naturalWidth || img.width,
      height: img.naturalHeight || img.height,
      draw: (ctx, w, h) => ctx.drawImage(img, 0, 0, w, h),
      cleanup: () => URL.revokeObjectURL(objectUrl),
    };
  } catch (err) {
    URL.revokeObjectURL(objectUrl);
    throw err;
  }
}

/**
 * Converts any iPhone/Android/Desktop image (including iPhone .HEIC / .HEIF, .PNG, .WEBP, .JPG)
 * into a clean, EXIF-oriented, compact JPEG Data URL sized to fit effortlessly inside an
 * encrypted 24-day `.allourlove` device-to-device payload.
 */
export async function encodePhotoToJpeg(
  file: File,
  maxDimension = 960,
  targetMaxBytes = 155_000
): Promise<EncodedPhotoResult> {
  const fromHeic = isHeicFile(file);
  const originalFormat = fromHeic
    ? 'iPhone HEIC/HEIF'
    : (file.type.replace('image/', '').toUpperCase() || 'IMAGE');

  let decoded: Awaited<ReturnType<typeof decodeImageSource>> | null = null;

  try {
    // 1. Try native decode first (iOS Safari natively decodes HEIC with full hardware speed!)
    decoded = await decodeImageSource(file);
  } catch (nativeErr) {
    if (fromHeic) {
      // 2. Fallback to heic2any on Chrome / Firefox / Desktop browsers
      try {
        const heicMod = await import('heic2any');
        const converter = (heicMod.default ?? heicMod) as (opts: {
          blob: Blob;
          toType: string;
          quality: number;
        }) => Promise<Blob | Blob[]>;
        const converted = await converter({
          blob: file,
          toType: 'image/jpeg',
          quality: 0.86,
        });
        const jpegBlob = Array.isArray(converted) ? converted[0] : converted;
        decoded = await decodeImageSource(jpegBlob);
      } catch (heicErr) {
        throw new Error(
          'Could not convert iPhone HEIC photo in this browser. Try selecting a JPG/PNG or opening on iPhone Safari.',
          { cause: heicErr }
        );
      }
    } else {
      throw new Error('Unable to read that photo file. Please choose a JPG, PNG, WebP, or HEIC photo.', {
        cause: nativeErr,
      });
    }
  }

  try {
    const scale = Math.min(1, maxDimension / Math.max(decoded.width, decoded.height));
    const targetW = Math.max(1, Math.round(decoded.width * scale));
    const targetH = Math.max(1, Math.round(decoded.height * scale));

    const canvas = document.createElement('canvas');
    canvas.width = targetW;
    canvas.height = targetH;

    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Could not initialize 2D canvas for JPEG encoding.');
    }

    // Fill warm white base in case source is transparent PNG
    ctx.fillStyle = '#fffaf5';
    ctx.fillRect(0, 0, targetW, targetH);
    decoded.draw(ctx, targetW, targetH);

    let quality = 0.8;
    let jpegDataUrl = canvas.toDataURL('image/jpeg', quality);
    let byteSize = Math.round((jpegDataUrl.length * 3) / 4);

    while (byteSize > targetMaxBytes && quality > 0.5) {
      quality = Number((quality - 0.08).toFixed(2));
      jpegDataUrl = canvas.toDataURL('image/jpeg', quality);
      byteSize = Math.round((jpegDataUrl.length * 3) / 4);
    }

    return {
      jpegDataUrl,
      width: targetW,
      height: targetH,
      byteSize,
      wasConvertedFromHeic: fromHeic,
      originalFormat,
    };
  } finally {
    decoded.cleanup();
  }
}

export function formatByteSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}
