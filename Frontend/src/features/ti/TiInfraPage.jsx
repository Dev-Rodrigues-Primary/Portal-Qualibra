
import {
  TicketBridge as PQTicketBridge,
  TicketEntry as PQTicketEntry
} from "./ServiceDesk";

// PQ_SERVICE_DESK_V1

import React,{
  useEffect,useRef,useState,useMemo
} from "react";

import {Link,useSearchParams} from "react-router-dom";
import {motion,AnimatePresence,useReducedMotion} from "motion/react";
import {gsap} from "gsap";
import {useAutoAnimate} from "@formkit/auto-animate/react";

import {
  ArrowLeft,ArrowUpRight,ArrowRight,
  Terminal,Lightbulb,Cpu,Activity,
  Database,HardDrive,Clock,Server,
  Lock,LogOut,RefreshCw,ShieldCheck,
  Network,Inbox,CheckCircle2,AlertCircle
} from "lucide-react";

import {EnvioIdeiasPage} from "../ideias/EnvioIdeiasPage";
import {TechScene} from "./TechScene";

import "./technology.css";

const time=value=>value
  ? new Date(value).toLocaleTimeString("pt-BR")
  : "—";

async function request(path,token,signal){

  const start=performance.now();

  const response=await fetch(
    "/api/technology/"+path,
    {
      headers:{
        Authorization:"Bearer "+token
      },
      credentials:"omit",
      cache:"no-store",
      signal
    }
  );

  const data=await response.json();

  if(!response.ok){

    const error=new Error(
      data.error||"Falha na comunicação."
    );

    error.status=response.status;
    throw error;
  }

  return {
    data,
    latency:Math.round(performance.now()-start)
  };
}

function Entry(){

  const scope=useRef();
  const reduce=useReducedMotion();

  useEffect(()=>{

    if(reduce) return;

    const context=gsap.context(()=>{

      gsap.from(".tech-reveal",{
        y:25,
        opacity:0,
        duration:.85,
        stagger:.13,
        ease:"power3.out"
      });

    },scope);

    return ()=>context.revert();

  },[reduce]);

  return (
    <div className="tech-root tech-entry" ref={scope}>

      <div className="tech-entry-top tech-reveal">

        <Link to="/" className="tech-back">
          <ArrowLeft size={17}/> Portal Qualibra
        </Link>

        <span className="tech-kicker">
          <span className="tech-dot"/>
          ECOSSISTEMA INTERNO
        </span>

      </div>

      <TechScene/>

      <div className="tech-entry-heading">

        <span className="tech-kicker tech-reveal">
          QUALIBRA / TECNOLOGIA
        </span>

        <h1 className="tech-reveal">
          Conectamos pessoas.<br/>
          <em>Construímos soluções.</em>
        </h1>

        <p className="tech-reveal">
          Tecnologia, infraestrutura e desenvolvimento
          em um único ecossistema.
          Escolha seu ambiente.
        </p>

      </div>

      <div className="tech-paths tech-reveal">

        <Link
          to="/ti?view=ops"
          className="tech-path tech-path-ops"
        >

          <span className="tech-kicker">
            01 / ENGENHARIA
          </span>

          <div className="tech-path-icon">
            <Terminal size={34} strokeWidth={1.5}/>
          </div>

          <h2>Sou da TI</h2>

          <p>
            Central de operações, telemetria,
            eventos técnicos e sugestões recebidas.
          </p>

          <div className="tech-path-action">
            Acessar central técnica
            <ArrowUpRight size={20}/>
          </div>

          <small>
            <Lock size={12}/> Acesso técnico restrito
          </small>

        </Link>

        <Link
          to="/ti?view=ideas"
          className="tech-path tech-path-user"
        >

          <span className="tech-kicker">
            02 / INOVAÇÃO
          </span>

          <div className="tech-path-icon">
            <Lightbulb size={34} strokeWidth={1.5}/>
          </div>

          <h2>Sou usuário</h2>

          <p>
            Compartilhe ideias, proponha automações
            e ajude a melhorar o Portal.
          </p>

          <div className="tech-path-action">
            Enviar uma ideia
            <ArrowUpRight size={20}/>
          </div>

          <small>Aberto aos colaboradores</small>

        </Link>
<PQTicketEntry/>


      </div>

      <footer className="tech-entry-footer">
        <ShieldCheck size={16}/>
        Desenvolvimento interno · Grupo Qualibra
      </footer>

    </div>
  );
}

