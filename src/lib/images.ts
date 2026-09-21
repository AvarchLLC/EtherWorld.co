/** SVG/GIF must not go through the resizing loader (animation / vector would be lost); render them as plain <img>. */
export function canOptimize(src: string): boolean {
  if (src.startsWith("/")) return true;
  try {
    const url = new URL(src);
    return url.protocol === "https:" && !/\.(svg|gif)$/i.test(url.pathname);
  } catch {
    return false;
  }
}
