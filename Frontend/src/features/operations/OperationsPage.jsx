import React,{
  useState,useEffect,useMemo,useRef
} from "react";

import {Link,useSearchParams} from "react-router-dom";

import {
  motion,AnimatePresence,useReducedMotion
} from "motion/react";

import {gsap} from "gsap";
import {useAutoAnimate} from "@formkit/auto-animate/react";

import {
  Workflow,Files,FileText,BookOpen,
  CalendarDays,Archive,ArrowLeft,
  ArrowRight,ArrowUpRight,Search,
  Plus,CheckCircle2,Clock,AlertCircle,
  Save,Printer,Download,Copy,
  ChevronRight,RotateCcw,Layers,Lock,
  ListChecks,Trash2
} from "lucide-react";

import {
  gerarEventosFiscais
} from "../../domain/fiscalCalendarData";

import {
  KEY,STATUS,departments,today,uid,normalize,
  routines,documents,articles,loadStore,loadLegacy,
  newRun,progress,validateRun,runText
} from "./operationsModel";

import {
  downloadWord,printDocument,
  copyText,downloadFile
} from "./documentEngine";

import {OperationsScene} from "./OperationsScene";
import "./operations.css";

const links=[
  ["run","Executar processos",Workflow,"Procedimentos e execução de rotinas","/checklists?view=run"],
  ["library","Central de documentos",Files,"Modelos pesquisáveis e personalizáveis","/documentos"],
  ["studio","Editor de Documentos",FileText,"Preencher, editar e emitir documentos","/geradores"],
  ["knowledge","Base de Conhecimento",BookOpen,"Manuais e instruções de trabalho","/conhecimento"],
  ["planner","Agenda operacional",CalendarDays,"Prazos internos e referências fiscais","/obrigacoes"],
  ["history","Histórico operacional",Archive,"Consultar e retomar execuções","/checklists?view=history"]
];

const fmt=value=>value
  ? new Date(value).toLocaleString("pt-BR")
  : "—";

function Button({children,onClick,secondary=false,disabled=false,type="button"}){

  return (
    <button
      type={type}
      className={secondary?"op-secondary":"op-primary"}
      onClick={onClick}
      disabled={disabled}
    >
      {children}
    </button>
  );
}

function Heading({eyebrow,title,description,icon:Icon}){

  return (
    <header className="op-heading">

      <div>
        <span className="op-kicker">{eyebrow}</span>
        <h1>{title}</h1>
        <p>{description}</p>
      </div>

      {Icon&&<div className="op-heading-icon">
        <Icon size={55} strokeWidth={1.25}/>
      </div>}

    </header>
  );
}

function SearchBox({value,onChange,placeholder="Pesquisar..."}){

  return (
    <div className="op-search">
      <Search size={19}/>
      <input
        aria-label={placeholder}
        placeholder={placeholder}
        value={value}
        onChange={e=>onChange(e.target.value)}
      />
    </div>
  );
}

function Empty({text}){

  return (
    <div className="op-empty">
      <Layers size={32}/>
      <p>{text}</p>
    </div>
  );
}

function Entry(){

  const root=useRef(null);
  const reduce=useReducedMotion();

  useEffect(()=>{

    if(reduce)return;

    const ctx=gsap.context(()=>{
      gsap.from(".op-reveal",{
        y:22,
        opacity:0,
        duration:.8,
        stagger:.09,
        ease:"power3.out"
      });
    },root);

    return ()=>ctx.revert();

  },[reduce]);

  return (
    <section className="op-entry" ref={root}>

      <div className="op-top op-reveal">
        <Link to="/">← Portal Qualibra</Link>
        <span className="op-kicker">EXCELÊNCIA OPERACIONAL</span>
      </div>

      <OperationsScene/>

      <div className="op-entry-copy">

        <span className="op-kicker op-reveal">
          QUALIBRA / CENTRAL DE PROCESSOS
        </span>

        <h1 className="op-reveal">
          Excelência em<br/><em>cada etapa.</em>
        </h1>

        <p className="op-reveal">
          Transforme processos em entregas organizadas.
          Execute, documente e acompanhe suas rotinas
          em um único ambiente.
        </p>

      </div>

      <div className="op-launch-grid">

        {links.map(([id,label,Icon,description,url],index)=>(
          <Link
            key={id}
            to={url}
            className={"op-launch op-reveal "+(
              index===0?"op-launch-featured":""
            )}
          >

            <div className="op-launch-top">
              <div className="op-icon">
                <Icon size={27} strokeWidth={1.6}/>
              </div>

              <span className="op-kicker">
                0{index+1}
              </span>
            </div>

            <h2>{label}</h2>
            <p>{description}</p>

            <div className="op-launch-bottom">
              Acessar
              <ArrowUpRight size={18}/>
            </div>

          </Link>
        ))}

      </div>

      <footer className="op-entry-footer">
        Processos · Documentação · Qualidade
      </footer>

    </section>
  );
}