function Spark({samples,field,color="#11825f",unit=""}){

  const values=samples
    .map(item=>item[field])
    .filter(Number.isFinite);

  if(values.length<2){

    return (
      <div className="tech-chart-empty">
        Coletando amostras reais...
      </div>
    );
  }

  const width=320;
  const height=110;
  const padding=10;

  const max=Math.max(1,...values)*1.12;

  const points=values.map((value,index)=>[
    padding+index*(width-2*padding)/(values.length-1),
    height-padding-value/max*(height-2*padding)
  ]);

  const line=points.map(p=>p.join(",")).join(" ");

  const area=[
    [padding,height-padding],
    ...points,
    [width-padding,height-padding]
  ].map(p=>p.join(",")).join(" ");

  return (
    <div>
      <svg viewBox="0 0 320 110"
        role="img"
        aria-label={"Histórico de "+field}
        className="tech-chart">

        {[25,50,75,100].map(y=>(
          <line
            key={y}
            x1="0" y1={y} x2="320" y2={y}
            stroke="#dce9e3"
            strokeDasharray="3 5"
          />
        ))}

        <polygon points={area} fill={color} opacity=".08"/>

        <polyline
          points={line}
          fill="none"
          stroke={color}
          strokeWidth="2"
          strokeLinejoin="round"
          vectorEffect="non-scaling-stroke"
        />

      </svg>

      <div className="tech-chart-labels">
        <span>{values.length} amostras</span>
        <span>Pico: {Math.max(...values)} {unit}</span>
      </div>
    </div>
  );
}

function Metric({icon:Icon,label,value,detail,children}){

  return (
    <section className="tech-panel tech-metric">

      <div className="tech-metric-head">
        <span>{label}</span>
        <Icon size={19}/>
      </div>

      <div className="tech-metric-value">
        {value}
      </div>

      <small>{detail}</small>

      {children}

    </section>
  );
}

