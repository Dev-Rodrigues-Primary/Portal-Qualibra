import React,{
  useState,useEffect,useRef
} from "react";

import {Link} from "react-router-dom";

import {
  motion,AnimatePresence,useReducedMotion
} from "motion/react";

import {
  ArrowRight,ArrowLeft,ArrowUpRight,
  Heart,HeartHandshake,MessageCircle,
  ShieldCheck,Smartphone,Copy,X,
  Check,Send,Lightbulb
} from "lucide-react";

import qrImage from "./mobile-channel.svg";
import "./estamos-aqui.css";

const endpoint="/api/estamos-aqui";
const mobileAddress="https://portalqualibra.local/estamos-aqui";

const eaSchema = {
  relato: {
    title: "Fazer uma denúncia",
    description: "Relate uma situação que precisa de atenção.",
    prompt: "Descreva o que aconteceu.",
    subjects: [
      "Assédio moral, humilhação ou constrangimento",
      "Assédio sexual",
      "Discriminação ou preconceito",
      "Ameaças, agressões ou violência",
      "Retaliação por relatar uma situação",
      "Fraudes, irregularidades ou desvios de conduta",
      "Riscos à saúde ou à segurança no trabalho",
      "Outro assunto / Prefiro descrever"
    ],
    fields: [
      ["periodo","Data ou período"],
      ["local","Local ou setor"],
      ["frequencia","Frequência",[
        "Uma vez","Mais de uma vez","Não sei informar"
      ]],
      ["continua","Continua acontecendo?",[
        "Sim","Não","Não sei informar"
      ]],
      ["relacao","Qual a sua relação com o fato?",[
        "Aconteceu comigo","Presenciei",
        "Soube por outra pessoa","Outro"
      ]],
      ["testemunhas","Há testemunhas?",[
        "Sim","Não","Não sei informar"
      ]],
      ["pessoas","Envolvidos: somente iniciais, cargo ou setor"]
    ]
  },

  apoio: {
    title: "Pedir apoio",
    description: "Encontre espaço para compartilhar suas dificuldades.",
    prompt: "Explique em que você precisa de apoio.",
    subjects: [
      "Conflitos e relacionamentos no trabalho",
      "Sobrecarga ou dificuldades na rotina de trabalho",
      "Sofrimento emocional",
      "Orientação sobre como agir em uma situação",
      "Direitos, procedimentos ou dúvidas internas",
      "Outro assunto / Prefiro descrever"
    ],
    fields: [
      ["ajuda","Que ajuda ou orientação espera receber?"],
      ["impacto","Como a situação afeta seu trabalho ou bem-estar?"],
      ["tempo","Há quanto tempo acontece?"],
      ["continua","Continua acontecendo?",[
        "Sim","Não","Não sei informar"
      ]],
      ["buscou","Já buscou ajuda na empresa?",[
        "Sim","Não","Prefiro não informar"
      ]]
    ]
  }
};

const riskOptions=[
  "Sim","Não","Não sei avaliar"
];

const conflictOptions={
  rh:"Recursos Humanos",
  gerencia:"Gerência",
  nenhum:"Nenhum desses",
  prefiro:"Prefiro não informar"
};

const sectorNames={
  rh:"Recursos Humanos",
  gerencia:"Gerência",
  "nao-sei":"Recursos Humanos"
};

