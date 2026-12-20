import sampled from './at-image-colours.json';

export type ImageColour = { colour: string; hue: number; saturation: number; lightness: number; r: number; g: number; b: number };
type Image = { src: string; width: number; height: number };
const colours: Record<string, ImageColour> = sampled;
export const imageColour = (image: Pick<Image, 'src'>): ImageColour => colours[image.src] ?? { colour: 'var(--color-at-surface)', hue: 0, saturation: 0, lightness: 0, r: 0, g: 0, b: 0 };
export function colourGroup(image: Image): number {
  const c = imageColour(image);
  // Warm reds/pinks first, then gold, green, blue and violet; monochromes at the end.
  if (c.lightness < .15) return 10;
  if (c.lightness > .85 || c.saturation < .12) return 9;
  return Math.floor(((c.hue + 30) % 360) / 45);
}
const distance = (a: Image, b: Image) => {
  const x = imageColour(a), y = imageColour(b);
  return Math.hypot(x.r - y.r, x.g - y.g, x.b - y.b);
};
/** Balance neighbours within hue bands, never moving a neutral back into the colour flow. */
export function colourFlow<T>(items: readonly T[], image: (item: T) => Image, columns = 1): T[] {
  const groups = new Map<number, T[]>();
  for (const item of items) { const key = colourGroup(image(item)); const list = groups.get(key) ?? []; list.push(item); groups.set(key, list); }
  const out: T[] = [];
  for (const [, group] of [...groups].sort(([a], [b]) => a - b)) {
    const remaining = [...group].sort((a, b) => imageColour(image(a)).hue - imageColour(image(b)).hue || image(a).src.localeCompare(image(b).src));
    while (remaining.length) {
      const previous = out.at(-1), above = columns > 1 ? out[out.length - columns] : undefined;
      let best = 0, bestScore = -Infinity;
      remaining.forEach((item, i) => {
        const pic = image(item);
        const orientationBonus = previous && (pic.width < pic.height) !== (image(previous).width < image(previous).height) ? 110 : 0;
        const leftDistance = previous ? distance(pic, image(previous)) : 0;
        const topDistance = above ? distance(pic, image(above)) : 0;
        const similarityPenalty = (previous && leftDistance < 28 ? 220 : 0) + (above && topDistance < 28 ? 160 : 0);
        const score = orientationBonus + Math.min(leftDistance, 100) + Math.min(topDistance, 80) * .5 - similarityPenalty - i * 2;
        if (score > bestScore) { best = i; bestScore = score; }
      });
      const chosen = remaining.splice(best, 1)[0]; if (chosen) out.push(chosen);
    }
  }
  return out;
}
export function colourThumbnails<T extends Image>(images: readonly T[]): { item: T; index: number }[] {
  const cover = images[0];
  if (!cover) return [];
  return [cover, ...colourFlow(images.slice(1), item => item)].map((item, index) => ({ item, index }));
}
