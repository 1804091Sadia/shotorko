// Screenshot → text, entirely in the browser (tesseract.js, Bangla + English).
// The image never leaves the device; only the OCR engine and language files
// are downloaded once from a public CDN and then cached by the browser.

export type OcrStage = 'loading' | 'reading';

export async function readImageText(
  image: Blob | string,
  onProgress: (stage: OcrStage, progress: number) => void,
): Promise<string> {
  const { createWorker } = await import('tesseract.js');
  onProgress('loading', 0);
  const worker = await createWorker(['ben', 'eng'], 1, {
    logger: (m: { status: string; progress: number }) => {
      if (m.status === 'recognizing text') onProgress('reading', m.progress ?? 0);
      else onProgress('loading', m.progress ?? 0);
    },
  });
  try {
    const { data } = await worker.recognize(image);
    return cleanOcr(data.text ?? '');
  } finally {
    await worker.terminate();
  }
}

export function cleanOcr(raw: string): string {
  return raw
    .replace(/\r/g, '')
    .split('\n')
    .map((l) => l.replace(/[ \t]+/g, ' ').trim())
    .join('\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

/** Downscale very large screenshots so OCR stays fast on low-end phones. */
export async function shrinkImage(file: Blob, maxSide = 2200): Promise<Blob> {
  try {
    const bmp = await createImageBitmap(file);
    const scale = Math.min(1, maxSide / Math.max(bmp.width, bmp.height));
    if (scale >= 1) return file;
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(bmp.width * scale);
    canvas.height = Math.round(bmp.height * scale);
    canvas.getContext('2d')?.drawImage(bmp, 0, 0, canvas.width, canvas.height);
    return await new Promise<Blob>((res) => canvas.toBlob((b) => res(b ?? file), 'image/png'));
  } catch {
    return file;
  }
}
