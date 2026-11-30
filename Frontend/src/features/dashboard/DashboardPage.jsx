import React,{
  useState,
  useMemo,
  useRef
} from "react";

import {useNavigate} from "react-router-dom";

import {
  motion,
  MotionConfig,
  useReducedMotion
} from "motion/react";

import gsap from "gsap";
import {useGSAP} from "@gsap/react";

import {useAutoAnimate} from "@formkit/auto-animate/react";

import {
  Search,
  Star,
  ArrowRight,
  ArrowUpRight,
  Calculator,
  CalendarDays,
  BarChart3,
  Scale,
  Coins,
  Users,
  LayoutList,
  LayoutGrid,
  Clock,
  ShieldCheck,
  X,
  Sparkles
} from "lucide-react";

import {
  PORTAL_REGISTRY
} from "../../domain/portalRegistry";

import {
  usePortal
} from "../../context/PortalContext";

gsap.registerPlugin(useGSAP);

const groups=[
  {
    id:"fiscal",
    title:"Fiscal e tributário",
    description:"Regimes, tributos e simulações.",
    Icon:Calculator,
    ids:[
      "reforma-tributaria",
      "fator-r",
      "simples-presumido",
      "diagnostico-tributario"
    ]
  },
  {
    id:"labor",
    title:"Trabalhista e societário",
    description:"Remuneração, encargos e sócios.",
    Icon:Users,
    ids:[
      "rescisao",
      "clt-vs-pj",
      "pro-labore"
    ]
  },
  {
    id:"obligations",
    title:"Obrigações",
    description:"Prazos e rotinas fiscais.",
    Icon:CalendarDays,
    ids:["calendario-fiscal"]
  }
];

const allowed=new Set(
  groups.flatMap(group=>group.ids)
);

const icons={
  "reforma-tributaria":Calculator,
  "fator-r":BarChart3,
  "simples-presumido":Scale,
  "diagnostico-tributario":BarChart3,
  "rescisao":Users,
  "clt-vs-pj":Scale,
  "pro-labore":Coins,
  "calendario-fiscal":CalendarDays
};

function normalize(value) {
  return String(value ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g,"")
    .toLowerCase()
    .trim();
}

function AccountingArtwork() {

  return (
    <div className="qda-art" aria-hidden="true">

      <div className="qda-art-grid"/>
      <div className="qda-art-glow"/>

      <span className="qda-orbit qda-orbit-a"/>
      <span className="qda-orbit qda-orbit-b"/>

      <div className="qda-art-core">
        <Calculator size={76} strokeWidth={1.25}/>
      </div>

      <span className="qda-art-node qda-art-node-a">
        <Scale size={26} strokeWidth={1.6}/>
      </span>

      <span className="qda-art-node qda-art-node-b">
        <BarChart3 size={26} strokeWidth={1.6}/>
      </span>

      <span className="qda-art-node qda-art-node-c">
        <Coins size={24} strokeWidth={1.6}/>
      </span>

      <span className="qda-art-label">
        QUALIBRA / INTELLIGENCE
      </span>
    </div>
  );
}

function ToolCard({
  tool,
  favorite,
  onFavorite,
  onOpen
}) {

  const Icon=icons[tool.id] || Calculator;

  return (
    <article className="qda-tool">

      <button
        type="button"
        className="qda-tool-open"
        onClick={()=>onOpen(tool)}
      >

        <span className="qda-tool-icon">
          <Icon size={22} strokeWidth={1.7}/>
        </span>

        <span className="qda-tool-content">
          <small>{tool.type}</small>
          <strong>{tool.title}</strong>
          <span>{tool.desc}</span>
        </span>

        <span className="qda-tool-arrow">
          <ArrowUpRight size={18}/>
        </span>
      </button>

      <button
        type="button"
        className={
          "qda-favorite "+
          (favorite ? "selected" : "")
        }
        aria-label={
          (favorite ? "Remover favorito: " : "Favoritar: ")+
          tool.title
        }
        aria-pressed={favorite}
        onClick={()=>onFavorite(tool.id)}
      >
        <Star size={17}/>
      </button>

    </article>
  );
}

