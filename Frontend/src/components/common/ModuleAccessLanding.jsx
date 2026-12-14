/* PQ_MODULE_ACCESS_STANDARD */
import React, {
  useEffect,
  useState,
  useId,
  useMemo
} from "react";


import { Link, useLocation } from "react-router-dom";

import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Cpu,
  Search,
  Terminal,
  Lightbulb,
  Headphones,
  Lock,
  Users
} from "lucide-react";

import { QualibraLogo } from "./QualibraLogo";
import "./module-access-landing.css";

function createSphere() {
  const t = (1 + Math.sqrt(5)) / 2;

  const vertices = [
    [-1,t,0],[1,t,0],[-1,-t,0],[1,-t,0],
    [0,-1,t],[0,1,t],[0,-1,-t],[0,1,-t],
    [t,0,-1],[t,0,1],[-t,0,-1],[-t,0,1]
  ];

  const faces = [
    [0,11,5],[0,5,1],[0,1,7],[0,7,10],[0,10,11],
    [1,5,9],[5,11,4],[11,10,2],[10,7,6],[7,1,8],
    [3,9,4],[3,4,2],[3,2,6],[3,6,8],[3,8,9],
    [4,9,5],[2,4,11],[6,2,10],[8,6,7],[9,8,1]
  ];

  const normalize = p => {
    const m = Math.hypot(...p);
    return p.map(v => v / m);
  };

  const midpoint = (a,b) =>
    normalize(a.map((v,i) => (v+b[i])/2));

  const triangles = faces.flatMap(([a,b,c]) => {
    const A = normalize(vertices[a]);
    const B = normalize(vertices[b]);
    const C = normalize(vertices[c]);

    const ab = midpoint(A,B);
    const bc = midpoint(B,C);
    const ca = midpoint(C,A);

    return [
      [A,ab,ca],
      [B,bc,ab],
      [C,ca,bc],
      [ab,bc,ca]
    ];
  });

  return triangles;
}

const sphereTriangles = createSphere();

function WireSphere() {
  const uid = useId().replace(/[^a-zA-Z0-9]/g,"");
  const glow = `pqglow${uid}`;
  const core = `pqcore${uid}`;

  const [rotation,setRotation] = useState(0);

  useEffect(() => {
    if (
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) return;

    let frame;
    let last = 0;
    let start = 0;

    const animate = now => {
      if (!start) start = now;

      if (now-last >= 0 && !document.hidden) {
        setRotation((now-start)*0.00018);
        last = now;
      }

      frame = requestAnimationFrame(animate);
    };

    frame = requestAnimationFrame(animate);

    return () => cancelAnimationFrame(frame);
  },[]);

  const triangles = useMemo(() => {
    const angle = rotation + 0.45;

    const project = ([x,y,z]) => {
      const a = x*Math.cos(angle)+z*Math.sin(angle);
      const c = -x*Math.sin(angle)+z*Math.cos(angle);

      const b = y*Math.cos(.30)-c*Math.sin(.30);
      const d = y*Math.sin(.30)+c*Math.cos(.30);

      const scale = 100*4/(4-d);

      return [
        180+a*scale,
        160+b*scale,
        d
      ];
    };

    return sphereTriangles.map(face => {
      const points = face.map(project);

      return {
        points,
        depth: points.reduce((s,p)=>s+p[2],0)/3
      };
    }).sort((a,b)=>a.depth-b.depth);
  },[rotation]);

  return (
    <svg
      className="pq-access-sphere"
      viewBox="0 0 360 320"
      aria-hidden="true"
    >
      <defs>
        <radialGradient id={glow}>
          <stop offset="0" stopColor="#42dca3" stopOpacity=".30"/>
          <stop offset="1" stopColor="#42dca3" stopOpacity="0"/>
        </radialGradient>

        <radialGradient id={core}>
          <stop offset="0" stopColor="#298e6b"/>
          <stop offset="1" stopColor="#063b2d"/>
        </radialGradient>
      </defs>

      <circle cx="180" cy="160" r="143"
        fill={`url(#${glow})`}/>

      <circle cx="180" cy="160" r="140"
        fill="none"
        stroke="#78bda5"
        strokeWidth=".7"
        opacity=".48"/>

      <circle cx="180" cy="160" r="118"
        fill="none"
        stroke="#9acaba"
        strokeWidth=".5"
        opacity=".4"
        strokeDasharray="2 7"/>

      <ellipse
        cx="180"
        cy="160"
        rx="145"
        ry="67"
        transform="rotate(48 180 160)"
        fill="none"
        stroke="#439f80"
        strokeWidth="1"
        opacity=".55"
      />

      <ellipse
        cx="180"
        cy="160"
        rx="145"
        ry="62"
        transform="rotate(-35 180 160)"
        fill="none"
        stroke="#75bba0"
        strokeWidth=".7"
        opacity=".4"
      />

      <circle cx="180" cy="160" r="29"
        fill={`url(#${core})`}/>

      {triangles.map((face,index)=>(
        <polygon
          key={index}
          points={face.points.map(p=>`${p[0]},${p[1]}`).join(" ")}
          fill={face.depth>0
            ?"rgba(25,168,112,.06)"
            :"rgba(25,168,112,.01)"}
          stroke={face.depth>0?"#00885f":"#42a785"}
          strokeWidth={face.depth>0?1.5:.7}
          strokeLinejoin="round"
          opacity={face.depth>0?.9:.32}
        />
      ))}

      {[
        [66,45,3],[280,72,2],[68,211,2],
        [250,263,3],[314,245,3],[111,251,2],
        [68,147,3],[297,144,2]
      ].map(([x,y,r],i)=>(
        <circle
          key={i}
          cx={x}
          cy={y}
          r={r}
          fill="#198c67"
          opacity={.35+(i%3)*.18}
        />
      ))}
    </svg>
  );
}

