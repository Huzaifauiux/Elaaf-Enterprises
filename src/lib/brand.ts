import { u } from "@/data/url";

/** The company logo, for artwork drawn on a canvas (jersey, ball, gloves). */
let image: HTMLImageElement | null = null;

/** Runs `draw` once the logo file has loaded (immediately if it already has). */
export function onBrandLogo(draw: (logo: HTMLImageElement) => void) {
  if (!image) {
    image = new Image();
    image.src = u("/logo.png");
  }
  const img = image;
  if (img.complete && img.naturalWidth) draw(img);
  else img.addEventListener("load", () => draw(img), { once: true });
}

/** Logo on a round patch, so it stays visible on any shirt or panel colour. */
export function drawBrandMark(ctx: CanvasRenderingContext2D, logo: HTMLImageElement, cx: number, cy: number, size: number) {
  ctx.save();
  ctx.fillStyle = "#111214";
  ctx.beginPath();
  ctx.arc(cx, cy, size * 0.58, 0, Math.PI * 2);
  ctx.fill();
  const scale = size / Math.max(logo.naturalWidth, logo.naturalHeight);
  const w = logo.naturalWidth * scale;
  const h = logo.naturalHeight * scale;
  ctx.drawImage(logo, cx - w / 2, cy - h / 2, w, h);
  ctx.restore();
}
