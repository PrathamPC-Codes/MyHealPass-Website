/**
 * Cities offered by the hero's picker, and the single destination.
 *
 * Coordinates are public geographic facts, used only to aim the arc. Time
 * zones are IANA identifiers, resolved in the visitor's own browser by
 * Intl.DateTimeFormat — so the clock is always correct, including across
 * daylight-saving changes, and costs no bytes and no network call.
 *
 * The destination is labelled "India" rather than a city: PRODUCT_FACTS.md
 * names no treatment city, and inventing one would be a product claim. India
 * keeps a single time zone, so one clock is accurate for the whole country.
 */

export type Place = {
  id: string;
  /** Message key under Home.hero.cities, so the name can be translated. */
  key: string;
  lat: number;
  lon: number;
  timeZone: string;
};

export const DESTINATION: Place = {
  id: 'india',
  key: 'india',
  lat: 20.59,
  lon: 78.96,
  timeZone: 'Asia/Kolkata'
};

export const ORIGIN_CITIES: Place[] = [
  {id: 'nairobi', key: 'nairobi', lat: -1.286, lon: 36.817, timeZone: 'Africa/Nairobi'},
  {id: 'dhaka', key: 'dhaka', lat: 23.777, lon: 90.4, timeZone: 'Asia/Dhaka'},
  {id: 'baghdad', key: 'baghdad', lat: 33.315, lon: 44.366, timeZone: 'Asia/Baghdad'},
  {id: 'tashkent', key: 'tashkent', lat: 41.299, lon: 69.24, timeZone: 'Asia/Tashkent'},
  {id: 'dubai', key: 'dubai', lat: 25.205, lon: 55.271, timeZone: 'Asia/Dubai'},
  {id: 'london', key: 'london', lat: 51.507, lon: -0.128, timeZone: 'Europe/London'}
];

/**
 * The visitor's own time zone, matched against the list so the hero opens on
 * the city they are actually in where we offer it. No geolocation prompt, no
 * IP lookup, nothing sent anywhere — the browser already knows.
 */
export function guessOriginCity(): Place {
  const fallback = ORIGIN_CITIES[0];
  if (typeof Intl === 'undefined') return fallback;
  try {
    const zone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    return ORIGIN_CITIES.find((city) => city.timeZone === zone) ?? fallback;
  } catch {
    return fallback;
  }
}

/** Local wall-clock time in a place, formatted for the visitor's language. */
export function timeIn(place: Place, locale: string, now: Date): string {
  try {
    return new Intl.DateTimeFormat(locale, {
      hour: 'numeric',
      minute: '2-digit',
      timeZone: place.timeZone
    }).format(now);
  } catch {
    return '';
  }
}

/**
 * Signed hour difference from a place to India, as a short label such as
 * "+2:30". Derived from the two formatted times rather than from a stored
 * offset table, so daylight saving is handled by the browser.
 */
export function offsetToDestination(place: Place, now: Date): string {
  const minutesAt = (zone: string) => {
    const parts = new Intl.DateTimeFormat('en-GB', {
      timeZone: zone,
      hour: '2-digit',
      minute: '2-digit',
      day: '2-digit',
      hour12: false
    }).formatToParts(now);
    const get = (type: string) => Number(parts.find((p) => p.type === type)?.value ?? 0);
    return get('day') * 1440 + get('hour') * 60 + get('minute');
  };

  try {
    let diff = minutesAt(DESTINATION.timeZone) - minutesAt(place.timeZone);
    // Crossing a date boundary shows up as roughly a full day; fold it back.
    if (diff > 720) diff -= 1440;
    if (diff < -720) diff += 1440;

    const sign = diff >= 0 ? '+' : '−';
    const abs = Math.abs(diff);
    const hours = Math.floor(abs / 60);
    const minutes = abs % 60;
    return minutes === 0
      ? `${sign}${hours}`
      : `${sign}${hours}:${String(minutes).padStart(2, '0')}`;
  } catch {
    return '';
  }
}

/** Latitude and longitude to a point on a unit sphere, for the 3D scene. */
export function toVector(lat: number, lon: number, radius = 1): [number, number, number] {
  const phi = (90 - lat) * (Math.PI / 180);
  const theta = (lon + 180) * (Math.PI / 180);
  return [
    -radius * Math.sin(phi) * Math.cos(theta),
    radius * Math.cos(phi),
    radius * Math.sin(phi) * Math.sin(theta)
  ];
}

/**
 * A rotation that turns the globe so one city's arc faces the viewer.
 *
 * Without this the globe spins freely and the arc — the whole point of the
 * scene — drifts round the back, where it reads as a stray mark hanging off
 * the edge. The rotation maps the midpoint between the two places onto the
 * axis pointing at the camera, so whichever city is chosen, the connection is
 * the thing you are looking at.
 */
export function faceCameraMatrix(origin: Place): number[] {
  return matrixFacing(meanDirection([origin, DESTINATION]));
}

/**
 * The rotation used when every origin is shown at once.
 *
 * Facing India alone would push London and Nairobi to the rim, where an arc
 * is edge-on and reads as a scratch. Facing the average of the destination and
 * all the origins — with the destination counted twice, so it stays the
 * subject — brings every arrival onto the near face at a readable angle.
 */
export function arrivalsMatrix(): number[] {
  return matrixFacing(meanDirection([DESTINATION, DESTINATION, ...ORIGIN_CITIES]));
}

/** The average of several places as a direction from the centre of the globe. */
function meanDirection(places: Place[]): [number, number, number] {
  let x = 0;
  let y = 0;
  let z = 0;
  for (const place of places) {
    const v = toVector(place.lat, place.lon, 1);
    x += v[0];
    y += v[1];
    z += v[2];
  }
  const length = Math.hypot(x, y, z);
  // Everything cancels out, which needs a direction rather than a crash.
  if (length < 1e-6) return [0, 0, 1];
  return [x / length, y / length, z / length];
}

/**
 * A rotation that turns a direction on the globe towards the camera.
 *
 * Returned as a plain 3x3 matrix in row-major order so the 3D scene and the
 * static SVG can apply exactly the same transform and look like one object.
 */
function matrixFacing(f: [number, number, number]): number[] {
  // World up, unless the direction is nearly at a pole, where it is useless.
  const up: [number, number, number] = Math.abs(f[1]) > 0.98 ? [0, 0, 1] : [0, 1, 0];

  const cross = (
    p: [number, number, number],
    q: [number, number, number]
  ): [number, number, number] => [
    p[1] * q[2] - p[2] * q[1],
    p[2] * q[0] - p[0] * q[2],
    p[0] * q[1] - p[1] * q[0]
  ];
  const norm = (v: [number, number, number]): [number, number, number] => {
    const l = Math.hypot(...v) || 1;
    return [v[0] / l, v[1] / l, v[2] / l];
  };

  const right = norm(cross(up, f));
  const newUp = cross(f, right);

  // Rows map the basis onto X, Y and Z, so f lands on the camera axis.
  return [right[0], right[1], right[2], newUp[0], newUp[1], newUp[2], f[0], f[1], f[2]];
}

/** Applies a row-major 3x3 matrix to a point. */
export function applyMatrix(
  m: number[],
  v: [number, number, number]
): [number, number, number] {
  return [
    m[0] * v[0] + m[1] * v[1] + m[2] * v[2],
    m[3] * v[0] + m[4] * v[1] + m[5] * v[2],
    m[6] * v[0] + m[7] * v[1] + m[8] * v[2]
  ];
}
