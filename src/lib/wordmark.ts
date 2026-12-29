import data from "@/content/wordmark.json";

const SIZE: Record<string, number> = { M: 2, L: 2, Q: 4, C: 6, Z: 0 };

export const OPEN_WIDTH = data.open.width;
export const LETTERS = data.commands.length;
/** Letters before this index belong to the left side of the shared wall. */
export const WALL_LETTER = 4;

const mix = (a: number, b: number, t: number) => a + (b - a) * t;

/** Outline of one letter. t = 0 is the closed (narrow) name, t = 1 the open (wide) one. */
export function letterPath(index: number, t: number, offset = 0) {
  const closed = data.closed.points[index];
  const open = data.open.points[index];
  let path = "";
  let i = 0;
  for (const command of data.commands[index]) {
    path += command;
    for (let n = 0; n < SIZE[command]; n += 1, i += 1) {
      const value = mix(closed[i], open[i], t) + (i % 2 === 0 ? offset : 0);
      path += `${n ? " " : ""}${Math.round(value * 10) / 10}`;
    }
  }
  return path;
}

export const nameWidth = (t: number) => mix(data.closed.width, data.open.width, t);
export const wallPosition = (t: number) => mix(data.closed.wall, data.open.wall, t);
