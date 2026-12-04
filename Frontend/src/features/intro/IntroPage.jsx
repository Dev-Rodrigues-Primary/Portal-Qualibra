import React,{
  useState,
  useRef,
  useEffect,
  useCallback,
  lazy,
  Suspense
} from "react";

import {Link} from "react-router-dom";

import {
  motion,
  AnimatePresence,
  MotionConfig,
  useMotionValue,
  useSpring,
  useReducedMotion
} from "motion/react";

import gsap from "gsap";
import {useGSAP} from "@gsap/react";

import {
  Calculator,
  HeartHandshake,
  CheckSquare,
  Wallet,
  Globe,
  Server,
  Info,
  Layers,
  ArrowUpRight,
  ArrowRight,
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  FastForward,
  Sparkles,
  Users,
  Lightbulb,
  LayoutGrid
} from "lucide-react";

import PrismIllustration from "./PrismIllustration";
import PrismScrollHub from "./PrismScrollHub";
import "./prism.css";

gsap.registerPlugin(useGSAP);

const PrismAtmosphere = lazy(
  () => import("./PrismAtmosphere")
);

const CUSTOM_GATE = false;

let introPlayed = false;

const sectors = [
  {
    id:"accounting",
    title:"Contabilidade",
    subtitle:"Fiscal e tributário",
    color:"#d97706",
    code:"01 / ACCOUNTING",
    Icon:Calculator,
    route:"/dashboard",
    x:50,y:9,side:"right",
    facet:"M105 25 L173 65 L173 147 Z",
    headline:"Transformando números em decisões.",
    description:
      "Um ecossistema de inteligência contábil desenvolvido para apoiar análises tributárias, compreender cenários empresariais e transformar informações complexas em decisões fundamentadas.",
    branches:[
      {
        title:"O que é",
        text:"A dimensão Contabilidade reúne ferramentas de apoio às atividades contábeis, fiscais e trabalhistas. Seu propósito é facilitar análises, reduzir tarefas repetitivas e proporcionar uma visão mais clara dos impactos financeiros e tributários de cada decisão empresarial."
      },
      {
        title:"Simuladores tributários",
        text:"Explore simulações da Reforma Tributária, comparações entre regimes de tributação, análises do Fator R e outras ferramentas especializadas. Compare cenários e identifique oportunidades, sempre submetendo os resultados à conferência técnica e à legislação aplicável.",
        route:"/ferramentas/reforma-tributaria"
      },
      {
        title:"Acessar ambiente",
        text:"Acesse a central de ferramentas da Qualibra, desenvolvida para apoiar a produtividade e a precisão das rotinas profissionais. Utilize os simuladores disponíveis como instrumentos auxiliares de análise, respeitando o termo de homologação e responsabilidade.",
        route:"/dashboard"
      }
    ]
  },
  {
    id:"support",
    title:"Estamos Aqui",
    subtitle:"Escuta e acolhimento",
    color:"#dc2626",
    code:"02 / PEOPLE",
    Icon:HeartHandshake,
    route:"/estamos-aqui",
    x:72,y:29,side:"right",
    facet:"M173 65 L245 108 L245 133 L173 176 L173 147 Z",
    headline:"Antes de números, somos pessoas.",
    description:
      "Um ambiente que valoriza o diálogo, o respeito e o acolhimento, fortalecendo as relações humanas que sustentam o crescimento da Qualibra.",
    branches:[
      {
        title:"O que é",
        text:"Estamos Aqui representa o compromisso da Qualibra com uma cultura organizacional baseada na escuta, no respeito e na valorização das pessoas. É um espaço destinado a aproximar colaboradores e organização, reconhecendo a importância das experiências individuais no ambiente profissional."
      },
      {
        title:"Escuta e acolhimento",
        text:"Um canal para compartilhar percepções, dificuldades, sugestões e necessidades de orientação. A proposta é incentivar a comunicação responsável e contribuir para um ambiente profissional mais saudável, colaborativo e acolhedor.",
        route:"/estamos-aqui"
      },
      {
        title:"Acessar canal",
        text:"Conheça o ambiente Estamos Aqui e utilize os recursos de comunicação disponibilizados pelo Portal. O canal complementa os demais meios institucionais de atendimento e não substitui serviços especializados ou emergenciais.",
        route:"/estamos-aqui"
      }
    ]
  },
  {
    id:"processes",
    title:"Processos",
    subtitle:"POPs e listas de verificação",
    color:"#9333ea",
    code:"03 / OPERATIONS",
    Icon:CheckSquare,
    route:"/checklists",
    x:72,y:71,side:"right",
    facet:"M245 133 L245 215 L216 231 L149 188 L173 176 Z",
    headline:"Conhecimento que se transforma em excelência.",
    description:
      "Organização, metodologia e padronização para transformar o conhecimento da equipe em processos consistentes, compreensíveis e replicáveis.",
    branches:[
      {
        title:"O que é",
        text:"A dimensão Processos tem como objetivo organizar o conhecimento operacional da Qualibra. Reúne procedimentos, orientações e instrumentos de acompanhamento para facilitar a execução das atividades, reduzir inconsistências e fortalecer a continuidade das rotinas internas."
      },
      {
        title:"Documentos e protocolos",
        text:"Consulte documentos, modelos e materiais de apoio destinados à organização das atividades profissionais. A centralização dessas informações contribui para a padronização das entregas e para o alinhamento dos procedimentos entre os departamentos.",
        route:"/documentos"
      },
      {
        title:"Acessar listas de verificação",
        text:"Explore os procedimentos e checklists disponíveis para orientar a execução das atividades. Acompanhe etapas, consulte orientações e utilize os recursos existentes como instrumentos de controle e qualidade operacional.",
        route:"/checklists"
      }
    ]
  },
  {
    id:"finance",
    title:"QualiFynance",
    subtitle:"Gestão financeira integrada",
    color:"#2563eb",
    code:"04 / FINANCE",
    Icon:Wallet,
    route:"/qualifynance",
    x:50,y:91,side:"left",
    facet:"M216 231 L149 269 L128 249 L128 174 L149 188 Z",
    headline:"Controle financeiro. Visão estratégica.",
    description:
      "Uma plataforma financeira integrada que conecta receitas, despesas, contratos, cobranças, planejamento e precificação em um ambiente único de gestão.",
    branches:[
      {
        title:"O que é",
        text:"O QualiFynance é o ambiente de gestão financeira do Portal Qualibra. Desenvolvido para centralizar informações da operação, reúne carteira de clientes, contratos, lançamentos financeiros e ferramentas gerenciais, com autenticação própria e armazenamento persistente em PostgreSQL."
      },
      {
        title:"Inteligência financeira",
        text:"Transforme movimentações financeiras em informações úteis para a gestão. Acompanhe entradas, saídas, recebimentos, pagamentos, vencimentos, cobranças e contratos. Utilize os indicadores e ferramentas de precificação para apoiar o planejamento e a sustentabilidade financeira da operação."
      },
      {
        title:"Acessar carteira",
        text:"Acesse sua carteira financeira, consulte os registros disponíveis e acompanhe as rotinas de gestão. O ambiente reúne fluxo de caixa, cobranças e boletos, agenda financeira, clientes, contratos, orçamentos e configurações operacionais.",
        route:"/qualifynance"
      }
    ]
  },
  {
    id:"systems",
    title:"Sistemas",
    subtitle:"Acessos oficiais",
    color:"#0891b2",
    code:"05 / CONNECTIVITY",
    Icon:Globe,
    route:"/sistemas",
    x:28,y:71,side:"left",
    facet:"M55 188 L128 149 L128 249 L55 214 Z",
    headline:"O universo operacional em um único lugar.",
    description:
      "Uma central de conectividade que aproxima profissionais das plataformas, sistemas e recursos digitais utilizados nas atividades da Qualibra.",
    branches:[
      {
        title:"O que é",
        text:"A dimensão Sistemas funciona como um diretório centralizado de recursos digitais. Seu objetivo é facilitar a localização dos ambientes utilizados nas rotinas profissionais, reduzindo a necessidade de pesquisas repetitivas e organizando os acessos em uma estrutura intuitiva."
      },
      {
        title:"Acessos oficiais",
        text:"Consulte os acessos oficiais disponibilizados pelo Portal para as atividades contábeis, fiscais, trabalhistas e administrativas. Utilize os endereços como referências de navegação, observando as credenciais e permissões exigidas por cada plataforma.",
        route:"/sistemas"
      },
      {
        title:"Acessar sistemas",
        text:"Abra o diretório de sistemas e encontre os recursos disponíveis para sua rotina. A centralização dos acessos proporciona maior praticidade, sem substituir as autenticações ou os controles de segurança dos sistemas externos.",
        route:"/sistemas"
      }
    ]
  },
  {
    id:"technology",
    title:"Tecnologia & Desenvolvimento",
    subtitle:"Infraestrutura, engenharia e inovação",
    color:"#059669",
    code:"06 / TECHNOLOGY",
    Icon:Server,
    route:"/ti",
    x:28,y:29,side:"left",
    facet:"M55 108 L116 70 L151 136 L55 188 Z",
    headline:"A infraestrutura por trás de cada conquista.",
    description:
      "Central técnica e espaço de ideias para evoluir os softwares internos.",
    branches:[
      {
        title:"O que é",
        text:"A dimensão Tecnologia da Informação representa a estrutura digital que sustenta as operações da Qualibra. Seu propósito é aproximar a tecnologia das necessidades do negócio, contribuindo para a estabilidade dos recursos computacionais, a proteção das informações e a evolução dos processos internos."
      },
      {
        title:"Infraestrutura e suporte",
        text:"A infraestrutura tecnológica compreende conectividade, redes cabeadas e sem fio, equipamentos, estações de trabalho, sistemas corporativos, servidores, armazenamento e segurança da informação. O suporte atua na identificação de incidentes, diagnóstico de problemas, orientação dos usuários e manutenção da continuidade operacional."
      },
      {
        title:"Tecnologia & Desenvolvimento",
        text:"Explore o ambiente de Tecnologia da Informação e os recursos disponibilizados pelo Portal. Conheça as iniciativas de melhoria tecnológica, automação de processos e desenvolvimento de soluções internas que apoiam a transformação digital da Qualibra.",
        route:"/ti"
      }
    ]
  }
];

