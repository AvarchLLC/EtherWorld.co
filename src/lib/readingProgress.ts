/** How far through `target` the viewport has scrolled, as 0–1. Shared by the visual progress bar and the
 * "X min left" sidebar readout so they can never disagree. Pure DOM math — no React, safe anywhere. */
export function computeReadingProgress(target: HTMLElement): number {
  const rect = target.getBoundingClientRect();
  const total = rect.height - window.innerHeight * 0.6;
  return Math.min(1, Math.max(0, -rect.top / Math.max(total, 1)));
}
