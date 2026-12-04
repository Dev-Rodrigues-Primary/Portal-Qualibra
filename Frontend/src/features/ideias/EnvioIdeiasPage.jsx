import React,{useState} from "react";
import {Link} from "react-router-dom";
import {motion,useReducedMotion} from "motion/react";
import {
  ArrowLeft,ArrowRight,Lightbulb,Zap,
  Boxes,Workflow,Palette,Bug,Sparkles,
  CheckCircle2,Send,Loader2
} from "lucide-react";
import "../ti/technology.css";

const categories=[
  ["Automação",Zap,"Reduzir tarefas repetitivas"],
  ["Nova ferramenta",Boxes,"Criar novos recursos"],
  ["Integração",Workflow,"Conectar sistemas"],
  ["Interface",Palette,"Melhorar a experiência"],
  ["Correção de problema",Bug,"Resolver inconsistências"],
  ["Outro",Sparkles,"Explorar outras possibilidades"]
];

const initial={
  name:"",
  email:"",
  department:"",
  category:"",
  title:"",
  description:""
};

export function EnvioIdeiasPage(){

  const [form,setForm]=useState(initial);
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState("");
  const [receipt,setReceipt]=useState(null);
  const reduce=useReducedMotion();

  function update(key,value){
    setForm(current=>({...current,[key]:value}));
    setError("");
  }

  async function submit(event){

    event.preventDefault();

    if(busy) return;

    setError("");
    setBusy(true);

    try{

      const response=await fetch("/api/technology/ideas",{
        method:"POST",

        headers:{
          "Content-Type":"application/json"
        },

        body:JSON.stringify(form),
        credentials:"omit",
        cache:"no-store",
        signal:AbortSignal.timeout(12000)
      });

      const data=await response.json();

      if(!response.ok || data.success!==true){
        throw new Error(
          data.error || "Não foi possível registrar."
        );
      }

      setReceipt(data.id);
      setForm(initial);

    }catch(error){

      setError(
        error.name==="TimeoutError"
          ? "Resposta não confirmada. Consulte a TI antes de repetir."
          : error.message
      );

    }finally{

      setBusy(false);
    }
  }

  return (
    <div className="tech-root">

      <Link to="/ti" className="tech-back">
        <ArrowLeft size={17}/> Tecnologia & Desenvolvimento
      </Link>

      <motion.header
        className="tech-lab-hero"
        initial={reduce?false:{opacity:0,y:16}}
        animate={{opacity:1,y:0}}
      >
        <div>
          <span className="tech-kicker">
            QUALIBRA / ESPAÇO DE INOVAÇÃO
          </span>

          <h1>Boas ideias<br/>mudam a rotina.</h1>

          <p>
            Você conhece os desafios do seu trabalho.
            Nós podemos transformar sua experiência
            em soluções digitais.
          </p>
        </div>

        <div className="tech-idea-orbit" aria-hidden="true">
          <div className="tech-orbit-ring"/>
          <div className="tech-orbit-ring second"/>
          <Lightbulb size={72} strokeWidth={1.2}/>
          <Sparkles size={24} className="tech-idea-star"/>
        </div>
      </motion.header>

      {receipt ? (

        <motion.section
          className="tech-panel tech-receipt"
          initial={reduce?false:{opacity:0,scale:.97}}
          animate={{opacity:1,scale:1}}
        >
          <CheckCircle2 size={58}/>

          <h2>Ideia registrada.</h2>

          <p>
            Sua contribuição já está disponível
            na central de desenvolvimento.
          </p>

          <code>{receipt}</code>

          <button
            className="tech-primary"
            onClick={()=>setReceipt(null)}
          >
            Enviar outra ideia
          </button>

        </motion.section>

      ) : (

        <div className="tech-lab-grid">

          <form
            className="tech-panel tech-idea-form"
            onSubmit={submit}
          >

            <span className="tech-kicker">01 / CONTEXTO</span>

            <h2>Conte um pouco sobre você.</h2>

            <div className="tech-fields">

              <label>
                Nome (opcional)
                <input
                  maxLength={100}
                  value={form.name}
                  onChange={e=>update("name",e.target.value)}
                  placeholder="Seu nome"
                />
              </label>

              <label>
                E-mail (opcional)
                <input
                  type="email"
                  maxLength={160}
                  value={form.email}
                  onChange={e=>update("email",e.target.value)}
                  placeholder="Para contato sobre sua ideia"
                />
              </label>

            </div>

            <label>
              Departamento
              <select
                required
                value={form.department}
                onChange={e=>update("department",e.target.value)}
              >
                <option value="">Selecione</option>

                {[
                  "Contábil","Fiscal","DP / RH",
                  "Comercial","Financeiro",
                  "Administrativo","Tecnologia","Outro"
                ].map(item=>(
                  <option key={item}>{item}</option>
                ))}

              </select>
            </label>

            <hr/>

            <span className="tech-kicker">
              02 / TIPO DE CONTRIBUIÇÃO
            </span>

            <h2>O que podemos melhorar?</h2>

            <div className="tech-categories">

              {categories.map(([label,Icon,description])=>(

                <motion.button
                  key={label}
                  type="button"
                  aria-pressed={form.category===label}
                  className={
                    "tech-category "+
                    (form.category===label?"selected":"")
                  }
                  whileTap={reduce?{}:{scale:.98}}
                  onClick={()=>update("category",label)}
                >
                  <Icon size={23}/>
                  <strong>{label}</strong>
                  <small>{description}</small>
                </motion.button>

              ))}

            </div>

            <hr/>

            <span className="tech-kicker">
              03 / SUA IDEIA
            </span>

            <h2>Transforme o problema em proposta.</h2>

            <label>
              Título
              <input
                required
                maxLength={160}
                value={form.title}
                onChange={e=>update("title",e.target.value)}
                placeholder="Ex.: Automatizar uma conferência mensal"
              />
            </label>

            <label>
              Descrição
              <textarea
                required
                minLength={10}
                maxLength={8000}
                rows={8}
                value={form.description}
                onChange={e=>update("description",e.target.value)}
                placeholder="Qual é o problema? Como a ferramenta poderia ajudar?"
              />

              <small>
                {form.description.length}/8000 caracteres
              </small>
            </label>

            {error&&(
              <p className="tech-error" role="alert">
                {error}
              </p>
            )}

            <button
              className="tech-primary"
              disabled={busy||!form.category}
              type="submit"
            >
              {busy?<Loader2 className="tech-spin" size={17}/>:<Send size={17}/>}
              {busy?"Registrando...":"Enviar à equipe de desenvolvimento"}
            </button>

          </form>

          <aside className="tech-lab-aside">

            <section className="tech-panel">
              <Lightbulb size={27}/>

              <h3>Da ideia à solução</h3>

              <div className="tech-timeline">

                {[
                  ["01","Contribuição","Você descreve sua necessidade."],
                  ["02","Avaliação","A equipe técnica analisa a proposta."],
                  ["03","Desenvolvimento","As ideias aprovadas podem se tornar ferramentas."]
                ].map(([n,title,body])=>(
                  <div key={n}>
                    <span>{n}</span>
                    <div>
                      <strong>{title}</strong>
                      <p>{body}</p>
                    </div>
                  </div>
                ))}

              </div>
            </section>

            <section className="tech-panel">
              <h3>Um espaço de inovação.</h3>

              <p>
                Não envie senhas, documentos de clientes
                ou informações confidenciais.
                As sugestões ficam disponíveis à equipe
                técnica autorizada.
              </p>

              <Link className="tech-back" to="/estamos-aqui">
                Para denúncias ou apoio, utilize Estamos Aqui
                <ArrowRight size={15}/>
              </Link>

            </section>

          </aside>

        </div>

      )}

    </div>
  );
}

export default EnvioIdeiasPage;