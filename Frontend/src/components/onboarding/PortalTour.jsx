import React,{
  useState,useEffect,useRef
} from "react";

import {createPortal} from "react-dom";
import {useLocation,useNavigate} from "react-router-dom";

import {
  Compass,ArrowRight,ArrowLeft,BookOpen,
  Check,X,Minus,ShieldCheck,Calculator,
  HeartHandshake,Wallet,Workflow,Layers,
  Headphones,Users,Flag,MapPin
} from "lucide-react";

import {TOUR_STEPS} from "./tourManifest";
import "./portal-tour.css";

const VERSION=4;

const KEY="qualibra.portal.onboarding.v4";

const BUILD="PQ_TOUR_V4";

const colors={
  prism:"#385776",
  fiscal:"#916123",
  personnel:"#28745d",
  operations:"#72519c",
  systems:"#266d89",
  technology:"#087456",
  finance:"#36796e",
  human:"#9d5268",
  finish:"#385776"
};

const icons={
  prism:Compass,
  fiscal:Calculator,
  personnel:Users,
  operations:Workflow,
  systems:Layers,
  technology:Headphones,
  finance:Wallet,
  human:HeartHandshake,
  finish:Flag
};

const allowed=new Set(
  TOUR_STEPS.map(item=>item.route)
);

const ids=new Set(
  TOUR_STEPS.map(item=>item.id)
);

const chapters=[
  ...new Set(TOUR_STEPS.map(item=>item.chapter))
];

const gate=TOUR_STEPS.find(
  item=>item.requiredAcknowledgement
);

const find=id=>TOUR_STEPS.findIndex(
  item=>item.id===id
);

const chapterName=value=>
  value.replace(/^\d+\s*\/\s*/,"");

function initial(){

  return {
    version:VERSION,
    status:"welcome",
    stepId:TOUR_STEPS[0].id,
    acknowledged:false,
    seen:[]
  };
}

function read(){

  for(const name of [
    "localStorage","sessionStorage"
  ]){

    try{

      const data=JSON.parse(
        window[name].getItem(KEY)||"null"
      );

      if(
        !data||
        data.version!==VERSION||
        !ids.has(data.stepId)||
        ![
          "welcome","active","paused",
          "completed","skipped"
        ].includes(data.status)
      )continue;

      const acknowledged=
        data.acknowledged===true;

      const seen=acknowledged
        ?[...new Set(
          (Array.isArray(data.seen)
            ?data.seen:[])
            .filter(id=>ids.has(id))
        )]
        :[];

      return {
        version:VERSION,

        status:
          data.status==="completed"&&
          seen.length!==TOUR_STEPS.length
            ?"paused":data.status,

        stepId:
          !acknowledged&&gate
            ?gate.id:data.stepId,

        acknowledged,
        seen
      };

    }catch{}
  }

  return initial();
}

function save(data){

  for(const name of [
    "localStorage","sessionStorage"
  ]){

    try{

      window[name].setItem(
        KEY,JSON.stringify(data)
      );

      return;

    }catch{}
  }
}

function normalize(value){

  return String(value||"")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g,"")
    .replace(/\s+/g," ")
    .trim()
    .toLowerCase();
}

function blockedByDialog(){

  return Boolean(
    document.querySelector(
      "dialog[open]:not(.pqt-stage)"
    )
  );
}

function locate(step){

  if(!step.target||blockedByDialog()){
    return null;
  }

  function visible(element){

    if(
      element.closest(
        ".pqt-live,.pqt-stage,dialog"
      )
    )return false;

    const rect=element.getBoundingClientRect();
    const style=getComputedStyle(element);

    return (
      rect.width>0&&
      rect.height>0&&
      style.display!=="none"&&
      style.visibility!=="hidden"&&
      style.opacity!=="0"
    );
  }

  for(const selector of step.target.selectors||[]){

    try{

      const found=[
        ...document.querySelectorAll(selector)
      ].find(visible);

      if(found)return found;

    }catch{}
  }

  const words=(
    step.target.texts||[]
  ).map(normalize);

  const candidates=[
    ...document.querySelectorAll(
      "#root h1,#root h2,#root h3,#root button,#root a"
    )
  ];

  return candidates.find(element=>{

    if(!visible(element))return false;

    const text=normalize(element.textContent);

    return (
      text.length<180&&
      words.some(word=>
        text===word||
        text.includes(word)
      )
    );

  })||null;
}

