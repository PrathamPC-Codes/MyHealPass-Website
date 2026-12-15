import {
  DESTINATION,
  applyMatrix,
  faceCameraMatrix,
  toVector,
  type Place
} from '@/lib/cities';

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
const POINT_COUNT = 900;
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

function spherePoints() {
  const golden = Math.PI * (3 - Math.sqrt(5));
  const out: {x: number; y: number; z: number}[] = [];
  for (let i = 0; i < POINT_COUNT; i += 1) {
    const y = 1 - (i / (POINT_COUNT - 1)) * 2;
    const ring = Math.sqrt(Math.max(0, 1 - y * y));
    const theta = golden * i;
    // An even scatter is rotation-invariant, so only the tilt is applied.
    out.push(
      project(
        tilt([Math.cos(theta) * ring * RADIUS, y * RADIUS, Math.sin(theta) * ring * RADIUS])
      )
    );
  }
  return out;
}

function arcPath(origin: Place) {
  // Same orientation as the 3D scene: the arc is turned to face the viewer.
  const matrix = faceCameraMatrix(origin);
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
  const points = spherePoints();
  const arc = arcPath(origin);

  // Front hemisphere only, so the globe reads as solid rather than see-through.
  const front = points
    .filter((p) => p.z > -0.05)
    .map((p) => `M${p.x.toFixed(1)} ${p.y.toFixed(1)}h0`)
    .join('');

  return (
    <svg
      viewBox={`0 0 ${VIEW} ${VIEW}`}
      fill="none"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      <path
        d={front}
        className="text-border-strong"
        stroke="currentColor"
        strokeWidth={1.9}
        strokeLinecap="round"
        opacity={0.8}
      />
      <path
        d={arc.d}
        className="text-primary"
        stroke="currentColor"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* A marker on the far side of the globe stays hidden, like the line. */}
      {arc.start.z >= -0.02 && (
        <circle cx={arc.start.x} cy={arc.start.y} r={3.2} className="fill-primary" />
      )}
      {arc.end.z >= -0.02 && (
        <circle cx={arc.end.x} cy={arc.end.y} r={3.8} className="fill-accent" />
      )}
    </svg>
  );
}
