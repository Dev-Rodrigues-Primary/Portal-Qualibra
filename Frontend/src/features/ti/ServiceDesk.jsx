import React,{
  useState,useEffect,useRef
} from "react";

import {
  Link,useSearchParams
} from "react-router-dom";

import {
  Headphones,ArrowUpRight,ArrowLeft,
  Search,CheckCircle2,Clock,Copy,
  RefreshCw,Send,Lock,LogOut
} from "lucide-react";

import "./service-desk.css";

const endpoint="/api/technology/tickets";

const initial={
  name:"",
  department:"",
  category:"",
  equipment:"",
  subject:"",
  description:"",
  impact:""
};

async function request(path="",options={},key=""){

  const response=await fetch(endpoint+path,{

    ...options,

    cache:"no-store",
    credentials:"omit",
    referrerPolicy:"no-referrer",

    headers:{
      ...(options.body
        ?{"Content-Type":"application/json"}
        :{}),
      ...(key
        ?{Authorization:"Bearer "+key}
        :{})
    },

    signal:options.signal||
      AbortSignal.timeout(15000)
  });

  const data=await response.json().catch(()=>null);

  if(!response.ok||!data){

    throw new Error(
      data?.message||
      "Não foi possível concluir a operação."
    );
  }

  return data;
}

const date=value=>value
  ?new Date(value).toLocaleString("pt-BR")
  :"—";

const normalize=value=>String(value||"")
  .normalize("NFD")
  .replace(/[\u0300-\u036f]/g,"")
  .toLowerCase();

function priorityClass(value){

  return {
    "Crítica":"critical",
    "Alta":"high",
    "Normal":"normal",
    "Baixa":"low"
  }[value]||"normal";
}

export function TicketEntry(){

  return (

    <div className="tech-path pq-desk-entry">

      <div className="pq-desk-entry-icon">
        <Headphones size={28} strokeWidth={1.5}/>
      </div>

      <div className="pq-desk-entry-content">

        <span className="pq-desk-eyebrow">
          CENTRAL DE CHAMADOS
        </span>

        <h2>Preciso de suporte</h2>

        <p>
          Encontre ajuda para problemas técnicos,
          equipamentos, sistemas e acessos.
        </p>

        <Link
          className="pq-desk-action"
          to="/ti?view=tickets"
        >
          Abrir um chamado <ArrowUpRight size={17}/>
        </Link>

        <Link
          className="pq-desk-text-link"
          to="/ti?view=tracking"
        >
          Acompanhar meu chamado
        </Link>

      </div>

    </div>
  );
}

function DeskArt(){

  return (

    <svg
      className="pq-desk-art"
      viewBox="0 0 320 230"
      fill="none"
      aria-hidden="true"
    >

      <ellipse
        cx="160" cy="116"
        rx="139" ry="101"
        fill="#dcefe5"
      />

      <ellipse
        cx="160" cy="115"
        rx="150" ry="64"
        transform="rotate(-14 160 115)"
        stroke="#a8cdbb"
        strokeDasharray="4 7"
      />

      <path
        d="M91 120V94a69 69 0 01138 0v26"
        stroke="#267c5e"
        strokeWidth="17"
        strokeLinecap="round"
      />

      <rect
        x="75" y="103" width="36" height="64"
        rx="16" fill="#418e70"
      />

      <rect
        x="209" y="103" width="36" height="64"
        rx="16" fill="#418e70"
      />

      <path
        d="M227 165Q227 193 170 193"
        stroke="#267c5e"
        strokeWidth="7"
        strokeLinecap="round"
      />

      <rect
        x="143" y="185"
        width="31" height="14"
        rx="7" fill="#175b44"
      />

      <path
        d="M135 91H185Q197 91 197 103V129Q197 141 185 141H165L149 154V141H135Q123 141 123 129V103Q123 91 135 91Z"
        fill="#fff"
        stroke="#8cbca7"
      />

      <circle cx="143" cy="116" r="3" fill="#418e70"/>
      <circle cx="160" cy="116" r="3" fill="#418e70"/>
      <circle cx="177" cy="116" r="3" fill="#418e70"/>

      <path
        d="M45 66L57 53M38 87H58M261 54L275 42"
        stroke="#73ab90"
        strokeWidth="2"
        strokeLinecap="round"
      />

    </svg>
  );
}

