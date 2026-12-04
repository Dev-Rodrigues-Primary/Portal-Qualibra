import React,{
  useState,useEffect,useRef,useMemo
} from "react";

import {Link,useSearchParams} from "react-router-dom";
import {motion,AnimatePresence,useReducedMotion}
  from "motion/react";
import {gsap} from "gsap";
import {useAutoAnimate}
  from "@formkit/auto-animate/react";

import {
  ArrowLeft,ArrowRight,ArrowUpRight,
  Landmark,Monitor,Search,Star,
  ExternalLink,Plus,X,Pencil,Trash2,
  ShieldCheck,Lock,Globe,Building2,
  Layers,FileCheck,Briefcase,
  LayoutGrid,Link2,AlertTriangle
} from "lucide-react";

import {SistemasScene} from "./SistemasScene";
import "./sistemas-experience.css";

// Catalogo preservado diretamente do arquivo existente.

const SISTEMAS_GOVERNAMENTAIS = [
  {
    id: 'ecac',
    nome: 'Portal e-CAC (Receita Federal)',
    categoria: 'Fiscal',
    esfera: 'Federal',
    dominio: 'cav.receita.fazenda.gov.br',
    url: 'https://cav.receita.fazenda.gov.br/',
    desc: 'Centro Virtual de Atendimento da RFB. Acesso a DCTFWeb, parcelamentos, malha fiscal, SPED e procurações.',
    autenticacao: 'Certificado Digital / Gov.br Ouro',
    authTipo: 'certificado'
  },
  {
    id: 'simples',
    nome: 'Portal do Simples Nacional',
    categoria: 'Fiscal',
    esfera: 'Federal',
    dominio: 'receita.fazenda.gov.br/simples',
    url: 'https://www8.receita.fazenda.gov.br/SimplesNacional/',
    desc: 'Apuração do PGDAS-D, DEFIS anual, pedidos de enquadramento, parcelamentos especiais e consulta de optantes.',
    autenticacao: 'Código de Acesso / Certificado',
    authTipo: 'misto'
  },
  {
    id: 'esocial',
    nome: 'eSocial Web Geral (MTE / RFB)',
    categoria: 'DP',
    esfera: 'Trabalhista',
    dominio: 'login.esocial.gov.br',
    url: 'https://login.esocial.gov.br/',
    desc: 'Gestão oficial de trabalhadores, transmissão de eventos de admissão (S-2200), desligamento (S-2299) e fechamento (S-1299).',
    autenticacao: 'Certificado Digital / Gov.br Ouro',
    authTipo: 'certificado'
  },
  {
    id: 'fgts-digital',
    nome: 'Portal do FGTS Digital',
    categoria: 'DP',
    esfera: 'Trabalhista',
    dominio: 'fgtsdigital.sistema.gov.br',
    url: 'https://fgtsdigital.sistema.gov.br/',
    desc: 'Nova plataforma integrada de apuração e emissão da guia do FGTS mensal e rescisório com recolhimento 100% via Pix.',
    autenticacao: 'Gov.br Prata ou Ouro / e-CNPJ',
    authTipo: 'certificado'
  },
  {
    id: 'sintegra-ccc',
    nome: 'Sintegra / CCC (Cadastro de Contribuintes)',
    categoria: 'Fiscal',
    esfera: 'Estadual',
    dominio: 'dfe-portal.svrs.rs.gov.br/Nfe/Ccc',
    url: 'https://dfe-portal.svrs.rs.gov.br/Nfe/Ccc',
    desc: 'Consulta Centralizada de Inscrições Estaduais de todos os estados do Brasil para validação de clientes e fornecedores.',
    autenticacao: 'Consulta Pública Livre',
    authTipo: 'livre'
  },
  {
    id: 'sefaz-sp',
    nome: 'SEFAZ-SP / Posto Fiscal Eletrônico',
    categoria: 'Fiscal',
    esfera: 'Estadual',
    dominio: 'pfe.fazenda.sp.gov.br',
    url: 'https://www.pfe.fazenda.sp.gov.br/',
    desc: 'Domicílio Eletrônico do Contribuinte (DEC), emissão de DARE de ICMS, consulta de GIAs e conformidade fiscal do Estado de SP.',
    autenticacao: 'Certificado Digital e-CNPJ',
    authTipo: 'certificado'
  },
  {
    id: 'redesim',
    nome: 'REDESIM / Coletor Nacional da RFB',
    categoria: 'Societário',
    esfera: 'Federal',
    dominio: 'gov.br/empresas-e-negocios',
    url: 'https://www.gov.br/empresas-e-negocios/pt-br/redesim',
    desc: 'Abertura, alteração e baixa de empresas. Emissão de DBE, viabilidade locacional e integração com Juntas Comerciais.',
    autenticacao: 'Conta Gov.br / Certificado',
    authTipo: 'misto'
  },
  {
    id: 'jucesp',
    nome: 'JUCESP / VRE Redesim (São Paulo)',
    categoria: 'Societário',
    esfera: 'Estadual',
    dominio: 'vreredesim.sp.gov.br',
    url: 'https://vreredesim.sp.gov.br/',
    desc: 'Registro público mercantil de São Paulo. Processos do VRE Digital, certidões simplificadas e arquivamento de contratos.',
    autenticacao: 'Certificado Digital / Gov.br',
    authTipo: 'certificado'
  },
  {
    id: 'nfse-nacional',
    nome: 'Portal Nacional da NFS-e (Emissor)',
    categoria: 'Fiscal',
    esfera: 'Municipal',
    dominio: 'nfse.gov.br/EmissorNacional',
    url: 'https://www.nfse.gov.br/EmissorNacional/',
    desc: 'Emissão e consulta unificada de Notas Fiscais de Serviços Eletrônicas padrão nacional (MEI e adesão de municípios).',
    autenticacao: 'Certificado Digital / Senha Web',
    authTipo: 'misto'
  },
  {
    id: 'cnd-receita',
    nome: 'Certidão Negativa Conjunta (RFB / PGFN)',
    categoria: 'Certidões',
    esfera: 'Federal',
    dominio: 'receita.fazenda.gov.br/certidoes',
    url: 'https://solucoes.receita.fazenda.gov.br/Servicos/certidaointernet/PJ/Emitir',
    desc: 'Emissão e validação da CND de débitos relativos a tributos federais e à Dívida Ativa da União.',
    autenticacao: 'Consulta Pública Livre por CNPJ',
    authTipo: 'livre'
  },
  {
    id: 'crf-caixa',
    nome: 'Consulta de Regularidade FGTS (CRF)',
    categoria: 'Certidões',
    esfera: 'Trabalhista',
    dominio: 'consulta-crf.caixa.gov.br',
    url: 'https://consulta-crf.caixa.gov.br/consultacrf/pages/consultaEmpregador.jsf',
    desc: 'Emissão imediata do Certificado de Regularidade do FGTS emitido pela Caixa Econômica Federal.',
    autenticacao: 'Consulta Pública Livre por CNPJ',
    authTipo: 'livre'
  },
  {
    id: 'govbr-empresas',
    nome: 'Portal Gov.br Empresas',
    categoria: 'Societário',
    esfera: 'Governo',
    dominio: 'empresas.gov.br',
    url: 'https://empresas.gov.br/',
    desc: 'Painel centralizador de serviços públicos unificados para pessoas jurídicas e empresários individuais.',
    autenticacao: 'Gov.br Ouro (Representante Legal)',
    authTipo: 'certificado'
  }
];

