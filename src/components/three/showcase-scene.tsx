"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { PerformanceMonitor } from "@react-three/drei";
import * as THREE from "three";
import { buildInflatedGeometry, loadHeight, loadTexture } from "./inflated";
import { ProBall } from "./pro-ball";
import { deviceQuality } from "@/lib/device";
import aspects from "@/data/showcase.json";

/**
 * Opening showroom: a 3D Elaaf logo spins up out of the dark, a ring of red
 * light opens on the floor, and the whole range flies in to orbit it — the
 * owner's real products (jerseys, goalkeeper gloves, motorbike and racing
 * suits, leather, tracksuits) inflated from his photos into 3D, plus match
 * balls, all in Elaaf red / black / white. The ring orbits on its own; drag
 * to spin it; the product at the front lifts towards you and its name shows
 * below; click any product to open that range.
 *
 * Built to run on every device: one shared simple material for all products
 * (compiled once, in the background, before the first frame), fog for depth
 * instead of extra passes, real-time intro (no slow motion), adaptive
 * resolution.
 */

export type ShowcaseItem = { key: string; label: string; href: string };
export type ShowcaseSceneProps = {
  active: boolean;
  settled?: boolean;
  still?: boolean;
  /** Drag input from the stage: radians to add to the ring this frame. */
  dragRef: React.MutableRefObject<number>;
  hoverRef: React.MutableRefObject<boolean>;
  /** Poster capture of the stage without products (the 3D intro continues seamlessly from it). */
  bare?: boolean;
  onReady?: () => void;
  onFront?: (index: number) => void;
  onItemClick?: (href: string) => void;
  className?: string;
};

const DIR = `${import.meta.env.BASE_URL.replace(/\/$/, "")}/media/hero/`;
const ASPECT: Record<string, number> = aspects;

type Def =
  | { kind: "single"; asset: string; height: number; depth: number }
  | { kind: "pair"; palm: string; back: string; height: number }
  | { kind: "ball"; panel: string; base: string };

export const SHOWCASE: (ShowcaseItem & { def: Def })[] = [
  { key: "sportswear", label: "Sports Wear", href: "/products/sportswear", def: { kind: "single", asset: "sportswear", height: 1.15, depth: 0.05 } },
  { key: "ball-lime", label: "Football", href: "/products/football", def: { kind: "ball", panel: "#95fa57", base: "#ebeae6" } },
  { key: "gloves", label: "Gloves", href: "/products/gloves", def: { kind: "single", asset: "gloves", height: 1.05, depth: 0.05 } },
  { key: "casualwear", label: "Casual Wear", href: "/products/casualwear", def: { kind: "single", asset: "casualwear", height: 1.15, depth: 0.05 } },
  { key: "martial-arts", label: "Martial Arts", href: "/products/martial-arts", def: { kind: "single", asset: "martial-arts", height: 1.5, depth: 0.05 } },
  { key: "fitnesswear", label: "Fitness Wear", href: "/products/fitnesswear", def: { kind: "single", asset: "fitnesswear", height: 1.3, depth: 0.05 } },
  { key: "ball-black", label: "Football", href: "/products/football", def: { kind: "ball", panel: "#121316", base: "#ebeae6" } },
  { key: "workwear", label: "Work Wear", href: "/products/workwear", def: { kind: "single", asset: "workwear", height: 1.35, depth: 0.05 } },
];

const N = SHOWCASE.length;
// Orbit: a wide, shallow ellipse — spreads the range sideways and keeps the sides inside the hero frame.
const RX = 2.55;
const RZ = 1.65;
const R = RX;
const END = 2.6; // seconds until the intro has settled

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const seg = (t: number, start: number, dur: number) => clamp01((t - start) / dur);
const easeOutCubic = (x: number) => 1 - Math.pow(1 - clamp01(x), 3);
const easeInOutCubic = (x: number) => {
  const t = clamp01(x);
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
};

type Mesh3D = { geometry: THREE.BufferGeometry; materials: THREE.Material[] };

/** Loads every inflated product in parallel; resolves once all are ready. */
function useInflatedSet(names: string[]) {
  const [set, setSet] = useState<Record<string, Mesh3D> | null>(null);
  useEffect(() => {
    let alive = true;
    // The texture alpha is the product outline: alphaTest cuts it pixel-smooth, alphaToCoverage anti-aliases it.
    const mk = (map: THREE.Texture) => new THREE.MeshLambertMaterial({ map, emissive: new THREE.Color("#ffffff"), emissiveMap: map, emissiveIntensity: 0.34, alphaTest: 0.5, alphaToCoverage: true });
    Promise.all(
      names.map(async (n) => {
        const [hm, front, back] = await Promise.all([loadHeight(`${DIR}${n}-height.png`), loadTexture(`${DIR}${n}-front.webp`), loadTexture(`${DIR}${n}-back.webp`)]);
        const mesh: Mesh3D = { geometry: buildInflatedGeometry(hm, ASPECT[n] ?? 0.7, 0.06, 2), materials: [mk(front), mk(back)] };
        return [n, mesh] as [string, Mesh3D];
      }),
    ).then((entries) => {
      if (alive) setSet(Object.fromEntries(entries));
    });
    return () => {
      alive = false;
    };
  }, [names]);
  return set;
}