function HumanIllustration(){

  return (

    <svg
      className="ea-human-art"
      viewBox="0 0 500 350"
      fill="none"
      aria-hidden="true"
    >

      <path
        d="M55 200Q-10 85 121 43Q258 -22 373 54Q490 92 448 224Q412 336 239 315Q100 347 55 200Z"
        fill="#F3E0D8"
      />

      <ellipse
        cx="250" cy="308"
        rx="204" ry="14"
        fill="#DEC4BA"
        opacity=".3"
      />

      <path
        d="M63 302Q33 251 48 225Q75 237 63 302M63 302Q78 250 101 267Q93 295 63 302"
        fill="#92AF98"
      />

      <path
        d="M432 304Q399 243 417 220Q447 238 432 304M432 304Q455 253 477 272Q464 303 432 304"
        fill="#A8BA9F"
      />

      <path
        d="M62 302H105M415 304H463"
        stroke="#8CA18C"
        strokeWidth="2"
        strokeLinecap="round"
      />

      {/* Banco */}

      <path
        d="M155 224H349L365 244H139Z"
        fill="#DDB7A4"
      />

      <path
        d="M150 241L139 308M353 241L366 308"
        stroke="#977868"
        strokeWidth="7"
        strokeLinecap="round"
      />

      {/* Pessoa esquerda */}

      <path
        d="M145 213Q133 244 174 251L215 265L203 302H243L255 253Q255 233 218 221Z"
        fill="#53566F"
      />

      <path
        d="M203 301H243L260 312H195Q188 309 203 301Z"
        fill="#463C49"
      />

      <path
        d="M158 142Q111 160 139 225H222Q237 166 200 143Z"
        fill="#B77785"
      />

      <path
        d="M151 170Q172 215 215 206L246 187"
        stroke="#C38970"
        strokeWidth="17"
        strokeLinecap="round"
      />

      <path
        d="M181 124V148H202V123"
        fill="#C38B72"
      />

      <path
        d="M154 95Q141 58 177 54Q220 54 219 92L211 124L179 132Q153 123 154 95Z"
        fill="#493848"
      />

      <ellipse
        cx="188" cy="100"
        rx="27" ry="34"
        fill="#CA937B"
      />

      <path
        d="M162 104Q143 76 172 62Q213 45 221 82Q190 72 167 99"
        fill="#493848"
      />

      {/* Pessoa direita */}

      <path
        d="M347 215Q375 245 330 254L287 267L303 302H262L247 254Q250 231 285 219Z"
        fill="#879D90"
      />

      <path
        d="M303 302H262L250 313H315Q321 307 303 302Z"
        fill="#394C46"
      />

      <path
        d="M310 142Q266 146 275 225H353Q379 161 333 145Z"
        fill="#D3A064"
      />

      <path
        d="M343 170Q317 215 279 204L247 187"
        stroke="#A9765D"
        strokeWidth="17"
        strokeLinecap="round"
      />

      <path
        d="M306 124V148H328V123"
        fill="#AB795F"
      />

      <ellipse
        cx="316" cy="99"
        rx="27" ry="34"
        fill="#B9856B"
      />

      <path
        d="M290 104Q276 67 306 60Q349 47 346 101L331 81Q309 88 293 104"
        fill="#3B3C38"
      />

      <circle
        cx="247" cy="187"
        r="9" fill="#C58A72"
      />

      {/* Conversa */}

      <path
        d="M220 24Q220 7 238 7H276Q293 7 293 24V40Q293 56 276 56H256L241 68V56H238Q220 56 220 40Z"
        fill="#FFFDFB"
        stroke="#D8B7B2"
      />

      <path
        d="M246 29Q246 21 255 27Q264 21 264 29Q264 36 255 42Q246 36 246 29Z"
        fill="#B77785"
      />

      <path
        d="M79 91L90 80M98 105H109M397 77L408 65M405 92H421"
        stroke="#BD9589"
        strokeWidth="2.5"
        strokeLinecap="round"
      />

    </svg>
  );
}

function PhoneIllustration(){

  return (

    <svg
      viewBox="0 0 160 170"
      className="ea-phone-art"
      aria-hidden="true"
    >

      <ellipse
        cx="80" cy="86" rx="72" ry="72"
        fill="#F1DED6"
      />

      <g transform="rotate(-9 80 80)">

        <rect
          x="42" y="15" width="77" height="140"
          rx="14" fill="#65505A"
        />

        <rect
          x="48" y="23" width="65" height="120"
          rx="9" fill="#FFFDFC"
        />

        <rect
          x="68" y="29" width="25" height="3"
          rx="2" fill="#D9C2BC"
        />

        <path
          d="M64 74Q64 59 80 69Q96 59 96 74Q96 87 80 99Q64 87 64 74Z"
          fill="#B77785"
        />

        <rect
          x="66" y="116" width="29" height="4"
          rx="2" fill="#E4D1CB"
        />

      </g>

      <path
        d="M119 58L136 44M128 77H148M124 95L138 103"
        stroke="#BD8A91"
        strokeWidth="2"
        strokeLinecap="round"
      />

    </svg>
  );
}

