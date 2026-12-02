import React, { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { AdaptiveCanvas as Canvas } from "../../performance/AdaptiveCanvas.jsx";
import { Float } from "@react-three/drei";

function Sculpture() {
  const group = useRef(null);

  useFrame((state, delta) => {
    if (!group.current) return;

    const factor = 1 - Math.exp(-delta * 3);

    group.current.rotation.y += (
      state.pointer.x * 0.32 -
      group.current.rotation.y
    ) * factor;

    group.current.rotation.x += (
      state.pointer.y * -0.22 -
      group.current.rotation.x
    ) * factor;
  });

  return (
    <group ref={group}>
      <Float
        speed={1.1}
        rotationIntensity={0.22}
        floatIntensity={0.45}
      >
        <mesh rotation={[0.3, 0.4, 0.2]}>
          <icosahedronGeometry args={[1.12, 0]} />
          <meshStandardMaterial
            color="#326bdf"
            metalness={0.66}
            roughness={0.25}
          />
        </mesh>

        <mesh rotation={[0.3, 0.4, 0.2]}>
          <icosahedronGeometry args={[1.15, 0]} />
          <meshBasicMaterial
            color="#a5c9ff"
            wireframe
            transparent
            opacity={0.27}
          />
        </mesh>

        {[0,1,2].map(i => (
          <mesh
            key={i}
            rotation={[
              Math.PI / 3 * i,
              0.3 + i * 0.48,
              i * 0.7
            ]}
          >
            <torusGeometry
              args={[1.65 + i * 0.12, 0.018, 10, 100]}
            />
            <meshBasicMaterial
              color={i === 1 ? "#60a5fa" : "#b9d6ff"}
              transparent
              opacity={0.8 - i * 0.14}
            />
          </mesh>
        ))}
      </Float>
    </group>
  );
}

export default function FinanceScene() {
  return (
    <Canvas
      dpr={[1,1.35]}
      camera={{ position:[0,0,6.4], fov:43 }}
      gl={{ alpha:true, antialias:true }}
      fallback={null}
    >
      <ambientLight intensity={1.4} />

      <directionalLight
        position={[4,4,5]}
        intensity={3.1}
        color="#dbeafe"
      />

      <pointLight
        position={[-4,-2,2]}
        intensity={18}
        color="#2563eb"
      />

      <Sculpture />
    </Canvas>
  );
}