function Navigation({view}){

  return (

    <nav className="pq-desk-nav">

      <Link to="/ti">
        <ArrowLeft size={16}/> Tecnologia
      </Link>

      <div>

        <Link
          className={view==="tickets"?"active":""}
          to="/ti?view=tickets"
        >
          Abrir chamado
        </Link>

        <Link
          className={view==="tracking"?"active":""}
          to="/ti?view=tracking"
        >
          Acompanhar
        </Link>

      </div>

    </nav>
  );
}

function SelectField({label,value,onChange,options}){

  return (

    <label>

      {label}

      <select
        required
        value={value}
        onChange={e=>onChange(e.target.value)}
      >

        <option value="">Selecione</option>

        {options.map(item=>(
          <option key={item}>{item}</option>
        ))}

      </select>

    </label>
  );
}

function Timeline({ticket}){

  return (

    <div className="pq-desk-timeline">

      {ticket.history.map((item,index)=>(

        <article key={index}>

          <span className="pq-desk-dot"/>

          <div>

            <small>{date(item.date)}</small>

            <strong>
              {item.author} · {item.status}
            </strong>

            <p>{item.message}</p>

          </div>

        </article>
      ))}

    </div>
  );
}

function TicketDetails({ticket}){

  return (

    <section className="pq-desk-details">

      <span className="pq-desk-eyebrow">
        {ticket.id}
      </span>

      <h2>{ticket.subject}</h2>

      <div className="pq-desk-meta">

        <span>{ticket.status}</span>

        <span className={priorityClass(ticket.priority)}>
          Prioridade: {ticket.priority}
        </span>

      </div>

      <dl>

        <div>
          <dt>Departamento</dt>
          <dd>{ticket.department}</dd>
        </div>

        <div>
          <dt>Categoria</dt>
          <dd>{ticket.category}</dd>
        </div>

        <div>
          <dt>Solicitante</dt>
          <dd>{ticket.name}</dd>
        </div>

        <div>
          <dt>Equipamento / sistema</dt>
          <dd>{ticket.equipment||"Não informado"}</dd>
        </div>

        <div>
          <dt>Impacto</dt>
          <dd>{ticket.impact}</dd>
        </div>

      </dl>

      <h3>Descrição</h3>

      <p className="pq-desk-description">
        {ticket.description}
      </p>

      <h3>Histórico de atendimento</h3>

      <Timeline ticket={ticket}/>

    </section>
  );
}

