import React,{
  useState,
  useEffect,
  useRef
} from "react";

import {
  motion,
  AnimatePresence,
  MotionConfig,
  useReducedMotion
} from "motion/react";

import gsap from "gsap";
import {useGSAP} from "@gsap/react";
import {useAutoAnimate} from "@formkit/auto-animate/react";

import QRCode from "qrcode";

import {
  HeartHandshake,
  MessageCircle,
  FileWarning,
  ShieldCheck,
  Smartphone,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  AlertTriangle,
  Copy,
  Download,
  ExternalLink,
  Loader2,
  Lock,
  X
} from "lucide-react";

import "./estamos-aqui.css";

gsap.registerPlugin(useGSAP);

const API="/api/estamos-aqui";

const fresh = type=>({
  type,
  risk:"",
  involved:[],
  destination:"",
  subjects:[],
  description:"",
  fields:{}
});

function WelcomeArt() {

  const scope=useRef(null);
  const reduce=useReducedMotion();

  useGSAP(()=>{
    if(reduce) return;

    gsap.fromTo(
      ".ea-art-person",
      {opacity:0,y:14},
      {
        opacity:1,
        y:0,
        stagger:.14,
        duration:.85,
        ease:"power3.out"
      }
    );

    gsap.fromTo(
      ".ea-art-dialog",
      {opacity:0,scale:.86},
      {
        opacity:1,
        scale:1,
        duration:.7,
        delay:.22,
        stagger:.13,
        ease:"back.out(1.4)"
      }
    );
  },{scope});

  return (
    <div
      ref={scope}
      className="ea-human-art"
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 440 300"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <radialGradient id="ea-human-halo">
            <stop offset="0%" stopColor="#F1DADD"/>
            <stop offset="100%" stopColor="#FBF7F7"/>
          </radialGradient>

          <linearGradient id="ea-human-shirt">
            <stop offset="0%" stopColor="#AC4755"/>
            <stop offset="100%" stopColor="#873240"/>
          </linearGradient>
        </defs>

        <ellipse
          cx="230" cy="146"
          rx="174" ry="133"
          fill="url(#ea-human-halo)"
        />

        <ellipse
          cx="230" cy="146"
          rx="157" ry="118"
          stroke="#DFC4CA"
          strokeDasharray="3 8"
          fill="none"
        />

        <ellipse
          cx="226" cy="270"
          rx="145" ry="11"
          fill="#CBB4B9"
          opacity=".2"
        />

        <g className="ea-art-person">

          <path
            d="M69 263 Q72 190 112 174
               Q151 160 179 184
               Q209 210 216 263 Z"
            fill="url(#ea-human-shirt)"
          />

          <path
            d="M127 162 L128 184
               Q145 202 163 184
               L158 154 Z"
            fill="#C58D7D"
          />

          <ellipse
            cx="144" cy="124"
            rx="36" ry="43"
            fill="#DDAA98"
          />

          <path
            d="M107 130
               Q91 84 119 73
               Q151 48 180 83
               L181 115
               Q153 112 141 92
               Q128 116 107 130 Z"
            fill="#40353B"
          />

          <path
            d="M108 104 Q97 147 116 163
               L119 119 Z"
            fill="#40353B"
          />

          <ellipse
            cx="111" cy="129"
            rx="7" ry="10"
            fill="#DDAA98"
          />

          <circle
            cx="160" cy="125"
            r="2.5"
            fill="#47343A"
          />

          <path
            d="M153 143 Q161 148 168 141"
            stroke="#9D5F58"
            strokeWidth="2"
            strokeLinecap="round"
            fill="none"
          />

          <path
            d="M167 208
               Q184 224 209 217
               L230 208"
            stroke="#DDAA98"
            strokeWidth="18"
            strokeLinecap="round"
            fill="none"
          />

          <path
            d="M103 211 L98 263"
            stroke="#772D38"
            strokeWidth="2"
            opacity=".4"
          />

        </g>

        <g className="ea-art-person">

          <path
            d="M247 263 Q250 199 274 183
               Q310 157 347 181
               Q377 201 386 263 Z"
            fill="#DED0CF"
          />

          <path
            d="M295 156 L292 180
               Q308 198 325 180
               L325 153 Z"
            fill="#986553"
          />

          <ellipse
            cx="308" cy="120"
            rx="36" ry="44"
            fill="#B9816A"
          />

          <path
            d="M273 111
               Q256 87 279 67
               Q303 49 333 68
               Q353 83 346 117
               Q325 99 311 89
               Q293 110 273 111 Z"
            fill="#403637"
          />

          <ellipse
            cx="341" cy="126"
            rx="7" ry="10"
            fill="#B9816A"
          />

          <circle
            cx="287" cy="123"
            r="2.5"
            fill="#443433"
          />

          <path
            d="M284 140 Q292 145 300 141"
            stroke="#78493F"
            strokeWidth="2"
            strokeLinecap="round"
            fill="none"
          />

          <path
            d="M281 208
               Q266 222 243 216
               L227 209"
            stroke="#B9816A"
            strokeWidth="18"
            strokeLinecap="round"
            fill="none"
          />

          <path
            d="M351 211 L359 263"
            stroke="#B9A2A4"
            strokeWidth="2"
          />

        </g>

        <g className="ea-art-dialog">

          <rect
            x="176" y="23"
            width="96" height="55"
            rx="20"
            fill="#FFFFFF"
            stroke="#E5D0D4"
          />

          <path
            d="M213 76 L224 89 L233 76"
            fill="#FFFFFF"
            stroke="#E5D0D4"
          />

          <path
            d="M224 61
               C190 43 217 32 224 46
               C233 32 257 44 224 61 Z"
            fill="#AA3948"
          />

        </g>

        <g className="ea-art-dialog">

          <rect
            x="28" y="82"
            width="55" height="38"
            rx="12"
            fill="#FFFFFF"
            stroke="#E5D0D4"
          />

          {[44,56,68].map(x=>(
            <circle
              key={x}
              cx={x}
              cy="101"
              r="2.6"
              fill="#BA7C86"
            />
          ))}

        </g>

        <g className="ea-art-dialog">

          <rect
            x="359" y="54"
            width="49" height="49"
            rx="15"
            fill="#FFFFFF"
            stroke="#E5D0D4"
          />

          <path
            d="M383 64 L396 70
               V81 Q390 92 383 95
               Q370 90 370 81 V70 Z"
            fill="#F3DDE1"
          />

          <path
            d="M377 80 L382 85 L390 76"
            stroke="#A73543"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />

        </g>

        <g
          stroke="#B77E87"
          strokeWidth="2"
          strokeLinecap="round"
          opacity=".65"
        >
          <path d="M53 48 V62 M46 55 H60"/>
          <path d="M397 149 V161 M391 155 H403"/>
          <path d="M87 149 V157 M83 153 H91"/>
        </g>

      </svg>
    </div>
  );
}
function Notice({urgent=false,children}) {
  return (
    <div className={
      "ea-notice "+(urgent?"ea-urgent":"")
    }>
      {urgent
        ? <AlertTriangle size={20}/>
        : <ShieldCheck size={20}/>
      }
      <div>{children}</div>
    </div>
  );
}