const STORE="qualibra-access-workspace-v1";

const categories=[
  ["Todos","Todos os portais"],
  ["Fiscal","Fiscal & Tributário"],
  ["DP","Departamento Pessoal"],
  ["Societário","Societário"],
  ["Certidões","Certidões"]
];

const normalize=value=>String(value??"")
  .normalize("NFD")
  .replace(/[\u0300-\u036f]/g,"")
  .toLowerCase()
  .trim();

function validUrl(value){

  try{

    const url=new URL(value);

    if(
      !["https:","http:"].includes(url.protocol) ||
      !url.hostname ||
      url.username ||
      url.password
    ){
      return null;
    }

    return url;

  }catch{
    return null;
  }
}

function customUrl(value){

  const url=validUrl(value);

  // Evitar armazenar tokens e parametros de sessao.

  if(!url || url.search || url.hash){
    return null;
  }

  return url;
}

function loadWorkspace(){

  try{

    const parsed=JSON.parse(
      localStorage.getItem(STORE)||"{}"
    );

    const favorites=Array.isArray(parsed.favorites)
      ? [...new Set(
        parsed.favorites.filter(id=>
          typeof id==="string" &&
          SISTEMAS_GOVERNAMENTAIS.some(s=>s.id===id)
        )
      )]
      : [];

    const custom=Array.isArray(parsed.custom)
      ? parsed.custom.filter(item=>
        item &&
        typeof item.id==="string" &&
        typeof item.name==="string" &&
        item.name.length<=80 &&
        typeof item.description==="string" &&
        item.description.length<=180 &&
        customUrl(item.url)
      ).slice(0,100)
      : [];

    return {favorites,custom};

  }catch{

    return {
      favorites:[],
      custom:[]
    };
  }
}