function radial(inner: string, outer: string, size = 128) {
  const c = document.createElement("canvas");
  c.width = c.height = size;
  const ctx = c.getContext("2d")!;
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  g.addColorStop(0, inner);
  g.addColorStop(1, outer);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/** The company logo as a solid object: stacked cut-out layers give it thickness. */
function Logo({ progress }: { progress: React.MutableRefObject<number> }) {
  const group = useRef<THREE.Group>(null);
  const [logo, setLogo] = useState<THREE.Texture | null>(null);
  useEffect(() => {
    loadTexture(`${DIR}logo.png`).then(setLogo);
  }, []);
  useFrame((state) => {
    const g = group.current;
    if (!g) return;
    const spinIn = easeInOutCubic(seg(progress.current, 0.15, 1.4));
    g.scale.setScalar(1 + Math.sin(spinIn * Math.PI) * 0.06);
    g.rotation.y = spinIn * Math.PI * 2 + Math.sin(state.clock.elapsedTime * 0.55) * 0.45;
    g.position.y = 2.42 + Math.sin(state.clock.elapsedTime * 0.8) * 0.05;
  });
  if (!logo) return null;
  const image = logo.image as HTMLImageElement;
  const h = 1.25;
  const w = (h * image.width) / image.height;
  return (
    <group ref={group} position={[0, 2.42, -0.4]}>
      {Array.from({ length: 14 }, (_, i) => (
        <mesh key={i} position={[0, 0, (i - 13) * 0.012]}>
          <planeGeometry args={[w, h]} />
          <meshBasicMaterial map={logo} color={i === 13 ? "#ffffff" : "#4a6e3a"} alphaTest={0.5} side={THREE.DoubleSide} fog={false} />
        </mesh>
      ))}
    </group>
  );
}

function Floor({ progress }: { progress: React.MutableRefObject<number> }) {
  const ring = useRef<THREE.Group>(null);
  const m = useMemo(() => {
    const glow = radial("rgba(149,250,87,0.55)", "rgba(149,250,87,0)");
    return {
      ring: new THREE.MeshBasicMaterial({ color: "#95fa57", transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }),
      glow: new THREE.MeshBasicMaterial({ map: glow, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }),
      back: new THREE.MeshBasicMaterial({ map: radial("rgba(149,250,87,0.32)", "rgba(149,250,87,0)"), transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }),
    };
  }, []);
  useFrame((state) => {
    const t = progress.current;
    const k = 1;
    if (ring.current) ring.current.scale.setScalar(1 + Math.sin(easeOutCubic(seg(t, 0.4, 1.2)) * Math.PI) * 0.04);
    const pulse = 1 + Math.sin(state.clock.elapsedTime * 1.6) * 0.08;
    m.ring.opacity = 0.75 * k * pulse;
    m.glow.opacity = k;
    m.back.opacity = 1;
  });
  return (
    <group>
      <group ref={ring}>
        <mesh rotation-x={-Math.PI / 2} position={[0, 0.005, 0]} material={m.ring} scale={[1, RZ / RX, 1]}>
          <ringGeometry args={[R - 0.025, R + 0.025, 160]} />
        </mesh>
      </group>
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.004, 0]} scale={[R * 2.4, R * 2.4, 1]} material={m.glow}>
        <planeGeometry args={[1, 1]} />
      </mesh>
      {/* Red bloom behind the logo */}
      <mesh position={[0, 2.0, -2.2]} scale={[8, 6, 1]} material={m.back}>
        <planeGeometry args={[1, 1]} />
      </mesh>
    </group>
  );
}