const branchIcons = [
  Info,
  Layers,
  ArrowUpRight
];

function Core({active,onSelect,onHover,onLeave}) {
  return (
    <div className="qpx-core">
      <div className="qpx-core-halo"/>

      <div className="qpx-orbit qpx-orbit-1"/>
      <div className="qpx-orbit qpx-orbit-2"/>
      <div className="qpx-orbit qpx-orbit-3"/>

      <div className="qpx-spin">
        <svg viewBox="0 0 300 300">
          <image
            href="/logo.png"
            width="300"
            height="300"
          />

          {sectors.map((sector,i)=>(
            <path
              key={sector.id}
              d={sector.facet}
              className={
                "qpx-facet " +
                (active===i ? "active" : "")
              }
              style={{"--facet":sector.color}}
              aria-hidden="true"
              onPointerEnter={()=>onHover(i)}
              onPointerLeave={onLeave}
              onClick={()=>onSelect(i)}
            />
          ))}
        </svg>
      </div>
    </div>
  );
}

function Tree({sector,onSelect,onEnter,onLeave}) {
  return (
    <motion.aside
      className={
        "qpx-tree qpx-tree-"+sector.side
      }
      style={{"--sector":sector.color}}
      initial={{opacity:0,scale:0.94}}
      animate={{opacity:1,scale:1}}
      exit={{opacity:0,scale:0.97}}
      transition={{duration:0.22}}
      onPointerEnter={onEnter}
      onPointerLeave={onLeave}
      aria-label={"Subseções de "+sector.title}
    >
      <div className="qpx-tree-label">
        <span/>
        EXPLORE O AMBIENTE
      </div>

      {sector.branches.map((branch,i)=>{
        const Icon = branchIcons[i];

        return (
          <motion.button
            key={branch.title}
            type="button"
            className="qpx-branch"
            initial={{
              opacity:0,
              x:sector.side==="right" ? -15 : 15,
              scale:0.96
            }}
            animate={{
              opacity:1,
              x:0,
              scale:1
            }}
            transition={{
              delay:i*0.065,
              type:"spring",
              stiffness:220,
              damping:21
            }}
            whileHover={{scale:1.045}}
            whileTap={{scale:0.97}}
            onClick={()=>onSelect(i)}
            onFocus={onEnter}
          >
            <span className="qpx-branch-index">
              0{i+1}
            </span>

            <Icon size={16}/>

            <strong>{branch.title}</strong>

            <ChevronRight size={13}/>
          </motion.button>
        );
      })}
    </motion.aside>
  );
}