function RunEditor({run,setRun,save,notify}){

  const readonly=run.phase==="completed";
  const p=progress(run);

  function update(key,value){

    if(readonly)return;

    setRun(prev=>({...prev,[key]:value}));
  }

  function check(id,key,value){

    if(readonly)return;

    setRun(prev=>({
      ...prev,
      checks:{
        ...prev.checks,
        [id]:{
          status:"pending",
          note:"",
          ...prev.checks[id],
          [key]:value
        }
      }
    }));
  }

  function persist(finish=false){

    const message=validateRun(run,finish);

    if(message){
      notify(message,true);
      return;
    }

    const now=new Date().toISOString();

    const next={
      ...run,
      updatedAt:now,
      phase:finish?"completed":"draft",
      finishedAt:finish?now:null
    };

    if(save(next)){
      setRun(next);
      notify(finish
        ?"Execução concluída e registrada."
        :"Execução salva neste navegador."
      );
    }
  }

  function exportRun(kind){

    const error=validateRun(run);

    if(error){
      notify(error,true);
      return;
    }

    const title=run.routineName;

    try{

      if(kind==="word"){
        downloadWord(title,runText(run));
      }else{
        printDocument(title,runText(run));
      }

    }catch(error){
      notify(error.message,true);
    }
  }

  return (
    <div className="op-execution">

      <aside className="op-panel op-run-context">

        <span className="op-kicker">FLUXO DE TRABALHO / CONTEXTO</span>
        <h2>{run.routineName}</h2>

        <label>
          Cliente / empresa *
          <input
            disabled={readonly}
            value={run.client}
            onChange={e=>update("client",e.target.value)}
            maxLength={160}
          />
        </label>

        <label>
          CPF/CNPJ (opcional)
          <input
            disabled={readonly}
            value={run.document}
            onChange={e=>update("document",e.target.value)}
            maxLength={25}
          />
        </label>

        <label>
          Responsável *
          <input
            disabled={readonly}
            value={run.owner}
            onChange={e=>update("owner",e.target.value)}
            maxLength={120}
          />
        </label>

        <label>
          Competência / referência
          <input
            disabled={readonly}
            value={run.competency}
            placeholder="Ex.: 12/2026"
            onChange={e=>update("competency",e.target.value)}
            maxLength={80}
          />
        </label>

        <label>
          Prazo interno
          <input
            disabled={readonly}
            type="date"
            value={run.due}
            onChange={e=>update("due",e.target.value)}
          />
        </label>

        <div className="op-progress">

          <div className="op-progress-label">
            <strong>{p.percent}%</strong>
            <span>{p.resolved}/{p.total} resolvidas</span>
          </div>

          <div className="op-progress-track">
            <motion.div
              initial={false}
              animate={{width:p.percent+"%"}}
            />
          </div>

        </div>

        <small className="op-muted">
          {readonly
            ?"Execução concluída."
            :"Registro editável em andamento."}
        </small>

      </aside>

      <section className="op-panel">

        <div className="op-section-head">
          <div>
            <span className="op-kicker">FLUXO DE EXECUÇÃO</span>
            <h2>Etapas do procedimento</h2>
          </div>

          <span className="op-muted">
            {run.steps.length} etapas
          </span>
        </div>

        <p className="op-muted">
          Confirme a aplicabilidade e as referências técnicas
          antes de executar cada etapa.
        </p>

        <div className="op-steps">

          {run.steps.map((step,index)=>{

            const current=run.checks[step.id]||{
              status:"pending",note:""
            };

            return (
              <article
                className={"op-step "+current.status}
                key={step.id}
              >

                <div className="op-step-number">
                  {current.status==="done"
                    ?<CheckCircle2 size={18}/>
                    :String(index+1).padStart(2,"0")}
                </div>

                <div className="op-step-content">

                  <h3>{step.titulo}</h3>

                  <small>
                    {step.orgao}
                    {step.baseLegal
                      ?" · Referência cadastrada: "+step.baseLegal
                      :""}
                  </small>

                  <div className="op-step-actions">

                    {Object.entries(STATUS).map(([key,label])=>(
                      <button
                        key={key}
                        type="button"
                        disabled={readonly}
                        aria-pressed={current.status===key}
                        className={current.status===key?"active":""}
                        onClick={()=>check(step.id,"status",key)}
                      >
                        {label}
                      </button>
                    ))}

                  </div>

                  <textarea
                    rows={2}
                    disabled={readonly}
                    maxLength={2000}
                    aria-label={"Observação da etapa "+(index+1)}
                    placeholder={
                      ["na","blocked"].includes(current.status)
                        ?"Justifique a situação"
                        :"Observação ou referência de evidência (opcional)"
                    }
                    value={current.note||""}
                    onChange={e=>check(step.id,"note",e.target.value)}
                  />

                </div>

              </article>
            );
          })}

        </div>

        <label>
          Observações gerais
          <textarea
            rows={4}
            disabled={readonly}
            maxLength={4000}
            value={run.notes}
            onChange={e=>update("notes",e.target.value)}
          />
        </label>

        <div className="op-actionbar">

          {!readonly&&<>

            <Button secondary onClick={()=>persist(false)}>
              <Save size={16}/> Salvar andamento
            </Button>

            <Button
              disabled={p.percent!==100}
              onClick={()=>persist(true)}
            >
              <CheckCircle2 size={17}/> Concluir execução
            </Button>

          </>}

          <Button secondary onClick={()=>exportRun("word")}>
            <Download size={16}/> Word
          </Button>

          <Button secondary onClick={()=>exportRun("print")}>
            <Printer size={16}/> Imprimir / PDF
          </Button>

        </div>

      </section>

    </div>
  );
}