function Dust({ count }: { count: number }) {
  const ref = useRef<THREE.Points>(null);
  const { geometry, material } = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);
    const red = new THREE.Color("#95fa57");
    const white = new THREE.Color("#ffffff");
    for (let i = 0; i < count; i++) {
      const r = 1 + Math.random() * 6.5;
      const a = Math.random() * Math.PI * 2;
      pos.set([Math.sin(a) * r, Math.random() * 4.5, Math.cos(a) * r - 1], i * 3);
      const c = Math.random() < 0.55 ? red : white;
      col.set([c.r, c.g, c.b], i * 3);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    g.setAttribute("color", new THREE.BufferAttribute(col, 3));
    const m = new THREE.PointsMaterial({ size: 0.03, vertexColors: true, transparent: true, opacity: 0.7, blending: THREE.AdditiveBlending, depthWrite: false, sizeAttenuation: true });
    return { geometry: g, material: m };
  }, [count]);
  useFrame((_, delta) => {
    if (!ref.current) return;
    ref.current.rotation.y += Math.min(delta, 0.1) * 0.02;
    ref.current.position.y = (ref.current.position.y + Math.min(delta, 0.1) * 0.05) % 0.6;
  });
  return <points ref={ref} geometry={geometry} material={material} />;
}

function Product({ index, set, progress, ringRot, hoverRef, frontRef, onClick }: {
  index: number;
  set: Record<string, Mesh3D>;
  progress: React.MutableRefObject<number>;
  ringRot: React.MutableRefObject<number>;
  hoverRef: React.MutableRefObject<boolean>;
  frontRef: React.MutableRefObject<number>;
  onClick: () => void;
}) {
  const item = SHOWCASE[index]!;
  const group = useRef<THREE.Group>(null);
  const spin = useRef<THREE.Group>(null);
  const hovered = useRef(false);
  const angle = (index / N) * Math.PI * 2;
  const slot = useMemo(() => new THREE.Vector3(), []);
  const from = useMemo(() => new THREE.Vector3(), []);
  const cur = useRef(0);
  const def = item.def;
  const baseY = def.kind === "ball" ? 0.55 : 0.12 + (def.height / 2);

  useFrame((state, delta) => {
    const g = group.current;
    if (!g) return;
    const t = progress.current;
    const time = state.clock.elapsedTime;
    const dt = Math.min(delta, 0.1);
    const start = 0.2 + index * 0.075;
    const k = easeOutCubic(seg(t, start, 1.25));
    // Position on the elliptical track, and how close it is to the front (1 = nearest the camera).
    const w = angle + ringRot.current;
    slot.set(Math.sin(w) * RX, 0, Math.cos(w) * RZ);
    from.set(slot.x * 3.2, 3.5, slot.z * 3.2 - 2);
    const front = Math.max(0, Math.cos(w));
    const focus = Math.pow(front, 6);
    cur.current = THREE.MathUtils.damp(cur.current, hovered.current ? 1 : focus, 5, dt);
    g.position.lerpVectors(from, slot, k);
    g.position.y += baseY + Math.sin(time * 0.8 + index * 1.3) * 0.04 + cur.current * 0.16;
    // Face the viewer (never edge-on), with a gentle sway so the 3D form reads; spin in on arrival.
    g.rotation.y = Math.sin(time * 0.5 + index * 0.9) * 0.28 - Math.sin(w) * 0.25 + (1 - k) * Math.PI * 2;
    const s = Math.max(0.0001, 0.86 * k * (1 + cur.current * 0.16));
    g.scale.setScalar(s);
    if (def.kind === "ball" && spin.current) {
      spin.current.rotation.y += dt * 0.7;
      spin.current.rotation.x = Math.sin(time * 0.5 + index) * 0.35;
    }
    // Whichever product is nearest the front owns the caption (half a slot either side).
    if (Math.cos(w) > Math.cos(Math.PI / N)) frontRef.current = index;
  });

  return (
    <group
      ref={group}
      scale={0.0001}
      onPointerOver={(e) => {
        e.stopPropagation();
        hovered.current = true;
        hoverRef.current = true;
        document.body.style.cursor = "pointer";
      }}
      onPointerOut={() => {
        hovered.current = false;
        hoverRef.current = false;
        document.body.style.cursor = "";
      }}
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
    >
      <group ref={spin}>
        {def.kind === "ball" && <ProBall radius={0.4} panel={def.panel} base={def.base} />}
        {def.kind === "single" && (
          <mesh geometry={set[def.asset]!.geometry} material={set[def.asset]!.materials} scale={[def.height, def.height, def.height * (def.depth / 0.06)]} />
        )}
        {def.kind === "pair" && (
          <>
            <mesh geometry={set[def.palm]!.geometry} material={set[def.palm]!.materials} scale={def.height} position={[-0.26, 0, -0.08]} rotation={[0, 0.3, 0.1]} />
            <mesh geometry={set[def.back]!.geometry} material={set[def.back]!.materials} scale={def.height} position={[0.24, 0.04, 0.06]} rotation={[0, -0.12, -0.06]} />
          </>
        )}
      </group>
    </group>
  );
}

