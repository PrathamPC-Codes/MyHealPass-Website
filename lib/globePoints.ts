import {isLand} from '@/lib/landMask';

/**
 * Where the dots of the hero globe go.
 *
 * Shared by the 3D scene and the still SVG so the two are the same world, and
 * kept out of both so neither has to care how the points are made.
 *
 * Two layers, not one. Land alone would lose the sphere: with nothing in the
 * oceans the silhouette disappears and the continents float as unrelated
 * shapes. A sparse, dim scatter over the water holds the ball together, and
 * the brighter land on top is what you actually read.
 */

export type Unit = [number, number, number];

/**
 * Latitude and longitude to a point on a unit sphere. The same convention as
 * `toVector` in lib/cities.ts, which the cities use — the two have to agree or
 * the map would sit at an angle to the places marked on it.
 */
function toUnit(lat: number, lon: number): Unit {
  const phi = (90 - lat) * (Math.PI / 180);
  const theta = (lon + 180) * (Math.PI / 180);
  return [
    -Math.sin(phi) * Math.cos(theta),
    Math.cos(phi),
    Math.sin(phi) * Math.sin(theta)
  ];
}

/**
 * Dots laid out along the parallels, a fixed number of degrees apart.
 *
 * An even scatter — the Fibonacci spiral this used before it was a map — is
 * the better way to dress a plain ball, but it is the wrong way to draw one.
 * The spiral leaves faint curved rows across the surface, and on a map the eye
 * reads those rows as something, hunting for a coastline in an artefact of the
 * algorithm. Dots that follow the parallels read as what they are: a grid laid
 * over a globe, with the land picked out of it.
 *
 * The longitude step widens by 1/cos(latitude) so the rows do not bunch up
 * towards the poles, which is the one thing the spiral was protecting against.
 */
/**
 * A repeatable pseudo-random number in 0..1 from two integers.
 *
 * Repeatable matters more than random here: the still globe is drawn once on
 * the server and again in the browser when the page hydrates, and if the two
 * disagreed by a single dot React would throw the server's markup away and
 * redraw the whole thing. No seed, no clock, no Math.random — the same inputs
 * always give the same number.
 */
function scatter(a: number, b: number): number {
  const mixed = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
  return mixed - Math.floor(mixed);
}

function grid(stepDegrees: number, keep: (lat: number, lon: number) => boolean): Unit[] {
  const points: Unit[] = [];
  /*
   * Each dot is nudged off its exact place on the grid by up to a third of the
   * spacing. Perfectly ruled rows are the problem: towards the top and bottom
   * of a globe they are seen nearly edge-on and collapse into tight concentric
   * rings, a bullseye at the pole that the eye follows and finds nothing in.
   * The nudge is far too small to move a coastline and just enough to turn
   * those rings back into texture.
   */
  const jitter = stepDegrees * 0.33;
  let n = 0;
  for (let lat = -88; lat <= 88; lat += stepDegrees) {
    const shrink = Math.cos((lat * Math.PI) / 180);
    /*
     * How many dots fit around this parallel at roughly the chosen spacing.
     * Counting them, rather than stepping by a widening angle, is what lets
     * the rows thin smoothly all the way to a handful of dots at the pole.
     * Stopping short instead leaves a bald cap ringed by the last full row,
     * which reads as a halo sitting on top of the globe.
     */
    const count = Math.max(3, Math.round((360 * shrink) / stepDegrees));
    const step = 360 / count;
    for (let i = 0; i < count; i += 1) {
      const lon = -180 + i * step;
      // Tested on the true position, so the shape of the land is the mask's,
      // not the nudge's.
      if (!keep(lat, lon)) continue;
      n += 1;
      points.push(
        toUnit(
          lat + (scatter(n, 1) - 0.5) * jitter,
          lon + (scatter(n, 2) - 0.5) * step
        )
      );
    }
  }
  return points;
}

/**
 * The two layers.
 *
 * Each is its own grid rather than one grid split in two, so their spacings
 * can be set separately: land close enough to hold a coastline together, sea
 * loose enough to stay behind it. The water is not decoration — without it
 * the silhouette disappears and the continents float as unrelated shapes.
 */
const built = new Map<string, {land: Unit[]; sea: Unit[]}>();

export function globeLayers(landStep: number, seaStep: number): {land: Unit[]; sea: Unit[]} {
  /*
   * Kept, because the answer never changes and the asking is not free: a few
   * thousand lookups into the land mask. The still globe is drawn again every
   * time the page hydrates and every time someone picks a different city, and
   * none of that changes where the continents are.
   */
  const key = `${landStep}:${seaStep}`;
  const cached = built.get(key);
  if (cached) return cached;

  const layers = {
    land: grid(landStep, (lat, lon) => isLand(lat, lon)),
    sea: grid(seaStep, (lat, lon) => !isLand(lat, lon))
  };
  built.set(key, layers);
  return layers;
}