function Processes({store,run,setRun,save,commit,notify}){

  const [query,setQuery]=useState("");
  const [category,setCategory]=useState("Todos");
  const [creating,setCreating]=useState(false);

  const [custom,setCustom]=useState({
    name:"",department:"",steps:""
  });

  const [parent]=useAutoAnimate({duration:220});

  const catalog=[...routines,...store.custom];

  const categories=[
    "Todos",
    ...new Set(catalog.map(r=>r.categoria))
  ];

  const filtered=catalog.filter(r=>
    (category==="Todos"||r.categoria===category) &&
    normalize(r.nome+" "+r.categoria).includes(normalize(query))
  );

  function createRoutine(event){

    event.preventDefault();

    const steps=custom.steps
      .split(/\r?\n/)
      .map(s=>s.trim())
      .filter(Boolean);

    if(!custom.name.trim()||!custom.department||!steps.length||steps.length>50){
      notify("Informe nome, departamento e de 1 a 50 etapas.",true);
      return;
    }

    const id=uid();

    const routine={
      id,
      nome:custom.name.trim(),
      categoria:custom.department,
      descricao:"Procedimento personalizado deste navegador.",
      draft:true,
      etapas:steps.map((titulo,i)=>({
        id:id+"-"+i,
        titulo,
        orgao:custom.department,
        baseLegal:"Revisão interna necessária"
      }))
    };

    if(commit({
      ...store,
      custom:[...store.custom,routine]
    })){
      setCreating(false);
      setCustom({name:"",department:"",steps:""});
      notify("Procedimento personalizado criado.");
    }
  }

  if(run){

    return <>

      <div className="op-actionbar">
        <Button secondary onClick={()=>{

          if(window.confirm(
            "Voltar ao catálogo? Alterações não salvas poderão ser perdidas."
          )){
            setRun(null);
          }
        }}>
          <ArrowLeft size={16}/> Catálogo
        </Button>
      </div>

      <RunEditor
        run={run}
        setRun={setRun}
        save={save}
        notify={notify}
      />

    </>;
  }

  return <>

    <Heading
      eyebrow="PROCESSOS / EXECUÇÃO DE PROCESSOS"
      title="Execute com método."
      description="Selecione um procedimento, acompanhe as etapas e documente a execução."
      icon={Workflow}
    />

    <div className="op-notice">
      Procedimentos de referência e modelos sugeridos:
      valide as regras com o departamento responsável.
      Não são automaticamente homologados.
    </div>

    <div className="op-controls">

      <SearchBox
        value={query}
        onChange={setQuery}
        placeholder="Buscar procedimentos..."
      />

      <select
        aria-label="Departamento"
        value={category}
        onChange={e=>setCategory(e.target.value)}
      >
        {categories.map(item=>(
          <option key={item}>{item}</option>
        ))}
      </select>

      <Button onClick={()=>setCreating(v=>!v)}>
        <Plus size={17}/> Novo procedimento
      </Button>

    </div>

    {creating&&(

      <form className="op-panel" onSubmit={createRoutine}>

        <h2>Procedimento personalizado</h2>

        <label>
          Nome
          <input
            required
            maxLength={120}
            value={custom.name}
            onChange={e=>setCustom(p=>({
              ...p,name:e.target.value
            }))}
          />
        </label>

        <label>
          Departamento
          <select
            required
            value={custom.department}
            onChange={e=>setCustom(p=>({
              ...p,department:e.target.value
            }))}
          >
            <option value="">Selecione</option>
            {departments.map(d=><option key={d}>{d}</option>)}
          </select>
        </label>

        <label>
          Etapas (uma por linha)
          <textarea
            required
            maxLength={12000}
            rows={8}
            value={custom.steps}
            onChange={e=>setCustom(p=>({
              ...p,steps:e.target.value
            }))}
          />
        </label>

        <Button type="submit">
          <Save size={16}/> Criar procedimento
        </Button>

      </form>

    )}

    <div className="op-catalog" ref={parent}>

      {filtered.map(routine=>(
        <article key={routine.id} className="op-card">

          <div className="op-icon">
            <Workflow size={24}/>
          </div>

          <span className="op-kicker">
            {routine.categoria}
          </span>

          <h3>{routine.nome}</h3>
          <p>{routine.descricao}</p>

          <small>{routine.etapas.length} etapas</small>

          <Button onClick={()=>setRun(newRun(routine))}>
            Iniciar execução <ArrowRight size={16}/>
          </Button>

        </article>
      ))}

    </div>

    {!filtered.length&&(
      <Empty text="Nenhum procedimento encontrado."/>
    )}

  </>;
}