function AccountingDashboard() {

  const navigate=useNavigate();
  const reduce=useReducedMotion();
  const hero=useRef(null);

  const {
    favorites,
    recentTools,
    isFavorite,
    toggleFavorite,
    registerAccess
  }=usePortal();

  const [query,setQuery]=useState("");
  const [category,setCategory]=useState("all");
  const [mode,setMode]=useState("all");
  const [view,setView]=useState("grid");

  const [catalogRef]=useAutoAnimate({
    duration:reduce ? 0 : 230
  });

  useGSAP(()=>{
    if (reduce) return;

    gsap.fromTo(
      ".qda-hero-reveal",
      {
        opacity:0,
        y:16
      },
      {
        opacity:1,
        y:0,
        stagger:.075,
        duration:.6,
        ease:"power3.out",
        clearProps:"transform,opacity"
      }
    );

    gsap.fromTo(
      ".qda-art-core",
      {
        opacity:0,
        scale:.7,
        rotateY:-45
      },
      {
        opacity:1,
        scale:1,
        rotateY:0,
        duration:.8,
        ease:"back.out(1.3)"
      }
    );

  },{scope:hero});

  const catalog=useMemo(
    ()=>PORTAL_REGISTRY.filter(tool=>
      allowed.has(tool.id)
    ),
    []
  );

  const visible=useMemo(()=>{

    const words=normalize(query)
      .split(/\s+/)
      .filter(Boolean);

    let items=catalog.filter(tool=>{

      const searchable=normalize([
        tool.title,
        tool.desc,
        tool.type,
        tool.subCategory
      ].join(" "));

      const matches=words.every(word=>
        searchable.includes(word)
      );

      const matchesGroup=category==="all" ||
        groups.find(group=>
          group.id===category
        )?.ids.includes(tool.id);

      const matchesFavorite=mode!=="favorites" ||
        (favorites || []).includes(tool.id);

      return matches &&
        matchesGroup &&
        matchesFavorite;
    });

    if (mode==="recent") {

      const order=new Map(
        (recentTools || [])
          .map((item,index)=>[item.id,index])
      );

      items=items
        .filter(item=>order.has(item.id))
        .sort((a,b)=>
          order.get(a.id)-order.get(b.id)
        );
    }

    return items;

  },[
    catalog,
    query,
    category,
    mode,
    favorites,
    recentTools
  ]);

  function open(tool) {

    // Original access registration and routing.
    registerAccess(tool);
    navigate(tool.route);
  }

  function reset() {
    setQuery("");
    setCategory("all");
    setMode("all");
  }

  const tabs=[
    ["all","Todas",LayoutGrid],
    ["favorites","Favoritos",Star],
    ["recent","Recentes",Clock]
  ];

  return (
    <div className="qda-dashboard">

      <header
        ref={hero}
        className="qda-hero no-print"
      >
        <div className="qda-hero-copy">

          <div className="qda-kicker qda-hero-reveal">
            <Sparkles size={14}/>
            QUALIBRA ACCOUNTING
          </div>

          <h1 className="qda-hero-reveal">
            Inteligência
            <span> contábil.</span>
          </h1>

          <p className="qda-hero-reveal">
            Um ambiente dedicado a análises,
            simulações e decisões fundamentadas.
            Encontre as ferramentas certas para
            cada etapa da sua rotina profissional.
          </p>

          <button
            type="button"
            className="qda-hero-action qda-hero-reveal"
            onClick={()=>{
              document.getElementById(
                "qda-search"
              )?.focus();
            }}
          >
            Explorar ferramentas
            <ArrowRight size={17}/>
          </button>

        </div>

        <AccountingArtwork/>
      </header>

      <div className="qda-notice no-print">
        <ShieldCheck size={19}/>

        <div>
          <strong>Ambiente de homologação</strong>
          <span>
            Resultados preliminares sujeitos
            a conferência e validação profissional
            nos sistemas oficiais.
          </span>
        </div>
      </div>

      <div className="qda-toolbar no-print">

        <div className="qda-search">
          <Search size={19}/>

          <input
            id="qda-search"
            type="search"
            aria-label="Pesquisar ferramentas contábeis"
            placeholder="Buscar calculadoras e ferramentas..."
            value={query}
            onChange={event=>
              setQuery(event.target.value)
            }
          />

          {query && (
            <button
              aria-label="Limpar pesquisa"
              type="button"
              onClick={()=>setQuery("")}
            >
              <X size={17}/>
            </button>
          )}
        </div>

        <div className="qda-view">
          {[
            ["grid",LayoutGrid],
            ["list",LayoutList]
          ].map(([id,Icon])=>(
            <button
              key={id}
              type="button"
              title={id==="grid" ? "Grade" : "Lista"}
              aria-label={id==="grid" ? "Grade" : "Lista"}
              aria-pressed={view===id}
              className={view===id ? "active" : ""}
              onClick={()=>setView(id)}
            >
              <Icon size={18}/>
            </button>
          ))}
        </div>

      </div>

      <div className="qda-tabs no-print">
        {tabs.map(([id,label,Icon])=>(
          <button
            key={id}
            type="button"
            className={mode===id ? "active" : ""}
            aria-pressed={mode===id}
            onClick={()=>setMode(id)}
          >
            {mode===id && (
              <motion.span
                layoutId="qda-active-tab"
                className="qda-tab-background"
              />
            )}

            <Icon size={15}/>
            {label}
          </button>
        ))}
      </div>

      <div className="qda-categories no-print">

        <button
          type="button"
          className={category==="all" ? "active" : ""}
          aria-pressed={category==="all"}
          onClick={()=>setCategory("all")}
        >
          Todas as especialidades
        </button>

        {groups.map(group=>{

          const Icon=group.Icon;

          return (
            <button
              key={group.id}
              type="button"
              className={
                category===group.id ? "active" : ""
              }
              aria-pressed={category===group.id}
              onClick={()=>setCategory(group.id)}
            >
              <Icon size={15}/>
              {group.title}
            </button>
          );
        })}
      </div>

      <div className="qda-catalog-heading">
        <h2>Central de ferramentas</h2>

        <span aria-live="polite">
          {visible.length} disponíveis
        </span>
      </div>

      <div
        ref={catalogRef}
        className={"qda-catalog qda-"+view}
      >
        {visible.map(tool=>(
          <ToolCard
            key={tool.id}
            tool={tool}
            favorite={isFavorite(tool.id)}
            onFavorite={toggleFavorite}
            onOpen={open}
          />
        ))}

        {visible.length===0 && (
          <div
            key="empty"
            className="qda-empty"
          >
            <Search size={30}/>

            <strong>
              Nenhuma ferramenta encontrada
            </strong>

            <p>
              Experimente alterar os filtros
              ou pesquisar outro termo.
            </p>

            <button
              type="button"
              onClick={reset}
            >
              Limpar filtros
            </button>
          </div>
        )}

      </div>
    </div>
  );
}

export function DashboardPage() {
  return (
    <MotionConfig reducedMotion="user">
      <AccountingDashboard/>
    </MotionConfig>
  );
}

export default DashboardPage;