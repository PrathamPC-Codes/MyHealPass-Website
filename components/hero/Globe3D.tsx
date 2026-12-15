'use client';

import {useMemo, useRef} from 'react';
import {Canvas, useFrame} from '@react-three/fiber';
import {
  BufferAttribute,
  BufferGeometry,
  CatmullRomCurve3,
  Group,
  TubeGeometry,
  Vector3
} from 'three';
import {
  DESTINATION,
  applyMatrix,
  faceCameraMatrix,
  toVector,
  type Place
} from '@/lib/cities';

/**
 * The dotted globe and the thread arc.
 *
 * Deliberately not a realistic Earth: an even scatter of points on a sphere,
 * which needs no land data, no texture download and no lighting. It reads as
 * "the world" without pretending to be a map, and it stays legible at phone
 * size where a textured globe turns to mud.
 *
 * No @react-three/drei: the helpers it offers are not needed for points, a
 * tube and a camera, and it would cost the performance budget for nothing.
 */

const GLOBE_RADIUS = 1;
const POINT_COUNT = 1400;

/** Points spread evenly over a sphere by the Fibonacci method. */
function useSpherePoints(count: number, radius: number) {
  return useMemo(() => {
    const positions = new Float32Array(count * 3);
    const golden = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < count; i += 1) {
      const y = 1 - (i / (count - 1)) * 2;
      const ring = Math.sqrt(Math.max(0, 1 - y * y));
      const theta = golden * i;
      positions[i * 3] = Math.cos(theta) * ring * radius;
      positions[i * 3 + 1] = y * radius;
      positions[i * 3 + 2] = Math.sin(theta) * ring * radius;
    }
    const geometry = new BufferGeometry();
    geometry.setAttribute('position', new BufferAttribute(positions, 3));
    return geometry;
  }, [count, radius]);
}

/**
 * An arc lifted off the surface between two places. The further apart they
 * are, the higher it rises — so a short hop stays low and a long one sweeps.
 */
function useArcGeometry(origin: Place, matrix: number[]) {
  return useMemo(() => {
    // Built in the same oriented frame as the end markers, so the line meets
    // the dots instead of landing somewhere near them.
    const from = new Vector3(...applyMatrix(matrix, toVector(origin.lat, origin.lon, GLOBE_RADIUS)));
    const to = new Vector3(
      ...applyMatrix(matrix, toVector(DESTINATION.lat, DESTINATION.lon, GLOBE_RADIUS))
    );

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
    return new TubeGeometry(curve, 96, 0.0075, 8, false);
  }, [origin, matrix]);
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
  const pointsGeometry = useSpherePoints(POINT_COUNT, GLOBE_RADIUS);

  /**
   * Turn the globe so the arc faces the viewer. The same matrix is used by the
   * static SVG, so the two read as one object.
   */
  const orientation = useMemo(() => {
    const m = faceCameraMatrix(origin);
    const place = (lat: number, lon: number, radius: number) =>
      applyMatrix(m, toVector(lat, lon, radius));
    return {matrix: m, place};
  }, [origin]);

  const arcGeometry = useArcGeometry(origin, orientation.matrix);

  const originPoint = useMemo(
    () => orientation.place(origin.lat, origin.lon, GLOBE_RADIUS * 1.012),
    [orientation, origin]
  );
  const destinationPoint = useMemo(
    () => orientation.place(DESTINATION.lat, DESTINATION.lon, GLOBE_RADIUS * 1.012),
    [orientation]
  );

  /**
   * A slow drift rather than a spin. A globe that rotates freely carries the
   * arc round the back within seconds, which is the one thing the scene exists
   * to show. This sways a few degrees — enough to feel alive, never enough to
   * lose the subject.
   */
  useFrame((_, delta) => {
    if (!globe.current) return;
    drift.current += delta * 0.22;
    globe.current.rotation.y = Math.sin(drift.current) * 0.16;
    globe.current.rotation.x = 0.06 + Math.sin(drift.current * 0.6) * 0.03;
  });

  return (
    <group ref={globe}>
      {/*
        An invisible sphere just inside the dots that writes depth but no
        colour. Without it the arc draws straight through the planet, so the
        half that should be hidden behind the globe floats over the front.
      */}
      <mesh>
        <sphereGeometry args={[GLOBE_RADIUS * 0.985, 32, 32]} />
        <meshBasicMaterial colorWrite={false} />
      </mesh>

      <points geometry={pointsGeometry}>
        <pointsMaterial
          color={dots}
          size={0.016}
          sizeAttenuation
          transparent
          opacity={0.85}
          depthWrite={false}
        />
      </points>

      <mesh geometry={arcGeometry}>
        <meshBasicMaterial color={primary} transparent opacity={0.95} />
      </mesh>

      <mesh position={originPoint}>
        <sphereGeometry args={[0.022, 16, 16]} />
        <meshBasicMaterial color={primary} />
      </mesh>

      <mesh position={destinationPoint}>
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
      camera={{position: [0, 0, 2.75], fov: 42}}
      gl={{antialias: true, alpha: true, powerPreference: 'low-power'}}
      style={{width: '100%', height: '100%'}}
    >
      <Scene {...scene} />
    </Canvas>
  );
}