function Documents({store,choose,commit,notify}){

  const [query,setQuery]=useState("");
  const [category,setCategory]=useState("Todos");
  const [creating,setCreating]=useState(false);

  const [form,setForm]=useState({
    name:"",category:"",content:""
  });

  const [parent]=useAutoAnimate({duration:200});

  const catalog=[...documents,...store.models];

  const categories=[
    "Todos",
    ...new Set(catalog.map(d=>d.categoria))
  ];

  const filtered=catalog.filter(doc=>
    (category==="Todos"||doc.categoria===category) &&
    normalize(doc.nome+" "+doc.desc+" "+doc.categoria)
      .includes(normalize(query))
  );

  function create(event){

    event.preventDefault();

    if(!form.name.trim()||!form.category.trim()||!form.content.trim()){
      notify("Preencha todos os campos.",true);
      return;
    }

    const item={
      id:uid(),
      nome:form.name.trim(),
      categoria:form.category.trim(),
      conteudo:form.content,
      desc:"Modelo personalizado deste navegador.",
      versao:"Modelo local para revisão"
    };

    if(commit({...store,models:[...store.models,item]})){
      setCreating(false);
      setForm({name:"",category:"",content:""});
      notify("Modelo personalizado cadastrado.");
    }
  }

  return <>

    <Heading
      eyebrow="PROCESSOS / BIBLIOTECA DE DOCUMENTOS"
      title="Documentação organizada."
      description="Consulte modelos, preencha campos e prepare documentos para revisão."
      icon={Files}
    />

    <div className="op-notice">
      Modelos legados e novos são materiais de referência.
      Contratos, procurações, declarações e tabelas
      devem ser conferidos antes do uso externo.
    </div>

    <div className="op-controls">

      <SearchBox
        value={query}
        onChange={setQuery}
        placeholder="Buscar documento..."
      />

      <select
        aria-label="Categoria"
        value={category}
        onChange={e=>setCategory(e.target.value)}
      >
        {categories.map(c=><option key={c}>{c}</option>)}
      </select>

      <Button onClick={()=>setCreating(v=>!v)}>
        <Plus size={17}/> Novo modelo
      </Button>

    </div>

    {creating&&(

      <form className="op-panel" onSubmit={create}>

        <h2>Cadastrar modelo local</h2>

        <label>
          Nome
          <input
            required
            maxLength={140}
            value={form.name}
            onChange={e=>setForm(p=>({
              ...p,name:e.target.value
            }))}
          />
        </label>

        <label>
          Categoria
          <input
            required
            maxLength={80}
            value={form.category}
            onChange={e=>setForm(p=>({
              ...p,category:e.target.value
            }))}
          />
        </label>

        <label>
          Conteúdo do modelo
          <textarea
            required
            maxLength={30000}
            rows={10}
            placeholder="Use [Nome do campo] para criar campos preenchíveis."
            value={form.content}
            onChange={e=>setForm(p=>({
              ...p,content:e.target.value
            }))}
          />
        </label>

        <Button type="submit">Salvar modelo</Button>

      </form>

    )}

    <div className="op-catalog" ref={parent}>

      {filtered.map(doc=>(

        <article className="op-card" key={doc.id}>

          <div className="op-icon"><FileText size={25}/></div>

          <span className="op-kicker">{doc.categoria}</span>
          <h3>{doc.nome}</h3>
          <p>{doc.desc}</p>

          <small>
            {doc.legacy?"Acervo anterior · revisão necessária":"Modelo para conferência"}
          </small>

          <Button onClick={()=>choose(doc)}>
            Abrir no editor <ArrowRight size={16}/>
          </Button>

        </article>

      ))}

    </div>

    {!filtered.length&&(
      <Empty text="Nenhum documento encontrado."/>
    )}

  </>;
}