function MobileDialog({dialog,ready}){

  const [copied,setCopied]=useState(false);

  async function copy(){

    try{
      await navigator.clipboard.writeText(mobileAddress);
      setCopied(true);
    }catch{
      const field=document.createElement("textarea");
      field.value=mobileAddress;
      dialog.current.appendChild(field);
      field.select();
      const ok=document.execCommand("copy");
      field.remove();
      setCopied(ok);
    }
  }

  return (

    <dialog
      ref={dialog}
      className="ea-mobile-dialog"
      aria-labelledby="ea-mobile-title"
      onClose={()=>setCopied(false)}
    >

      <button
        type="button"
        className="ea-dialog-close"
        onClick={()=>dialog.current.close()}
        aria-label="Fechar"
      >
        <X size={20}/>
      </button>

      <PhoneIllustration/>

      <h2 id="ea-mobile-title">
        Prefere usar o celular?
      </h2>

      <p>
        Você também pode acessar este espaço
        pelo seu dispositivo pessoal.
      </p>

      <div className="ea-qr">

        <img
          src={qrImage}
          alt="QR Code do canal Estamos Aqui"
          width="192"
          height="192"
        />

      </div>

      {!ready&&(
        <p className="ea-mobile-status">
          O acesso pelo celular ainda não foi liberado na rede.
        </p>
      )}

      {ready&&(
        <p className="ea-mobile-status">
          Escaneie o código conectado à rede da Qualibra.
        </p>
      )}

      <button
        className="ea-link-button"
        type="button"
        onClick={copy}
      >
        {copied?<Check size={15}/>:<Copy size={15}/>}
        {copied?"Link copiado":"Copiar endereço"}
      </button>

      <button
        type="button"
        autoFocus
        className="ea-primary"
        onClick={()=>dialog.current.close()}
      >
        Continuar neste dispositivo
        <ArrowRight size={17}/>
      </button>

    </dialog>
  );
}