function Artwork({theme}){

  const Icon=icons[theme]||Compass;
  const color=colors[theme]||colors.prism;

  return (

    <div
      className="pqt-artwork"
      aria-hidden="true"
      style={{"--art-color":color}}
    >

      <svg
        viewBox="0 0 420 340"
        fill="none"
      >

        <ellipse
          cx="210" cy="171"
          rx="172" ry="146"
          fill="currentColor"
          opacity=".055"
        />

        <ellipse
          cx="210" cy="171"
          rx="187" ry="89"
          transform="rotate(-20 210 171)"
          stroke="currentColor"
          opacity=".24"
        />

        <ellipse
          cx="210" cy="171"
          rx="180" ry="97"
          transform="rotate(24 210 171)"
          stroke="currentColor"
          strokeDasharray="3 8"
          opacity=".23"
        />

        <ellipse
          cx="210" cy="281"
          rx="100" ry="15"
          fill="currentColor"
          opacity=".09"
        />

        <path
          d="M210 55L299 106V209L210 261L121 209V106Z"
          fill="currentColor"
          opacity=".12"
        />

        <path
          d="M210 55L299 106L210 158L121 106Z"
          fill="currentColor"
          opacity=".19"
        />

        <path
          d="M121 106L210 158V261L121 209Z"
          fill="currentColor"
          opacity=".38"
        />

        <path
          d="M210 158L299 106V209L210 261Z"
          fill="currentColor"
          opacity=".69"
        />

        <path
          d="M210 55L299 106V209L210 261L121 209V106Z"
          stroke="currentColor"
          strokeOpacity=".5"
        />

        <path
          d="M210 55V158L299 209M121 209L210 158"
          stroke="white"
          strokeWidth="1.3"
          strokeOpacity=".8"
        />

        <circle
          cx="60" cy="205" r="6"
          fill="currentColor"
          opacity=".6"
        />

        <circle
          cx="349" cy="98" r="4"
          fill="currentColor"
          opacity=".5"
        />

        <circle
          cx="324" cy="267" r="5"
          fill="currentColor"
          opacity=".4"
        />

      </svg>

      <div className="pqt-art-icon">
        <Icon size={56} strokeWidth={1.25}/>
      </div>

    </div>
  );
}

function Progress({data,index}){

  const percentage=Math.round(
    data.seen.length/TOUR_STEPS.length*100
  );

  return (

    <div className="pqt-progress-wrap">

      <div className="pqt-progress-text">

        <span>
          Etapa {index+1} de {TOUR_STEPS.length}
        </span>

        <strong>
          {percentage}% concluído
        </strong>

      </div>

      <div
        className="pqt-progress"
        role="progressbar"
        aria-label="Etapas concluídas"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percentage}
      >

        <i style={{width:percentage+"%"}}/>

      </div>

    </div>
  );
}