function categoryIcon(category){

  switch(category){
    case "Fiscal": return Landmark;
    case "DP": return Briefcase;
    case "Societário": return Building2;
    case "Certidões": return FileCheck;
    default: return Globe;
  }
}

function matches(item,query){

  const term=normalize(query);

  if(!term) return true;

  return normalize([
    item.nome,
    item.name,
    item.desc,
    item.description,
    item.categoria,
    item.esfera,
    item.autenticacao,
    item.dominio,
    item.url
  ].filter(Boolean).join(" ")).includes(term);
}

function Entry(){

  const scope=useRef();
  const reduce=useReducedMotion();

  useEffect(()=>{

    if(reduce) return;

    const context=gsap.context(()=>{

      gsap.from(".sx-reveal",{
        opacity:0,
        y:24,
        duration:.85,
        stagger:.12,
        ease:"power3.out"
      });

    },scope);

    return ()=>context.revert();

  },[reduce]);

  return (

    <div
      className="sx-root sx-entry"
      ref={scope}
    >

      <div className="sx-top sx-reveal">

        <Link to="/" className="sx-back">
          <ArrowLeft size={17}/> Portal Qualibra
        </Link>

        <span className="sx-kicker">
          <span className="sx-dot"/>
          ÁREA DE TRABALHO / ACCESS
        </span>

      </div>

      <div className="sx-grid-decoration"/>

      <SistemasScene/>

      <div className="sx-heading">

        <span className="sx-kicker sx-reveal">
          QUALIBRA / CENTRAL DE SISTEMAS
        </span>

        <h1 className="sx-reveal">
          Seu trabalho.<br/>
          <em>Seus sistemas.</em>
        </h1>

        <p className="sx-reveal">
          Acesse os portais da sua rotina e
          organize suas ferramentas em uma
          estação de trabalho personalizada.
        </p>

      </div>

      <div className="sx-paths sx-reveal">

        <Link
          to="/sistemas?view=official"
          className="sx-path sx-path-official"
        >

          <span className="sx-kicker">
            01 / GOVERNMENT ACCESS
          </span>

          <div className="sx-path-icon">
            <Landmark size={34} strokeWidth={1.5}/>
          </div>

          <h2>Portais oficiais</h2>

          <p>
            Diretório de acessos governamentais
            organizado por área de atuação.
          </p>

          <span className="sx-path-action">
            Explorar diretório
            <ArrowUpRight size={21}/>
          </span>

        </Link>

        <Link
          to="/sistemas?view=workspace"
          className="sx-path sx-path-workspace"
        >

          <span className="sx-kicker">
            02 / PERSONAL ÁREA DE TRABALHO
          </span>

          <div className="sx-path-icon">
            <Monitor size={34} strokeWidth={1.5}/>
          </div>

          <h2>Meus sistemas</h2>

          <p>
            Favoritos, atalhos corporativos
            e ferramentas que fazem parte
            do seu dia a dia.
          </p>

          <span className="sx-path-action">
            Abrir estação de trabalho
            <ArrowUpRight size={21}/>
          </span>

        </Link>

      </div>

      <footer className="sx-entry-footer">
        <Layers size={15}/>
        Produtividade digital · Grupo Qualibra
      </footer>

    </div>

  );
}

function Top({children}){

  return (

    <div className="sx-top">

      <Link to="/sistemas" className="sx-back">
        <ArrowLeft size={17}/> Central de Sistemas
      </Link>

      {children}

    </div>

  );
}