function Operations(){

  const [secret,setSecret]=useState("");
  const [token,setToken]=useState("");
  const [snapshot,setSnapshot]=useState(null);
  const [latency,setLatency]=useState(null);
  const [error,setError]=useState("");
  const [busy,setBusy]=useState(false);
  const [stale,setStale]=useState(false);
  const [tab,setTab]=useState("overview");

  const [ideas,setIdeas]=useState([]);
  const [totalIdeas,setTotalIdeas]=useState(0);
  const [ideaError,setIdeaError]=useState("");
  const [filter,setFilter]=useState("all");

  const [logParent]=useAutoAnimate({duration:180});
  const [ideaParent]=useAutoAnimate({duration:220});
  const reduce=useReducedMotion();

  async function authenticate(event){

    event.preventDefault();

    if(busy) return;

    setBusy(true);
    setError("");

    try{

      const key=secret.trim();

      const result=await request(
        "snapshot",
        key,
        AbortSignal.timeout(10000)
      );

      setSnapshot(result.data);
      setLatency(result.latency);
      setToken(key);
      setSecret("");
      setStale(false);

    }catch(error){

      setError(error.message);

    }finally{

      setBusy(false);
    }
  }

  function logout(){

    setToken("");
    setSecret("");
    setSnapshot(null);
    setIdeas([]);
    setTotalIdeas(0);
    setError("");
  }

  useEffect(()=>{

    if(!token) return;

    let active=true;
    let timer;
    let controller;

    async function tick(){

      controller=new AbortController();

      try{

        const result=await request(
          "snapshot",
          token,
          AbortSignal.any([
            controller.signal,
            AbortSignal.timeout(10000)
          ])
        );

        if(active){
          setSnapshot(result.data);
          setLatency(result.latency);
          setStale(false);
          setError("");
        }

      }catch(error){

        if(active){

          setStale(true);
          setError(error.message);

          if(error.status===401||error.status===403){
            logout();
            return;
          }
        }

      }finally{

        if(active){
          timer=setTimeout(tick,5000);
        }
      }
    }

    tick();

    return ()=>{
      active=false;
      clearTimeout(timer);
      controller?.abort();
    };

  },[token]);

  async function loadIdeas(key=token){

    setIdeaError("");

    try{

      const result=await request(
        "ideas",key,AbortSignal.timeout(10000)
      );

      setIdeas(result.data.items);
      setTotalIdeas(result.data.total);

    }catch(error){

      setIdeaError(error.message);
    }
  }

  useEffect(()=>{

    if(token&&tab==="ideas"){
      loadIdeas(token);
    }

  },[token,tab]);

  const samples=snapshot?.history||[];
  const current=samples.at(-1);

  const logs=useMemo(()=>{

    const list=snapshot?.events||[];

    return list.filter(event=>
      filter==="all" ||
      (filter==="errors"&&event.status>=400) ||
      (filter==="ok"&&event.status<400)
    );

  },[snapshot,filter]);

  if(!token){

    return (
      <div className="tech-root">

        <Link to="/ti" className="tech-back">
          <ArrowLeft size={16}/> Escolher outro perfil
        </Link>

        <motion.div
          className="tech-auth"
          initial={reduce?false:{opacity:0,y:12}}
          animate={{opacity:1,y:0}}
        >

          <div className="tech-auth-icon">
            <Lock size={31}/>
          </div>

          <span className="tech-kicker">
            QUALIBRA / NOC
          </span>

          <h1>Central de operações.</h1>

          <p>
            Ambiente reservado à equipe de tecnologia.
          </p>

          <form onSubmit={authenticate}>

            <label>
              Chave de acesso técnico
              <input
                type="password"
                autoComplete="off"
                value={secret}
                onChange={e=>setSecret(e.target.value)}
                required
                minLength={43}
                maxLength={43}
                placeholder="Credencial técnica"
              />
            </label>

            {error&&<p className="tech-error">{error}</p>}

            <button className="tech-primary" disabled={busy}>
              {busy?"Verificando...":"Acessar NOC"}
              <ArrowRight size={16}/>
            </button>

          </form>

        </motion.div>

      </div>
    );
  }

  const data=snapshot||{};

  return (
    <div className="tech-root">

      <div className="tech-toolbar">

        <Link to="/ti" className="tech-back">
          <ArrowLeft size={16}/> Central de Tecnologia
        </Link>

        <button className="tech-secondary" onClick={logout}>
          <LogOut size={15}/> Encerrar acesso
        </button>

      </div>

      <header className="tech-noc-hero">

        <div>

          <span className="tech-kicker">
            QUALIBRA / CENTRAL DE OPERAÇÕES DE REDE
          </span>

          <h1>Infraestrutura<br/>Command Center</h1>

          <p>
            Observabilidade do Portal · Servidor de Aplicação Docker
          </p>

          <div className="tech-noc-status">
            <span className={"tech-dot "+(stale?"offline":"")}/>
            {stale?"Dados desatualizados":"Telemetria conectada"}
            <span>·</span>
            {time(data.collectedAt)}
          </div>

        </div>

        <div className="tech-noc-diagram" aria-hidden="true">

          <div><Server size={29}/><span>API</span></div>
          <i/>
          <div><Database size={29}/><span>DB</span></div>
          <i/>
          <div><Network size={29}/><span>LAN</span></div>

        </div>

      </header>

      <div className="tech-tabs">

        {[
          ["overview",Activity,"Observabilidade"],
          ["logs",Terminal,"Eventos técnicos"],
          ["ideas",Inbox,"Innovation Inbox"],
          ["resources",Network,"Infraestrutura"]
        ].map(([id,Icon,label])=>(
          <button
            key={id}
            className={tab===id?"active":""}
            onClick={()=>setTab(id)}
          >
            <Icon size={17}/>{label}
          </button>
        ))}

      </div>

      {error&&(
        <p className="tech-error" role="alert">
          {error} — última coleta mantida na tela.
        </p>
      )}

      <AnimatePresence mode="wait" initial={false}>

        <motion.div
          key={tab}
          initial={reduce?false:{opacity:0,y:8}}
          animate={{opacity:1,y:0}}
          exit={reduce?{}:{opacity:0,y:-5}}
          transition={{duration:.2}}
          className="tech-workspace"
        >

          {tab==="overview"&&<>

            <div className="tech-environment">

              <span>
                <Cpu size={17}/>
                {data.environment==="development"
                  ?"Ambiente de desenvolvimento"
                  :"Ambiente de produção"}
              </span>

              <small>
                Métricas do processo da API,
                não do hardware físico do T130.
              </small>

            </div>

            <div className="tech-metrics">

              <Metric
                icon={Cpu}
                label="CPU / NODE"
                value={current?.cpu==null?"—":current.cpu+"%"}
                detail="Percentual equivalente a um núcleo"
              >
                <Spark samples={samples} field="cpu" unit="%"/>
              </Metric>

              <Metric
                icon={HardDrive}
                label="MEMÓRIA / RSS"
                value={data.rss==null?"—":data.rss+" MB"}
                detail={"Heap: "+(data.heap??"—")+" MB"}
              >
                <Spark samples={samples} field="rss" unit="MB"/>
              </Metric>

              <Metric
                icon={Activity}
                label="REQUISIÇÕES MONITORADAS"
                value={data.counts?.requests??"—"}
                detail="Rotas operacionais permitidas"
              >
                <Spark samples={samples} field="requests"/>
              </Metric>

              <Metric
                icon={AlertCircle}
                label="ERROS HTTP 5XX"
                value={data.counts?.failures??"—"}
                detail="Erros desde a inicialização"
              >
                <Spark
                  samples={samples}
                  field="errors"
                  color="#bd5954"
                />
              </Metric>

            </div>

            <div className="tech-metrics tech-metrics-secondary">

              <Metric
                icon={Database}
                label="POSTGRESQL"
                value={
                  data.database?.connected==null
                  ?"—"
                  :data.database.connected
                    ?"TCP OK"
                    :"Indisponível"
                }
                detail={"Última checagem: "+time(data.database?.checkedAt)}
              />

              <Metric
                icon={Network}
                label="TEMPO HTTP"
                value={latency==null?"—":latency+" ms"}
                detail="Navegador → Nginx → API"
              />

              <Metric
                icon={Clock}
                label="TEMPO EM OPERAÇÃO"
                value={
                  data.uptime==null?"—":
                  Math.floor(data.uptime/3600)+"h "+
                  Math.floor(data.uptime%3600/60)+"min"
                }
                detail={"Node "+(data.node||"—")}
              />

            </div>

          </>}

          {tab==="logs"&&(

            <section className="tech-panel">

              <div className="tech-section-head">
                <div>
                  <span className="tech-kicker">
                    HTTP / EVENT STREAM
                  </span>
                  <h2>Eventos técnicos</h2>
                </div>

                <select
                  value={filter}
                  onChange={e=>setFilter(e.target.value)}
                  aria-label="Filtrar eventos"
                >
                  <option value="all">Todos</option>
                  <option value="ok">Respostas bem-sucedidas</option>
                  <option value="errors">Erros HTTP</option>
                </select>

              </div>

              <p className="tech-muted">
                Eventos estruturados das rotas permitidas.
                Sem conteúdo de formulários, IPs ou dados fiscais.
              </p>

              <div className="tech-log-scroll">

                <table className="tech-log-table">

                  <thead>
                    <tr>
                      <th>Horário</th>
                      <th>Serviço</th>
                      <th>Método</th>
                      <th>HTTP</th>
                      <th>Duração</th>
                    </tr>
                  </thead>

                  <tbody ref={logParent}>

                    {logs.map((item,index)=>(
                      <tr key={item.at+item.area+index}>
                        <td>{time(item.at)}</td>
                        <td>{item.area}</td>
                        <td>{item.method}</td>
                        <td>
                          <span className={
                            item.status>=400
                              ?"tech-status-error"
                              :"tech-status-ok"
                          }>
                            {item.status}
                          </span>
                        </td>
                        <td>{item.ms} ms</td>
                      </tr>
                    ))}

                  </tbody>

                </table>

                {!logs.length&&(
                  <div className="tech-empty">
                    <Terminal size={28}/>
                    Nenhum evento correspondente registrado.
                  </div>
                )}

              </div>

            </section>

          )}

          {tab==="ideas"&&(

            <section className="tech-panel">

              <div className="tech-section-head">

                <div>
                  <span className="tech-kicker">
                    PRODUCT DEVELOPMENT
                  </span>
                  <h2>Caixa de Sugestões</h2>
                  <p className="tech-muted">
                    {totalIdeas} sugestões registradas
                  </p>
                </div>

                <button className="tech-secondary" onClick={()=>loadIdeas()}>
                  <RefreshCw size={16}/> Atualizar
                </button>

              </div>

              {ideaError&&(
                <p className="tech-error">{ideaError}</p>
              )}

              <div ref={ideaParent} className="tech-inbox">

                {ideas.map(idea=>(

                  <article key={idea.id}>

                    <div className="tech-inbox-meta">
                      <span>{idea.category}</span>
                      <small>
                        {new Date(idea.at).toLocaleString("pt-BR")}
                      </small>
                    </div>

                    <h3>{idea.title}</h3>

                    <p>{idea.description}</p>

                    <footer>

                      <span>
                        {idea.name||"Sem identificação"} · {idea.department}
                      </span>

                      {idea.email&&<span>{idea.email}</span>}

                    </footer>

                  </article>

                ))}

                {!ideas.length&&!ideaError&&(
                  <div className="tech-empty">
                    <Inbox size={32}/>
                    Nenhuma sugestão disponível.
                  </div>
                )}

              </div>

            </section>

          )}

          {tab==="resources"&&(

            <div className="tech-resource-grid">

              <section className="tech-panel">

                <Server size={28}/>

                <h2>Servidor definitivo</h2>

                <h3>Dell PowerEdge T130</h3>

                <p>
                  Implantação planejada.
                  A telemetria física ainda não foi integrada.
                </p>

                <hr/>

                <p>
                  CPU física, discos, temperatura, hardware,
                  serviços do sistema e registros do host:
                  não monitorados nesta fase.
                </p>

              </section>

              <section className="tech-panel">

                <Network size={28}/>

                <h2>Recursos de rede</h2>

                <p>
                  Endereços do cadastro anterior.
                  Valide antes de utilizar.
                </p>

                <label>
                  Pasta pública
                  <input
                    readOnly
                    onFocus={e=>e.target.select()}
                    value={"\\\\192.168.191.250\\Publico"}
                  />
                </label>

                <label>
                  Sistemas
                  <input
                    readOnly
                    onFocus={e=>e.target.select()}
                    value={"\\\\192.168.191.250\\Sistemas"}
                  />
                </label>

                <p>
                  Suporte: suporte.TI@qualibra.com.br
                  <br/>Ramal cadastrado: 2004
                </p>

              </section>

            </div>

          )}

        </motion.div>

      </AnimatePresence>

    </div>
  );
}

export function TiInfraContent(){

  const [params]=useSearchParams();
  const view=params.get("view");

  if(view==="ops") return <Operations/>;
  if(view==="ideas") return <EnvioIdeiasPage/>;

  return <Entry/>;
}

export {TiInfraPage as TIInfraPage};
export default TiInfraPage;

export function TiInfraPage(){

  return (
    <PQTicketBridge
      Legacy={TiInfraContent}
      inlineEntry={true}
    />
  );
}
