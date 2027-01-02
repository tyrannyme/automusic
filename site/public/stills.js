// The pictures steps.js shows, drawn by stills.cjs
const STEPS = 18;
const pictures = (format) => ({
  front: [`/art/v1/front-${format}.webp`],
  turn: Array.from({ length: STEPS - 1 }, (_, i) => `/art/v1/turn-${i + 1}-${format}.webp`),
  back: [`/art/v1/back-${format}.webp`],
});
export const wide = pictures("wide");
export const tall = pictures("tall");