function ChapterList({data,step,onChoose}){

  return (

    <nav
      className="pqt-chapters"
      aria-label="Roteiro da visita"
    >

      {chapters.map((chapter,index)=>{

        const items=TOUR_STEPS.filter(
          item=>item.chapter===chapter
        );

        const unlocked=items.filter(item=>
          data.seen.includes(item.id)||
          item.id===step.id
        );

        const completed=items.every(
          item=>data.seen.includes(item.id)
        );

        const current=
          chapter===step.chapter;

        return (

          <section key={chapter}>

            <button
              type="button"
              className="pqt-chapter-row"
              disabled={!unlocked.length}
              onClick={()=>onChoose(
                unlocked[0].id
              )}
            >

              <span className="pqt-chapter-number">

                {completed
                  ?<Check size={17}/>
                  :String(index+1).padStart(2,"0")}

              </span>

              <span>

                <strong>
                  {chapterName(chapter)}
                </strong>

                <small>
                  {items.filter(item=>
                    data.seen.includes(item.id)
                  ).length}
                  {" de "+items.length+" etapas"}
                </small>

              </span>

              <ArrowRight size={16}/>

            </button>

            {current&&(

              <div className="pqt-chapter-items">

                {items.map(item=>(

                  <button
                    type="button"
                    key={item.id}
                    disabled={
                      item.id!==step.id&&
                      !data.seen.includes(item.id)
                    }
                    aria-current={
                      item.id===step.id
                        ?"step":undefined
                    }
                    onClick={()=>onChoose(item.id)}
                  >

                    {item.title}

                    {data.seen.includes(item.id)&&(
                      <Check size={13}/>
                    )}

                  </button>
                ))}

              </div>
            )}

          </section>
        );
      })}

    </nav>
  );
}

/*
  Apresentação imersiva somente na página inicial.
  Nenhuma área privada é aberta automaticamente.
*/

function Stage({children,onPause,accent}){

  const ref=useRef(null);

  useEffect(()=>{

    const dialog=ref.current;

    if(!dialog.open){

      dialog.showModal();
    }

    return ()=>{

      if(dialog.open){

        dialog.close();
      }
    };

  },[]);

  return (

    <dialog
      ref={ref}
      data-pqt-build={BUILD}
      className="pqt-stage"
      aria-labelledby="pqt-title"
      style={{"--pqt-accent":accent}}
      onCancel={event=>{

        event.preventDefault();
        onPause();
      }}
    >

      {children}

    </dialog>
  );
}