const tiCards = [
  {
    id:"engineering",
    number:"01",
    category:"Engenharia",
    title:"Sou da TI",
    description:
      "Central de operações, telemetria, eventos técnicos e sugestões recebidas.",
    icon:Terminal,
    actions:[
      {
        label:"Acessar Central Técnica",
        to:"/ti?view=ops"
      }
    ],
    note:"Acesso técnico restrito",
    noteIcon:Lock
  },
  {
    id:"innovation",
    number:"02",
    category:"Inovação",
    title:"Sou Usuário",
    description:
      "Compartilhe ideias, proponha automações e ajude a melhorar o Portal.",
    icon:Lightbulb,
    actions:[
      {
        label:"Enviar uma ideia",
        to:"/ti?view=ideas"
      }
    ],
    note:"Aberto aos colaboradores",
    noteIcon:Users
  },
  {
    id:"support",
    number:"03",
    category:"Central de chamados",
    title:"Preciso de Suporte",
    description:
      "Encontre ajuda para problemas técnicos, equipamentos, sistemas e acessos.",
    icon:Headphones,
    featured:true,
    actions:[
      {
        label:"Abrir um chamado",
        to:"/ti?view=tickets",
        primary:true
      },
      {
        label:"Acompanhar meu chamado",
        to:"/ti?view=tracking",
        outline:true
      }
    ]
  }
];

const tiConfig = {
  name:"Tecnologia da Informação",
  shortName:"Tecnologia",
  subtitle:"Infraestrutura, suporte e inovação",
  icon:Cpu,
  eyebrow:"Qualibra / Tecnologia",
  heading:[
    "Conectamos pessoas.",
    "Construímos soluções."
  ],
  description:[
    "Tecnologia, infraestrutura e desenvolvimento em um único ecossistema.",
    "Escolha seu ambiente para começar."
  ],
  footer:"Tecnologia a serviço da continuidade operacional",
  navigation:[
    {label:"Tecnologia",to:"/ti"},
    {label:"Engenharia",to:"/ti?view=ops"},
    {label:"Inovação",to:"/ti?view=ideas"},
    {label:"Suporte",to:"/ti?view=tickets"}
  ],
  cards:tiCards
};

// PQ_ACCESS_FRAME_V4

const AccessQuery = React.createContext("");

const internalViews = [
  "ops",
  "ideas",
  "tickets",
  "tracking",
  "ticket-admin"
];

