'use client';

import {useMemo, useRef} from 'react';
import {Canvas, useFrame} from '@react-three/fiber';
import {
  BufferAttribute,
  BufferGeometry,
  CanvasTexture,
  LinearFilter,
  CatmullRomCurve3,
  Group,
  Mesh,
  MeshBasicMaterial,
  TubeGeometry,
  Vector3
} from 'three';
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
 * The dotted world, and the journeys landing on it.
 *
 * Still not a photograph of Earth: no texture download, no lighting, no
 * clouds. The continents are drawn in the same dots as the oceans, only
 * brighter and closer together, so the globe reads as a map at a glance and
 * stays legible at phone size, where a textured globe turns to mud.
 *
 * Every origin city arrives at once rather than one at a time. One thread is
 * a route; six threads landing on the same point is the product.
 *
 * No @react-three/drei: the helpers it offers are not needed for points, a
 * few tubes and a camera, and it would cost the performance budget for
 * nothing.
 */

const GLOBE_RADIUS = 1;

/*
 * Degrees between dots on each layer. The gap between the two is what makes
 * the map readable: the water is there to hold the ball together, and the
 * moment it is as dense as the land, the whole globe reads as one even grid
 * and the continents vanish into it.
 */
const LAND_STEP = 2.4;
const SEA_STEP = 7;

/**
 * One full arrival: draw in, hold, fade, then wait its turn again. Seconds,
 * and fractions of that.
 *
 * The rest at the end is what keeps the scene readable. Without it all six
 * threads are lit at once and the globe disappears under them; with it, and
 * the stagger below, about three are in the air at any moment and the eye can
 * follow a single one from its city to India.
 */
const ARRIVAL_CYCLE = 6.2;
const DRAW_UNTIL = 0.26;
const HOLD_UNTIL = 0.4;
const GONE_UNTIL = 0.62;

/**
 * A round dot to draw the points with.
 *
 * Three.js draws a point as a square, which at this size reads as pixel grit
 * rather than as a mark on a map, and does not match the still SVG next to it.
 * One small circle drawn into a canvas, shared by every point, fixes both: no
 * file to download, no second request, a few hundred bytes of memory.
 *
 * Mipmaps are turned off deliberately. A dot is only a few pixels across on
 * screen, so the GPU would reach for the smallest mipmap level — a circle
 * averaged down to a pale smudge — and the whole map would wash out. Without
 * them the one sharp circle is sampled directly and the dots stay crisp.
 */
function dotTexture() {
  const size = 16;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const context = canvas.getContext('2d');
  if (context) {
    context.fillStyle = '#ffffff';
    context.beginPath();
    context.arc(size / 2, size / 2, size / 2 - 1, 0, Math.PI * 2);
    context.fill();
  }
  const texture = new CanvasTexture(canvas);
  texture.generateMipmaps = false;
  texture.minFilter = LinearFilter;
  texture.magFilter = LinearFilter;
  texture.needsUpdate = true;
  return texture;
}

function geometryFrom(points: Unit[], radius: number, matrix: number[]) {
  const positions = new Float32Array(points.length * 3);
  points.forEach((point, i) => {
    // Turned by the same rotation as the arcs, or the continents would sit at
    // an angle to the cities marked on them.
    const [x, y, z] = applyMatrix(matrix, point);
    positions[i * 3] = x * radius;
    positions[i * 3 + 1] = y * radius;
    positions[i * 3 + 2] = z * radius;
  });
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(positions, 3));
  return geometry;
}

/**
 * One arrival: the arc itself, the curve it follows so a dot can ride along
 * it, and where it starts and ends.
 */