function Hero({kind,title,description}){

  return (

    <header className="sx-hero">

      <div>

        <span className="sx-kicker">
          QUALIBRA / {kind==="official"
            ?"GOVERNMENT ACCESS"
            :"MY ÁREA DE TRABALHO"}
        </span>

        <h1>{title}</h1>

        <p>{description}</p>

      </div>

      <div className="sx-hero-art" aria-hidden="true">

        <div className="sx-art-ring"/>
        <div className="sx-art-ring second"/>

        {kind==="official"
          ? <Landmark size={60} strokeWidth={1.1}/>
          : <Monitor size={60} strokeWidth={1.1}/>}

      </div>

    </header>

  );
}

function SearchBox({value,onChange,placeholder}){

  return (

    <div className="sx-search">

      <Search size={20}/>

      <input
        type="search"
        value={value}
        aria-label={placeholder}
        placeholder={placeholder}
        onChange={e=>onChange(e.target.value)}
      />

      {value&&(
        <button
          type="button"
          onClick={()=>onChange("")}
          aria-label="Limpar busca"
        >
          <X size={17}/>
        </button>
      )}

    </div>

  );
}

function SystemCard({system,favorite,onFavorite}){

  const Icon=categoryIcon(system.categoria);
  const url=validUrl(system.url);

  return (

    <article className="sx-card">

      <div className="sx-card-top">

        <div className="sx-system-icon">
          <Icon size={24} strokeWidth={1.7}/>
        </div>

        <button
          type="button"
          className={"sx-favorite "+(favorite?"selected":"")}
          aria-label={
            favorite
              ?"Remover "+system.nome+" dos favoritos"
              :"Adicionar "+system.nome+" aos favoritos"
          }
          aria-pressed={favorite}
          onClick={()=>onFavorite(system.id)}
        >
          <Star
            size={20}
            fill={favorite?"currentColor":"none"}
          />
        </button>

      </div>

      <div className="sx-card-tags">
        <span>{system.categoria}</span>
        <span>{system.esfera}</span>
      </div>

      <h3>{system.nome}</h3>

      <p>{system.desc}</p>

      <div className="sx-auth-info">

        {system.authTipo==="livre"
          ? <Globe size={15}/>
          : <Lock size={15}/>}

        <div>
          <small>Autenticação cadastrada</small>
          <strong>{system.autenticacao}</strong>
        </div>

      </div>

      <div className="sx-card-bottom">

        <span className="sx-domain">
          <Globe size={13}/>
          {url?.hostname||"Endereço inválido"}
        </span>

        {url ? (

          <a
            className="sx-open"
            href={url.href}
            target="_blank"
            rel="noopener noreferrer"
          >
            Acessar portal
            <ExternalLink size={15}/>
          </a>

        ) : (

          <span className="sx-muted">
            Acesso indisponível
          </span>

        )}

      </div>

    </article>

  );
}

