/* PQ_UNIFIED_DESIGN_SYSTEM */

import React,{
  useEffect,
  useRef
} from "react";

import {
  Link,
  useLocation
} from "react-router-dom";

import {
  ArrowLeft,
  LayoutGrid
} from "lucide-react";

import {
  QualibraLogo
} from "../common/QualibraLogo";

import {
  getDepartment
} from "./departmentIdentity";

import "./unified-department.css";

export function UnifiedDepartmentFrame({children}) {

  const location=useLocation();
  const pathname=location.pathname;

  const area=getDepartment(pathname);

  const bodyRef=useRef(null);
  const pointerFrame=useRef(0);

  const Icon=area?.Icon||LayoutGrid;

  const name=area?.name||"Portal Qualibra";

  const subtitle=
    area?.subtitle||
    "Ferramentas e processos internos";

  const accent=area?.color||"#52677d";

  const strong=area?.strong||accent;

  const links=Array.isArray(area?.links)
    ?area.links
    :[];

  const style={
    "--pq-department":accent,
    "--pq-department-strong":strong
  };

  useEffect(()=>{

    const element=bodyRef.current;

    if(!element)return;

    if(
      window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches
    )return;

    const animation=element.animate(
      [
        {opacity:.45},
        {opacity:1}
      ],
      {
        duration:350,
        easing:"cubic-bezier(.16,1,.3,1)"
      }
    );

    return ()=>animation.cancel();

  },[pathname]);

  useEffect(()=>{

    return ()=>{
      cancelAnimationFrame(pointerFrame.current);
    };

  },[]);

  function pointerMove(event){

    if(
      event.pointerType==="touch"||
      window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches
    )return;

    const element=event.currentTarget;

    const rect=element.getBoundingClientRect();

    const x=event.clientX-rect.left;
    const y=event.clientY-rect.top;

    cancelAnimationFrame(pointerFrame.current);

    pointerFrame.current=requestAnimationFrame(()=>{

      element.style.setProperty(
        "--pq-pointer-x",`${x}px`
      );

      element.style.setProperty(
        "--pq-pointer-y",`${y}px`
      );

    });

  }

  function pointerLeave(event){

    cancelAnimationFrame(pointerFrame.current);

    event.currentTarget.style.setProperty(
      "--pq-pointer-x","80%"
    );

    event.currentTarget.style.setProperty(
      "--pq-pointer-y","15%"
    );

  }

  function active(path){

    const target=path.split("?")[0];

    return pathname===target;

  }

  return (

    <div
      className="pq-access-screen pq-unified-shell"
      data-pq-unified={area?.key||"portal"}
      style={style}
    >

      <header className="pq-access-header no-print">

        <div className="pq-access-container pq-access-topbar">

          <Link
            to="/"
            className="pq-access-brand"
          >

            <QualibraLogo
              size="sm"
              showText={false}
            />

            <span>Grupo Qualibra</span>

          </Link>

          <div className="pq-access-module">

            <div className="pq-access-module-icon">
              <Icon size={20} strokeWidth={1.7}/>
            </div>

            <div>
              <strong>{name}</strong>
              <small>{subtitle}</small>
            </div>

          </div>

        </div>

        <div className="pq-access-navline">

          <nav
            className="pq-access-container pq-access-nav"
            aria-label="Navegação do departamento"
          >

            <Link
              to="/"
              className="pq-access-portal-link"
            >
              Portal Qualibra
            </Link>

            <div className="pq-access-navlinks">

              {
                area?.key==="accounting"&&
                pathname!=="/dashboard"&&
                !links.some(item=>item[1]==="/dashboard")&&(

                  <Link to="/dashboard">
                    Ferramentas
                  </Link>

                )
              }

              {links.map(([label,path],index)=>(

                <Link
                  key={`${path}-${index}`}
                  to={path}
                  aria-current={
                    active(path)?"page":undefined
                  }
                >
                  {label}
                </Link>

              ))}

            </div>

            <Link
              to="/"
              className="pq-access-return"
            >
              <ArrowLeft size={15}/>
              Voltar ao Portal
            </Link>

          </nav>

        </div>

      </header>

      <main
        className="pq-access-content"
        onPointerMove={pointerMove}
        onPointerLeave={pointerLeave}
      >

        <div
          className="pq-access-grid-bg"
          aria-hidden="true"
        />

        <div className="pq-access-container pq-access-main">

          <div
            ref={bodyRef}
            className="pq-unified-inner"
          >

            {children}

          </div>

        </div>

      </main>

      <footer className="pq-access-footer no-print">

        <div className="pq-access-container pq-access-footer-inner">

          <span>© Grupo Qualibra</span>

          <span>{name}</span>

          <span className="pq-access-footer-status">
            <i/> Ambiente interno
          </span>

        </div>

      </footer>

    </div>

  );

}