function PublicDesk({view}){

  const [config,setConfig]=useState(null);
  const [form,setForm]=useState(initial);
  const [code,setCode]=useState("");
  const [result,setResult]=useState(null);
  const [ticket,setTicket]=useState(null);

  const [error,setError]=useState("");
  const [busy,setBusy]=useState(false);
  const [uncertain,setUncertain]=useState(false);
  const [copied,setCopied]=useState(false);

  const lock=useRef(false);

  useEffect(()=>{

    const controller=new AbortController();

    request("/config",{
      signal:controller.signal
    })
    .then(setConfig)
    .catch(error=>{

      if(error.name!=="AbortError"){
        setError(error.message);
      }
    });

    return ()=>controller.abort();

  },[]);

  function change(key,value){

    setForm(previous=>({
      ...previous,[key]:value
    }));
  }

  async function create(event){

    event.preventDefault();

    if(lock.current||uncertain)return;

    lock.current=true;
    setBusy(true);
    setError("");

    try{

      const response=await fetch(endpoint,{

        method:"POST",
        cache:"no-store",
        credentials:"omit",
        referrerPolicy:"no-referrer",

        headers:{
          "Content-Type":"application/json"
        },

        body:JSON.stringify(form),
        signal:AbortSignal.timeout(20000)
      });

      const data=await response.json().catch(()=>null);

      if(!response.ok||!data?.code){

        setError(
          data?.message||
          "Não foi possível confirmar a abertura."
        );

        if(response.status>=500||!data){
          setUncertain(true);
        }

        return;
      }

      setResult(data);
      setForm(initial);

    }catch{

      setUncertain(true);

      setError(
        "Não foi possível confirmar a abertura. O chamado pode ter sido registrado. Consulte o suporte antes de reenviar."
      );

    }finally{

      lock.current=false;
      setBusy(false);
    }
  }

  async function lookup(event){

    event.preventDefault();

    if(lock.current)return;

    lock.current=true;
    setBusy(true);
    setError("");
    setTicket(null);

    try{

      const data=await request("/lookup",{
        method:"POST",
        body:JSON.stringify({
          code:code.trim()
        })
      });

      setTicket(data);

    }catch(error){
      setError(error.message);
    }finally{
      lock.current=false;
      setBusy(false);
    }
  }

  async function copy(){

    try{

      await navigator.clipboard.writeText(result.code);

      setCopied(true);

    }catch{

      setError("Selecione e copie o código manualmente.");
    }
  }

  return (

    <div className="pq-desk">

      <Navigation view={view}/>

      <div className="pq-desk-public">

        <aside className="pq-desk-story">

          <DeskArt/>

          <span className="pq-desk-eyebrow">
            QUALIBRA / CENTRAL DE CHAMADOS
          </span>

          <h1>
            A tecnologia
            <em> está aqui para ajudar.</em>
          </h1>

          <p>
            Conte o que aconteceu.
            Vamos encontrar uma solução.
          </p>

          <div className="pq-desk-note">
            <Lock size={16}/>
            Seu chamado fica disponível ao suporte.
            Não inclua senhas ou dados de clientes.
          </div>

        </aside>

        <section className="pq-desk-work">

          {view==="tickets"&&!result&&(

            <>

              <span className="pq-desk-eyebrow">
                NOVA SOLICITAÇÃO
              </span>

              <h2>Como podemos ajudar?</h2>

              {!config&&!error&&(
                <p>Carregando formulário...</p>
              )}

              {config&&(

                <form onSubmit={create}>

                  <label>

                    Seu nome

                    <input
                      required
                      maxLength={120}
                      value={form.name}
                      onChange={e=>change(
                        "name",e.target.value
                      )}
                    />

                  </label>

                  <div className="pq-desk-fields">

                    <SelectField
                      label="Departamento"
                      value={form.department}
                      options={config.departments}
                      onChange={value=>change(
                        "department",value
                      )}
                    />

                    <SelectField
                      label="Categoria"
                      value={form.category}
                      options={config.categories}
                      onChange={value=>change(
                        "category",value
                      )}
                    />

                  </div>

                  <label>

                    Equipamento ou sistema (opcional)

                    <input
                      value={form.equipment}
                      maxLength={160}
                      placeholder="Ex.: IOB, Outlook, computador..."
                      onChange={e=>change(
                        "equipment",e.target.value
                      )}
                    />

                  </label>

                  <label>

                    Título do chamado

                    <input
                      required
                      minLength={5}
                      maxLength={160}
                      value={form.subject}
                      placeholder="Resuma o problema"
                      onChange={e=>change(
                        "subject",e.target.value
                      )}
                    />

                  </label>

                  <label>

                    O que aconteceu?

                    <textarea
                      required
                      rows={5}
                      minLength={10}
                      maxLength={5000}
                      value={form.description}
                      placeholder="Descreva o problema e quando começou..."
                      onChange={e=>change(
                        "description",e.target.value
                      )}
                    />

                  </label>

                  <fieldset className="pq-desk-impact">

                    <legend>
                      Como isso afeta seu trabalho?
                    </legend>

                    {config.impacts.map(item=>(

                      <label key={item}>

                        <input
                          type="radio"
                          required
                          name="impact"
                          checked={form.impact===item}
                          onChange={()=>change(
                            "impact",item
                          )}
                        />

                        {item}

                      </label>
                    ))}

                  </fieldset>

                  <button
                    className="pq-desk-primary"
                    disabled={busy||uncertain}
                    type="submit"
                  >
                    {busy?"Registrando...":"Abrir chamado"}
                    <Send size={17}/>
                  </button>

                </form>
              )}

            </>
          )}

          {view==="tickets"&&result&&(

            <div className="pq-desk-success">

              <CheckCircle2
                size={62}
                strokeWidth={1.3}
              />

              <h2>Chamado registrado.</h2>

              <p>
                Sua solicitação já está disponível na fila de atendimento.
              </p>

              <strong className="pq-desk-number">
                {result.id}
              </strong>

              <label>

                Seu código privado de acompanhamento

                <textarea
                  readOnly
                  rows={3}
                  value={result.code}
                  onFocus={e=>e.target.select()}
                />

              </label>

              <button
                className="pq-desk-primary"
                onClick={copy}
              >
                <Copy size={16}/>
                {copied?"Código copiado":"Copiar código"}
              </button>

              <p className="pq-desk-note">
                Guarde este código em segurança.
                Ele não será exibido novamente após sair.
              </p>

              <Link
                className="pq-desk-text-link"
                to="/ti?view=tracking"
              >
                Acompanhar solicitação
              </Link>

            </div>
          )}

          {view==="tracking"&&(

            <>

              <span className="pq-desk-eyebrow">
                ACOMPANHAMENTO
              </span>

              <h2>Como está meu chamado?</h2>

              <form onSubmit={lookup}>

                <label>

                  Código privado

                  <input
                    autoComplete="off"
                    spellCheck={false}
                    required
                    maxLength={100}
                    value={code}
                    placeholder="Cole seu código de acompanhamento"
                    onChange={e=>setCode(e.target.value)}
                  />

                </label>

                <button
                  type="submit"
                  className="pq-desk-primary"
                  disabled={busy}
                >
                  <Search size={17}/>
                  {busy?"Consultando...":"Consultar chamado"}
                </button>

              </form>

              {ticket&&(
                <TicketDetails ticket={ticket}/>
              )}

            </>
          )}

          {error&&(
            <p className="pq-desk-error" role="alert">
              {error}
            </p>
          )}

        </section>

      </div>

    </div>
  );
}