function Official({favorites,toggleFavorite}){

  const [query,setQuery]=useState("");
  const [category,setCategory]=useState("Todos");
  const [onlyFavorites,setOnlyFavorites]=useState(false);
  const [parent]=useAutoAnimate({duration:220});

  const availableCategories=useMemo(()=>{

    const list=[...categories];

    for(const item of SISTEMAS_GOVERNAMENTAIS){

      if(!list.some(([id])=>id===item.categoria)){
        list.push([item.categoria,item.categoria]);
      }
    }

    return list;

  },[]);

  const filtered=useMemo(()=>{

    return SISTEMAS_GOVERNAMENTAIS.filter(item=>

      (category==="Todos"||item.categoria===category) &&
      (!onlyFavorites||favorites.includes(item.id)) &&
      matches(item,query)

    );

  },[query,category,onlyFavorites,favorites]);

  return (

    <div className="sx-root">

      <Top>
        <Link
          to="/sistemas?view=workspace"
          className="sx-secondary"
        >
          <Star size={16}/> Meus sistemas
        </Link>
      </Top>

      <Hero
        kind="official"
        title="Diretório governamental."
        description="Acesse os portais cadastrados pela Qualibra, com filtros por departamento e identificação do endereço de destino."
      />

      <div className="sx-security">

        <ShieldCheck size={23}/>

        <div>

          <strong>Confira o endereço antes de acessar.</strong>

          <p>
            Os links são provenientes do catálogo
            existente. Não há verificação automática
            de disponibilidade ou certificação
            de segurança em tempo real.
          </p>

        </div>

      </div>

      <section className="sx-control">

        <SearchBox
          value={query}
          onChange={setQuery}
          placeholder="Buscar por sistema, sigla ou serviço..."
        />

        <div className="sx-filter-row">

          <div className="sx-filters">

            {availableCategories.map(([id,label])=>(

              <button
                key={id}
                type="button"
                aria-pressed={category===id}
                className={category===id?"active":""}
                onClick={()=>setCategory(id)}
              >
                {label}
              </button>

            ))}

          </div>

          <button
            type="button"
            className={
              "sx-secondary "+
              (onlyFavorites?"active":"")
            }
            aria-pressed={onlyFavorites}
            onClick={()=>setOnlyFavorites(value=>!value)}
          >

            <Star
              size={16}
              fill={onlyFavorites?"currentColor":"none"}
            />

            Favoritos

          </button>

        </div>

      </section>

      <div className="sx-result-header">

        <div>
          <span className="sx-kicker">
            SYSTEM DIRECTORY
          </span>
          <h2>Portais disponíveis</h2>
        </div>

        <span className="sx-muted">
          {filtered.length} resultado(s)
        </span>

      </div>

      <div className="sx-catalog" ref={parent}>

        {filtered.map(system=>(

          <SystemCard
            key={system.id}
            system={system}
            favorite={favorites.includes(system.id)}
            onFavorite={toggleFavorite}
          />

        ))}

      </div>

      {!filtered.length&&(

        <div className="sx-empty">

          <Search size={34}/>

          <h3>Nenhum portal encontrado.</h3>

          <button
            className="sx-secondary"
            onClick={()=>{
              setQuery("");
              setCategory("Todos");
              setOnlyFavorites(false);
            }}
          >
            Limpar filtros
          </button>

        </div>

      )}

    </div>

  );
}

const emptyShortcut={
  name:"",
  url:"",
  description:""
};