function Studio({selected,store,notify}){

  const catalog=[...documents,...store.models];

  const [model,setModel]=useState(
    selected||catalog.find(d=>d.id==="recibo-novo")||catalog[0]
  );

  const [title,setTitle]=useState(model.nome);
  const [values,setValues]=useState({});
  const [manual,setManual]=useState(null);

  function change(item){

    if(!item)return;

    setModel(item);
    setTitle(item.nome);
    setValues({});
    setManual(null);
  }

  useEffect(()=>{
    if(selected)change(selected);
  },[selected]);

  const template=model.conteudo.replace(
    /\[Data Atual\]/gi,
    new Date().toLocaleDateString("pt-BR")
  );

  const fields=Array.from(
    template.matchAll(/\[([^\]\n]+)\]/g),
    (match,index)=>({
      id:index,
      label:match[1]
    })
  );

  let position=0;

  const computed=template.replace(
    /\[([^\]\n]+)\]/g,
    (match)=>values[position++]?.trim()||match
  );

  const text=manual===null?computed:manual;

  const unresolved=Array.from(
    text.matchAll(/\[[^\]\n]+\]/g)
  ).length;

  function output(kind){

    if(!title.trim()||!text.trim()){
      notify("Documento vazio.",true);
      return;
    }

    if(unresolved&&!window.confirm(
      "Existem campos não preenchidos. Exportar como minuta?"
    )){
      return;
    }

    const content=(
      model.legacy
        ?"MODELO DO ACERVO ANTERIOR — REVISÃO NECESSÁRIA\n\n"
        :"MINUTA PARA CONFERÊNCIA\n\n"
    )+text;

    try{

      if(kind==="word"){
        downloadWord(title,content);
      }

      if(kind==="print"){
        printDocument(title,content);
      }

      if(kind==="copy"){
        copyText(content)
          .then(()=>notify("Documento copiado."))
          .catch(error=>notify(error.message,true));
      }

    }catch(error){
      notify(error.message,true);
    }
  }

  return <>

    <Heading
      eyebrow="PROCESSOS / EDITOR DE DOCUMENTOS"
      title="Crie com precisão."
      description="Preencha os campos e confira o resultado antes de exportar."
      icon={FileText}
    />

    <div className="op-editor-grid">

      <section className="op-panel">

        <span className="op-kicker">CONFIGURAÇÃO DO DOCUMENTO</span>

        <label>
          Modelo
          <select
            value={model.id}
            onChange={e=>change(catalog.find(d=>d.id===e.target.value))}
          >
            {catalog.map(d=>(
              <option value={d.id} key={d.id}>
                {d.nome}
              </option>
            ))}
          </select>
        </label>

        <label>
          Título do documento
          <input
            value={title}
            maxLength={180}
            onChange={e=>setTitle(e.target.value)}
          />
        </label>

        {model.legacy&&(
          <div className="op-notice">
            Modelo legado. Confira os dados,
            referências legais e cláusulas antes de utilizar.
          </div>
        )}

        <h3>Campos de preenchimento</h3>

        {fields.map(field=>(
          <label key={field.id}>
            {field.label} · campo {field.id+1}
            <textarea
              rows={2}
              maxLength={3000}
              disabled={manual!==null}
              value={values[field.id]||""}
              onChange={e=>setValues(prev=>({
                ...prev,[field.id]:e.target.value
              }))}
            />
          </label>
        ))}

        {!fields.length&&(
          <p className="op-muted">
            Este modelo não possui campos variáveis.
            Você pode editar seu texto diretamente.
          </p>
        )}

        <Button
          secondary
          onClick={()=>{

            if(manual!==null){

              if(window.confirm(
                "Descartar a edição manual e voltar ao preenchimento?"
              )){
                setManual(null);
              }

            }else{
              setManual(computed);
            }

          }}
        >
          {manual===null?"Editar texto diretamente":"Voltar aos campos"}
        </Button>

      </section>

      <section className="op-document-area">

        <div className="op-actionbar">

          <Button onClick={()=>output("word")}>
            <Download size={17}/> Baixar DOCX
          </Button>

          <Button secondary onClick={()=>output("print")}>
            <Printer size={17}/> PDF / A4
          </Button>

          <Button secondary onClick={()=>output("copy")}>
            <Copy size={17}/> Copiar
          </Button>

        </div>

        <div className="op-paper">

          <header>
            <span>GRUPO QUALIBRA</span>
            <small>CONTABILIDADE · CENTRAL DE PROCESSOS</small>
          </header>

          <div className="op-paper-label">
            MINUTA PARA CONFERÊNCIA
          </div>

          <h2>{title}</h2>

          {manual===null
            ? <pre>{text}</pre>
            : <textarea
                className="op-manual-editor"
                aria-label="Conteúdo do documento"
                rows={24}
                maxLength={50000}
                value={manual}
                onChange={e=>setManual(e.target.value)}
              />}

        </div>

        <p className="op-muted">
          {unresolved
            ? unresolved+" campo(s) ainda não preenchido(s)."
            :"Nenhum marcador de preenchimento restante."}
        </p>

        <p className="op-muted">
          O editor não salva automaticamente os dados
          preenchidos no navegador. Exporte o documento
          antes de sair.
        </p>

      </section>

    </div>

  </>;
}