function Choice({
  label,
  selected,
  disabled=false,
  onClick
}) {

  return (
    <button
      type="button"
      className={
        "ea-choice "+(selected?"selected":"")
      }
      aria-pressed={selected}
      disabled={disabled}
      onClick={onClick}
    >
      <span className="ea-choice-indicator">
        {selected && <span/>}
      </span>

      <span>{label}</span>

      {disabled && (
        <small>Indisponível</small>
      )}
    </button>
  );
}

function MobileAccess({url}) {

  const [qr,setQr]=useState("");
  const [status,setStatus]=useState("");
  const [open,setOpen]=useState(true);

  useEffect(()=>{

    let current=true;

    setQr("");

    if (!url) return;

    QRCode.toDataURL(url,{
      width:720,
      margin:4,
      errorCorrectionLevel:"M",
      color:{
        dark:"#171717",
        light:"#ffffff"
      }
    }).then(data=>{

      if(current) setQr(data);

    }).catch(()=>{

      if(current) {
        setStatus("Não foi possível gerar o QR Code.");
      }
    });

    return ()=>{
      current=false;
    };

  },[url]);

  async function copy() {

    try {

      await navigator.clipboard.writeText(url);

      setStatus("Link copiado.");

    } catch {

      setStatus(
        "Selecione o endereço abaixo para copiar."
      );
    }
  }

  return (
    <section className="ea-mobile" id="ea-mobile-access">

      <button
        type="button"
        className="ea-mobile-toggle"
        aria-expanded={open}
        onClick={()=>setOpen(!open)}
      >
        <Smartphone size={23}/>

        <span>
          <strong>Prefere usar seu celular?</strong>
          <small>
            Conecte seu celular à rede interna da Qualibra.
          </small>
        </span>

        {open
          ? <X size={19}/>
          : <ArrowRight size={19}/>
        }
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            className="ea-mobile-body"
            initial={{opacity:0,height:0}}
            animate={{opacity:1,height:"auto"}}
            exit={{opacity:0,height:0}}
          >

            {!url ? (

              <p>
                O endereço externo do canal ainda
                não foi configurado pelo responsável.
                O QR Code será disponibilizado após
                essa configuração.
              </p>

            ) : (

              <>
                {qr && (
                  <img
                    className="ea-qr"
                    src={qr}
                    alt="QR Code para acesso ao Estamos Aqui"
                  />
                )}

                <p>
                  Abra a câmera do celular,
                  aponte para o código e toque
                  no endereço exibido.
                </p>

                <code className="ea-url">{url}</code>

                <div className="ea-mobile-actions">

                  <button
                    type="button"
                    onClick={copy}
                  >
                    <Copy size={16}/>
                    Copiar link
                  </button>

                  {qr && (
                    <a
                      href={qr}
                      download="Estamos-Aqui-QR.png"
                    >
                      <Download size={16}/>
                      Baixar QR
                    </a>
                  )}

                  <a
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <ExternalLink size={16}/>
                    Abrir canal
                  </a>

                </div>
              </>
            )}

            <p role="status">{status}</p>

          </motion.div>
        )}
      </AnimatePresence>

    </section>
  );
}

