import React, { Component, useRef, useState, useEffect } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
class Boundary extends Component {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? (
      <div className="scene-fallback">
        3D is unavailable. Open the sample workspace for the flat SVG plan.
      </div>
    ) : (
      this.props.children
    );
  }
}
function Piece({ p, w, h, scale, separated, reduced, onSelect }) {
  const mesh = useRef();
  const target = separated ? 0.24 + (p.index % 3) * 0.22 : 0.08;
  useEffect(() => {
    if (reduced && mesh.current) mesh.current.position.y = target;
  }, [target, reduced]);
  useFrame((_, dt) => {
    if (mesh.current && !reduced)
      mesh.current.position.y +=
        (target - mesh.current.position.y) *
        (1 - Math.exp(-6 * Math.min(dt, 0.04)));
  });
  const [hover, setHover] = useState(false);
  return (
    <mesh
      ref={mesh}
      position={[
        (p.x + p.width / 2 - w / 2) * scale,
        target,
        (p.y + p.height / 2 - h / 2) * scale,
      ]}
      onClick={(e) => {
        e.stopPropagation();
        onSelect?.(p.key);
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHover(true);
      }}
      onPointerOut={() => setHover(false)}
    >
      <boxGeometry args={[p.width * scale, 0.085, p.height * scale]} />
      <meshStandardMaterial
        color={
          hover
            ? "#f3d386"
            : p.index === 0
              ? "#bc7e40"
              : p.index === 1
                ? "#ddb36a"
                : "#a46636"
        }
        roughness={0.8}
      />
    </mesh>
  );
}
function Table({ report, index, separated, reduced, active, onSelect }) {
  const { size, camera } = useThree(),
    group = useRef(),
    { width: w, height: h } = report.input.stock,
    scale = 5 / Math.max(w, h);
  useEffect(() => {
    camera.zoom = Math.min(size.width / 7.3, size.height / 5.8);
    camera.updateProjectionMatrix();
  }, [size.width, size.height, camera]);
  useFrame((s, dt) => {
    if (!active || reduced) return;
    const target = Math.sin(s.clock.elapsedTime * 0.14) * 0.04;
    group.current.rotation.y +=
      (target - group.current.rotation.y) *
      (1 - Math.exp(-3 * Math.min(dt, 0.04)));
  });
  return (
    <>
      <ambientLight intensity={1.7} />
      <directionalLight position={[-4, 8, 5]} intensity={3} />
      <group ref={group} rotation={[0, -0.28, 0]}>
        <mesh position={[0, -0.14, 0]}>
          <boxGeometry args={[w * scale + 0.18, 0.15, h * scale + 0.18]} />
          <meshStandardMaterial color="#e4dbc3" roughness={0.95} />
        </mesh>
        {report.sheets[index]?.placements.map((p) => (
          <Piece
            key={p.key}
            {...{ p, w, h, scale, separated, reduced, onSelect }}
          />
        ))}
        <mesh position={[(w * scale) / 2 + 0.22, -0.03, 0]}>
          <boxGeometry args={[0.07, 0.07, h * scale]} />
          <meshStandardMaterial color="#555c43" metalness={0.5} />
        </mesh>
      </group>
    </>
  );
}
export default function CutScene({
  report,
  index = 0,
  separated = false,
  onSelect,
}) {
  const host = useRef();
  const [active, setActive] = useState(true),
    [reduced, setReduced] = useState(
      () => matchMedia("(prefers-reduced-motion: reduce)").matches,
    );
  useEffect(() => {
    let inView = true;
    const mq = matchMedia("(prefers-reduced-motion: reduce)");
    const change = () => setReduced(mq.matches);
    const visibility = () =>
      setActive(inView && document.visibilityState === "visible");
    mq.addEventListener("change", change);
    document.addEventListener("visibilitychange", visibility);
    const ob = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      visibility();
    });
    ob.observe(host.current);
    return () => {
      ob.disconnect();
      mq.removeEventListener("change", change);
      document.removeEventListener("visibilitychange", visibility);
    };
  }, []);
  return (
    <div
      className="scene"
      data-active={active}
      ref={host}
      aria-label="Three-dimensional view of calculated rectangular cuts"
    >
      <Boundary>
        <Canvas
          orthographic
          camera={{ position: [4.7, 6.7, 6.5], zoom: 75, near: 0.1, far: 40 }}
          dpr={[1, 1.5]}
          frameloop={active && !reduced ? "always" : "demand"}
          gl={{ antialias: true, alpha: true, powerPreference: "low-power" }}
        >
          <Table {...{ report, index, separated, reduced, active, onSelect }} />
        </Canvas>
      </Boundary>
    </div>
  );
}