function Knowledge(){

  const [query,setQuery]=useState("");
  const [expanded,setExpanded]=useState(null);

  const knowledge=[
    ...articles,
    ...routines.map(r=>({
      id:"manual-"+r.id,
      setor:r.categoria,
      titulo:r.nome,
      objetivo:r.descricao,
      passos:r.etapas.map(e=>e.titulo),
      erros:"Confirme a aplicabilidade das etapas e registre as pendências."
    }))
  ];

  const filtered=knowledge.filter(item=>
    normalize(
      item.titulo+" "+item.setor+" "+
      item.objetivo+" "+item.passos.join(" ")
    ).includes(normalize(query))
  );

  return <>

    <Heading
      eyebrow="PROCESSOS / BASE DE CONHECIMENTO"
      title="Conhecimento que evolui."
      description="Consulte instruções de trabalho e orientações operacionais."
      icon={BookOpen}
    />

    <SearchBox
      value={query}
      onChange={setQuery}
      placeholder="Pesquisar manuais e procedimentos..."
    />

    <div className="op-notice">
      Os manuais são referências internas não homologadas
      por esta aplicação. Confirme a legislação e a
      parametrização do sistema quando necessário.
    </div>

    <div className="op-knowledge-list">

      {filtered.map(article=>(
        <article className="op-panel" key={article.id}>

          <button
            type="button"
            className="op-knowledge-toggle"
            aria-expanded={expanded===article.id}
            onClick={()=>setExpanded(
              expanded===article.id?null:article.id
            )}
          >

            <div className="op-icon">
              <BookOpen size={23}/>
            </div>

            <div>
              <span className="op-kicker">{article.setor}</span>
              <h3>{article.titulo}</h3>
              <p>{article.objetivo}</p>
            </div>

            <ChevronRight size={20}/>

          </button>

          <AnimatePresence>

            {expanded===article.id&&(

              <motion.div
                className="op-article-content"
                initial={{opacity:0}}
                animate={{opacity:1}}
                exit={{opacity:0}}
              >

                <h3>Passo a passo</h3>

                <ol>
                  {article.passos.map((step,index)=>(
                    <li key={index}>{step}</li>
                  ))}
                </ol>

                <div className="op-notice">
                  <strong>Pontos de atenção</strong>
                  <p>{article.erros}</p>
                </div>

              </motion.div>

            )}

          </AnimatePresence>

        </article>
      ))}

    </div>

    {!filtered.length&&(
      <Empty text="Nenhum manual correspondente."/>
    )}

  </>;
}

function Planner({store,openRun}){

  const now=new Date();

  const [month,setMonth]=useState(
    now.getFullYear()+"-"+
    String(now.getMonth()+1).padStart(2,"0")
  );

  const [region,setRegion]=useState("SP");
  const [showFiscal,setShowFiscal]=useState(false);

  const [year,number]=month.split("-").map(Number);

  const valid=year>=2020&&year<=2100&&number>=1&&number<=12;

  const events=useMemo(()=>{

    if(!valid||!showFiscal)return [];

    return gerarEventosFiscais(number,year,region);

  },[number,year,region,showFiscal,valid]);

  const scheduled=store.runs.filter(r=>
    typeof r.due==="string"&&r.due.startsWith(month+"-")
  ).sort((a,b)=>a.due.localeCompare(b.due));

  const days=valid
    ?new Date(year,number,0).getDate()
    :0;

  const first=valid
    ?new Date(year,number-1,1).getDay()
    :0;

  return <>

    <Heading
      eyebrow="PROCESSOS / PLANEJAMENTO"
      title="Planeje suas entregas."
      description="Organize prazos internos das execuções e consulte o calendário de referência."
      icon={CalendarDays}
    />

    <div className="op-controls">

      <label>
        Competência
        <input
          type="month"
          min="2020-01"
          max="2100-12"
          value={month}
          onChange={e=>setMonth(e.target.value)}
        />
      </label>

      <label>
        Praça de referência
        <select
          value={region}
          onChange={e=>setRegion(e.target.value)}
        >
          <option value="SP">São Paulo — capital</option>
          <option value="BR">Base nacional</option>
        </select>
      </label>

      <label className="op-inline-label">

        <input
          type="checkbox"
          checked={showFiscal}
          onChange={e=>setShowFiscal(e.target.checked)}
        />

        Exibir referências fiscais legadas

      </label>

    </div>

    {showFiscal&&(

      <div className="op-notice">
        Datas provenientes do calendário original,
        sem validação normativa atualizada.
        Não utilize como prazo legal definitivo.
        Confirme regime, competência e município aplicável.
      </div>

    )}

    <section className="op-panel">

      <div className="op-calendar">

        {["Dom","Seg","Ter","Qua","Qui","Sex","Sáb"].map(d=>(
          <div className="op-calendar-week" key={d}>{d}</div>
        ))}

        {Array.from({length:first},(_,i)=>(
          <div key={"empty-"+i} className="op-calendar-empty"/>
        ))}

        {Array.from({length:days},(_,i)=>{

          const d=String(i+1).padStart(2,"0");
          const date=month+"-"+d;

          const runs=scheduled.filter(r=>r.due===date);

          return (

            <div
              key={date}
              className={"op-calendar-day "+(
                date===today()?"today":""
              )}
            >

              <strong>{i+1}</strong>

              {runs.map(run=>(

                <button
                  key={run.id}
                  className={
                    "op-calendar-task "+
                    (run.phase==="completed"?"done":"")
                  }
                  title={run.routineName+" — "+run.client}
                  onClick={()=>openRun(run)}
                >
                  {run.routineName}
                </button>

              ))}

            </div>

          );
        })}

      </div>

    </section>

    <section className="op-panel">

      <h2>Entregas internas</h2>

      {scheduled.map(run=>(

        <button
          className="op-history-row"
          key={run.id}
          onClick={()=>openRun(run)}
        >

          <CalendarDays size={19}/>

          <div>
            <strong>{run.routineName}</strong>
            <small>{run.client} · {run.due}</small>
          </div>

          <span>{run.phase==="completed"?"Concluído":"Em andamento"}</span>

        </button>

      ))}

      {!scheduled.length&&(
        <Empty text="Nenhuma execução com prazo neste mês."/>
      )}

    </section>

    {showFiscal&&(

      <section className="op-panel">

        <h2>Referências fiscais</h2>

        {events.map(event=>(

          <article className="op-fiscal-event" key={event.id}>
            <strong>{event.nome}</strong>
            <span>{event.dataCompleta} · {event.ambito}</span>
            <p>{event.desc}</p>
          </article>

        ))}

      </section>

    )}

  </>;
}