function Workspace({
  data,saveCustom,removeCustom,toggleFavorite
}){

  const [query,setQuery]=useState("");
  const [editing,setEditing]=useState(null);
  const [form,setForm]=useState(emptyShortcut);
  const [open,setOpen]=useState(false);
  const [error,setError]=useState("");
  const [customParent]=useAutoAnimate({duration:220});
  const [favoritesParent]=useAutoAnimate({duration:220});
  const reduce=useReducedMotion();

  const favoriteSystems=SISTEMAS_GOVERNAMENTAIS
    .filter(item=>
      data.favorites.includes(item.id) &&
      matches(item,query)
    );

  const customSystems=data.custom.filter(item=>
    matches(item,query)
  );

  function begin(item=null){

    setEditing(item?.id??null);

    setForm(item?{
      name:item.name,
      url:item.url,
      description:item.description
    }:emptyShortcut);

    setError("");
    setOpen(true);
  }

  function close(){

    setOpen(false);
    setEditing(null);
    setError("");
    setForm(emptyShortcut);
  }

  function update(key,value){

    setForm(previous=>({
      ...previous,[key]:value
    }));

    setError("");
  }

  function submit(event){

    event.preventDefault();

    const name=form.name.trim();
    const url=customUrl(form.url.trim());

    if(!name||name.length>80){

      setError("Informe um nome válido.");
      return;
    }

    if(!url){

      setError(
        "Informe um endereço HTTP ou HTTPS completo, "+
        "sem credenciais, parâmetros ou tokens."
      );

      return;
    }

    if(!editing&&data.custom.length>=100){

      setError("Limite local de 100 atalhos atingido.");
      return;
    }

    const id=editing||
      globalThis.crypto?.randomUUID?.()||
      Date.now().toString(36)+"-"+Math.random().toString(36).slice(2);

    const saved=saveCustom({
      id,
      name,
      url:url.href,
      description:form.description.trim()
    });

    if(saved){
      close();
    }else{
      setError("Não foi possível salvar neste navegador.");
    }
  }

  return (

    <div className="sx-root">

      <Top>

        <Link
          to="/sistemas?view=official"
          className="sx-secondary"
        >
          <Landmark size={16}/> Portais oficiais
        </Link>

      </Top>

      <Hero
        kind="workspace"
        title="Sua estação de trabalho."
        description="Reúna os sistemas que você utiliza diariamente e personalize seu ambiente de acesso."
      />

      <div className="sx-workspace-notice">

        <Monitor size={22}/>

        <div>

          <strong>Seu perfil de navegador.</strong>

          <p>
            Atalhos e favoritos ficam armazenados
            neste navegador. Não há sincronização
            entre computadores.
            Em computadores compartilhados,
            outras pessoas com acesso ao mesmo
            perfil também poderão visualizá-los.
          </p>

        </div>

      </div>

      <section className="sx-control sx-workspace-controls">

        <SearchBox
          value={query}
          onChange={setQuery}
          placeholder="Buscar nos meus sistemas..."
        />

        <button
          type="button"
          className="sx-primary"
          onClick={()=>begin()}
        >
          <Plus size={18}/> Adicionar sistema
        </button>

      </section>

      <AnimatePresence>

        {open&&(

          <motion.form
            className="sx-editor"
            onSubmit={submit}
            initial={reduce?false:{opacity:0,y:-8}}
            animate={{opacity:1,y:0}}
            exit={reduce?{}:{opacity:0,y:-8}}
          >

            <div className="sx-result-header">

              <div>

                <span className="sx-kicker">
                  ÁREA DE TRABALHO / CONFIGURATION
                </span>

                <h2>
                  {editing?"Editar sistema":"Novo atalho"}
                </h2>

              </div>

              <button
                type="button"
                className="sx-secondary"
                onClick={close}
                aria-label="Fechar"
              >
                <X size={18}/>
              </button>

            </div>

            <div className="sx-editor-fields">

              <label>
                Nome do sistema
                <input
                  required
                  maxLength={80}
                  value={form.name}
                  onChange={e=>update("name",e.target.value)}
                  placeholder="Ex.: IOB, sistema de folha"
                />
              </label>

              <label>
                Endereço de acesso
                <input
                  required
                  type="url"
                  maxLength={1000}
                  value={form.url}
                  onChange={e=>update("url",e.target.value)}
                  placeholder="https://..."
                />
              </label>

            </div>

            <label>
              Descrição (opcional)
              <input
                maxLength={180}
                value={form.description}
                onChange={e=>update("description",e.target.value)}
                placeholder="Finalidade do sistema"
              />
            </label>

            <p className="sx-muted">
              Não inclua senhas, chaves de acesso
              ou endereços que contenham tokens.
              Cadastre somente links conhecidos.
            </p>

            {error&&(
              <p className="sx-error" role="alert">
                {error}
              </p>
            )}

            <div className="sx-editor-actions">

              <button
                type="button"
                className="sx-secondary"
                onClick={close}
              >
                Cancelar
              </button>

              <button
                className="sx-primary"
                type="submit"
              >
                Salvar sistema
                <ArrowRight size={17}/>
              </button>

            </div>

          </motion.form>

        )}

      </AnimatePresence>

      <div className="sx-result-header">

        <div>
          <span className="sx-kicker">
            PERSONAL APPLICATIONS
          </span>
          <h2>Sistemas cadastrados</h2>
        </div>

        <span className="sx-muted">
          {customSystems.length} atalho(s)
        </span>

      </div>

      <div className="sx-catalog" ref={customParent}>

        {customSystems.map(item=>(

          <article
            className="sx-card sx-custom-card"
            key={item.id}
          >

            <div className="sx-card-top">

              <div className="sx-system-icon">
                <Monitor size={25}/>
              </div>

              <div className="sx-custom-actions">

                <button
                  type="button"
                  onClick={()=>begin(item)}
                  aria-label={"Editar "+item.name}
                >
                  <Pencil size={16}/>
                </button>

                <button
                  type="button"
                  onClick={()=>{

                    if(window.confirm(
                      "Remover o atalho "+item.name+"?"
                    )){
                      removeCustom(item.id);
                    }

                  }}
                  aria-label={"Excluir "+item.name}
                >
                  <Trash2 size={16}/>
                </button>

              </div>

            </div>

            <h3>{item.name}</h3>

            <p>
              {item.description||"Atalho personalizado"}
            </p>

            <div className="sx-card-bottom">

              <span className="sx-domain">
                <Link2 size={14}/>
                {new URL(item.url).hostname}
              </span>

              {item.url.startsWith("http:")&&(
                <span className="sx-http-warning">
                  <AlertTriangle size={14}/>
                  HTTP sem criptografia
                </span>
              )}

              <a
                className="sx-open"
                href={item.url}
                target="_blank"
                rel="noopener noreferrer"
              >
                Abrir sistema
                <ArrowUpRight size={17}/>
              </a>

            </div>

          </article>

        ))}

      </div>

      {!customSystems.length&&(

        <div className="sx-empty">

          <LayoutGrid size={34}/>

          <h3>
            {query
              ?"Nenhum atalho correspondente."
              :"Sua estação começa aqui."}
          </h3>

          <p>
            Adicione os endereços dos softwares
            que você utiliza no trabalho.
          </p>

          <button
            type="button"
            className="sx-secondary"
            onClick={()=>begin()}
          >
            <Plus size={17}/> Adicionar sistema
          </button>

        </div>

      )}

      <div className="sx-result-header">

        <div>
          <span className="sx-kicker">ACESSO RÁPIDO</span>
          <h2>Portais favoritos</h2>
        </div>

        <span className="sx-muted">
          {favoriteSystems.length} favorito(s)
        </span>

      </div>

      <div className="sx-catalog" ref={favoritesParent}>

        {favoriteSystems.map(system=>(

          <SystemCard
            key={system.id}
            system={system}
            favorite={true}
            onFavorite={toggleFavorite}
          />

        ))}

      </div>

      {!favoriteSystems.length&&(

        <div className="sx-empty">

          <Star size={33}/>

          <h3>
            {query
              ?"Nenhum favorito correspondente."
              :"Seus portais mais utilizados."}
          </h3>

          <p>
            Marque a estrela dos portais
            que deseja manter por perto.
          </p>

          <Link
            className="sx-secondary"
            to="/sistemas?view=official"
          >
            Explorar portais
            <ArrowRight size={16}/>
          </Link>

        </div>

      )}

    </div>

  );
}