function Experience() {

  const [config,setConfig]=useState(null);
  const [configError,setConfigError]=useState(false);

  const [step,setStep]=useState(0);
  const [report,setReport]=useState(fresh(null));

  const [sending,setSending]=useState(false);
  const [attempted,setAttempted]=useState(false);
  const [finished,setFinished]=useState(false);
  const [error,setError]=useState("");

  const request=useRef(null);
  const busy=useRef(false);
  const heading=useRef(null);

  const [choicesRef]=useAutoAnimate({
    duration:200
  });

  const reduce=useReducedMotion();

  async function loadConfig(signal) {

    setConfigError(false);

    try {

      const response=await fetch(
        API+"/config",
        {
          cache:"no-store",
          credentials:"omit",
          referrerPolicy:"no-referrer",
          signal
        }
      );

      if(!response.ok) throw new Error();

      setConfig(await response.json());

    } catch(error) {

      if(error.name!=="AbortError") {
        setConfigError(true);
      }
    }
  }

  useEffect(()=>{

    const controller=new AbortController();

    loadConfig(controller.signal);

    return ()=>controller.abort();

  },[]);

  useEffect(()=>{

    if(step>0 || finished) {
      heading.current?.focus();
    }

  },[step,finished]);

  function update(key,value) {

    if(attempted) return;

    setReport(old=>({
      ...old,
      [key]:value
    }));

    setError("");
  }

  function setField(key,value) {

    if(attempted) return;

    setReport(old=>({
      ...old,
      fields:{
        ...old.fields,
        [key]:value
      }
    }));
  }

  function toggleInvolved(value) {

    if(attempted) return;

    let next;

    if(["nenhum","prefiro"].includes(value)) {

      next=report.involved.includes(value)
        ? []
        : [value];

    } else {

      next=report.involved.filter(
        item=>!["nenhum","prefiro"].includes(item)
      );

      next=next.includes(value)
        ? next.filter(item=>item!==value)
        : [...next,value];
    }

    setReport(old=>({
      ...old,
      involved:next,
      destination:""
    }));
  }

  function allowed(destination) {

    if (eaPreview) {

      const effective = destination==="incerto"
        ? "rh"
        : destination;

      return ["rh","donos"].includes(effective) &&
        !report.involved.includes(effective);
    }

    if(!config?.available[destination]) {
      return false;
    }

    const effective=destination==="incerto"
      ? "rh"
      : destination;

    return !report.involved.includes(effective);
  }

  function start(type) {

    request.current=null;

    setReport(fresh(type));
    setStep(1);
    setError("");
    setAttempted(false);
    setFinished(false);
  }

  function reset() {

    if(busy.current) return;

    request.current=null;

    setReport(fresh(null));
    setStep(0);
    setError("");
    setAttempted(false);
    setFinished(false);
  }

  function toggleSubject(subject) {

    update(
      "subjects",
      report.subjects.includes(subject)
        ? report.subjects.filter(
            item=>item!==subject
          )
        : [...report.subjects,subject]
    );
  }

  const correctOrigin = Boolean(
    config?.testMode
      ? [
          "http://localhost:8080",
          "http://127.0.0.1:8080"
        ].includes(window.location.origin)
      : config?.url &&
        window.location.origin ===
          new URL(config.url).origin
  );

  const ready=Boolean(
    config?.enabled && correctOrigin
  );

  const eaPreview = !ready && Boolean(config) &&
    ["localhost","127.0.0.1","[::1]"]
      .includes(window.location.hostname);


  const definitions=
    config?.fields?.[report.type] || [];

  const typeLabel=report.type==="denuncia"
    ? "Fazer uma denúncia"
    : "Pedir apoio";

  async function submit() {

    if(
      !ready ||
      !allowed(report.destination) ||
      busy.current
    ) return;

    if(!request.current) {

      request.current={
        id:crypto.randomUUID(),
        time:Date.now()
      };
    }

    if(
      Date.now()-request.current.time>600000
    ) {

      setError(
        "O período de tentativa terminou. "+
        "Não foi possível confirmar a entrega."
      );

      return;
    }

    busy.current=true;

    setAttempted(true);
    setSending(true);
    setError("");

    try {

      const response=await fetch(
        API+"/submit",
        {
          method:"POST",

          headers:{
            "Content-Type":"application/json"
          },

          credentials:"omit",
          cache:"no-store",
          referrerPolicy:"no-referrer",

          body:JSON.stringify({
            ...report,
            requestId:request.current.id
          }),

          signal:AbortSignal.timeout(85000)
        }
      );

      const result=await response.json();

      if(
        response.ok &&
        result.accepted===true
      ) {

        setReport(fresh(null));
        request.current=null;

        setFinished(true);
        setAttempted(false);

      } else {

        throw new Error(result.code);
      }

    } catch {

      setError(
        "Não foi possível confirmar a entrega "+
        "a todos os responsáveis selecionados. "+
        "Uma entrega parcial ou posterior pode "+
        "ter ocorrido. Você pode tentar confirmar "+
        "novamente nesta mesma tela, sem criar "+
        "uma nova solicitação."
      );

    } finally {

      busy.current=false;
      setSending(false);
    }
  }

  const anyDestination=config &&
    Object.values(config.available).some(Boolean);

  return (
    <div className="ea-root">

      <header className="ea-intro">

  <div className="ea-intro-copy">

    <div className="ea-kicker">
      <span/>
      CANAL DE DENÚNCIAS E APOIO
    </div>

    <h1>
      Existe espaço
      <span> para a sua voz.</span>
    </h1>

    <p>
      Compartilhe uma situação, procure orientação
      ou peça apoio. Este é um espaço da Qualibra
      dedicado ao respeito e à escuta.
    </p>

    <div className="ea-principles">

      <span>
        <ShieldCheck size={17}/>
        Sem identificação solicitada
      </span>

      <span>
        <Lock size={16}/>
        Destino restrito aos responsáveis
      </span>

    </div>

    <span className="ea-audience">
      Para funcionários, aprendizes e estagiários.
    </span>

  </div>

  <WelcomeArt/>

</header>

<section className="ea-privacy-banner">

  <div className="ea-privacy-icon">
    <Smartphone size={29} strokeWidth={1.6}/>
  </div>

  <div className="ea-privacy-content">

    <span className="ea-privacy-kicker">
      RECOMENDAÇÃO DE PRIVACIDADE
    </span>

    <h2>Prefira utilizar seu celular pessoal.</h2>

    <p>
      Recomendamos fortemente que você acesse
      este canal pelo seu próprio celular,
      conectado à rede autorizada da Qualibra.
      Computadores corporativos e a rede podem
      manter registros técnicos de acesso.
    </p>

    <small>
      O uso de um dispositivo pessoal não garante
      anonimato absoluto. Você também pode
      continuar neste dispositivo.
    </small>

  </div>

  <a
    className="ea-privacy-action"
    href="#ea-mobile-access"
  >
    <Smartphone size={17}/>
    Acessar QR Code
    <ArrowRight size={16}/>
  </a>

</section>

      

<div className="ea-layout">

        <aside className="ea-side">

          <MobileAccess url={config?.url?.startsWith("https://") ? config.url : "http://portalqualibra.local/estamos-aqui"}/>

          <Notice>
            <strong>Preserve sua privacidade.</strong>
            <p>
              Não informe seu nome, e-mail,
              CPF ou outros dados pessoais
              desnecessários.
            </p>
          </Notice>

          <Notice>
            <strong>Sobre o funcionamento</strong>

            <p>
              Não solicitamos identificação.
              O relato não é gravado pelo
              formulário no navegador nem
              em banco local.
            </p>

            <p>
              Dispositivos, redes corporativas
              e serviços de entrega podem manter
              registros técnicos.
            </p>
          </Notice>

          <Notice urgent>
            <strong>Não é um canal de emergência.</strong>

            <p>
              Em caso de perigo imediato, procure
              um local seguro e os serviços de
              emergência adequados:
              190 (Polícia) ou 192 (SAMU).
            </p>
          </Notice>

        </aside>

        <main className="ea-form-panel">
    <div role="note" style={{
      marginBottom:20,
      padding:"15px 17px",
      background:"#faf7f8",
      border:"1px solid #e8dce0",
      borderRadius:12,
      fontSize:12,
      lineHeight:1.65,
      color:"#62545c"
    }}>
      <strong>Privacidade do canal</strong>
      <p style={{marginTop:5}}>
        Não solicitamos nome, e-mail ou login.
        As respostas são transmitidas pelo FormSubmit,
        serviço externo que armazena formulários por
        até 30 dias. Evite informações pessoais
        desnecessárias. O envio não garante
        anonimato absoluto.
      </p>
      {["localhost","127.0.0.1"].includes(
        window.location.hostname
      ) && (
        <p style={{marginTop:7,fontWeight:650}}>
          Ambiente de desenvolvimento:
          utilize somente informações fictícias.
        </p>
      )}
    </div>
  

          {config?.testMode && correctOrigin && (
            <div
              className="ea-smtp-test-notice"
              style={{marginBottom:20}}
            >
              <Notice urgent>
                <strong>Ambiente de desenvolvimento</strong>
                <p>
                  O formulário está liberado para testes.
                  Utilize somente informações fictícias.
                  Ao confirmar o envio, os responsáveis
                  selecionados receberão um e-mail técnico,
                  sem o conteúdo digitado.
                </p>
              </Notice>
            </div>
          )}

          {eaPreview && (
            <div style={{marginBottom:20}}>
              <Notice urgent>
                <strong>Ambiente de demonstração técnica</strong>
                <p>
                  Todas as etapas podem ser conferidas.
                  Utilize exclusivamente informações fictícias.
                  O envio real permanece bloqueado até a
                  ativação segura do canal.
                </p>
              </Notice>
            </div>
          )}

          {!finished && step>0 && (
            <div className="ea-progress">

              {["Triagem","Relato","Revisão"]
                .map((label,index)=>(
                  <div
                    key={label}
                    className={
                      step>=index+1
                        ? "active"
                        : ""
                    }
                  >
                    <span>{index+1}</span>
                    {label}
                  </div>
                ))
              }

            </div>
          )}

          <AnimatePresence mode="wait">

            <motion.div
              key={finished?"finished":step}
              className="ea-step"
              initial={
                reduce
                  ? false
                  : {opacity:0,y:9}
              }
              animate={{opacity:1,y:0}}
              exit={{opacity:0,y:-6}}
              transition={{duration:reduce?0:.24}}
            >

              {finished ? (

                <div className="ea-success">
    <h2>Solicitação encaminhada</h2>
    <p>
      O serviço de envio aceitou sua solicitação.
      Isso não confirma o recebimento ou a leitura
      pelo destinatário.
    </p>
    <CheckCircle2 size={52}/>
<button
                    className="ea-primary"
                    onClick={reset}
                  >
                    Encerrar
                  </button>
  </div>

              ) : step===0 ? (

  <>

    <div className="ea-section-kicker">
      INICIAR ATENDIMENTO
    </div>

    <h2>Como podemos ajudar?</h2>

    <p className="ea-muted">
      Escolha a opção que melhor representa
      o que você está vivendo.
    </p>

    {!config && !configError && (
      <div className="ea-system-status" role="status">
        <Loader2 size={17}/>
        Verificando disponibilidade do canal...
      </div>
    )}

    {configError && (
      <Notice urgent>

        Não foi possível conectar ao servidor.
        Verifique sua conexão com a rede interna.

        <button
          type="button"
          onClick={()=>loadConfig()}
        >
          Tentar novamente
        </button>

      </Notice>
    )}

    {config && !eaPreview &&
      (!ready || !anyDestination) && (

      <Notice urgent>
        <strong>Envio temporariamente indisponível.</strong>
        <p>
          O canal ainda precisa ser habilitado
          pelo responsável técnico.
          Nenhum relato será enviado nesta condição.
        </p>
      </Notice>
    )}

    <div className="ea-entry-grid">

      <motion.button
        type="button"
        className="ea-entry ea-entry-report"
        disabled={
          !eaPreview &&
          (!ready || !anyDestination)
        }
        whileHover={reduce ? {} : {y:-3}}
        whileTap={reduce ? {} : {scale:.985}}
        onClick={()=>start("denuncia")}
      >

        <span className="ea-entry-top">

          <span className="ea-entry-icon">
            <FileWarning
              size={27}
              strokeWidth={1.6}
            />
          </span>

          <span className="ea-entry-index">01</span>

        </span>

        <strong>Fazer uma denúncia</strong>

        <small>
          Relate situações de assédio,
          discriminação, violência, irregularidades
          ou outras condutas que precisam ser analisadas.
        </small>

        <span className="ea-entry-link">
          Iniciar denúncia
          <ArrowRight size={17}/>
        </span>

      </motion.button>

      <motion.button
        type="button"
        className="ea-entry ea-entry-support"
        disabled={
          !eaPreview &&
          (!ready || !anyDestination)
        }
        whileHover={reduce ? {} : {y:-3}}
        whileTap={reduce ? {} : {scale:.985}}
        onClick={()=>start("apoio")}
      >

        <span className="ea-entry-top">

          <span className="ea-entry-icon">
            <HeartHandshake
              size={29}
              strokeWidth={1.6}
            />
          </span>

          <span className="ea-entry-index">02</span>

        </span>

        <strong>Pedir apoio</strong>

        <small>
          Compartilhe dificuldades na rotina,
          conflitos, preocupações com o bem-estar
          ou situações em que precisa de orientação.
        </small>

        <span className="ea-entry-link">
          Solicitar apoio
          <ArrowRight size={17}/>
        </span>

      </motion.button>

    </div>

    <div className="ea-entry-notes">

      <div>
        <ShieldCheck size={19}/>
        <span>
          <strong>Sem login</strong>
          Não é necessário criar uma conta.
        </span>
      </div>

      <div>
        <MessageCircle size={19}/>
        <span>
          <strong>Com suas próprias palavras</strong>
          Não inclua dados pessoais desnecessários.
        </span>
      </div>

    </div>

    <div className="ea-entry-bottom">
      Não são permitidos anexos. Nesta etapa,
      não há protocolo ou resposta individual.
    </div>

  </>
) : step===1 ? (

                <>
                  <h2
                    ref={heading}
                    tabIndex={-1}
                  >
                    Antes de continuar
                  </h2>

                  <fieldset>
                    <legend>Há risco imediato?</legend>

                    {config.risks.map(risk=>(
                      <Choice
                        key={risk}
                        label={risk}
                        selected={report.risk===risk}
                        onClick={()=>update("risk",risk)}
                      />
                    ))}
                  </fieldset>

                  {report.risk && report.risk!=="Não" && (
                    <Notice urgent>
                      Procure ajuda imediata se houver
                      risco à sua integridade ou de
                      outras pessoas. Este canal não
                      possui atendimento em tempo real.
                      Seu relato será sinalizado ao
                      destinatário.
                    </Notice>
                  )}

                  <fieldset>

                    <legend>
                      A situação envolve algum destes responsáveis?
                    </legend>

                    <p className="ea-muted">
                      Você pode selecionar mais de um.
                    </p>

                    {Object.entries(
                      config.involvedLabels
                    ).map(([key,label])=>(
                      <Choice
                        key={key}
                        label={label}
                        selected={
                          report.involved.includes(key)
                        }
                        onClick={()=>toggleInvolved(key)}
                      />
                    ))}

                  </fieldset>

                  <fieldset ref={choicesRef}>

                    <legend>
                      Para quem deseja enviar?
                    </legend>

                    {Object.entries(
                      config.destinationLabels
                    ).map(([key,label])=>(
                      <Choice
                        key={key}
                        label={label}
                        selected={
                          report.destination===key
                        }
                        disabled={!allowed(key)}
                        onClick={()=>update(
                          "destination",key
                        )}
                      />
                    ))}

                  </fieldset>

                  {!Object.keys(
                    config.available
                  ).some(allowed) && (
                    <Notice urgent>
                      Nenhum destinatário elegível
                      está disponível neste momento.
                      O relato não será redirecionado
                      a outra pessoa. A empresa ainda
                      precisa definir o procedimento
                      alternativo para essa situação.
                    </Notice>
                  )}

                  <div className="ea-actions">

                    <button
                      className="ea-secondary"
                      onClick={reset}
                    >
                      <ArrowLeft size={17}/>
                      Voltar
                    </button>

                    <button
                      className="ea-primary"
                      disabled={
                        !report.risk ||
                        !report.involved.length ||
                        !report.destination ||
                        !allowed(report.destination)
                      }
                      onClick={()=>setStep(2)}
                    >
                      Continuar
                      <ArrowRight size={17}/>
                    </button>

                  </div>
                </>

              ) : step===2 ? (

                <>
                  <h2
                    ref={heading}
                    tabIndex={-1}
                  >
                    {typeLabel}
                  </h2>

                  <fieldset>

                    <legend>Assuntos</legend>

                    <p className="ea-muted">
                      Selecione quantos desejar.
                    </p>

                    {config.subjects[report.type]
                      .map(subject=>(
                        <Choice
                          key={subject}
                          label={subject}
                          selected={
                            report.subjects.includes(subject)
                          }
                          onClick={()=>toggleSubject(subject)}
                        />
                      ))
                    }

                  </fieldset>

                  <label className="ea-field">

                    <strong>
                      {report.type==="denuncia"
                        ? "Descreva o que aconteceu."
                        : "Explique em que precisa de apoio."
                      }
                      {" *"}
                    </strong>

                    <textarea
                      rows={7}
                      maxLength={12000}
                      autoComplete="off"
                      spellCheck={false}
                      autoCorrect="off"
                      value={report.description}
                      onChange={event=>update(
                        "description",
                        event.target.value
                      )}
                      placeholder="Escreva com suas próprias palavras, sem se identificar."
                    />

                    <small>
                      Campo obrigatório. Não inclua nomes
                      completos ou dados pessoais
                      desnecessários.
                    </small>

                  </label>

                  <div className="ea-optional">

                    <h3>Informações complementares</h3>

                    <p className="ea-muted">
                      Todos os campos abaixo são opcionais.
                    </p>

                    {definitions.map(field=>(
                      <label
                        className="ea-field"
                        key={field.key}
                      >

                        <strong>{field.label}</strong>

                        {field.options ? (

                          <select
                            value={
                              report.fields[field.key] || ""
                            }
                            onChange={event=>setField(
                              field.key,
                              event.target.value
                            )}
                          >
                            <option value="">
                              Não responder
                            </option>

                            {field.options.map(option=>(
                              <option key={option}>
                                {option}
                              </option>
                            ))}

                          </select>

                        ) : (

                          <textarea
                            rows={2}
                            maxLength={2000}
                            autoComplete="off"
                            spellCheck={false}
                            autoCorrect="off"
                            value={
                              report.fields[field.key] || ""
                            }
                            onChange={event=>setField(
                              field.key,
                              event.target.value
                            )}
                          />

                        )}

                      </label>
                    ))}

                  </div>

                  <div className="ea-actions">

                    <button
                      className="ea-secondary"
                      onClick={()=>setStep(1)}
                    >
                      <ArrowLeft size={17}/>
                      Voltar
                    </button>

                    <button
                      className="ea-primary"
                      disabled={!report.description.trim()}
                      onClick={()=>setStep(3)}
                    >
                      Revisar relato
                      <ArrowRight size={17}/>
                    </button>

                  </div>
                </>

              ) : (

                <>
                  <h2
                    ref={heading}
                    tabIndex={-1}
                  >
                    Revise antes de enviar
                  </h2>

                  <p className="ea-muted">
                    Confira as informações e o
                    destinatário escolhido.
                  </p>

                  <div className="ea-review">

                    <dl>

                      <dt>Tipo de atendimento</dt>
                      <dd>{typeLabel}</dd>

                      <dt>Destinatário</dt>
                      <dd>
                        {config.destinationLabels[
                          report.destination
                        ]}
                      </dd>

                      <dt>Risco imediato</dt>
                      <dd>{report.risk}</dd>

                      <dt>Possíveis envolvidos</dt>
                      <dd>
                        {report.involved.map(
                          key=>config.involvedLabels[key]
                        ).join(", ")}
                      </dd>

                      <dt>Assuntos</dt>
                      <dd>
                        {report.subjects.join("; ") ||
                          "Não informados"}
                      </dd>

                      <dt>Relato</dt>
                      <dd>{report.description}</dd>

                      {definitions.map(field=>(
                        <React.Fragment key={field.key}>
                          <dt>{field.label}</dt>
                          <dd>
                            {report.fields[field.key] ||
                              "Não informado"}
                          </dd>
                        </React.Fragment>
                      ))}

                    </dl>

                  </div>

                  <Notice>
                    O canal não oferece resposta
                    individual, protocolo, complementação
                    ou acompanhamento nesta etapa.
                  </Notice>

                  {!ready && (
                    <Notice urgent>
                      O envio real permanece desativado
                      neste endereço.
                    </Notice>
                  )}

                  {error && (
                    <div role="alert">
                      <Notice urgent>{error}</Notice>
                    </div>
                  )}

                  {sending && (
                    <p role="status" className="ea-sending">
                      <Loader2 size={19}/>
                      Aguardando confirmação do
                      serviço de entrega...
                    </p>
                  )}

                  <div className="ea-actions">

                    <button
                      className="ea-secondary"
                      disabled={sending}
                      onClick={()=>
                        attempted ? reset() : setStep(2)
                      }
                    >
                      {attempted
                        ? "Encerrar"
                        : "Editar respostas"
                      }
                    </button>

                    <button
                      className="ea-primary"
                      disabled={
                        sending ||
                        !ready ||
                        !allowed(report.destination)
                      }
                      onClick={submit}
                    >
                      {sending
                        ? "Aguardando entrega"
                        : attempted
                          ? "Tentar novamente"
                          : "Confirmar e enviar"
                      }

                      {!sending && <ArrowRight size={17}/>}

                    </button>

                  </div>

                  {attempted && !sending && (
                    <p className="ea-muted">
                      Ao encerrar, as respostas serão
                      descartadas desta interface.
                      Uma entrega ainda não confirmada
                      pode ter ocorrido.
                    </p>
                  )}
                </>
              )}

            </motion.div>
          </AnimatePresence>

        </main>
      </div>

    </div>
  );
}

export function EstamosAquiPage() {

  return (
    <MotionConfig reducedMotion="user">
      <Experience/>
    </MotionConfig>
  );
}

export default EstamosAquiPage;