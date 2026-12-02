import React,{useRef,useEffect} from "react";
import {gsap} from "gsap";
import {useReducedMotion} from "motion/react";
import {Check,Files,Workflow,BookOpen} from "lucide-react";

export function OperationsScene(){

  const root=useRef(null);
  const reduced=useReducedMotion();

  useEffect(()=>{

    if(reduced) return;

    const ctx=gsap.context(()=>{

      gsap.from(".op-scene-node",{
        opacity:0,
        scale:.65,
        stagger:.15,
        duration:.9,
        ease:"back.out(1.5)"
      });

      gsap.to(".op-scene-core",{
        y:-8,
        duration:2.5,
        repeat:-1,
        yoyo:true,
        ease:"sine.inOut"
      });

      gsap.to(".op-scene-path",{
        strokeDashoffset:-40,
        duration:4,
        repeat:-1,
        ease:"none"
      });

    },root);

    return ()=>ctx.revert();

  },[reduced]);

  return (
    <div className="op-scene" ref={root} aria-hidden="true">

      <svg viewBox="0 0 600 255">

        <defs>
          <linearGradient id="op-core" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#c1a4f5"/>
            <stop offset="100%" stopColor="#7148b5"/>
          </linearGradient>
        </defs>

        {[65,95,125].map(r=>(
          <ellipse
            key={r}
            cx="300" cy="127"
            rx={r*1.65} ry={r*.8}
            stroke="#cdbbe8"
            strokeDasharray="3 7"
            fill="none"
          />
        ))}

        {[
          [110,65],[490,65],
          [110,190],[490,190]
        ].map(([x,y],index)=>(

          <g key={index}>

            <path
              d={`M${x} ${y} H${index%2?410:190} L300 127`}
              stroke="#a88ad9"
              strokeWidth="1.6"
              strokeDasharray="7 7"
              fill="none"
              className="op-scene-path"
            />

            <rect
              className="op-scene-node"
              x={x-28} y={y-28}
              width="56" height="56"
              rx="15"
              fill="#fff"
              stroke="#d5c4ec"
            />

            <path
              d={`M${x-9} ${y}l7 7 12 -15`}
              fill="none"
              stroke="#7952b3"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />

          </g>

        ))}

        <g className="op-scene-core">

          <path
            d="M300 63 L356 94 L356 158 L300 190 L244 158 L244 94 Z"
            fill="url(#op-core)"
            stroke="#7850b9"
            strokeWidth="1.4"
          />

          <path
            d="M300 63 L300 127 L356 94 M300 127 L244 94 M300 127 V190"
            stroke="#e9dfff"
            fill="none"
            strokeWidth="1.3"
          />

          <circle cx="300" cy="127" r="5" fill="#fff"/>

        </g>

      </svg>

    </div>
  );
}