export function SistemasPage(){

  const [params]=useSearchParams();
  const view=params.get("view")||"entry";

  const [workspace,setWorkspace]=useState(loadWorkspace);
  const [storageError,setStorageError]=useState("");
  const reduce=useReducedMotion();

  useEffect(()=>{

    function sync(event){

      if(event.key===STORE){
        setWorkspace(loadWorkspace());
      }
    }

    window.addEventListener("storage",sync);

    return ()=>window.removeEventListener("storage",sync);

  },[]);

  function persist(next){

    try{

      localStorage.setItem(
        STORE,
        JSON.stringify(next)
      );

      setWorkspace(next);
      setStorageError("");

      return true;

    }catch{

      setStorageError(
        "O navegador não permitiu salvar suas preferências."
      );

      return false;
    }
  }

  function toggleFavorite(id){

    const favorites=workspace.favorites.includes(id)

      ? workspace.favorites.filter(item=>item!==id)
      : [...workspace.favorites,id];

    return persist({...workspace,favorites});
  }

  function saveCustom(item){

    const exists=workspace.custom.some(
      current=>current.id===item.id
    );

    if(!exists&&workspace.custom.length>=100){
      return false;
    }

    const custom=exists

      ? workspace.custom.map(current=>
        current.id===item.id?item:current
      )

      : [...workspace.custom,item];

    return persist({...workspace,custom});
  }

  function removeCustom(id){

    return persist({
      ...workspace,

      custom:workspace.custom.filter(
        item=>item.id!==id
      )
    });
  }

  return (

    <>

      {storageError&&(

        <div
          className="sx-root"
          role="alert"
        >
          <p className="sx-error">{storageError}</p>
        </div>

      )}

      <AnimatePresence mode="wait" initial={false}>

        <motion.div
          key={view}
          initial={reduce?false:{opacity:0,y:9}}
          animate={{opacity:1,y:0}}
          exit={reduce?{}:{opacity:0,y:-7}}
          transition={{duration:.22}}
        >

          {view==="official"

            ? <Official
                favorites={workspace.favorites}
                toggleFavorite={toggleFavorite}
              />

            : view==="workspace"

              ? <Workspace
                  data={workspace}
                  saveCustom={saveCustom}
                  removeCustom={removeCustom}
                  toggleFavorite={toggleFavorite}
                />

              : <Entry/>

          }

        </motion.div>

      </AnimatePresence>

    </>

  );
}

export default SistemasPage;