/**
 * Turns Natural Earth's land outlines into the coarse land/sea grid the hero
 * globe uses, and writes `lib/landMask.ts`.
 *
 * A one-off tool, like `scripts/make-og.mjs`. It is not part of the build and
 * the project gains no dependency from it: the data is downloaded by hand,
 * rasterised once, and only the result — about three thousand characters — is
 * committed. Re-run it only to change the resolution.
 *
 * Get the data first. It is Natural Earth, which is public domain, in Mike
 * Bostock's TopoJSON redistribution (ISC):
 *
 *   mkdir -p /tmp/land && cd /tmp/land
 *   curl -sL -o world-atlas.tgz \
 *     https://registry.npmjs.org/world-atlas/-/world-atlas-2.0.2.tgz
 *   tar -xzf world-atlas.tgz
 *
 * Then, from the repository root:
 *
 *   node scripts/make-land-mask.mjs /tmp/land/package/land-50m.json
 *
 * Resolution is a byte budget, not a quality setting. The globe is about
 * 400 px across, so a degree of longitude is roughly two pixels at the centre
 * and less towards the edges; past one degree the extra detail cannot be seen
 * and only costs download. 360x180 encodes to ~1.7 KB gzipped, which is what
 * the 3D budget in `brand/budgets.json` can afford.
 */
import {readFileSync, writeFileSync, existsSync} from 'node:fs';
import {resolve} from 'node:path';
import {gzipSync} from 'node:zlib';

const root = resolve(import.meta.dirname, '..');
const source = process.argv[2];
const WIDTH = Number(process.argv[3] || 360);
const HEIGHT = WIDTH / 2;

if (!source || !existsSync(source)) {
  console.error('Pass the path to land-50m.json. See the comment at the top of this file.');
  process.exit(1);
}

const topology = JSON.parse(readFileSync(source, 'utf8'));
const {scale, translate} = topology.transform;

/*
 * TopoJSON stores each arc as one absolute point followed by deltas, all
 * quantised to a grid; undoing both gives degrees.
 */
const arcs = topology.arcs.map((arc) => {
  let x = 0;
  let y = 0;
  return arc.map(([dx, dy]) => {
    x += dx;
    y += dy;
    return [x * scale[0] + translate[0], y * scale[1] + translate[1]];
  });
});

// A negative arc index means that arc walked backwards; ~i is its real index.
const ring = (indices) => {
  const points = [];
  for (const index of indices) {
    const arc = index < 0 ? [...arcs[~index]].reverse() : arcs[index];
    points.push(...(points.length ? arc.slice(1) : arc));
  }
  return points;
};

const polygons = [];
for (const geometry of topology.objects.land.geometries) {
  const list = geometry.type === 'Polygon' ? [geometry.arcs] : geometry.arcs;
  for (const polygon of list) polygons.push(polygon.map(ring));
}

/*
 * Even-odd crossing count over every ring of a polygon at once. Counting all
 * the rings together rather than treating one as the outline and the rest as
 * holes means lakes come out as sea without the code needing to know which
 * ring is which.
 */
const inside = (rings, lon, lat) => {
  let hit = false;
  for (const r of rings) {
    for (let i = 0, j = r.length - 1; i < r.length; j = i, i += 1) {
      const [xi, yi] = r[i];
      const [xj, yj] = r[j];
      if (yi > lat !== yj > lat && lon < ((xj - xi) * (lat - yi)) / (yj - yi) + xi) hit = !hit;
    }
  }
  return hit;
};

// Bounding boxes first: most of the 1,419 polygons are nowhere near most cells.
const boxes = polygons.map((rings) => {
  let x0 = 180;
  let y0 = 90;
  let x1 = -180;
  let y1 = -90;
  for (const r of rings) {
    for (const [x, y] of r) {
      if (x < x0) x0 = x;
      if (x > x1) x1 = x;
      if (y < y0) y0 = y;
      if (y > y1) y1 = y;
    }
  }
  return [x0, y0, x1, y1];
});