export function TechnologyFrame({children}) {

  const {pathname,search} = useLocation();

  const view = pathname === "/ideias"
    ? "ideas"
    : new URLSearchParams(search).get("view");

  const landing = !internalViews.includes(view);

  const [query,setQuery] = useState("");

  // PQ_POINTER_MOTION_V5

  function moveAmbient(event) {

    if (
      event.pointerType === "touch" ||
      window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches
    ) return;

    const element = event.currentTarget;
    const rect = element.getBoundingClientRect();

    if (!rect.width || !rect.height) return;

    const x =
      (event.clientX - rect.left) / rect.width * 100;

    const y =
      (event.clientY - rect.top) / rect.height * 100;

    element.style.setProperty(
      "--pq-pointer-x",
      `${x.toFixed(2)}%`
    );

    element.style.setProperty(
      "--pq-pointer-y",
      `${y.toFixed(2)}%`
    );
  }

  function resetAmbient(event) {

    event.currentTarget.style.setProperty(
      "--pq-pointer-x","80%"
    );

    event.currentTarget.style.setProperty(
      "--pq-pointer-y","15%"
    );
  }

  useEffect(()=>{
    setQuery("");
  },[pathname,view]);

  const links = [
    ["Tecnologia","/ti",landing],
    ["Engenharia","/ti?view=ops",
      view==="ops"||view==="ticket-admin"],
    ["Inovação","/ti?view=ideas",
      view==="ideas"],
    ["Suporte","/ti?view=tickets",
      view==="tickets"||view==="tracking"]
  ];

  return (
    <AccessQuery.Provider value={query}>

      <div className="pq-access-screen" data-pq-technology="">

        <header className="pq-access-header">

          <div className="pq-access-container pq-access-topbar">

            <Link to="/" className="pq-access-brand">
              <QualibraLogo size="sm" showText={false}/>
              <span>Grupo Qualibra</span>
            </Link>

            <div className="pq-access-module">

              <span className="pq-access-module-icon">
                <Cpu size={20}/>
              </span>

              <div>
                <strong>{tiConfig.name}</strong>
                <small>{tiConfig.subtitle}</small>
              </div>

            </div>

            {landing&&(
              <label className="pq-access-search">
                <Search size={16}/>
                <input
                  value={query}
                  onChange={e=>setQuery(e.target.value)}
                  placeholder="Pesquisar"
                  aria-label="Pesquisar acessos"
                />
              </label>
            )}

          </div>

          <div className="pq-access-navline">

            <nav
              className="pq-access-container pq-access-nav"
              aria-label="Tecnologia"
            >

              <Link to="/" className="pq-access-portal-link">
                Portal Qualibra
              </Link>

              <div className="pq-access-navlinks">

                {links.map(([label,to,active])=>(
                  <Link
                    key={to}
                    to={to}
                    aria-current={active?"page":undefined}
                  >
                    {label}
                  </Link>
                ))}

              </div>

              <Link className="pq-access-return" to="/">
                <ArrowLeft size={15}/>
                Voltar ao Portal
              </Link>

            </nav>

          </div>

        </header>

        <main
  className="pq-access-content"
  onPointerMove={moveAmbient}
  onPointerLeave={resetAmbient}
>

          <div className="pq-access-grid-bg" aria-hidden="true"/>

          <div className={
            "pq-access-container pq-access-main "+
            (landing?"pq-access-home":"pq-access-workspace")
          }>
            {children}
          </div>

        </main>

        <footer className="pq-access-footer">

          <div className="pq-access-container pq-access-footer-inner">

            <span>© Grupo Qualibra • Tecnologia</span>

            <span>{tiConfig.footer}</span>

            <span className="pq-access-footer-status">
              <i/> Ambiente interno
            </span>

          </div>

        </footer>

      </div>

    </AccessQuery.Provider>
  );
}

export function ModuleAccessLanding({config}) {

  const query = React.useContext(AccessQuery);

  const normalize = s =>
    s.normalize("NFD")
    .replace(/[\u0300-\u036f]/g,"")
    .toLowerCase();

  const cards = config.cards.filter(c=>
    normalize([
      c.title,
      c.category,
      c.description,
      ...c.actions.map(a=>a.label)
    ].join(" ")).includes(normalize(query.trim()))
  );

  return (
    <>

      <section className="pq-access-hero">

        <div className="pq-access-editorial">

          <span className="pq-access-eyebrow">
            {config.eyebrow}
          </span>

          <h1>
            {config.heading.map(line=>(
              <span key={line}>{line}</span>
            ))}
          </h1>

          <div className="pq-access-description">
            {config.description.map(line=>(
              <p key={line}>{line}</p>
            ))}
          </div>

        </div>

        <div className="pq-access-art">

          <span className="pq-access-internal">
            <i/> Ecossistema interno
          </span>

          <WireSphere/>

        </div>

      </section>

      <section
        className="pq-access-cards"
        aria-label="Ambientes disponíveis"
      >

        {cards.map((card,index)=>{

          const Icon=card.icon;
          const Note=card.noteIcon;

          return (

            <article
              key={card.id}
              className={
                "pq-access-card"+
                (card.featured?" is-featured":"")
              }
              style={{"--card-delay":`${index*65}ms`}}
            >

              <span className="pq-access-card-category">
                {card.number} / {card.category}
              </span>

              <div className="pq-access-card-icon">
                <Icon size={22} strokeWidth={1.7}/>
              </div>

              <h2>{card.title}</h2>

              <p>{card.description}</p>

              <div className="pq-access-card-actions">

                {card.actions.map(a=>(
                  <Link
                    key={a.to}
                    to={a.to}
                    className={
                      "pq-access-action"+
                      (a.primary?" is-primary":"")+
                      (a.outline?" is-outline":"")
                    }
                  >
                    {a.label}
                    {!a.outline&&(
                      a.primary
                      ?<ArrowUpRight size={14}/>
                      :<ArrowRight size={14}/>
                    )}
                  </Link>
                ))}

              </div>

              {card.note&&(
                <div className="pq-access-card-note">
                  {Note&&<Note size={12}/>}
                  {card.note}
                </div>
              )}

            </article>

          );
        })}

        {!cards.length&&(
          <p className="pq-access-empty">
            Nenhum acesso encontrado.
          </p>
        )}

      </section>

    </>
  );
}

export function TiAccessPage({children}) {

  const {search}=useLocation();
  const view=new URLSearchParams(search).get("view");

  return internalViews.includes(view)
    ?children
    :<ModuleAccessLanding config={tiConfig}/>;
}