function History({store,openRun,commit,notify}){

  const [query,setQuery]=useState("");
  const [status,setStatus]=useState("all");
  const legacy=loadLegacy();

  const filtered=[...store.runs]
    .sort((a,b)=>
      String(b.updatedAt||b.createdAt)
        .localeCompare(String(a.updatedAt||a.createdAt))
    )
    .filter(run=>
      (status==="all"||run.phase===status)&&
      normalize(run.client+" "+run.owner+" "+run.routineName)
        .includes(normalize(query))
    );

  function importLegacy(item){

    const routine=routines.find(r=>r.id===item.rotinaId);

    if(!routine){
      notify("Procedimento legado não localizado.",true);
      return;
    }

    if(store.runs.some(r=>r.legacyId===item.id)){
      notify("Este registro já foi importado.",true);
      return;
    }

    const run=newRun(routine);

    run.legacyId=item.id;
    run.client=String(item.clienteNome||"");
    run.document=String(item.clienteDoc||"");
    run.owner=String(item.analista||"");
    run.competency=String(item.dataProtocolo||"");

    for(const step of routine.etapas){

      run.checks[step.id]={
        status:item.itensChecados?.[step.id]
          ?"done":"pending",
        note:""
      };
    }

    run.notes=
      "Importado do histórico anterior. "+
      "Conferir dados e etapas antes da conclusão.";

    run.updatedAt=new Date().toISOString();

    if(commit({...store,runs:[...store.runs,run]})){
      notify("Registro importado para conferência.");
    }
  }

  return <>

    <Heading
      eyebrow="PROCESSOS / HISTÓRICO DE EXECUÇÕES"
      title="Histórico de trabalho."
      description="Consulte suas execuções e retome procedimentos em andamento."
      icon={Archive}
    />

    <div className="op-controls">

      <SearchBox
        value={query}
        onChange={setQuery}
        placeholder="Buscar cliente, responsável ou rotina..."
      />

      <select
        aria-label="Situação"
        value={status}
        onChange={e=>setStatus(e.target.value)}
      >
        <option value="all">Todos</option>
        <option value="draft">Em andamento</option>
        <option value="completed">Concluídos</option>
      </select>

    </div>

    <section className="op-panel">

      {filtered.map(run=>(

        <div className="op-history-item" key={run.id}>

          <button
            className="op-history-row"
            onClick={()=>openRun(run)}
          >

            <div className="op-icon">
              {run.phase==="completed"
                ?<CheckCircle2 size={21}/>
                :<Clock size={21}/>}
            </div>

            <div>
              <strong>{run.routineName}</strong>
              <small>{run.client} · {run.owner}</small>
              <small>{fmt(run.updatedAt||run.createdAt)}</small>
            </div>

            <span>{progress(run).percent}%</span>

            <ArrowUpRight size={17}/>

          </button>

          <Button secondary onClick={()=>{

            if(window.confirm(
              "Excluir este registro local? A ação não pode ser desfeita."
            )){

              if(commit({
                ...store,
                runs:store.runs.filter(r=>r.id!==run.id)
              })){
                notify("Registro excluído.");
              }
            }
          }}>
            <Trash2 size={15}/>
            Excluir
          </Button>

        </div>

      ))}

      {!filtered.length&&(
        <Empty text="Nenhuma execução correspondente."/>
      )}

    </section>

    {legacy.length>0&&(

      <section className="op-panel">

        <h2>Registros do sistema anterior</h2>

        <p className="op-muted">
          Os dados antigos permanecem intactos.
          Importe os registros que deseja recuperar
          e confira as informações antes de utilizá-los.
        </p>

        {legacy.map((item,index)=>(

          <div
            key={item.id||index}
            className="op-legacy-row"
          >

            <div>
              <strong>{item.rotinaNome}</strong>
              <p>{item.clienteNome}</p>
            </div>

            <Button
              secondary
              disabled={store.runs.some(r=>r.legacyId===item.id)}
              onClick={()=>importLegacy(item)}
            >
              {store.runs.some(r=>r.legacyId===item.id)
                ?"Importado"
                :"Importar para conferência"}
            </Button>

          </div>

        ))}

      </section>

    )}

  </>;
}