function Hub({
  active,
  onActive,
  onOpen,
  onEnterRoute
}) {
  const scope = useRef(null);
  const timeline = useRef(null);
  const timer = useRef(null);
  const reduce = useReducedMotion();

  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);

  const rotateX = useSpring(rawY,{
    stiffness:95,
    damping:20,
    mass:0.8
  });

  const rotateY = useSpring(rawX,{
    stiffness:95,
    damping:20,
    mass:0.8
  });

  const [playing,setPlaying] = useState(
    !introPlayed && !reduce
  );

  function cancelClose() {
    clearTimeout(timer.current);
  }

  function hover(i) {
    cancelClose();
    onActive(i);
  }

  function closeLater() {
    cancelClose();

    timer.current = setTimeout(
      ()=>onActive(null),
      420
    );
  }

  useEffect(()=>{
    return ()=>clearTimeout(timer.current);
  },[]);

  useGSAP(()=>{
    if (reduce) {
      introPlayed = true;
      setPlaying(false);
      return;
    }

    if (introPlayed) {
      setPlaying(false);

      gsap.fromTo(
        ".qpx-stage",
        {opacity:0,scale:0.87},
        {
          opacity:1,
          scale:1,
          duration:0.65,
          ease:"power3.out",
          clearProps:"transform,opacity"
        }
      );

      return;
    }

    const tl = gsap.timeline({
      onComplete:()=>{
        introPlayed = true;
        setPlaying(false);
      }
    });

    timeline.current = tl;

    tl.set(
      [
        ".qpx-node-inner",
        ".qpx-connection",
        ".qpx-heading",
        ".qpx-hub-footer",
        ".qpx-orbit"
      ],
      {opacity:0}
    );

    tl.fromTo(
      ".qpx-spin",
      {
        opacity:0,
        scale:0.14,
        rotateY:-180,
        rotateZ:-90,
        filter:"blur(24px)"
      },
      {
        opacity:1,
        scale:1,
        rotateY:0,
        rotateZ:0,
        filter:"blur(0px)",
        duration:1.15,
        ease:"expo.out"
      }
    );

    tl.to(
      ".qpx-orbit",
      {
        opacity:1,
        stagger:0.09,
        duration:0.5
      },
      0.65
    );

    tl.fromTo(
      ".qpx-heading",
      {opacity:0,y:14},
      {
        opacity:1,
        y:0,
        duration:0.6,
        ease:"power3.out"
      },
      0.85
    );

    sectors.forEach((sector,i)=>{
      const t = 1.05+i*0.27;

      tl.to(
        ".qpx-spin",
        {
          rotateZ:(i+1)*60,
          duration:0.27,
          ease:"power2.inOut"
        },
        t
      );

      tl.fromTo(
        `[data-connection="${i}"]`,
        {
          opacity:0,
          strokeDashoffset:1
        },
        {
          opacity:0.65,
          strokeDashoffset:0,
          duration:0.45
        },
        t+0.12
      );

      tl.fromTo(
        `[data-node="${i}"] .qpx-node-inner`,
        {
          opacity:0,
          scale:0.75,
          y:17,
          filter:"blur(7px)"
        },
        {
          opacity:1,
          scale:1,
          y:0,
          filter:"blur(0px)",
          duration:0.46,
          ease:"back.out(1.4)"
        },
        t+0.17
      );
    });

    tl.fromTo(
      ".qpx-hub-footer",
      {opacity:0,y:12},
      {
        opacity:1,
        y:0,
        duration:0.5
      },
      2.85
    );

    return ()=>{
      timeline.current = null;
    };

  },{scope});

  function skip() {
    timeline.current?.progress(1);
    introPlayed = true;
    setPlaying(false);
  }

  function pointerMove(e) {
    if (
      reduce ||
      e.pointerType==="touch"
    ) return;

    const rect = e.currentTarget.getBoundingClientRect();

    const x =
      (e.clientX-rect.left)/rect.width-0.5;

    const y =
      (e.clientY-rect.top)/rect.height-0.5;

    rawX.set(x*13);
    rawY.set(y*-10);
  }

  function open(i,branch=0) {
    introPlayed = true;
    cancelClose();
    onOpen(i,branch);
  }

  const sector = active===null
    ? null
    : sectors[active];

  return (
    <div ref={scope} className="qpx-hub">

      {playing && (
        <button
          type="button"
          className="qpx-skip"
          onClick={skip}
        >
          <FastForward size={13}/>
          Pular abertura
        </button>
      )}

      <header className="qpx-heading">
        <div className="qpx-eyebrow">
          <Sparkles size={12}/>
          GRUPO QUALIBRA / PRISM
        </div>

        <h1>
          Um portal.
          <span> Infinitas possibilidades.</span>
        </h1>

        <p>
          Seis dimensões. Uma única identidade.
        </p>
      </header>

      <div
        className="qpx-stage"
        onPointerMove={pointerMove}
        onPointerLeave={()=>{
          rawX.set(0);
          rawY.set(0);
          closeLater();
        }}
      >
        <motion.div
          className="qpx-tilt"
          style={{
            rotateX,
            rotateY,
            transformPerspective:1400
          }}
        >
          <svg
            className="qpx-connections"
            viewBox="0 0 1000 500"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            {sectors.map((s,i)=>(
              <motion.path
                key={s.id}
                data-connection={i}
                className="qpx-connection"
                d={
                  `M500 250 Q${s.x*10} 250 `+
                  `${s.x*10} ${s.y*5}`
                }
                stroke={s.color}
                pathLength="1"
                fill="none"
                animate={{
                  strokeWidth:active===i ? 2.6 : 1.2
                }}
              />
            ))}

            <AnimatePresence>
              {sector && (
                <motion.g
                  key={sector.id}
                  exit={{opacity:0}}
                >
                  {[190,250,310].map((y,i)=>{
                    const right=sector.side==="right";

                    const end=right ? 810 : 190;
                    const bend=right ? 805 : 195;
                    const start=sector.x*10;

                    return (
                      <motion.path
                        key={i}
                        d={
                          `M${start} ${sector.y*5} `+
                          `C${bend} ${sector.y*5},`+
                          `${bend} ${y},${end} ${y}`
                        }
                        fill="none"
                        stroke={sector.color}
                        strokeWidth="1.6"
                        initial={{pathLength:0,opacity:0}}
                        animate={{pathLength:1,opacity:0.8}}
                        transition={{
                          duration:0.5,
                          delay:i*0.07
                        }}
                      />
                    );
                  })}
                </motion.g>
              )}
            </AnimatePresence>
          </svg>

          <Core
            active={active}
            onSelect={i=>open(i)}
            onHover={hover}
            onLeave={closeLater}
          />

          <nav
            className="qpx-nodes"
            aria-label="Ambientes Qualibra"
          >
            {sectors.map((s,i)=>{
              const Icon = s.Icon;

              return (
                <button
                  type="button"
                  key={s.id}
                  data-node={i}
                  className={
                    "qpx-node "+
                    (active===i ? "active" : "")
                  }
                  style={{
                    "--sector":s.color,
                    "--x":s.x+"%",
                    "--y":s.y+"%"
                  }}
                  aria-expanded={active===i}
                  onPointerEnter={()=>hover(i)}
                  onPointerLeave={closeLater}
                  onFocus={()=>hover(i)}
                  onClick={()=>open(i)}
                >
                  <span className="qpx-node-inner">
                    <span className="qpx-node-icon">
                      <Icon size={20} strokeWidth={1.7}/>
                    </span>

                    <span className="qpx-node-text">
                      <strong>{s.title}</strong>
                      <small>{s.subtitle}</small>
                    </span>

                    <ArrowUpRight
                      className="qpx-node-arrow"
                      size={15}
                    />
                  </span>
                </button>
              );
            })}
          </nav>

          <AnimatePresence mode="wait">
            {sector && (
              <Tree
                key={sector.id}
                sector={sector}
                onSelect={branch=>open(active,branch)}
                onEnter={cancelClose}
                onLeave={closeLater}
              />
            )}
          </AnimatePresence>

          <div className="qpx-core-label">
            <AnimatePresence mode="wait">
              <motion.span
                key={sector?.id || "prism"}
                initial={{opacity:0,y:5}}
                animate={{opacity:1,y:0}}
                exit={{opacity:0,y:-5}}
              >
                {sector?.code || "PRISM / SIX DIMENSIONS"}
              </motion.span>
            </AnimatePresence>
          </div>
        </motion.div>
      </div>

      <footer className="qpx-hub-footer">
        <div className="qpx-quick-links">
          <button
            onClick={()=>onEnterRoute(
              "/em-construcao?modulo=dp",
              "Departamento Pessoal"
            )}
          >
            <Users size={15}/>
            Departamento Pessoal
          </button>

          <button
            onClick={()=>onEnterRoute(
              "/ideias",
              "Enviar ideias"
            )}
          >
            <Lightbulb size={15}/>
            Enviar ideias
          </button>

          <button
            className="qpx-primary"
            onClick={()=>onEnterRoute(
              "/dashboard",
              "Todas as ferramentas"
            )}
          >
            <LayoutGrid size={15}/>
            Todas as ferramentas
            <ArrowRight size={14}/>
          </button>
        </div>

        <p>
          Passe o cursor para explorar.
          Clique para entrar.
        </p>
      </footer>
    </div>
  );
}