function buildArrival(origin: Place, matrix: number[]) {
  const from = new Vector3(...applyMatrix(matrix, toVector(origin.lat, origin.lon, GLOBE_RADIUS)));
  const to = new Vector3(
    ...applyMatrix(matrix, toVector(DESTINATION.lat, DESTINATION.lon, GLOBE_RADIUS))
  );

  // The further apart, the higher it rises: a short hop stays low, a long one sweeps.
  const angle = from.angleTo(to);
  const lift = 1 + Math.min(0.42, angle * 0.3);

  const points: Vector3[] = [];
  const segments = 48;
  for (let i = 0; i <= segments; i += 1) {
    const t = i / segments;
    // Great-circle interpolation, then pushed outward by a smooth arch so the
    // line leaves and re-meets the surface instead of cutting through it.
    const point = from.clone().lerp(to, t).normalize();
    const arch = Math.sin(Math.PI * t);
    points.push(point.multiplyScalar(GLOBE_RADIUS * (1 + (lift - 1) * arch)));
  }

  const curve = new CatmullRomCurve3(points);
  return {
    id: origin.id,
    curve,
    geometry: new TubeGeometry(curve, 96, 0.005, 6, false),
    start: applyMatrix(matrix, toVector(origin.lat, origin.lon, GLOBE_RADIUS * 1.012))
  };
}

type SceneProps = {
  origin: Place;
  primary: string;
  accent: string;
  dots: string;
};