function Stage({ props, onCompiled }: { props: ShowcaseSceneProps; onCompiled: () => void }) {
  const names = useMemo(
    () => SHOWCASE.flatMap((s) => (s.def.kind === "single" ? [s.def.asset] : s.def.kind === "pair" ? [s.def.palm, s.def.back] : [])),
    [],
  );
  const set = useInflatedSet(names);
  const progress = useRef(props.settled ? END : 0);
  const [compiled, setCompiled] = useState(false);
  const ringRot = useRef(0);
  const frontRef = useRef(0);
  const lastFront = useRef(-1);
  const { gl, scene, camera, pointer } = useThree();
  const onCompiledRef = useRef(onCompiled);
  onCompiledRef.current = onCompiled;
  const onFrontRef = useRef(props.onFront);
  onFrontRef.current = props.onFront;

  useEffect(() => {
    if (!set || compiled) return;
    let alive = true;
    scene.traverse((o) => {
      const mats = (o as THREE.Mesh).material ? ([] as THREE.Material[]).concat((o as THREE.Mesh).material as THREE.Material) : [];
      mats.forEach((mt) => {
        const map = (mt as THREE.MeshLambertMaterial).map;
        if (map) gl.initTexture(map);
      });
    });
    gl.compileAsync(scene, camera).then(() => {
      if (!alive) return;
      setCompiled(true);
      onCompiledRef.current();
    });
    return () => {
      alive = false;
    };
  }, [set, compiled, gl, scene, camera]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.1);
    if (props.settled) progress.current = END;
    else if (compiled) progress.current = Math.min(END, progress.current + dt);
    const t = progress.current;
    // Camera glides in from high and far as the range arrives.
    camera.position.set(pointer.x * 0.35, 2.0 + pointer.y * 0.12, 8.4);
    camera.lookAt(0, 1.32, 0);
    // Orbit: slow auto-rotation (paused while a product is hovered) plus drag.
    const auto = props.still ? 0 : props.hoverRef.current ? 0 : 0.13 * easeOutCubic(seg(t, 2.2, 1.2));
    ringRot.current += auto * dt + props.dragRef.current;
    props.dragRef.current = 0;
    if (frontRef.current !== lastFront.current) {
      lastFront.current = frontRef.current;
      onFrontRef.current?.(frontRef.current);
    }
  });

  return (
    <>
      <Floor progress={progress} />
      <Logo progress={progress} />
      <group>
        {set &&
          !props.bare &&
          SHOWCASE.map((s, i) => (
            <Product key={s.key} index={i} set={set} progress={progress} ringRot={ringRot} hoverRef={props.hoverRef} frontRef={frontRef} onClick={() => props.onItemClick?.(s.href)} />
          ))}
      </group>
    </>
  );
}

export default function ShowcaseScene(props: ShowcaseSceneProps) {
  const quality = useMemo(() => deviceQuality(), []);
  // Render at the screen's real sharpness (phones are 2–3×): capped at 2, and 1.5 only on genuinely weak devices.
  const native = typeof window === "undefined" ? 1 : window.devicePixelRatio || 1;
  const top = props.still ? 2 : Math.min(native, quality === "high" ? 3 : 1.5);
  const [dpr, setDpr] = useState(top);
  const [ready, setReady] = useState(false);
  const onReady = props.onReady;
  const onCompiled = useMemo(
    () => () => {
      setReady(true);
      onReady?.();
    },
    [onReady],
  );
  return (
    <Canvas
      className={props.className}
      frameloop={ready && (props.active || props.still) ? "always" : "never"}
      dpr={dpr}
      camera={{ position: [0, 2.0, 8.4], fov: 34 }}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance", preserveDrawingBuffer: !!props.still }}
      onCreated={({ gl }) => {
        // Error-checking every shader forces the browser to finish compiling synchronously (a long freeze on Windows).
        gl.debug.checkShaderErrors = process.env.NODE_ENV !== "production";
      }}
    >
      <fog attach="fog" args={["#0b0c0e", 7.4, 12.5]} />
      {/* If frames get slow, step down gently — never below 1.25 (that is what made products look pixelated). */}
      {!props.still && <PerformanceMonitor onDecline={() => setDpr(Math.max(1.5, Math.min(top, 2)))} onIncline={() => setDpr(top)} />}
      <ambientLight intensity={1.05} />
      <hemisphereLight args={["#ffffff", "#16240f", 0.55]} />
      <directionalLight position={[2.5, 4, 5]} intensity={1.4} />
      <directionalLight position={[-4, 2, -3]} intensity={1.0} color="#95fa57" />
      <Dust count={quality === "high" ? 420 : 200} />
      <Stage props={props} onCompiled={onCompiled} />
    </Canvas>
  );
}