export function PortalTour(){

  const location=useLocation();
  const navigate=useNavigate();

  const [data,setData]=useState(read);

  const [checked,setChecked]=useState(false);
  const [menu,setMenu]=useState(false);
  const [found,setFound]=useState(false);

  const [side,setSide]=useState("right");

  const target=useRef(null);

  const route=(
    location.pathname.replace(/\/+$/,"")||"/"
  )+location.search;

  const step=TOUR_STEPS[
    Math.max(0,find(data.stepId))
  ];

  const index=find(step.id);

  const accent=
    colors[step.theme]||colors.prism;

  const safe=allowed.has(route);

  const welcome=
    safe&&data.status==="welcome";

  const active=
    safe&&
    data.status==="active"&&
    route===step.route;

  const immersive=
    route==="/"&&
    (
      welcome||
      (active&&step.presentation==="immersive")
    );

  const live=
    (welcome||active)&&!immersive;

  function update(next){

    save(next);
    setData(next);
  }

  function clearTarget(){

    target.current?.removeAttribute(
      "data-pqt-target"
    );

    target.current=null;
  }

  function highlight(scroll=false){

    clearTarget();

    if(!active||immersive||menu){

      setFound(false);
      return;
    }

    const element=locate(step);

    setFound(Boolean(element));

    if(!element)return;

    target.current=element;

    element.setAttribute(
      "data-pqt-target","true"
    );

    if(scroll){

      element.scrollIntoView({
        block:"center",
        inline:"nearest",
        behavior:"instant"
      });
    }
  }

  useEffect(()=>{

    setFound(false);

    if(!active||immersive||menu){

      clearTarget();
      return;
    }

    // Tentativas limitadas após a renderização.
    const timer1=setTimeout(
      ()=>highlight(false),180
    );

    const timer2=setTimeout(
      ()=>highlight(false),750
    );

    const onClose=()=>highlight(false);

    document.addEventListener(
      "close",onClose,true
    );

    return ()=>{

      clearTimeout(timer1);
      clearTimeout(timer2);

      document.removeEventListener(
        "close",onClose,true
      );

      clearTarget();
    };

  },[active,immersive,step.id,menu,route]);

  function go(id,next=data){

    let item=TOUR_STEPS.find(
      entry=>entry.id===id
    );

    if(!item)return;

    if(!next.acknowledged&&gate){

      item=gate;
    }

    setChecked(false);
    setMenu(false);
    clearTarget();

    update({
      ...next,
      status:"active",
      stepId:item.id
    });

    if(route!==item.route){

      navigate(item.route);
    }
  }

  function start(){

    go(TOUR_STEPS[0].id,initial());
  }

  function pause(){

    clearTarget();
    setMenu(false);

    update({
      ...data,
      status:"paused"
    });
  }

  function skip(){

    clearTarget();

    update({
      ...data,
      status:"skipped"
    });
  }

  function next(){

    if(
      step.requiredAcknowledgement&&
      !checked
    )return;

    const acknowledged=
      data.acknowledged||
      Boolean(
        step.requiredAcknowledgement&&checked
      );

    const seen=[
      ...new Set([...data.seen,step.id])
    ];

    const updated={
      ...data,acknowledged,seen
    };

    if(index===TOUR_STEPS.length-1){

      const missing=TOUR_STEPS.find(
        item=>!seen.includes(item.id)
      );

      if(missing){

        go(missing.id,updated);
        return;
      }

      update({
        ...updated,
        status:"completed"
      });

      return;
    }

    go(TOUR_STEPS[index+1].id,updated);
  }

  function previous(){

    if(index>0){

      go(TOUR_STEPS[index-1].id);
    }
  }

  function choose(id){

    if(
      id===step.id||
      data.seen.includes(id)
    ){

      go(id);
    }
  }

  function leave(){

    if(window.confirm(
      "Encerrar a visita? Você poderá iniciá-la novamente."
    )){

      skip();
    }
  }

  if(!safe)return null;

  if(!welcome&&!active){

    const resume=[
      "active","paused"
    ].includes(data.status);

    return createPortal(

      <button
        data-pqt-build={BUILD}
        type="button"
        className="pqt-launcher"
        onClick={()=>resume
          ?go(data.stepId)
          :start()
        }
      >

        <Compass size={21}/>

        <span>
          {resume
            ?"Retomar visita guiada"
            :"Conheça o Portal"}
        </span>

        <ArrowRight size={17}/>

      </button>,

      document.body
    );
  }

  const title=welcome
    ?"Tudo começa aqui."
    :step.title;

  const description=welcome
    ?"Conheça os ambientes, as ferramentas e os recursos que fazem parte da sua rotina na Qualibra."
    :step.description;

  function controls(){

    if(welcome){

      return (

        <>

          <button
            type="button"
            className="pqt-primary"
            onClick={start}
          >
            Iniciar visita <ArrowRight size={19}/>
          </button>

          <button
            type="button"
            className="pqt-text"
            onClick={skip}
          >
            Explorar por conta própria
          </button>

        </>
      );
    }

    return (

      <>

        <div className="pqt-actions">

          <button
            type="button"
            className="pqt-back"
            disabled={index===0}
            onClick={previous}
          >
            <ArrowLeft size={18}/> Anterior
          </button>

          <button
            type="button"
            className="pqt-primary"
            disabled={
              step.requiredAcknowledgement&&
              !checked
            }
            onClick={next}
          >

            {index===TOUR_STEPS.length-1
              ?"Concluir visita"
              :"Continuar"}

            <ArrowRight size={18}/>

          </button>

        </div>

        <button
          type="button"
          className="pqt-text"
          onClick={leave}
        >
          Encerrar visita
        </button>

      </>
    );
  }

  function content(){

    return (

      <>

        <span className="pqt-kicker">

          {welcome
            ?"BEM-VINDO À QUALIBRA"
            :chapterName(step.chapter).toUpperCase()}

        </span>

        <h1 id="pqt-title">{title}</h1>

        <p>{description}</p>

        {welcome&&(

          <div className="pqt-welcome-meta">

            <BookOpen size={17}/>

            <span>
              {chapters.length} capítulos
              {" · "}
              {TOUR_STEPS.length} etapas
            </span>

          </div>
        )}

        {!welcome&&step.tip&&(

          <div className="pqt-tip">

            <strong>
              {step.tipTitle||"Como utilizar"}
            </strong>

            <p>{step.tip}</p>

          </div>
        )}

        {!welcome&&step.requiredAcknowledgement&&(

          <label className="pqt-ack">

            <input
              type="checkbox"
              checked={checked}
              onChange={event=>
                setChecked(event.target.checked)
              }
            />

            <span>

              Declaro ciência de que as ferramentas
              estão em homologação, podem apresentar
              erros e precisam ser conferidas nos
              sistemas oficiais antes do uso profissional.

            </span>

          </label>
        )}

      </>
    );
  }

  if(immersive){

    return createPortal(

      <Stage
        accent={welcome?colors.prism:accent}
        onPause={pause}
      >

        <div className="pqt-stage-inner">

          <header className="pqt-stage-header">

            <div className="pqt-brand">

              <Compass size={25}/>

              <span>
                QUALIBRA
                <small>VISITA GUIADA</small>
              </span>

            </div>

            <button
              type="button"
              className="pqt-icon-button"
              onClick={pause}
              aria-label="Pausar visita"
            >
              <X size={24}/>
            </button>

          </header>

          <main
            className="pqt-stage-main"
            key={welcome?"welcome":step.id}
          >

            <div className="pqt-stage-copy">

              {content()}

              {!welcome&&
                ["finance","human"].includes(step.theme)&&(

                <div className="pqt-private-note">

                  <ShieldCheck size={20}/>

                  <span>
                    Apresentação do ambiente.
                    Nenhum dado privado foi aberto.
                  </span>

                </div>

              )}

            </div>

            <Artwork
              theme={
                welcome?"prism":step.theme
              }
            />

          </main>

          <footer className="pqt-stage-footer">

            {!welcome&&(

              <Progress data={data} index={index}/>

            )}

            <div className="pqt-stage-buttons">
              {controls()}
            </div>

          </footer>

        </div>

      </Stage>,

      document.body
    );
  }

  return createPortal(

    <aside
      data-pqt-build={BUILD}
      className={
        "pqt-live pqt-live-"+side
      }
      aria-label="Visita guiada do Portal"
      style={{"--pqt-accent":accent}}
    >

      <header className="pqt-live-header">

        <div className="pqt-brand">

          <Compass size={23}/>

          <span>

            QUALIBRA

            <small>VISITA GUIADA</small>

          </span>

        </div>

        <button
          type="button"
          className="pqt-icon-button"
          title="Minimizar visita"
          aria-label="Minimizar visita"
          onClick={pause}
        >
          <Minus size={22}/>
        </button>

      </header>

      {!welcome&&(

        <>

          <Progress data={data} index={index}/>

          <button
            type="button"
            className="pqt-menu-toggle"
            onClick={()=>setMenu(value=>!value)}
            aria-expanded={menu}
          >

            <BookOpen size={17}/>

            {menu
              ?"Voltar à apresentação"
              :"Consultar roteiro"}

          </button>

        </>
      )}

      <div
        className="pqt-live-content"
        key={menu?"menu":step.id}
      >

        {menu?(

          <ChapterList
            data={data}
            step={step}
            onChoose={choose}
          />

        ):(

          <>

            {content()}

            {!welcome&&step.target&&(

              <div className="pqt-context">

                <MapPin size={19}/>

                <div>

                  <strong>
                    {found
                      ?"Recurso destacado na página"
                      :"Explore o ambiente ao lado"}
                  </strong>

                  <p>{step.target.guide}</p>

                  <button
                    type="button"
                    className="pqt-text"
                    onClick={()=>highlight(true)}
                  >
                    Localizar recurso
                  </button>

                </div>

              </div>
            )}

          </>
        )}

      </div>

      <footer className="pqt-live-footer">

        {!menu&&controls()}

        <button
          type="button"
          className="pqt-text pqt-switch"
          onClick={()=>setSide(
            value=>value==="right"?"left":"right"
          )}
        >
          Mover painel para o outro lado
        </button>

      </footer>

    </aside>,

    document.body
  );
}

export default PortalTour;