const chapterVariants = {
  initial:direction=>({
    opacity:0,
    x:direction*70,
    scale:0.88,
    rotateY:direction*-12,
    filter:"blur(7px)"
  }),
  animate:{
    opacity:1,
    x:0,
    scale:1,
    rotateY:0,
    filter:"blur(0px)"
  },
  exit:direction=>({
    opacity:0,
    x:direction*-70,
    scale:0.88,
    rotateY:direction*12,
    filter:"blur(7px)"
  })
};

function Chapter({
  index,
  branch,
  setBranch,
  direction,
  onBack,
  onNext,
  onPrevious,
  onEnter
}) {
  const sector = sectors[index];
  const Icon = sector.Icon;
  const selected = sector.branches[branch];

  return (
    <motion.section
      className="qpx-chapter"
      style={{
        "--sector":sector.color,
        transformPerspective:1600
      }}
      custom={direction}
      variants={chapterVariants}
      initial="initial"
      animate="animate"
      exit="exit"
      transition={{
        duration:0.43,
        ease:[0.22,1,0.36,1]
      }}
    >
      <header className="qpx-chapter-top">
        <motion.button
          type="button"
          className="qpx-back"
          onClick={onBack}
          whileHover={{x:-3}}
          whileTap={{scale:0.97}}
        >
          <ArrowLeft size={17}/>
          Voltar ao Prisma
        </motion.button>

        <div className="qpx-chapter-counter">
          <span>{String(index+1).padStart(2,"0")}</span>
          / 06
        </div>
      </header>

      <div className="qpx-chapter-body">
        <div className="qpx-chapter-visual">
          <div className="qpx-visual-grid"/>

          <div className="qpx-chapter-rings">
            {[0,1,2,3].map(i=>(
              <span key={i}/>
            ))}
          </div>

          <motion.div
            className="qpx-chapter-emblem"
            initial={{
              scale:0.5,
              rotateY:-60,
              opacity:0
            }}
            animate={{
              scale:1,
              rotateY:0,
              opacity:1
            }}
            transition={{
              type:"spring",
              stiffness:110,
              damping:18
            }}
          >
            <PrismIllustration sector={sector.id} Fallback={Icon} />
          </motion.div>

          <div className="qpx-visual-caption">
            {sector.code}
          </div>

          <div className="qpx-chapter-decoration">
            QUALIBRA
          </div>
        </div>

        <div className="qpx-chapter-content">
          <motion.div
            className="qpx-chapter-kicker"
            initial={{opacity:0,y:8}}
            animate={{opacity:1,y:0}}
            transition={{delay:0.1}}
          >
            <span/>
            DIMENSÃO {String(index+1).padStart(2,"0")}
          </motion.div>

          <motion.h1
            initial={{opacity:0,y:20}}
            animate={{opacity:1,y:0}}
            transition={{
              delay:0.13,
              duration:0.5
            }}
          >
            {sector.title}
          </motion.h1>

          <motion.h2
            initial={{opacity:0,y:14}}
            animate={{opacity:1,y:0}}
            transition={{
              delay:0.2,
              duration:0.45
            }}
          >
            {sector.headline}
          </motion.h2>

          <p className="qpx-chapter-description">
            {sector.description}
          </p>

          <div className="qpx-chapter-branches">
            {sector.branches.map((item,i)=>{
              const BranchIcon=branchIcons[i];

              return (
                <motion.button
                  key={item.title}
                  type="button"
                  className={
                    "qpx-chapter-branch "+
                    (branch===i ? "active" : "")
                  }
                  initial={{opacity:0,x:20}}
                  animate={{opacity:1,x:0}}
                  transition={{
                    delay:0.24+i*0.08
                  }}
                  onClick={()=>setBranch(i)}
                  aria-pressed={branch===i}
                >
                  {branch===i && (
                    <motion.span
                      layoutId="prism-active-branch"
                      className="qpx-branch-selection"
                      transition={{
                        type:"spring",
                        stiffness:350,
                        damping:30
                      }}
                    />
                  )}

                  <BranchIcon size={18}/>
                  <strong>{item.title}</strong>
                  <ChevronRight size={15}/>
                </motion.button>
              );
            })}
          </div>

          <div className="qpx-branch-detail">
            <AnimatePresence mode="wait">
              <motion.p
                key={branch}
                initial={{opacity:0,y:7}}
                animate={{opacity:1,y:0}}
                exit={{opacity:0,y:-7}}
                transition={{duration:0.18}}
              >
                {selected.text}
              </motion.p>
            </AnimatePresence>
          </div>

          <motion.button
            type="button"
            className="qpx-enter"
            whileHover={{y:-3,scale:1.015}}
            whileTap={{scale:0.97}}
            onClick={()=>onEnter(
              selected.route || sector.route,
              sector.title
            )}
          >
            {selected.route
              ? selected.title
              : "Acessar "+sector.title}

            <ArrowRight size={19}/>
          </motion.button>
        </div>
      </div>

      <footer className="qpx-chapter-footer">
        <button
          onClick={onPrevious}
          aria-label="Dimensão anterior"
        >
          <ChevronLeft size={18}/>
          Anterior
        </button>

        <div className="qpx-chapter-progress">
          {sectors.map((s,i)=>(
            <span
              key={s.id}
              className={i===index ? "active" : ""}
              style={{"--dot":s.color}}
            />
          ))}
        </div>

        <button
          onClick={onNext}
          aria-label="Próxima dimensão"
        >
          Próximo
          <ChevronRight size={18}/>
        </button>
      </footer>
    </motion.section>
  );
}