const bits = new Uint8Array(WIDTH * HEIGHT);
for (let row = 0; row < HEIGHT; row += 1) {
  const lat = 90 - ((row + 0.5) / HEIGHT) * 180;
  for (let col = 0; col < WIDTH; col += 1) {
    const lon = -180 + ((col + 0.5) / WIDTH) * 360;
    for (let p = 0; p < polygons.length; p += 1) {
      const [x0, y0, x1, y1] = boxes[p];
      if (lon < x0 || lon > x1 || lat < y0 || lat > y1) continue;
      if (inside(polygons[p], lon, lat)) {
        bits[row * WIDTH + col] = 1;
        break;
      }
    }
  }
}

const landCells = bits.reduce((total, bit) => total + bit, 0);

/*
 * Run-length encoded, because a map of the world is mostly long stretches of
 * the same thing. Runs alternate, starting from sea, and each length is one
 * character of a 64-letter alphabet. A run longer than 63 is written as a full
 * run, an empty run of the other kind, and the remainder — which costs two
 * extra characters per ocean and saves far more than it spends.
 */
const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
let encoded = '';
let value = 0;
let run = 0;
const flush = () => {
  while (run > 63) {
    encoded += ALPHABET[63] + ALPHABET[0];
    run -= 63;
  }
  encoded += ALPHABET[run];
};
for (const bit of bits) {
  if (bit === value) run += 1;
  else {
    flush();
    value = bit;
    run = 1;
  }
}
flush();

const gz = gzipSync(Buffer.from(encoded), {level: 9}).length;

const file = `/**
 * Which cells of a ${WIDTH}x${HEIGHT} grid of the world are land.
 *
 * GENERATED by scripts/make-land-mask.mjs — do not edit by hand.
 *
 * Source: Natural Earth 1:50m land outlines, which are public domain, by way
 * of the world-atlas TopoJSON redistribution. Rasterised once, offline.
 *
 * It is a string rather than an image on purpose. An image would be a second
 * network request, a decode, and a canvas read to get the pixels back out; the
 * string is ${encoded.length} characters, about ${(gz / 1024).toFixed(1)} KB gzipped, arrives inside the
 * chunk that needs it, and works before anything has painted.
 *
 * The grid is a plate carree: rows run from the north pole down, columns from
 * 180 degrees west round to the east, each cell sampled at its centre.
 */

export const MASK_WIDTH = ${WIDTH};
export const MASK_HEIGHT = ${HEIGHT};

/* Alternating run lengths, sea first, each a digit in this 64-letter alphabet. */
const ALPHABET = '${ALPHABET}';

const RUNS =
  ${JSON.stringify(encoded)
    .replace(/^"|"$/g, '')
    .match(/.{1,96}/g)
    .map((line, index) => `${index === 0 ? "'" : "  '"}${line}'`)
    .join(' +\n')};

let decoded: Uint8Array | null = null;

/** The grid, unpacked on first use and kept. */
function mask(): Uint8Array {
  if (decoded) return decoded;
  const bits = new Uint8Array(MASK_WIDTH * MASK_HEIGHT);
  let at = 0;
  let value = 0;
  for (const character of RUNS) {
    const length = ALPHABET.indexOf(character);
    if (value === 1) bits.fill(1, at, at + length);
    at += length;
    value = value === 1 ? 0 : 1;
  }
  decoded = bits;
  return bits;
}

/** Whether a point on the globe is on land. */
export function isLand(lat: number, lon: number): boolean {
  const bits = mask();
  const row = Math.min(MASK_HEIGHT - 1, Math.max(0, Math.floor(((90 - lat) / 180) * MASK_HEIGHT)));
  // Longitudes outside the range wrap rather than clamp: the world is round.
  const wrapped = ((((lon + 180) % 360) + 360) % 360) / 360;
  const column = Math.min(MASK_WIDTH - 1, Math.floor(wrapped * MASK_WIDTH));
  return bits[row * MASK_WIDTH + column] === 1;
}
`;

writeFileSync(resolve(root, 'lib/landMask.ts'), file);
console.log(
  `${WIDTH}x${HEIGHT}: ${landCells} land cells of ${bits.length} (${Math.round(
    (landCells / bits.length) * 100
  )}%)`
);
console.log(`lib/landMask.ts written — ${encoded.length} characters, ${gz} B gzipped`);
