/**
 * Compresses a photo/screenshot in the browser before upload: longest side ≤ 1280 px, JPEG,
 * stepping quality down until it's under ~450 KB. Returns a data URL.
 */
const MAX_SIDE = 1280;
const TARGET_BYTES = 450 * 1024;
export const MAX_SOURCE_BYTES = 15 * 1024 * 1024;

async function decode(file: File): Promise<{ img: CanvasImageSource; w: number; h: number; done: () => void }> {
  if ("createImageBitmap" in window) {
    try {
      const bmp = await createImageBitmap(file, { imageOrientation: "from-image" });
      return { img: bmp, w: bmp.width, h: bmp.height, done: () => bmp.close() };
    } catch {
      /* fall back to <img> (e.g. HEIC on Safari) */
    }
  }
  const url = URL.createObjectURL(file);
  const img = new Image();
  img.decoding = "async";
  img.src = url;
  await img.decode();
  return { img, w: img.naturalWidth, h: img.naturalHeight, done: () => URL.revokeObjectURL(url) };
}

export async function compressImage(file: File): Promise<{ dataUrl: string; bytes: number }> {
  if (!file.type.startsWith("image/") && !/\.(jpe?g|png|webp|heic|heif)$/i.test(file.name)) throw new Error("Please choose an image (JPG or PNG screenshot).");
  if (file.size > MAX_SOURCE_BYTES) throw new Error("That file is over 15 MB. Please choose a screenshot instead.");

  let src;
  try {
    src = await decode(file);
  } catch {
    throw new Error("We couldn't read that image. Please take a normal screenshot (JPG or PNG) and try again.");
  }
  const scale = Math.min(1, MAX_SIDE / Math.max(src.w, src.h));
  const w = Math.max(1, Math.round(src.w * scale));
  const h = Math.max(1, Math.round(src.h * scale));
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#fff"; // transparent PNGs → white, not black
  ctx.fillRect(0, 0, w, h);
  ctx.drawImage(src.img, 0, 0, w, h);
  src.done();

  let dataUrl = "";
  for (const q of [0.72, 0.6, 0.5, 0.4]) {
    dataUrl = canvas.toDataURL("image/jpeg", q);
    if (dataUrl.length * 0.75 <= TARGET_BYTES) break;
  }
  return { dataUrl, bytes: Math.round(dataUrl.length * 0.75) };
}