function Experience() {
  const [active,setActive] = useState(null);
  const [chapter,setChapter] = useState(null);
  const [branch,setBranch] = useState(0);
  const [direction,setDirection] = useState(1);
  const [destination,setDestination] = useState(null);
  const [curtain,setCurtain] = useState(false);

  const routeLink = useRef(null);
  const routeTimer = useRef(null);
  const releaseTimer = useRef(null);
  const transitionLock = useRef(false);
  const reduce = useReducedMotion();

  const index = chapter ?? active;

  const tone = index===null
    ? "#93a9cd"
    : sectors[index].color;

  const back = useCallback(()=>{
    if (transitionLock.current) return;

    setDirection(-1);
    setChapter(null);
    setActive(null);
    setBranch(0);
  },[]);

  const advance = useCallback((step)=>{
    if (transitionLock.current) return;

    setDirection(step);
    setBranch(0);

    setChapter(current=>
      current===null
        ? null
        : (current+step+sectors.length)%sectors.length
    );
  },[]);

  function open(i,b=0) {
    setDirection(1);
    setBranch(b);
    setChapter(i);
  }

  function enter(route,title) {
    if (transitionLock.current) return;

    transitionLock.current = true;

    setDestination({route,title});
    setCurtain(true);

    routeTimer.current = setTimeout(()=>{
      // Respeita o controlador de homologacao existente.

      if (
        CUSTOM_GATE &&
        route!=="/estamos-aqui"
      ) {
        window.dispatchEvent(
          new CustomEvent(
            "qualibra:request-homologacao",
            {detail:{route}}
          )
        );

      } else {
        routeLink.current?.click();
      }

      // Caso o termo intercepte a navegacao,
      // a cortina desaparece e o modal fica acessivel.

      releaseTimer.current = setTimeout(()=>{
        setCurtain(false);
        transitionLock.current = false;
      },220);

    },reduce ? 0 : 480);
  }

  useEffect(()=>{
    return ()=>{
      clearTimeout(routeTimer.current);
      clearTimeout(releaseTimer.current);
    };
  },[]);

  useEffect(()=>{
    function key(e) {
      if (
        chapter===null ||
        curtain ||
        e.defaultPrevented ||
        e.target?.closest?.(
          "input,textarea,select,[contenteditable]"
        ) ||
        document.querySelector(
          '[aria-modal="true"]'
        )
      ) return;

      if(e.key==="Escape") {
        back();
      }

      if(e.key==="ArrowRight") {
        e.preventDefault();
        advance(1);
      }

      if(e.key==="ArrowLeft") {
        e.preventDefault();
        advance(-1);
      }
    }

    window.addEventListener("keydown",key);

    return ()=>{
      window.removeEventListener("keydown",key);
    };
  },[chapter,curtain,back,advance]);

  return (
    <section
      className="qpx-root"
      style={{"--tone":tone}}
    >
      <Suspense fallback={null}>
        {!reduce && (
          <PrismAtmosphere tone={tone}/>
        )}
      </Suspense>

      <div className="qpx-ambient-glow"/>

      <AnimatePresence mode="wait" initial={false}>
        {chapter===null ? (
          <motion.div
            key="hub"
            className="qpx-world"
            initial={{opacity:0,scale:1.12}}
            animate={{opacity:1,scale:1}}
            exit={{
              opacity:0,
              scale:0.73,
              rotateX:8,
              filter:"blur(8px)"
            }}
            transition={{
              duration:0.43,
              ease:[0.22,1,0.36,1]
            }}
            style={{transformPerspective:1400}}
          >
            <PrismScrollHub
              sectors={sectors}
              Core={Core}
              Overview={Hub}
              active={active}
              onActive={setActive}
              onOpen={open}
              onEnterRoute={enter}
            />
          </motion.div>
        ) : (
          <motion.div
            key="chapter"
            className="qpx-world"
            initial={{opacity:0}}
            animate={{opacity:1}}
            exit={{opacity:0,scale:0.86}}
            transition={{duration:0.28}}
          >
            <AnimatePresence
              mode="wait"
              custom={direction}
            >
              <Chapter
                key={chapter}
                index={chapter}
                branch={branch}
                direction={direction}
                setBranch={setBranch}
                onBack={back}
                onNext={()=>advance(1)}
                onPrevious={()=>advance(-1)}
                onEnter={enter}
              />
            </AnimatePresence>
          </motion.div>
        )}
      </AnimatePresence>

      <Link
        ref={routeLink}
        to={destination?.route || "/"}
        tabIndex={-1}
        aria-hidden="true"
        style={{display:"none"}}
      />

      <AnimatePresence>
        {curtain && (
          <motion.div
            className="qpx-curtain"
            initial={{
              clipPath:"inset(50% 0 50% 0)",
              opacity:0.8
            }}
            animate={{
              clipPath:"inset(0% 0 0% 0)",
              opacity:1
            }}
            exit={{opacity:0}}
            transition={{
              duration:reduce ? 0 : 0.45,
              ease:[0.76,0,0.24,1]
            }}
            role="status"
          >
            <motion.img
              src="/logo.png"
              alt=""
              initial={{scale:0.6,rotateY:-90}}
              animate={{scale:1,rotateY:0}}
              transition={{duration:0.45}}
            />

            <strong>{destination?.title}</strong>
            <small>ABRINDO AMBIENTE</small>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}

export function IntroPage() {
  return (
    <MotionConfig reducedMotion="user">
      <Experience/>
    </MotionConfig>
  );
}

export default IntroPage;