export function OperationsPage({mode="entry"}){

  const [params,setParams]=useSearchParams();

  const view=mode==="entry"
    ?params.get("view")||"entry"
    :mode;

  const [initial]=useState(()=>{

    try{
      return {data:loadStore(),error:""};
    }catch(error){
      return {
        data:{runs:[],custom:[],models:[]},
        error:error.message
      };
    }
  });

  const [store,setStore]=useState(initial.data);
  const [run,setRun]=useState(null);
  const [selected,setSelected]=useState(null);
  const [localView,setLocalView]=useState(null);
  const [message,setMessage]=useState(null);

  const reduce=useReducedMotion();

  const effectiveView=localView||view;

  useEffect(()=>{

    function sync(event){

      if(event.key===KEY){

        try{
          setStore(loadStore());
        }catch(error){
          setMessage({text:error.message,error:true});
        }
      }
    }

    window.addEventListener("storage",sync);

    return ()=>window.removeEventListener("storage",sync);

  },[]);

  function notify(text,error=false){
    setMessage({text,error});
  }

  function commit(next){

    if(initial.error){
      notify(initial.error,true);
      return false;
    }

    try{

      // Evitar sobrescrever registros de outra aba.

      const current=loadStore();

      if(JSON.stringify(current)!==JSON.stringify(store)){
        setStore(current);
        notify(
          "Os registros mudaram em outra aba. Repita a operação.",
          true
        );
        return false;
      }

      localStorage.setItem(KEY,JSON.stringify(next));
      setStore(next);

      return true;

    }catch(error){

      notify(
        "Não foi possível salvar os dados locais: "+error.message,
        true
      );

      return false;
    }
  }

  function save(run){

    return commit({
      ...store,
      runs:[
        ...store.runs.filter(r=>r.id!==run.id),
        run
      ]
    });
  }

  function openRun(item){

    setRun(structuredClone(item));
    setLocalView("run");
  }

  function choose(doc){

    setSelected(doc);
    setLocalView("studio");
  }

  function switchView(id){

    if(run&&effectiveView==="run"&&run.phase!=="completed"){

      if(!window.confirm(
        "Sair da execução? Alterações não salvas poderão ser perdidas."
      )){
        return;
      }
    }

    setRun(null);
    setMessage(null);
    setLocalView(id);

    if(mode==="entry"){
      setParams(id==="entry"?{}:{view:id});
    }
  }

  if(effectiveView==="entry"){

    return (
      <div className="op-root">
        <Entry/>
      </div>
    );
  }

  return (

    <div className="op-root">

      <div className="op-top">
        <Link to="/checklists">← Central de Processos</Link>

        <span className="op-kicker">
          <Lock size={12}/> CONTROLE LOCAL
        </span>
      </div>

      <nav className="op-navigation" aria-label="Áreas de Processos">

        {links.map(([id,label,Icon])=>(

          <button
            key={id}
            className={effectiveView===id?"active":""}
            onClick={()=>switchView(id)}
          >
            <Icon size={16}/>{label}
          </button>

        ))}

      </nav>

      <div className="op-local-notice">

        Dados e modelos personalizados são locais
        ao perfil deste navegador. Não existe
        sincronização ou segregação por usuário
        nesta versão. Utilize dados fictícios
        durante a homologação.

      </div>

      {initial.error&&(
        <div className="op-message error" role="alert">
          {initial.error}
        </div>
      )}

      {message&&(

        <div
          role={message.error?"alert":"status"}
          className={"op-message "+(message.error?"error":"")}
        >
          {message.text}

          <button onClick={()=>setMessage(null)}>
            Fechar
          </button>
        </div>

      )}

      <AnimatePresence mode="wait" initial={false}>

        <motion.div
          key={effectiveView}
          className="op-workspace"
          initial={reduce?false:{opacity:0,y:8}}
          animate={{opacity:1,y:0}}
          exit={reduce?{}:{opacity:0,y:-5}}
          transition={{duration:.23}}
        >

          {effectiveView==="run"&&(
            <Processes
              store={store}
              run={run}
              setRun={setRun}
              save={save}
              commit={commit}
              notify={notify}
            />
          )}

          {effectiveView==="library"&&(
            <Documents
              store={store}
              choose={choose}
              commit={commit}
              notify={notify}
            />
          )}

          {effectiveView==="studio"&&(
            <Studio
              selected={selected}
              store={store}
              notify={notify}
            />
          )}

          {effectiveView==="knowledge"&&(
            <Knowledge/>
          )}

          {effectiveView==="planner"&&(
            <Planner store={store} openRun={openRun}/>
          )}

          {effectiveView==="history"&&(
            <History
              store={store}
              openRun={openRun}
              commit={commit}
              notify={notify}
            />
          )}

        </motion.div>

      </AnimatePresence>

    </div>

  );
}

export default OperationsPage;