"use client";

import React, { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";

interface SceneProps {
  progressRef: React.MutableRefObject<number>;
  pointerRef: React.MutableRefObject<{ x: number; y: number }>;
  isInView: boolean;
}

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

function AerieWorldScene({
  progressRef,
  pointerRef,
  isInViewRef,
}: {
  progressRef: React.MutableRefObject<number>;
  pointerRef: React.MutableRefObject<{ x: number; y: number }>;
  isInViewRef: React.MutableRefObject<boolean>;
}) {
  const { camera, scene } = useThree();

  const coreGroupRef = useRef<THREE.Group>(null);
  const shardGroupRef = useRef<THREE.Group>(null);
  const latticeRef = useRef<THREE.Group>(null);
  const shaftMatRef = useRef<THREE.MeshBasicMaterial>(null);
  const shaftCoreMatRef = useRef<THREE.MeshBasicMaterial>(null);
  const terrainRef = useRef<THREE.Mesh>(null);
  const terrainMatRef = useRef<THREE.MeshBasicMaterial>(null);
  const starsMatRef = useRef<THREE.PointsMaterial>(null);
  const sparksRef = useRef<THREE.Points>(null);
  const sparksMatRef = useRef<THREE.PointsMaterial>(null);
  const auroraGroupRef = useRef<THREE.Group>(null);
  const auroraMatARef = useRef<THREE.MeshBasicMaterial>(null);
  const auroraMatBRef = useRef<THREE.MeshBasicMaterial>(null);
  const irisRingRef = useRef<THREE.Mesh>(null);
  const sunGlowMatRef = useRef<THREE.MeshBasicMaterial>(null);

  const colorHorizon = useMemo(() => new THREE.Color("#EAD0B8"), []);
  const colorNight = useMemo(() => new THREE.Color("#07090E"), []);
  const workingColor = useMemo(() => new THREE.Color(), []);

  // Starfield coordinates
  const starPositions = useMemo(() => {
    const count = 420;
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const r = 18 + Math.random() * 28;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      arr[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      arr[i * 3 + 1] = r * Math.cos(phi) * 0.65 + 2;
      arr[i * 3 + 2] = -Math.abs(r * Math.sin(phi) * Math.sin(theta)) - 4;
    }
    return arr;
  }, []);

  // Upward swirling code-spark particles for Chapter 3
  const sparkData = useMemo(() => {
    const count = 160;
    const positions = new Float32Array(count * 3);
    const speeds = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const radius = 0.25 + Math.random() * 1.45;
      positions[i * 3] = Math.cos(angle) * radius;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 6.5;
      positions[i * 3 + 2] = Math.sin(angle) * radius;
      speeds[i] = 0.55 + Math.random() * 1.1;
    }
    return { positions, speeds, count };
  }, []);

  // Orbiting repository shards for Chapter 2
  const shards = useMemo(() => {
    return Array.from({ length: 8 }).map((_, i) => {
      const angle = (i / 8) * Math.PI * 2;
      const radius = 2.25 + (i % 2) * 0.45;
      const y = ((i % 3) - 1) * 0.55;
      return { angle, radius, y, scale: 0.14 + (i % 3) * 0.04 };
    });
  }, []);

  // Procedural 3D Topographic Contour Mountain Geometry
  const terrainGeometry = useMemo(() => {
    const geo = new THREE.PlaneGeometry(24, 18, 64, 48);
    geo.rotateX(-Math.PI / 2);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      const distFromCenter = Math.sqrt(x * x + z * z);

      const centralPeak = Math.exp(-(distFromCenter * distFromCenter) / 14) * 2.75;
      const ridgeA =
        Math.exp(-((x + 5.2) * (x + 5.2) + (z + 2.4) * (z + 2.4)) / 12) * 2.15;
      const ridgeB =
        Math.exp(-((x - 5.4) * (x - 5.4) + (z + 1.8) * (z + 1.8)) / 11) * 2.35;
      const contourRipples =
        Math.sin(x * 0.85) * Math.cos(z * 0.85) * 0.32 +
        Math.sin((x + z) * 1.4) * 0.12;

      pos.setY(i, centralPeak + ridgeA + ridgeB + contourRipples - 2.35);
    }
    geo.computeVertexNormals();
    return geo;
  }, []);

  useFrame((state, delta) => {
    if (!isInViewRef.current) return;
    if (
      typeof window !== "undefined" &&
      window.scrollY > window.innerHeight * 4.5
    ) {
      return;
    }

    const p = clamp01(progressRef.current);
    const t = state.clock.elapsedTime;
    const px = pointerRef.current.x;
    const py = pointerRef.current.y;

    // 1. Background sky-to-night interpolation (Ch.1 -> Ch.2)
    const nightMix = smoothstep(0.12, 0.3, p);
    workingColor.copy(colorHorizon).lerp(colorNight, nightMix);
    scene.background = workingColor;

    if (sunGlowMatRef.current) {
      sunGlowMatRef.current.opacity = (1 - smoothstep(0.08, 0.28, p)) * 0.55;
    }

    // 2. Stars visibility (Ch.2 -> Ch.5)
    if (starsMatRef.current) {
      starsMatRef.current.opacity = smoothstep(0.16, 0.35, p) * 0.88;
    }

    // 3. Camera flight path across the 5 chapters
    const ch1To2 = smoothstep(0.0, 0.25, p);
    const ch3 = smoothstep(0.4, 0.62, p);
    const ch4 = smoothstep(0.62, 0.82, p);
    const ch5Zoom = smoothstep(0.82, 1.0, p);

    const targetCamX = THREE.MathUtils.lerp(0.25, 0, ch1To2) + px * 0.22;
    const targetCamY =
      THREE.MathUtils.lerp(0.28, 0.15, ch1To2) +
      ch4 * 1.15 -
      ch5Zoom * 1.15 -
      py * 0.15;
    const targetCamZ =
      THREE.MathUtils.lerp(6.8, 5.4, ch1To2) +
      ch3 * 0.8 +
      ch4 * 2.4 -
      ch5Zoom * 6.95;

    camera.position.x = THREE.MathUtils.lerp(camera.position.x, targetCamX, 0.08);
    camera.position.y = THREE.MathUtils.lerp(camera.position.y, targetCamY, 0.08);
    camera.position.z = THREE.MathUtils.lerp(camera.position.z, targetCamZ, 0.08);
    camera.lookAt(0, ch4 * 0.25 - ch5Zoom * 0.25, 0);

    // 4. Crystalline Octo-Prism Core (offset right x: +2.4 in Ch.1 -> center x: 0 in Ch.2+)
    if (coreGroupRef.current) {
      const isNarrow =
        typeof window !== "undefined" && window.innerWidth < 1024;
      const startX = isNarrow ? 0.0 : 2.4;
      const startZ = isNarrow ? -1.4 : -0.3;
      const glideX = THREE.MathUtils.lerp(startX, 0, smoothstep(0.04, 0.24, p));
      const glideZ = THREE.MathUtils.lerp(startZ, 0, smoothstep(0.04, 0.24, p));
      const liftY =
        Math.sin(t * 0.9) * 0.08 +
        (isNarrow && p < 0.2 ? 0.75 : 0) +
        smoothstep(0.45, 0.72, p) * 0.55 -
        ch5Zoom * 0.5;
      const targetScale = isNarrow && p < 0.22 ? 0.68 : 1.0;

      coreGroupRef.current.position.x = THREE.MathUtils.lerp(
        coreGroupRef.current.position.x,
        glideX + px * 0.12,
        0.08
      );
      coreGroupRef.current.position.y = THREE.MathUtils.lerp(
        coreGroupRef.current.position.y,
        liftY,
        0.08
      );
      coreGroupRef.current.position.z = THREE.MathUtils.lerp(
        coreGroupRef.current.position.z,
        glideZ,
        0.08
      );
      coreGroupRef.current.scale.setScalar(
        THREE.MathUtils.lerp(coreGroupRef.current.scale.x, targetScale, 0.08)
      );
      coreGroupRef.current.rotation.y = t * 0.28 + p * Math.PI * 3.2;
      coreGroupRef.current.rotation.x = Math.sin(p * Math.PI * 2) * 0.35 + py * 0.15;
    }

    // 5. Orbiting Repository Shards
    if (shardGroupRef.current) {
      const shardVis = smoothstep(0.15, 0.28, p) * (1 - smoothstep(0.68, 0.85, p));
      shardGroupRef.current.scale.setScalar(Math.max(0.001, shardVis));
      shardGroupRef.current.rotation.y = t * 0.35 + p * 4;
    }

    // 6. Chapter 3 Golden Light Shaft & AST Lattice
    const shaftStrength =
      smoothstep(0.4, 0.52, p) * (1 - smoothstep(0.78, 0.92, p));
    if (shaftMatRef.current) {
      shaftMatRef.current.opacity = shaftStrength * 0.16;
    }
    if (shaftCoreMatRef.current) {
      shaftCoreMatRef.current.opacity = shaftStrength * 0.32;
    }
    if (latticeRef.current) {
      const latScale = smoothstep(0.42, 0.56, p) * (1 - ch5Zoom * 0.45);
      latticeRef.current.scale.setScalar(Math.max(0.001, latScale));
      latticeRef.current.rotation.y = -t * 0.22 + p * 2.5;
    }

    if (sparksRef.current && sparksMatRef.current) {
      sparksMatRef.current.opacity = shaftStrength * 0.9;
      const attr = sparksRef.current.geometry.attributes
        .position as THREE.BufferAttribute;
      for (let i = 0; i < sparkData.count; i++) {
        let y = attr.getY(i) + delta * sparkData.speeds[i] * (0.6 + shaftStrength);
        if (y > 3.2) y = -3.2;
        attr.setY(i, y);
      }
      attr.needsUpdate = true;
      sparksRef.current.rotation.y += delta * 0.25;
    }

    // 7. Chapter 4 3D Topographic Contour Mountains
    const mountainStrength =
      smoothstep(0.58, 0.74, p) * (1 - smoothstep(0.88, 0.99, p));
    if (terrainRef.current && terrainMatRef.current) {
      terrainMatRef.current.opacity = mountainStrength * 0.48;
      terrainRef.current.position.y = THREE.MathUtils.lerp(
        -2.2,
        -0.35,
        smoothstep(0.58, 0.78, p)
      );
    }

    // 8. Chapter 5 Aurora Borealis & Core Iris Aperture
    const auroraStrength = smoothstep(0.78, 0.92, p);
    if (auroraGroupRef.current && auroraMatARef.current && auroraMatBRef.current) {
      auroraMatARef.current.opacity = auroraStrength * 0.24;
      auroraMatBRef.current.opacity = auroraStrength * 0.18;
      auroraGroupRef.current.rotation.z = Math.sin(t * 0.35) * 0.08;
    }
    if (irisRingRef.current) {
      irisRingRef.current.rotation.z = -t * 0.5;
      const irisScale = 1 + ch5Zoom * 0.65;
      irisRingRef.current.scale.setScalar(irisScale);
    }
  });

  return (
    <>
      <ambientLight intensity={0.7} />
      <directionalLight position={[4, 6, 4]} intensity={1.6} color="#F6E6D6" />
      <pointLight position={[0, 3, 2]} intensity={2.2} color="#E8B878" />

      {/* Chapter 1 Warm Sun Glow Disc */}
      <mesh position={[2.4, 0.85, -6]}>
        <circleGeometry args={[3.4, 48]} />
        <meshBasicMaterial
          ref={sunGlowMatRef}
          color="#F6E6D6"
          transparent
          opacity={0.55}
        />
      </mesh>

      {/* Chapter 2-5 Twinkling Starfield */}
      <points>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[starPositions, 3]} />
        </bufferGeometry>
        <pointsMaterial
          ref={starsMatRef}
          color="#F6E6D6"
          size={0.07}
          sizeAttenuation
          transparent
          opacity={0}
        />
      </points>

      {/* Primary 3D Crystalline Octo-Prism Core & Golden Aperture */}
      <group ref={coreGroupRef} position={[2.4, 0.1, -0.3]}>
        <mesh>
          <octahedronGeometry args={[1.05, 0]} />
          <meshStandardMaterial color="#0E1118" metalness={0.85} roughness={0.18} />
        </mesh>
        <mesh scale={1.06}>
          <octahedronGeometry args={[1.05, 0]} />
          <meshBasicMaterial color="#E8B878" wireframe transparent opacity={0.72} />
        </mesh>
        <mesh ref={irisRingRef}>
          <torusGeometry args={[0.72, 0.025, 16, 72]} />
          <meshBasicMaterial color="#E8B878" transparent opacity={0.92} />
        </mesh>
        <mesh rotation={[Math.PI / 3, 0.4, 0]}>
          <torusGeometry args={[1.45, 0.01, 12, 80]} />
          <meshBasicMaterial color="#E8B878" transparent opacity={0.42} />
        </mesh>

        <group ref={shardGroupRef}>
          {shards.map((s, idx) => (
            <mesh
              key={idx}
              position={[
                Math.cos(s.angle) * s.radius,
                s.y,
                Math.sin(s.angle) * s.radius,
              ]}
              scale={s.scale}
            >
              <octahedronGeometry args={[1, 0]} />
              <meshBasicMaterial
                color={idx % 2 === 0 ? "#E8B878" : "#4ADE80"}
                wireframe
              />
            </mesh>
          ))}
        </group>
      </group>

      {/* Chapter 3 Golden Volumetric Light Shaft */}
      <group position={[0, 1.4, 0]}>
        <mesh>
          <cylinderGeometry args={[0.38, 2.35, 9, 32, 1, true]} />
          <meshBasicMaterial
            ref={shaftMatRef}
            color="#E8B878"
            transparent
            opacity={0}
            side={THREE.DoubleSide}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </mesh>
        <mesh>
          <cylinderGeometry args={[0.12, 0.75, 9, 24, 1, true]} />
          <meshBasicMaterial
            ref={shaftCoreMatRef}
            color="#F6E6D6"
            transparent
            opacity={0}
            side={THREE.DoubleSide}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </mesh>
      </group>

      {/* Chapter 3-4 Glowing Wireframe Code Nest / AST Lattice */}
      <group ref={latticeRef} position={[0, -0.35, 0]} scale={0.001}>
        <mesh>
          <icosahedronGeometry args={[1.55, 1]} />
          <meshBasicMaterial color="#E8B878" wireframe transparent opacity={0.42} />
        </mesh>
        <mesh rotation={[0.4, 0.6, 0]}>
          <torusKnotGeometry args={[0.85, 0.03, 72, 8]} />
          <meshBasicMaterial color="#2DD4BF" wireframe transparent opacity={0.38} />
        </mesh>
      </group>

      {/* Chapter 3 Swirling Golden Code Sparks */}
      <points ref={sparksRef}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            args={[sparkData.positions, 3]}
          />
        </bufferGeometry>
        <pointsMaterial
          ref={sparksMatRef}
          color="#E8B878"
          size={0.055}
          sizeAttenuation
          transparent
          opacity={0}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </points>

      {/* Chapter 4 Illuminated 3D Wireframe Topographic Contour Mountains */}
      <mesh ref={terrainRef} geometry={terrainGeometry} position={[0, -2.2, -1]}>
        <meshBasicMaterial
          ref={terrainMatRef}
          color="#E8B878"
          wireframe
          transparent
          opacity={0}
        />
      </mesh>

      {/* Chapter 5 Aurora Borealis Ribbons */}
      <group ref={auroraGroupRef} position={[0, 2.2, -4.5]}>
        <mesh rotation={[0.2, 0, -0.15]}>
          <torusGeometry args={[3.4, 0.35, 16, 80, Math.PI]} />
          <meshBasicMaterial
            ref={auroraMatARef}
            color="#4ADE80"
            transparent
            opacity={0}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </mesh>
        <mesh position={[0.6, 0.3, -0.8]} rotation={[0.15, 0.2, 0.1]}>
          <torusGeometry args={[3.9, 0.28, 16, 80, Math.PI]} />
          <meshBasicMaterial
            ref={auroraMatBRef}
            color="#2DD4BF"
            transparent
            opacity={0}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </mesh>
      </group>
    </>
  );
}

export default function CinematicScrollCanvas({
  progressRef,
  pointerRef,
  isInView,
}: SceneProps) {
  const isInViewRef = useRef(isInView);
  useEffect(() => {
    isInViewRef.current = isInView;
  }, [isInView]);

  return (
    <Canvas
      dpr={[1, 1.25]}
      frameloop={isInView ? "always" : "never"}
      camera={{ position: [0.25, 0.28, 6.8], fov: 44 }}
      gl={{ antialias: true, alpha: false, powerPreference: "high-performance" }}
      className="h-full w-full pointer-events-none"
      style={{ pointerEvents: "none" }}
    >
      <AerieWorldScene
        progressRef={progressRef}
        pointerRef={pointerRef}
        isInViewRef={isInViewRef}
      />
    </Canvas>
  );
}