export function EstamosAquiPage(){

  const reduced=useReducedMotion();
  const dialog=useRef(null);
  const sending=useRef(false);

  const [step,setStep]=useState(0);
  const [type,setType]=useState("");
  const [subjects,setSubjects]=useState([]);
  const [message,setMessage]=useState("");
  const [details,setDetails]=useState({});
  const [risk,setRisk]=useState("");
  const [involved,setInvolved]=useState([]);
  const [target,setTarget]=useState("");

  const [config,setConfig]=useState(null);
  const [configError,setConfigError]=useState(false);
  const [retry,setRetry]=useState(0);

  const [busy,setBusy]=useState(false);
  const [error,setError]=useState("");
  const [uncertain,setUncertain]=useState(false);

  const schema=eaSchema[type];

  useEffect(()=>{

    if(
      window.matchMedia(
        "(min-width:800px) and (pointer:fine)"
      ).matches &&
      dialog.current &&
      !dialog.current.open
    ){
      dialog.current.showModal();
    }

  },[]);

  useEffect(()=>{

    const controller=new AbortController();

    setConfigError(false);
    setConfig(null);

    fetch(endpoint+"/config",{
      signal:controller.signal,
      cache:"no-store",
      credentials:"omit"
    })
    .then(async response=>{

      if(!response.ok)throw new Error();

      const data=await response.json();

      if(
        !data.enabled ||
        !Array.isArray(data.recipients) ||
        data.recipients.length!==2 ||
        !data.recipients.some(item=>item.id==="rh") ||
        !data.recipients.some(item=>item.id==="gerencia")
      ){
        throw new Error();
      }

      return data;
    })
    .then(setConfig)
    .catch(err=>{
      if(err.name!=="AbortError"){
        setConfigError(true);
      }
    });

    return ()=>controller.abort();

  },[retry]);

  const sectors=config?.recipients||[];

  const resolved=target==="nao-sei"?"rh":target;

  const eligible=sectors.filter(
    item=>item.available&&!involved.includes(item.id)
  );

  const valid=eligible.some(item=>item.id===resolved);

  function go(next){

    if(busy||uncertain)return;

    setError("");
    setStep(next);
  }

  function toggleSubject(item){

    setSubjects(previous=>
      previous.includes(item)
        ?previous.filter(value=>value!==item)
        :[...previous,item]
    );
  }

  function toggleConflict(id){

    setInvolved(previous=>{

      if(previous.includes(id)){
        return previous.filter(item=>item!==id);
      }

      if(["nenhum","prefiro"].includes(id)){
        return [id];
      }

      return [
        ...previous.filter(item=>
          !["nenhum","prefiro"].includes(item)
        ),
        id
      ];
    });

    if(resolved===id)setTarget("");
  }

  function restart(){

    setStep(0);
    setType("");
    setSubjects([]);
    setMessage("");
    setDetails({});
    setRisk("");
    setInvolved([]);
    setTarget("");
    setError("");
    setUncertain(false);
  }

  function chooseType(value){

    if(type!==value){

      setSubjects([]);
      setMessage("");
      setDetails({});
      setRisk("");
      setInvolved([]);
      setTarget("");
    }

    setType(value);
    go(1);
  }

  async function submit(){

    if(
      sending.current ||
      uncertain ||
      !valid ||
      !subjects.length ||
      !risk ||
      !involved.length ||
      !message.trim()
    )return;

    sending.current=true;
    setBusy(true);
    setError("");

    try{

      const response=await fetch(endpoint+"/relatos",{

        method:"POST",
        cache:"no-store",
        credentials:"omit",
        referrerPolicy:"no-referrer",

        headers:{
          "Content-Type":"application/json"
        },

        body:JSON.stringify({
          tipo:type,
          descricao:message.trim(),
          assuntos:subjects,
          risco:risk,
          envolvidos:involved,
          destinatario:target,
          detalhes:details
        }),

        signal:AbortSignal.timeout(55000)
      });

      const result=await response.json();

      if(!response.ok||result.accepted!==true){

        setError(
          result.message||
          "Não foi possível confirmar o envio."
        );

        if(result.uncertain)setUncertain(true);

        return;
      }

      setMessage("");
      setDetails({});
      setSubjects([]);
      setInvolved([]);
      setTarget("");
      setRisk("");
      setStep(5);

    }catch{

      setError(
        "Não conseguimos confirmar o envio. Sua mensagem pode ter sido recebida."
      );

      setUncertain(true);

    }finally{

      sending.current=false;
      setBusy(false);
    }
  }

  function navigation(next,disabled=false,label="Continuar"){

    return (

      <div className="ea-actions">

        <button
          className="ea-back"
          disabled={busy||uncertain}
          onClick={()=>go(step-1)}
        >
          <ArrowLeft size={16}/> Voltar
        </button>

        <button
          className="ea-primary"
          disabled={disabled}
          onClick={()=>go(next)}
        >
          {label}<ArrowRight size={16}/>
        </button>

      </div>
    );
  }

  return (

    <div className="ea-root">

      <MobileDialog
        dialog={dialog}
        ready={Boolean(config?.mobileUrl)}
      />

      <div className="ea-editorial-top">

        <span>ESTAMOS AQUI / QUALIBRA</span>

        <button
          className="ea-link-button"
          disabled={busy}
          onClick={()=>dialog.current.showModal()}
        >
          <Smartphone size={17}/>
          Acessar pelo celular
        </button>

      </div>

      <div className="ea-layout">

        <aside className="ea-story">

          <HumanIllustration/>

          <motion.div
            initial={reduced?false:{opacity:0,y:9}}
            animate={{opacity:1,y:0}}
          >

            <h1>
              Todo mundo precisa
              <em> ser ouvido.</em>
            </h1>

            <p>
              Aqui você tem espaço para falar sobre
              o que importa, do seu jeito.
            </p>

          </motion.div>

          <div className="ea-small-note">

            <ShieldCheck size={19}/>
            Você não precisa se identificar.

          </div>

        </aside>

        <section className="ea-flow">

          {step<5&&(

            <div className="ea-progress">

              <span>PASSO {step+1} DE 5</span>

              <div className="ea-progress-line">
                <motion.i
                  initial={false}
                  animate={{width:(step+1)*20+"%"}}
                />
              </div>

            </div>
          )}

          <AnimatePresence mode="wait" initial={false}>

            <motion.div
              key={step}
              initial={reduced?false:{opacity:0,y:8}}
              animate={{opacity:1,y:0}}
              exit={reduceExit(reduced)}
              transition={{duration:.2}}
            >

              {step===0&&(

                <>

                  <h2>Como podemos ajudar?</h2>

                  <p>Escolha por onde deseja começar.</p>

                  <div className="ea-subjects">

                    {["relato","apoio"].map(id=>{

                      const item=eaSchema[id];

                      const Icon=id==="relato"
                        ?MessageCircle
                        :HeartHandshake;

                      return (

                        <button
                          key={id}
                          className="ea-subject"
                          onClick={()=>chooseType(id)}
                        >

                          <Icon size={30} strokeWidth={1.5}/>

                          <div>
                            <strong>{item.title}</strong>
                            <p>{item.description}</p>
                          </div>

                          <ArrowUpRight size={18}/>

                        </button>
                      );

                    })}

                  </div>

                  <p className="ea-discreet">
                    Este canal não possui atendimento imediato.
                  </p>

                </>
              )}

              {step===1&&schema&&(

                <>

                  <h2>{schema.title}</h2>

                  <p>Selecione um ou mais assuntos.</p>

                  <div className="ea-question-list">

                    {schema.subjects.map(item=>(

                      <label key={item}>

                        <input
                          type="checkbox"
                          checked={subjects.includes(item)}
                          onChange={()=>toggleSubject(item)}
                        />

                        <span>{item}</span>

                      </label>

                    ))}

                  </div>

                  <h3 className="ea-question-heading">
                    {schema.prompt}
                  </h3>

                  <textarea
                    aria-label={schema.prompt}
                    placeholder="Escreva com suas palavras..."
                    value={message}
                    maxLength={8000}
                    rows={8}
                    onChange={e=>setMessage(e.target.value)}
                  />

                  <div className="ea-character-count">
                    {message.length}/8000
                  </div>

                  <p className="ea-discreet">
                    Evite informar seu nome ou dados pessoais
                    desnecessários.
                  </p>

                  {navigation(
                    2,
                    !subjects.length||!message.trim()
                  )}

                </>
              )}

              {step===2&&schema&&(

                <>

                  <h2>Quer contar um pouco mais?</h2>

                  <p>
                    As perguntas abaixo são opcionais.
                  </p>

                  <div className="ea-extra-fields">

                    {schema.fields.map(([key,label,options])=>(

                      <label key={key}>

                        <span>{label}</span>

                        {options?(

                          <select
                            value={details[key]||""}
                            onChange={e=>setDetails(previous=>({
                              ...previous,
                              [key]:e.target.value
                            }))}
                          >

                            <option value="">
                              Não responder
                            </option>

                            {options.map(value=>(
                              <option key={value}>{value}</option>
                            ))}

                          </select>

                        ):(

                          <input
                            type="text"
                            maxLength={1000}
                            value={details[key]||""}
                            placeholder="Opcional"
                            onChange={e=>setDetails(previous=>({
                              ...previous,
                              [key]:e.target.value
                            }))}
                          />

                        )}

                      </label>

                    ))}

                  </div>

                  {type==="relato"&&(
                    <p className="ea-discreet">
                      Não informe nomes de testemunhas
                      nem nomes completos de envolvidos.
                    </p>
                  )}

                  {navigation(3)}

                </>
              )}

              {step===3&&(

                <>

                  <h2>Vamos encaminhar com cuidado.</h2>

                  <fieldset className="ea-conflict">

                    <legend>Há risco imediato?</legend>

                    {riskOptions.map(value=>(

                      <label key={value}>

                        <input
                          type="radio"
                          name="risco"
                          checked={risk===value}
                          onChange={()=>setRisk(value)}
                        />

                        {value}

                      </label>

                    ))}

                  </fieldset>

                  {risk&&risk!=="Não"&&(

                    <div className="ea-risk-note" role="alert">

                      <strong>Priorize sua segurança.</strong>

                      <p>
                        Procure ajuda imediata ou os serviços
                        de emergência adequados à situação.
                        Este canal não possui atendimento imediato.
                      </p>

                    </div>

                  )}

                  <fieldset className="ea-conflict">

                    <legend>
                      A situação envolve algum destes setores?
                    </legend>

                    {Object.entries(conflictOptions)
                      .map(([id,label])=>(

                        <label key={id}>

                          <input
                            type="checkbox"
                            checked={involved.includes(id)}
                            onChange={()=>toggleConflict(id)}
                          />

                          {label}

                        </label>

                      ))}

                  </fieldset>

                  <h3 className="ea-question-heading">
                    Quem deve receber sua mensagem?
                  </h3>

                  {configError&&(

                    <div role="alert" className="ea-error">

                      Canal temporariamente indisponível.

                      <button
                        className="ea-link-button"
                        onClick={()=>setRetry(v=>v+1)}
                      >
                        Tentar novamente
                      </button>

                    </div>

                  )}

                  {!config&&!configError&&(
                    <p role="status">Carregando...</p>
                  )}

                  {config&&(

                    <div className="ea-sectors">

                      {sectors.map(item=>{

                        const blocked=
                          !item.available||
                          involved.includes(item.id);

                        return (

                          <label
                            key={item.id}
                            className={blocked?"unavailable":""}
                          >

                            <input
                              type="radio"
                              name="destinatario"
                              checked={target===item.id}
                              disabled={blocked}
                              onChange={()=>setTarget(item.id)}
                            />

                            <span>{item.label}</span>

                            {blocked&&(
                              <small>Indisponível</small>
                            )}

                          </label>

                        );
                      })}

                      <label className={
                        eligible.some(s=>s.id==="rh")
                          ?"":"unavailable"
                      }>

                        <input
                          type="radio"
                          name="destinatario"
                          checked={target==="nao-sei"}
                          disabled={!eligible.some(s=>s.id==="rh")}
                          onChange={()=>setTarget("nao-sei")}
                        />

                        <span>Não sei para quem enviar</span>

                      </label>

                      {!eligible.length&&(

                        <p className="ea-error">

                          Não há um setor elegível para receber
                          este relato.

                        </p>

                      )}

                    </div>

                  )}

                  {navigation(
                    4,
                    !risk||!involved.length||!valid,
                    "Revisar"
                  )}

                </>
              )}

              {step===4&&schema&&(

                <>

                  <h2>Confira sua mensagem.</h2>

                  <div className="ea-review">

                    <small>TIPO DE ATENDIMENTO</small>
                    <strong>{schema.title}</strong>

                    <small>ASSUNTOS</small>
                    <p>{subjects.join("; ")}</p>

                    <small>DESTINATÁRIO</small>
                    <strong>{sectorNames[target]}</strong>

                    <small>RISCO IMEDIATO</small>
                    <p>{risk}</p>

                    <small>ENVOLVIMENTO</small>
                    <p>
                      {involved.map(id=>
                        conflictOptions[id]
                      ).join("; ")}
                    </p>

                    <small>SUA MENSAGEM</small>

                    <p className="ea-review-text">
                      {message}
                    </p>

                    {schema.fields.map(([key,label])=>
                      details[key]?.trim()?(

                        <React.Fragment key={key}>

                          <small>{label}</small>

                          <p className="ea-review-text">
                            {details[key]}
                          </p>

                        </React.Fragment>

                      ):null
                    )}

                  </div>

                  <div className="ea-small-note ea-privacy">

                    <ShieldCheck size={18}/>

                    <span>
                      Envio sem identificação pelo FormSubmit,
                      que pode conservar a mensagem por 30 dias.
                      Não haverá acompanhamento ou resposta
                      individual pelo canal nesta etapa.
                    </span>

                  </div>

                  {error&&(
                    <p className="ea-error" role="alert">
                      {error}
                    </p>
                  )}

                  <div className="ea-actions">

                    <button
                      className="ea-back"
                      disabled={busy||uncertain}
                      onClick={()=>go(3)}
                    >
                      <ArrowLeft size={16}/> Voltar
                    </button>

                    {uncertain?(

                      <button
                        className="ea-primary"
                        onClick={()=>{

                          if(window.confirm(
                            "Encerrar sem reenviar?"
                          )){
                            restart();
                          }

                        }}
                      >
                        Encerrar
                      </button>

                    ):(

                      <button
                        className="ea-primary"
                        disabled={busy||!valid}
                        onClick={submit}
                      >
                        {busy?"Enviando...":"Enviar mensagem"}
                        <Send size={17}/>
                      </button>

                    )}

                  </div>

                </>
              )}

              {step===5&&(

                <div className="ea-success">

                  <Heart size={61} strokeWidth={1.2}/>

                  <h2>Obrigado por confiar em nós.</h2>

                  <p>
                    Sua mensagem foi aceita pelo serviço de envio.
                  </p>

                  <Link to="/" className="ea-primary">
                    Voltar ao Portal
                    <ArrowRight size={16}/>
                  </Link>

                  <button
                    className="ea-link-button"
                    onClick={restart}
                  >
                    Enviar outra mensagem
                  </button>

                </div>

              )}

            </motion.div>

          </AnimatePresence>

        </section>

      </div>

      <footer className="ea-footer">
        <Heart size={13}/>
        Cuidar também faz parte do nosso trabalho.
      </footer>

    </div>
  );
}

function reduceExit(reduced){
  return reduced?{}:{opacity:0,y:-5};
}

export default EstamosAquiPage;