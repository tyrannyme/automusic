// The panel that shows the lights, and how it stands in the room.
import { about, mul, phone, RIGHT } from "./hold.js";
import { stand, HW } from "./film.js";

const Y = [0, 1, 0];
const linear = (hex) => [1, 3, 5].map((i) => (parseInt(hex.slice(i, i + 2), 16) / 255) ** 2.2);
export const FLOOR = -0.6413;
export const LIGHT = { tint: linear("#10c4b2"), strength: 0.8, lamp: 1.35, key: 0.74 };
export const PLATE = "#12b5a5";
const pose = (front, back) => ({
  front: mul(about(RIGHT, 0.02), about(Y, front)),
  back: mul(about(RIGHT, -0.03), about(Y, back)),
  face: [0, 0, -1],
  half: [1.14, 0.642, 0.05],
  at: (q) => stand(q, FLOOR),
});
const large = pose(0.3, Math.PI - 0.12),
  small = pose(0.16, Math.PI - 0.05);
export const look = () => (phone.matches ? small : large);
// The app's window is a little higher than the film.
export const TALL = (HW * 10) / 16;
export const WINDOW = [0.17, 0.15, 0.2]; // the light it gives off
export const lower = {
  ...large,
  front: about(Y, -0.24),
  half: [1.14, TALL, 0.05],
  at: (q) => stand(q, FLOOR, TALL),
};