function AdminDesk(){

  const [key,setKey]=useState("");
  const [credential,setCredential]=useState("");

  const [config,setConfig]=useState(null);
  const [items,setItems]=useState([]);
  const [query,setQuery]=useState("");
  const [filter,setFilter]=useState("open");

  const [selected,setSelected]=useState(null);
  const [edit,setEdit]=useState(null);

  const [busy,setBusy]=useState(false);
  const [error,setError]=useState("");
  const [notice,setNotice]=useState("");

  const lock=useRef(false);
  const selection=useRef(0);
  const session=useRef(0);

  async function login(event){

    event.preventDefault();

    if(lock.current)return;

    lock.current=true;
    setBusy(true);
    setError("");

    try{

      const [data,settings]=await Promise.all([
        request("/admin/list",{},key.trim()),
        request("/config")
      ]);

      setCredential(key.trim());
      setKey("");
      setItems(data.items);
      setConfig(settings);

    }catch(error){
      setError(error.message);
    }finally{
      lock.current=false;
      setBusy(false);
    }
  }

  useEffect(()=>{

    if(!credential)return;

    let active=true;
    let controller;
    let running=false;

    async function refresh(){

      if(document.hidden||running)return;

      running=true;

      controller=new AbortController();

      try{

        const data=await request(
          "/admin/list",
          {signal:AbortSignal.any([
            controller.signal,
            AbortSignal.timeout(12000)
          ])},
          credential
        );

        if(active)setItems(data.items);

      }catch(error){

        if(active&&error.name!=="AbortError"){
          setError(error.message);
        }

      }finally{
        running=false;
      }
    }

    const timer=setInterval(refresh,30000);

    document.addEventListener(
      "visibilitychange",refresh
    );

    return ()=>{

      active=false;
      controller?.abort();
      clearInterval(timer);

      document.removeEventListener(
        "visibilitychange",refresh
      );
    };

  },[credential]);

  async function refresh(){

    const current=session.current;

    try{

      const data=await request(
        "/admin/list",{},credential
      );

      if(current===session.current){
        setItems(data.items);
      }

    }catch(error){

      if(current===session.current){
        setError(error.message);
      }
    }
  }

  async function open(item){

    const current=++selection.current;
    const loginSession=session.current;

    setSelected(null);
    setEdit(null);
    setError("");
    setNotice("");

    try{

      const data=await request(
        "/admin/"+encodeURIComponent(item.id),
        {},credential
      );

      if(
        current!==selection.current||
        loginSession!==session.current
      )return;

      setSelected(data);

      setEdit({
        status:data.status,
        priority:data.priority,
        reply:"",
        version:data.version
      });

    }catch(error){

      if(loginSession===session.current){
        setError(error.message);
      }
    }
  }

  async function update(event){

    event.preventDefault();

    if(lock.current||!selected||!edit)return;

    lock.current=true;
    setBusy(true);
    setError("");
    setNotice("");

    try{

      const data=await request(
        "/admin/"+encodeURIComponent(selected.id),
        {
          method:"PATCH",
          body:JSON.stringify(edit)
        },
        credential
      );

      setSelected(data);

      setEdit({
        status:data.status,
        priority:data.priority,
        version:data.version,
        reply:""
      });

      setNotice("Chamado atualizado.");

      await refresh();

    }catch(error){
      setError(error.message);
    }finally{
      lock.current=false;
      setBusy(false);
    }
  }

  function logout(){

    session.current++;
    selection.current++;

    setCredential("");
    setKey("");
    setSelected(null);
    setEdit(null);
    setItems([]);
    setNotice("");
    setError("");
  }

  const closed=item=>
    ["Resolvido","Encerrado"].includes(item.status);

  const priorityRank={
    "Crítica":0,"Alta":1,"Normal":2,"Baixa":3
  };

  const filtered=items.filter(item=>{

    const matches=normalize([
      item.id,item.subject,item.name,
      item.department,item.category
    ].join(" ")).includes(normalize(query));

    return matches&&(
      filter==="all"||
      (filter==="open"&&!closed(item))||
      (filter==="closed"&&closed(item))
    );

  }).sort((a,b)=>

    Number(closed(a))-Number(closed(b))||
    priorityRank[a.priority]-priorityRank[b.priority]||
    a.createdAt.localeCompare(b.createdAt)
  );

  if(!credential){

    return (

      <div className="pq-desk">

        <Navigation view="admin"/>

        <div className="pq-desk-public">

          <aside className="pq-desk-story">

            <DeskArt/>

            <span className="pq-desk-eyebrow">
              CENTRAL DE CHAMADOS / OPERAÇÕES
            </span>

            <h1>Organize.<em> Atenda. Resolva.</em></h1>

            <p>
              Uma central dedicada ao atendimento técnico.
            </p>

          </aside>

          <section className="pq-desk-work">

            <h2>Acesso técnico</h2>

            <form onSubmit={login}>

              <label>

                Chave da central técnica

                <input
                  type="password"
                  autoComplete="off"
                  required
                  value={key}
                  onChange={e=>setKey(e.target.value)}
                />

              </label>

              <button
                type="submit"
                className="pq-desk-primary"
                disabled={busy}
              >
                <Lock size={17}/>
                {busy?"Verificando...":"Acessar chamados"}
              </button>

            </form>

            {error&&(
              <p className="pq-desk-error" role="alert">
                {error}
              </p>
            )}

          </section>

        </div>

      </div>
    );
  }

  return (

    <div className="pq-desk pq-desk-admin">

      <Navigation view="admin"/>

      <header className="pq-desk-admin-header">

        <div>

          <span className="pq-desk-eyebrow">
            QUALIBRA / CENTRAL DE CHAMADOS
          </span>

          <h1>Central de atendimento.</h1>

          <p>
            {items.filter(item=>!closed(item)).length}
            {" chamados em aberto"}
          </p>

        </div>

        <button
          className="pq-desk-text-link"
          disabled={busy}
          onClick={logout}
        >
          <LogOut size={16}/> Encerrar acesso
        </button>

      </header>

      <div className="pq-desk-toolbar">

        <input
          aria-label="Pesquisar chamados"
          placeholder="Pesquisar chamado, assunto ou solicitante"
          value={query}
          onChange={e=>setQuery(e.target.value)}
        />

        <select
          aria-label="Filtrar situação"
          value={filter}
          onChange={e=>setFilter(e.target.value)}
        >
          <option value="open">Em aberto</option>
          <option value="all">Todos</option>
          <option value="closed">Finalizados</option>
        </select>

        <button
          className="pq-desk-text-link"
          onClick={refresh}
        >
          <RefreshCw size={16}/> Atualizar
        </button>

      </div>

      {error&&(
        <p className="pq-desk-error" role="alert">
          {error}
        </p>
      )}

      <div className="pq-desk-inbox">

        <div className="pq-desk-list">

          <span className="pq-desk-eyebrow">
            {filtered.length} SOLICITAÇÕES
          </span>

          {filtered.map(item=>(

            <button
              key={item.id}
              disabled={busy}
              className={
                "pq-desk-ticket "+
                (selected?.id===item.id?"selected":"")
              }
              onClick={()=>open(item)}
            >

              <div className="pq-desk-ticket-top">

                <small>{item.id}</small>

                <span className={
                  priorityClass(item.priority)
                }>
                  {item.priority}
                </span>

              </div>

              <strong>{item.subject}</strong>

              <small>
                {item.name} · {item.department}
              </small>

              <small>
                {item.status} · {date(item.createdAt)}
              </small>

            </button>
          ))}

          {!filtered.length&&(
            <p className="pq-desk-note">
              Nenhum chamado correspondente.
            </p>
          )}

        </div>

        <section className="pq-desk-inspector">

          {!selected&&(

            <div className="pq-desk-empty">

              <Headphones size={48} strokeWidth={1.2}/>

              <h2>Selecione uma solicitação.</h2>

              <p>
                O histórico e as ações de atendimento
                aparecerão aqui.
              </p>

            </div>
          )}

          {selected&&edit&&(

            <>

              <TicketDetails ticket={selected}/>

              <form
                className="pq-desk-update"
                onSubmit={update}
              >

                <h3>Atualizar atendimento</h3>

                <div className="pq-desk-fields">

                  <SelectField
                    label="Situação"
                    value={edit.status}
                    options={config.statuses}
                    onChange={value=>setEdit(previous=>({
                      ...previous,status:value
                    }))}
                  />

                  <SelectField
                    label="Prioridade"
                    value={edit.priority}
                    options={config.priorities}
                    onChange={value=>setEdit(previous=>({
                      ...previous,priority:value
                    }))}
                  />

                </div>

                <label>

                  Resposta ao colaborador

                  <textarea
                    rows={4}
                    maxLength={3000}
                    value={edit.reply}
                    onChange={e=>setEdit(previous=>({
                      ...previous,reply:e.target.value
                    }))}
                    placeholder="Registre a orientação ou a solução aplicada..."
                  />

                </label>

                <p className="pq-desk-note">
                  Esta resposta ficará visível ao solicitante.
                </p>

                <button
                  className="pq-desk-primary"
                  type="submit"
                  disabled={busy}
                >
                  {busy?"Salvando...":"Atualizar chamado"}
                  <CheckCircle2 size={17}/>
                </button>

                {notice&&(
                  <p role="status">{notice}</p>
                )}

              </form>

            </>
          )}

        </section>

      </div>

    </div>
  );
}

export function TicketBridge({Legacy,inlineEntry}){

  const [params]=useSearchParams();

  const view=params.get("view")||"entry";

  if(["tickets","tracking"].includes(view)){

    return <PublicDesk key={view} view={view}/>;
  }

  if(view==="ticket-admin"){

    return <AdminDesk/>;
  }

  return (

    <>

      {view==="ops"&&(

        <div className="pq-desk-shortcut">

          <Link to="/ti?view=ticket-admin">

            <Headphones size={20}/>

            <span>Gerenciar chamados</span>

            <ArrowUpRight size={17}/>

          </Link>

        </div>
      )}

      {view==="entry"&&!inlineEntry&&(
        <TicketEntry/>
      )}

      <Legacy/>

    </>
  );
}