import React,{useRef} from "react";
import { useFrame } from "@react-three/fiber";
import { AdaptiveCanvas as Canvas } from "../../performance/AdaptiveCanvas.jsx";
import {Float} from "@react-three/drei";
import {useReducedMotion} from "motion/react";

class SceneBoundary extends React.Component{
  constructor(props){
    super(props);
    this.state={failed:false};
  }

  static getDerivedStateFromError(){
    return {failed:true};
  }

  render(){
    return this.state.failed
      ? <div className="tech-css-crystal"/>
      : this.props.children;
  }
}

function Crystal(){

  const crystal=useRef();

  useFrame((_,delta)=>{
    if(crystal.current){
      crystal.current.rotation.y+=delta*.23;
      crystal.current.rotation.z+=delta*.07;
    }
  });

  return (
    <Float speed={1.4} rotationIntensity={.2}
      floatIntensity={.65}>

      <group ref={crystal}>

        <mesh>
          <icosahedronGeometry args={[1.38,1]}/>
          <meshStandardMaterial
            color="#65d9a0"
            transparent
            opacity={.17}
            roughness={.23}
            metalness={.3}
            depthWrite={false}
          />
        </mesh>

        <mesh>
          <icosahedronGeometry args={[1.4,1]}/>
          <meshBasicMaterial
            wireframe
            color="#14865f"
            transparent
            opacity={.75}
          />
        </mesh>

        <mesh rotation={[Math.PI/2,0,0]}>
          <torusGeometry args={[1.9,.007,8,96]}/>
          <meshBasicMaterial color="#56ac8d"/>
        </mesh>

        <mesh rotation={[.45,.4,0]}>
          <torusGeometry args={[2.05,.006,8,96]}/>
          <meshBasicMaterial
            color="#8fbca9"
            transparent
            opacity={.55}
          />
        </mesh>

        <mesh>
          <icosahedronGeometry args={[.48,0]}/>
          <meshStandardMaterial
            color="#106f51"
            roughness={.3}
            metalness={.6}
          />
        </mesh>

      </group>

    </Float>
  );
}

export function TechScene(){

  const reduced=useReducedMotion();

  return (
    <div className="tech-scene" aria-hidden="true">

      {reduced
        ? <div className="tech-css-crystal"/>
        : <SceneBoundary>

          <Canvas
            dpr={[1,1.5]}
            camera={{position:[0,0,6.8],fov:43}}
            gl={{alpha:true,antialias:true}}
            fallback={<div className="tech-css-crystal"/>}
          >
            <ambientLight intensity={1.7}/>
            <directionalLight position={[4,4,5]} intensity={2.5}/>
            <Crystal/>
          </Canvas>

        </SceneBoundary>
      }

    </div>
  );
}