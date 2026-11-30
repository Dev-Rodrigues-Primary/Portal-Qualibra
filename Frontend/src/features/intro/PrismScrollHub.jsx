import React,{
  useState,
  useRef,
  useEffect,
  useLayoutEffect
} from "react";

import {
  motion,
  useScroll,
  useSpring,
  useTransform,
  useMotionValueEvent,
  useReducedMotion
} from "motion/react";

import {
  Info,
  Layers,
  ArrowUpRight,
  ArrowRight,
  ArrowUp,
  ArrowDown,
  LayoutGrid,
  Mouse,
  ChevronRight
} from "lucide-react";

import "./prism-scroll.css";

let rememberedProgress = 0;

const clamp = (v,min=0,max=1) =>
  Math.min(max,Math.max(min,v));

const branchIcons = [
  Info,
  Layers,
  ArrowUpRight
];

function Branch({
  item,
  index,
  chapter,
  step,
  enabled,
  onOpen,
  reduced
}) {

  const Icon = branchIcons[index];

  const reveal = useTransform(step,v=>
    clamp(
      1-Math.abs(v-chapter)*(
        1.05+index*0.2
      )
    )
  );

  const displacement = useTransform(
    reveal,
    [0,1],
    [32+index*9,0]
  );

  return (
    <motion.button
      type="button"
      className="qps-branch"
      tabIndex={enabled ? 0 : -1}
      style={{
        opacity:reveal,
        x:reduced ? 0 : displacement
      }}
      onClick={()=>onOpen(chapter,index)}
    >
      <span className="qps-branch-number">
        0{index+1}
      </span>

      <span className="qps-branch-icon">
        <Icon size={19} strokeWidth={1.7}/>
      </span>

      <strong>{item.title}</strong>

      <ChevronRight
        className="qps-branch-arrow"
        size={17}
      />
    </motion.button>
  );
}

function Scene({
  sector,
  index,
  step,
  current,
  onOpen,
  onEnterRoute,
  reduced
}) {

  const enabled = current===index;
  const Icon = sector.Icon;

  const opacity = useTransform(step,v=>
    clamp(1-Math.abs(v-index)*1.35)
  );

  const y = useTransform(step,v=>
    clamp((index-v)*110,-110,110)
  );

  const scale = useTransform(step,v=>
    1-clamp(Math.abs(v-index))*0.045
  );

  const lineOffset = useTransform(step,v=>
    clamp(Math.abs(v-index)*1.7)
  );

  return (
    <motion.section
      className="qps-scene"
      aria-hidden={!enabled}
      style={{
        "--sector":sector.color,
        opacity,
        y:reduced ? 0 : y,
        scale:reduced ? 1 : scale,
        pointerEvents:enabled ? "auto" : "none"
      }}
    >

      <div className="qps-scene-kicker">
        <Icon size={15}/>
        {sector.code}
      </div>

      <h1>{sector.title}</h1>

      <h2>{sector.headline}</h2>

      <p className="qps-description">
        {sector.description}
      </p>

      <div className="qps-tree">

        <svg
          className="qps-tree-lines"
          viewBox="0 0 110 180"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <motion.path
            d="M0 90 H32"
            pathLength="1"
            strokeDasharray="1"
            style={{strokeDashoffset:lineOffset}}
          />

          {[30,90,150].map((end,i)=>(
            <motion.path
              key={i}
              d={
                `M32 90 C65 90 62 ${end} 110 ${end}`
              }
              pathLength="1"
              strokeDasharray="1"
              style={{
                strokeDashoffset:lineOffset
              }}
            />
          ))}

          <motion.circle
            cx="32"
            cy="90"
            r="4"
            style={{opacity}}
          />

          {[30,90,150].map((end,i)=>(
            <circle
              key={i}
              cx="107"
              cy={end}
              r="3"
            />
          ))}
        </svg>

        <div className="qps-branches">
          {sector.branches.map((item,i)=>(
            <Branch
              key={i}
              item={item}
              index={i}
              chapter={index}
              step={step}
              enabled={enabled}
              reduced={reduced}
              onOpen={onOpen}
            />
          ))}
        </div>
      </div>

      <button
        type="button"
        className="qps-enter"
        tabIndex={enabled ? 0 : -1}
        onClick={()=>onEnterRoute(
          sector.route,
          sector.title
        )}
      >
        Acessar {sector.title}
        <ArrowRight size={17}/>
      </button>

    </motion.section>
  );
}

