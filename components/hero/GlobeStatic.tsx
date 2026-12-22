import {
  DESTINATION,
  ORIGIN_CITIES,
  applyMatrix,
  arrivalsMatrix,
  toVector,
  type Place
} from '@/lib/cities';
import {globeLayers, type Unit} from '@/lib/globePoints';

/**
 * The still version of the hero scene, for every visitor who does not get the
 * 3D one: reduced motion, data saver, no WebGL, a low-memory device, or the
 * moment before the canvas has loaded.
 *
 * Same composition, same colours, same arc — drawn as plain SVG with no
 * JavaScript at all. It is rendered on the server, so it is in the HTML and
 * appears with the text rather than after it.
 *
 * The dots are one <path>: a zero-length segment with a round cap paints a
 * circle, so several hundred dots cost one element instead of several hundred.
 */

const RADIUS = 1;
/*
 * Coarser than the 3D scene, and for a different reason: every one of these
 * dots is characters of HTML on every visit, where the 3D ones are numbers in
 * a buffer that never reaches most people.
 */
const LAND_STEP = 3.6;
const SEA_STEP = 9;
const VIEW = 220;
/** Matches the resting tilt Globe3D drifts around. */
const TILT_X = 0.06;

function tilt([x, y, z]: [number, number, number]): [number, number, number] {
  const c = Math.cos(TILT_X);
  const s = Math.sin(TILT_X);
  return [x, y * c - z * s, y * s + z * c];
}

/**
 * Weak perspective, not orthographic.
 *
 * The arc is turned to face the viewer, so its arch rises almost straight
 * towards the camera. Under a flat projection that displacement is invisible
 * and the arc collapses into a straight line, which does not match the 3D
 * scene at all. A mild perspective divide — the same effect the 42-degree
 * camera gives — bows the lifted middle outwards again.
 */
function project([x, y, z]: [number, number, number]) {
  const scale = VIEW * 0.37;
  const perspective = 1 / (1 - z * 0.2);
  return {x: VIEW / 2 + x * scale * perspective, y: VIEW / 2 - y * scale * perspective, z};
}

/* The same world the 3D scene builds, turned the same way and flattened. */
function dots(matrix: number[]) {
  const {land, sea} = globeLayers(LAND_STEP, SEA_STEP);
  const place = (points: Unit[]) =>
    points.map((p) =>
      project(tilt(applyMatrix(matrix, [p[0] * RADIUS, p[1] * RADIUS, p[2] * RADIUS])))
    );
  return {land: place(land), sea: place(sea)};
}

/*
 * The flattened map, worked out once. Nothing about it depends on which city
 * the visitor is from, so redoing it when they pick another one — or when the
 * page hydrates — would be a few thousand sums spent to draw the same dots.
 */
type Drawn = {
  land: string;
  sea: string;
  arcs: {id: string; d: string; start: {x: number; y: number; z: number}; end: {x: number; y: number; z: number}}[];
};

let flattened: Drawn | null = null;

function drawing(): Drawn {
  if (flattened) return flattened;
  const matrix = arrivalsMatrix();
  const layers = dots(matrix);
  // Front hemisphere only, so the globe reads as solid rather than see-through.
  const toPath = (points: {x: number; y: number; z: number}[]) =>
    points
      .filter((p) => p.z > -0.05)
      .map((p) => `M${p.x.toFixed(1)} ${p.y.toFixed(1)}h0`)
      .join('');
  flattened = {
    land: toPath(layers.land),
    sea: toPath(layers.sea),
    arcs: ORIGIN_CITIES.map((city) => ({id: city.id, ...arcPath(city, matrix)}))
  };
  return flattened;
}

function arcPath(origin: Place, matrix: number[]) {
  const from = applyMatrix(matrix, toVector(origin.lat, origin.lon, RADIUS));
  const to = applyMatrix(matrix, toVector(DESTINATION.lat, DESTINATION.lon, RADIUS));

  const dot = from[0] * to[0] + from[1] * to[1] + from[2] * to[2];
  const angle = Math.acos(Math.max(-1, Math.min(1, dot)));
  const lift = 1 + Math.min(0.42, angle * 0.3);

  const steps = 40;
  const points: {x: number; y: number; z: number}[] = [];
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const mixed: [number, number, number] = [
      from[0] + (to[0] - from[0]) * t,
      from[1] + (to[1] - from[1]) * t,
      from[2] + (to[2] - from[2]) * t
    ];
    const length = Math.hypot(...mixed) || 1;
    const arch = Math.sin(Math.PI * t);
    const scale = (RADIUS * (1 + (lift - 1) * arch)) / length;
    points.push(project(tilt([mixed[0] * scale, mixed[1] * scale, mixed[2] * scale])));
  }

  // Behind the globe the line is hidden, matching the depth occluder in the 3D
  // scene. Without this the far half floats over the front of the planet.
  let d = '';
  let penDown = false;
  for (const point of points) {
    if (point.z < -0.02) {
      penDown = false;
      continue;
    }
    d += `${penDown ? 'L' : 'M'}${point.x.toFixed(1)} ${point.y.toFixed(1)}`;
    penDown = true;
  }

  return {d, start: points[0], end: points[points.length - 1]};
}

export function GlobeStatic({origin, className}: {origin: Place; className?: string}) {
  /*
   * One angle, showing every arrival, exactly as the 3D scene does. The still
   * version has no animation to carry the eye, so all six threads are drawn at
   * once; the chosen one is simply brighter.
   */
  const {land, sea, arcs} = drawing();

  return (
    <svg
      viewBox={`0 0 ${VIEW} ${VIEW}`}
      fill="none"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      {/* Open water first, quiet, so the land reads on top of it. */}
      <path
        d={sea}
        className="text-border-strong"
        stroke="currentColor"
        strokeWidth={1.3}
        strokeLinecap="round"
        opacity={0.3}
      />
      <path
        d={land}
        className="text-border-strong"
        stroke="currentColor"
        strokeWidth={2.1}
        strokeLinecap="round"
        opacity={0.95}
      />

      {arcs.map((arc) => {
        const chosen = arc.id === origin.id;
        return (
          <g key={arc.id} opacity={chosen ? 1 : 0.45}>
            <path
              d={arc.d}
              className="text-primary"
              stroke="currentColor"
              strokeWidth={chosen ? 2 : 1.5}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {/* A marker on the far side of the globe stays hidden, like the line. */}
            {arc.start.z >= -0.02 && (
              <circle cx={arc.start.x} cy={arc.start.y} r={chosen ? 3.2 : 2.4} className="fill-primary" />
            )}
          </g>
        );
      })}

      {arcs[0].end.z >= -0.02 && (
        <circle cx={arcs[0].end.x} cy={arcs[0].end.y} r={3.8} className="fill-accent" />
      )}
    </svg>
  );
}