function Scene({origin, primary, accent, dots}: SceneProps) {
  const globe = useRef<Group>(null);
  const drift = useRef(0);
  const clock = useRef(0);

  /*
   * The world is turned once, to the angle that shows every arrival, and then
   * left alone. Picking a different city re-lights an arc; it does not spin
   * the planet, which would be motion the visitor did not ask for.
   */
  const matrix = useMemo(() => arrivalsMatrix(), []);

  const sprite = useMemo(() => dotTexture(), []);

  const layers = useMemo(() => {
    const {land, sea} = globeLayers(LAND_STEP, SEA_STEP);
    return {
      land: geometryFrom(land, GLOBE_RADIUS, matrix),
      sea: geometryFrom(sea, GLOBE_RADIUS, matrix)
    };
  }, [matrix]);
  const arrivals = useMemo(() => ORIGIN_CITIES.map((city) => buildArrival(city, matrix)), [matrix]);
  const destinationPoint = useMemo(
    () => applyMatrix(matrix, toVector(DESTINATION.lat, DESTINATION.lon, GLOBE_RADIUS * 1.012)),
    [matrix]
  );

  const arcRefs = useRef<(Mesh | null)[]>([]);
  const dotRefs = useRef<(Mesh | null)[]>([]);
  const markerRefs = useRef<(Mesh | null)[]>([]);
  const destination = useRef<Mesh>(null);

  /**
   * A slow drift rather than a spin. A globe that rotates freely carries the
   * arcs round the back within seconds, which is the one thing the scene
   * exists to show. This sways a few degrees — enough to feel alive, never
   * enough to lose the subject.
   */
  useFrame((_, delta) => {
    const step = Math.min(delta, 0.05); // A backgrounded tab returns one huge delta.
    clock.current += step;

    if (globe.current) {
      drift.current += step * 0.22;
      globe.current.rotation.y = Math.sin(drift.current) * 0.16;
      globe.current.rotation.x = 0.06 + Math.sin(drift.current * 0.6) * 0.03;
    }

    arrivals.forEach((arrival, index) => {
      // Staggered, so arrivals keep coming instead of pulsing all together.
      const offset = (index / arrivals.length) * ARRIVAL_CYCLE;
      const phase = (((clock.current + offset) % ARRIVAL_CYCLE) + ARRIVAL_CYCLE) / ARRIVAL_CYCLE - 1;
      const t = phase < 0 ? phase + 1 : phase;

      const chosen = arrival.id === origin.id;
      // The visitor's own city stays brighter than the rest, so the scene
      // answers "where am I in this" without a word of explanation.
      const full = chosen ? 1 : 0.62;

      let drawn: number;
      let opacity: number;
      if (t < DRAW_UNTIL) {
        // Eased so the thread leaves quickly and settles as it lands.
        const p = t / DRAW_UNTIL;
        drawn = 1 - (1 - p) ** 3;
        opacity = full;
      } else if (t < HOLD_UNTIL) {
        drawn = 1;
        opacity = full;
      } else if (t < GONE_UNTIL) {
        drawn = 1;
        opacity = full * (1 - (t - HOLD_UNTIL) / (GONE_UNTIL - HOLD_UNTIL));
      } else {
        drawn = 0;
        opacity = 0;
      }

      const arc = arcRefs.current[index];
      if (arc) {
        const index3 = arrival.geometry.getIndex();
        if (index3) arc.geometry.setDrawRange(0, Math.ceil(index3.count * drawn));
        (arc.material as MeshBasicMaterial).opacity = opacity;
      }

      // The travelling dot rides the thread while it is being drawn.
      const travelling = dotRefs.current[index];
      if (travelling) {
        const riding = t < DRAW_UNTIL;
        travelling.visible = riding;
        if (riding) {
          const at = arrival.curve.getPointAt(Math.min(1, drawn));
          travelling.position.set(at.x, at.y, at.z);
        }
      }

      const marker = markerRefs.current[index];
      if (marker) (marker.material as MeshBasicMaterial).opacity = 0.22 + opacity * 0.78;
    });

    // India swells for a moment each time a thread lands on it.
    if (destination.current) {
      const since = arrivals.map((_, index) => {
        const offset = (index / arrivals.length) * ARRIVAL_CYCLE;
        const t = ((clock.current + offset) % ARRIVAL_CYCLE) / ARRIVAL_CYCLE;
        return t - DRAW_UNTIL;
      });
      const recent = since.filter((s) => s >= 0 && s < 0.12).sort((a, b) => a - b)[0];
      const pulse = recent === undefined ? 0 : 1 - recent / 0.12;
      const scale = 1 + pulse * 0.5;
      destination.current.scale.setScalar(scale);
    }
  });

  return (
    <group ref={globe}>
      {/*
        An invisible sphere just inside the dots that writes depth but no
        colour. Without it the arcs draw straight through the planet, so the
        half that should be hidden behind the globe floats over the front.
      */}
      <mesh>
        <sphereGeometry args={[GLOBE_RADIUS * 0.985, 32, 32]} />
        <meshBasicMaterial colorWrite={false} />
      </mesh>

      <points geometry={layers.sea}>
        <pointsMaterial
          map={sprite}
          color={dots}
          size={0.026}
          sizeAttenuation
          transparent
          opacity={0.45}
          depthWrite={false}
        />
      </points>

      <points geometry={layers.land}>
        <pointsMaterial
          map={sprite}
          color={dots}
          size={0.04}
          sizeAttenuation
          transparent
          opacity={1}
          depthWrite={false}
        />
      </points>

      {arrivals.map((arrival, index) => (
        <group key={arrival.id}>
          <mesh
            ref={(node) => {
              arcRefs.current[index] = node;
            }}
            geometry={arrival.geometry}
          >
            <meshBasicMaterial color={primary} transparent opacity={0} depthWrite={false} />
          </mesh>

          <mesh
            ref={(node) => {
              markerRefs.current[index] = node;
            }}
            position={arrival.start}
          >
            <sphereGeometry args={[0.017, 12, 12]} />
            <meshBasicMaterial color={primary} transparent opacity={0.4} />
          </mesh>

          <mesh
            ref={(node) => {
              dotRefs.current[index] = node;
            }}
            visible={false}
          >
            <sphereGeometry args={[0.019, 12, 12]} />
            <meshBasicMaterial color={accent} />
          </mesh>
        </group>
      ))}

      <mesh ref={destination} position={destinationPoint}>
        <sphereGeometry args={[0.026, 16, 16]} />
        <meshBasicMaterial color={accent} />
      </mesh>
    </group>
  );
}

type Globe3DProps = SceneProps & {
  /** False when the hero is off-screen or the tab is hidden: stop rendering. */
  active: boolean;
};

export default function Globe3D({active, ...scene}: Globe3DProps) {
  return (
    <Canvas
      // The scene says nothing the text does not: it is decoration.
      aria-hidden="true"
      dpr={[1, 1.5]}
      frameloop={active ? 'always' : 'never'}
      /*
         Far enough back that the globe is the same size as the still SVG it
         replaces, so nothing jumps when the 3D arrives, and that an arc at the
         top of its rise — about 1.4 times the radius — stays inside the frame
         instead of being clipped off. At this distance and field of view the
         globe is 74 per cent of the frame's height, which is what
         GlobeStatic's own scale works out to.
      */
      camera={{position: [0, 0, 3.5], fov: 42}}
      gl={{antialias: true, alpha: true, powerPreference: 'low-power'}}
      style={{width: '100%', height: '100%'}}
    >
      <Scene {...scene} />
    </Canvas>
  );
}