function Journey({
  sectors,
  Core,
  onActive,
  onOpen,
  onEnterRoute,
  onOverview
}) {

  const scroller = useRef(null);
  const initialProgress = useRef(rememberedProgress);
  const restored = useRef(false);

  const reduced = useReducedMotion();

  const last = sectors.length-1;

  const [current,setCurrent] = useState(
    Math.round(rememberedProgress*last)
  );

  const {scrollYProgress} = useScroll({
    container:scroller
  });

  // Smooth continuous interpolation.
  // No wheel interception and no forced page snapping.

  const smooth = useSpring(scrollYProgress,{
    stiffness:115,
    damping:31,
    mass:0.55,
    restDelta:0.0001
  });

  const progress = reduced
    ? scrollYProgress
    : smooth;

  const step = useTransform(
    progress,
    [0,1],
    [0,last]
  );

  const stops = sectors.map(
    (_,i)=>i/last
  );

  const tone = useTransform(
    progress,
    stops,
    sectors.map(s=>s.color)
  );

  // Rotation of the existing six-facet crystal.

  const rotation = useTransform(
    progress,
    stops,
    [80,25,-31,-78,-139,-199]
  );

  const crystalScale = useTransform(
    step,
    v=>1+Math.sin(v*Math.PI)*0.035
  );

  const energy = useTransform(
    progress,
    [0,1],
    [0,360]
  );

  const fill = useTransform(
    progress,
    v=>`${v*100}%`
  );

  const beamOpacity = useTransform(
    step,
    v=>0.4+(
      1-Math.abs(v-Math.round(v))*2
    )*0.6
  );

  useMotionValueEvent(
    scrollYProgress,
    "change",
    value=>{
      if (restored.current) {
        rememberedProgress = clamp(value);
      }
    }
  );

  useMotionValueEvent(
    step,
    "change",
    value=>{
      const next = Math.round(
        clamp(value,0,last)
      );

      setCurrent(previous=>
        previous===next ? previous : next
      );
    }
  );

  useLayoutEffect(()=>{

    const element = scroller.current;

    if (!element) return;

    const saved = initialProgress.current;

    const maximum =
      element.scrollHeight-element.clientHeight;

    element.scrollTop = maximum*saved;

    scrollYProgress.set(saved);
    smooth.jump(saved);

    restored.current = true;

    return ()=>{
      restored.current = false;
    };

  },[scrollYProgress,smooth]);

  useEffect(()=>{
    onActive(current);
  },[current,onActive]);

  function go(index) {

    const element = scroller.current;

    if (!element) return;

    const maximum =
      element.scrollHeight-element.clientHeight;

    element.scrollTo({
      top:maximum*clamp(index/last),
      behavior:reduced ? "auto" : "smooth"
    });
  }

  function open(chapter,branch) {

    const element = scroller.current;

    if (element) {
      rememberedProgress = clamp(
        element.scrollTop /
        Math.max(
          1,
          element.scrollHeight-element.clientHeight
        )
      );
    }

    onOpen(chapter,branch);
  }

  function keyboard(event) {

    if (event.target.closest("button,a,input,textarea")) {
      return;
    }

    if (
      event.key==="ArrowDown" ||
      event.key==="PageDown"
    ) {
      event.preventDefault();
      go(current+1);
    }

    if (
      event.key==="ArrowUp" ||
      event.key==="PageUp"
    ) {
      event.preventDefault();
      go(current-1);
    }

    if (event.key==="Home") {
      event.preventDefault();
      go(0);
    }

    if (event.key==="End") {
      event.preventDefault();
      go(last);
    }
  }

  const selected = sectors[current];

  return (
    <motion.div
      ref={scroller}
      className="qps-scroll"
      style={{"--journey-tone":tone}}
      tabIndex={0}
      role="region"
      aria-label="Explore os departamentos do Portal Qualibra pela rolagem"
      onKeyDown={keyboard}
    >

      <div className="qps-track">

        <div className="qps-stage">

          <header className="qps-header">

            <div className="qps-brand">
              <span className="qps-brand-mark"/>
              <div>
                <strong>QUALIBRA</strong>
                <small>PRISM JOURNEY</small>
              </div>
            </div>

            <div
              className="qps-counter"
              aria-live="polite"
            >
              <strong>
                {String(current+1).padStart(2,"0")}
              </strong>
              <span>
                / {String(sectors.length).padStart(2,"0")}
              </span>
            </div>

            <button
              type="button"
              className="qps-overview-button"
              onClick={onOverview}
            >
              <LayoutGrid size={15}/>
              <span>Visão geral</span>
            </button>

          </header>

          <div className="qps-body">

            <div className="qps-crystal-area">

              <motion.div
                className="qps-aura"
                style={{
                  opacity:beamOpacity,
                  scale:crystalScale
                }}
              />

              <motion.div
                className="qps-energy-orbit"
                style={{
                  rotate:reduced ? 0 : energy
                }}
              />

              <div className="qps-crystal">

                <motion.div
                  className="qps-crystal-rotor"
                  style={{
                    rotate:reduced ? 0 : rotation,
                    scale:reduced ? 1 : crystalScale
                  }}
                >

                  <Core
                    active={current}
                    onSelect={go}
                    onHover={()=>{}}
                    onLeave={()=>{}}
                  />

                </motion.div>

              </div>

              <div className="qps-crystal-label">
                <span/>
                {selected.code}
              </div>

              <motion.div
                className="qps-energy-beam"
                style={{opacity:beamOpacity}}
              />

            </div>

            <div className="qps-scenes">

              {sectors.map((sector,i)=>(
                <Scene
                  key={sector.id}
                  sector={sector}
                  index={i}
                  step={step}
                  current={current}
                  reduced={reduced}
                  onOpen={open}
                  onEnterRoute={onEnterRoute}
                />
              ))}

            </div>
          </div>

          <footer className="qps-footer">

            <div className="qps-progress-track">
              <motion.div
                className="qps-progress-fill"
                style={{width:fill}}
              />
            </div>

            <nav
              className="qps-navigation"
              aria-label="Selecionar departamento"
            >
              {sectors.map((sector,i)=>(
                <button
                  type="button"
                  key={sector.id}
                  title={sector.title}
                  aria-label={sector.title}
                  aria-current={
                    current===i ? "step" : undefined
                  }
                  className={
                    "qps-step "+
                    (current===i ? "active" : "")
                  }
                  style={{"--step-color":sector.color}}
                  onClick={()=>go(i)}
                >
                  <span className="qps-step-dot"/>
                  <span className="qps-step-name">
                    {sector.title}
                  </span>
                </button>
              ))}
            </nav>

            <div className="qps-footer-bottom">

              <div className="qps-quick">
                <button
                  title="Departamento Pessoal"
                  onClick={()=>onEnterRoute(
                    "/em-construcao?modulo=dp",
                    "Departamento Pessoal"
                  )}
                >
                  DP
                </button>

                <button
                  onClick={()=>onEnterRoute(
                    "/ideias",
                    "Enviar ideias"
                  )}
                >
                  Ideias
                </button>

                <button
                  onClick={()=>onEnterRoute(
                    "/dashboard",
                    "Todas as ferramentas"
                  )}
                >
                  Ferramentas
                </button>
              </div>

              <div className="qps-scroll-hint">
                <Mouse size={17}/>

                {current===last
                  ? "Role para cima"
                  : "Role para explorar"}
              </div>

              <div className="qps-controls">

                <button
                  type="button"
                  disabled={current===0}
                  aria-label="Departamento anterior"
                  onClick={()=>go(current-1)}
                >
                  <ArrowUp size={17}/>
                </button>

                <button
                  type="button"
                  disabled={current===last}
                  aria-label="Próximo departamento"
                  onClick={()=>go(current+1)}
                >
                  <ArrowDown size={17}/>
                </button>

              </div>

            </div>
          </footer>

        </div>

      </div>
    </motion.div>
  );
}

export default function PrismScrollHub({
  sectors,
  Core,
  Overview,
  active,
  onActive,
  onOpen,
  onEnterRoute
}) {

  const [overview,setOverview] = useState(false);

  if (overview) {
    return (
      <div className="qps-overview">

        <button
          type="button"
          className="qps-return-journey"
          onClick={()=>setOverview(false)}
        >
          <ArrowDown size={15}/>
          Voltar à jornada
        </button>

        <Overview
          active={active}
          onActive={onActive}
          onOpen={onOpen}
          onEnterRoute={onEnterRoute}
        />

      </div>
    );
  }

  return (
    <Journey
      sectors={sectors}
      Core={Core}
      onActive={onActive}
      onOpen={onOpen}
      onEnterRoute={onEnterRoute}
      onOverview={()=>setOverview(true)}
    />
  );
}