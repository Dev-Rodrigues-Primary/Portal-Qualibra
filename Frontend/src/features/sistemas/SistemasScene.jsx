import React,{useRef} from "react";
import { useFrame } from "@react-three/fiber";
import { AdaptiveCanvas as Canvas } from "../../performance/AdaptiveCanvas.jsx";
import {Float,RoundedBox} from "@react-three/drei";
import {useReducedMotion} from "motion/react";

function Fallback(){
  return (
    <div className="sx-fallback-stack">
      <i/><i/><i/>
    </div>
  );
}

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
      ? <Fallback/>
      : this.props.children;
  }
}

function Architecture(){

  const group=useRef();
  const orbit=useRef();

  useFrame((_,delta)=>{

    if(group.current){
      group.current.rotation.y+=delta*.18;
    }

    if(orbit.current){
      orbit.current.rotation.z+=delta*.12;
    }
  });

  return (

    <>

      <Float
        speed={1.5}
        rotationIntensity={.12}
        floatIntensity={.65}
      >

        <group ref={group} rotation={[.12,.65,.05]}>

          {[0,1,2].map((item)=>(

            <group
              key={item}
              position={[0,(item-1)*.55,0]}
            >

              <RoundedBox
                args={[2.1,.25,2.1]}
                radius={.08}
                smoothness={4}
              >
                <meshStandardMaterial
                  color={
                    ["#0a7293","#60bad1","#c8f0fa"][item]
                  }
                  metalness={.35}
                  roughness={.25}
                  transparent
                  opacity={.88}
                />
              </RoundedBox>

              <mesh position={[0,.14,0]}>
                <boxGeometry args={[1.82,.016,1.82]}/>
                <meshBasicMaterial
                  wireframe
                  color="#d9f8ff"
                  transparent
                  opacity={.4}
                />
              </mesh>

              {[-.85,.85].map(x=>(
                <mesh
                  key={x}
                  position={[x,.04,1.055]}
                >
                  <sphereGeometry args={[.037,12,12]}/>
                  <meshBasicMaterial color="#b9ffff"/>
                </mesh>
              ))}

            </group>

          ))}

          <mesh position={[0,1.08,0]}>
            <icosahedronGeometry args={[.27,0]}/>
            <meshStandardMaterial
              color="#e2fbff"
              metalness={.6}
              roughness={.18}
            />
          </mesh>

        </group>

      </Float>

      <group ref={orbit} rotation={[Math.PI/2.4,0,.2]}>

        {[1.85,2.2,2.55].map((radius,index)=>(

          <mesh key={radius} rotation={[0,0,index*.7]}>
            <torusGeometry args={[radius,.009,8,120]}/>
            <meshBasicMaterial
              color="#58b8cf"
              transparent
              opacity={.55-index*.1}
            />
          </mesh>

        ))}

        {[0,1,2,3].map(i=>(
          <mesh
            key={i}
            position={[
              Math.cos(i*Math.PI/2)*2.2,
              Math.sin(i*Math.PI/2)*2.2,
              0
            ]}
          >
            <octahedronGeometry args={[.09]}/>
            <meshBasicMaterial color="#0c8eaf"/>
          </mesh>
        ))}

      </group>

    </>
  );
}

export function SistemasScene(){

  const reduced=useReducedMotion();

  return (
    <div className="sx-scene" aria-hidden="true">

      {reduced
        ? <Fallback/>
        : <SceneBoundary>

          <Canvas
            dpr={[1,1.5]}
            camera={{
              position:[4,3,6],
              fov:43
            }}
            gl={{alpha:true,antialias:true}}
            fallback={<Fallback/>}
          >

            <ambientLight intensity={1.8}/>

            <directionalLight
              position={[4,5,3]}
              intensity={2.7}
            />

            <Architecture/>

          </Canvas>

        </SceneBoundary>
      }

    </div>
  );
}