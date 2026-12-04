import React, {
  useState,
  useEffect,
  useRef,
  useCallback,
  lazy,
  Suspense
} from "react";

import { Link } from "react-router-dom";

import {
  motion,
  MotionConfig,
  AnimatePresence,
  useReducedMotion
} from "motion/react";

import {
  QueryClient,
  QueryClientProvider,
  useQuery,
  useMutation,
  useQueryClient
} from "@tanstack/react-query";

import { useAutoAnimate } from "@formkit/auto-animate/react";
import { Command } from "cmdk";
import { Drawer } from "vaul";
import { Toaster, toast } from "sonner";

import {
  LayoutDashboard,
  ArrowLeftRight,
  Receipt,
  CalendarDays,
  Users,
  Calculator,
  Settings,
  ArrowLeft,
  ChevronRight,
  Search,
  Menu,
  Wallet,
  Moon,
  Sun,
  LogOut,
  RefreshCw,
  ShieldCheck,
  Clock3,
  ArrowUpRight
} from "lucide-react";

import "./qualifynance.css";

const FinanceScene = lazy(
  () => import("./FinanceScene")
);

const pages = [
  {
    id:"overview",
    label:"Visão geral",
    description:"Indicadores e inteligência financeira",
    Icon:LayoutDashboard
  },
  {
    id:"ledger",
    label:"Fluxo de caixa",
    description:"Entradas, saídas e movimentações",
    Icon:ArrowLeftRight
  },
  {
    id:"billing",
    label:"Cobranças e boletos",
    description:"Carteira e títulos financeiros",
    Icon:Receipt
  },
  {
    id:"agenda",
    label:"Agenda financeira",
    description:"Vencimentos, repasses e tarefas",
    Icon:CalendarDays
  },
  {
    id:"clients",
    label:"Clientes e contratos",
    description:"Relacionamento e mensalidades",
    Icon:Users
  },
  {
    id:"price",
    label:"Price e orçamentos",
    description:"Precificação e propostas",
    Icon:Calculator
  },
  {
    id:"settings",
    label:"Configurações",
    description:"Parâmetros financeiros",
    Icon:Settings
  }
];

const initialFrame = {
  ready:false,
  page:"overview",
  theme:"light",
  mode:"",
  dialog:false
};

async function auth(path,method="GET",body) {
  const response = await fetch(
    "/api/finance/auth/" + path,
    {
      method,
      credentials:"same-origin",
      cache:"no-store",
      headers:{"Content-Type":"application/json"},
      ...(body ? {body:JSON.stringify(body)} : {})
    }
  );

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw Object.assign(
      new Error(
        data.error || "Serviço financeiro indisponível."
      ),
      {status:response.status}
    );
  }

  return data;
}

class SceneBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = {failed:false};
  }

  static getDerivedStateFromError() {
    return {failed:true};
  }

  render() {
    return this.state.failed
      ? null
      : this.props.children;
  }
}

function LoginScreen({onLogin,busy,error}) {
  const [email,setEmail] = useState("");
  const [password,setPassword] = useState("");
  const reduce = useReducedMotion();

  return (
    <div className="qfp-login-screen">
      <div className="qfp-login-decoration">
        <div className="qfp-login-grid" />
        <div className="qfp-login-aurora" />

        <motion.div
          className="qfp-login-intro"
          initial={{opacity:0,y:20}}
          animate={{opacity:1,y:0}}
          transition={{duration:0.7}}
        >
          <div className="qfp-login-eyebrow">
            QUALIBRA / FINANCIAL ÁREA DE TRABALHO
          </div>

          <h1>
            Inteligência<br />
            <span>financeira.</span>
          </h1>

          <p>
            Uma operação conectada,
            organizada e precisa.
          </p>
        </motion.div>

        <div className="qfp-scene" aria-hidden="true">
          <div className="qfp-scene-fallback" />

          {!reduce && (
            <SceneBoundary>
              <Suspense fallback={null}>
                <FinanceScene />
              </Suspense>
            </SceneBoundary>
          )}
        </div>

        <div className="qfp-login-index">
          <span>01 — FINANCE</span>
          <span>GRUPO QUALIBRA</span>
        </div>
      </div>

      <div className="qfp-login-content">
        <motion.form
          className="qfp-login-card"
          initial={{opacity:0,y:24,scale:0.98}}
          animate={{opacity:1,y:0,scale:1}}
          transition={{
            type:"spring",
            stiffness:120,
            damping:22
          }}
          onSubmit={e => {
            e.preventDefault();
            onLogin({email,password});
          }}
        >
          <motion.img
            className="qfp-login-logo"
            src="/logo.png"
            alt="Grupo Qualibra"
            initial={{opacity:0,rotateY:-180}}
            animate={{opacity:1,rotateY:0}}
            transition={{duration:0.8}}
          />

          <div className="qfp-eyebrow">
            AMBIENTE FINANCEIRO
          </div>

          <h2>QualiFynance</h2>

          <p>Acesse sua carteira de trabalho.</p>

          <label>
            E-mail
            <input
              type="email"
              autoComplete="username"
              required
              value={email}
              onChange={e=>setEmail(e.target.value)}
              placeholder="Seu e-mail"
            />
          </label>

          <label>
            Senha
            <input
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={e=>setPassword(e.target.value)}
              placeholder="Sua senha"
            />
          </label>

          {error && (
            <div className="qfp-login-error" role="alert">
              {error}
            </div>
          )}

          <motion.button
            type="submit"
            className="qfp-login-submit"
            disabled={busy}
            whileHover={busy ? {} : {y:-2}}
            whileTap={busy ? {} : {scale:0.98}}
          >
            {busy ? "Autenticando..." : "Acessar QualiFynance"}
            <ArrowUpRight size={17} />
          </motion.button>

          <small>
            <ShieldCheck size={15} />
            Ambiente de acesso restrito
          </small>

          <Link to="/" className="qfp-return">
            <ArrowLeft size={15} />
            Voltar ao Portal Qualibra
          </Link>
        </motion.form>
      </div>
    </div>
  );
}

function Navigation({
  active,
  navigate,
  recent,
  ready,
  mobile=false
}) {
  const [recentRef] = useAutoAnimate({
    duration:190
  });

  function renderItem(item) {
    const Icon = item.Icon;
    const selected = active === item.id;

    return (
      <motion.button
        type="button"
        key={item.id}
        disabled={!ready}
        className={"qfp-nav-item " + (selected ? "active" : "")}
        aria-current={selected ? "page" : undefined}
        onClick={()=>navigate(item.id)}
        whileTap={{scale:0.98}}
      >
        {selected && !mobile && (
          <motion.span
            className="qfp-nav-selection"
            layoutId="qualifynance-active-nav"
            transition={{
              type:"spring",
              stiffness:400,
              damping:34
            }}
          />
        )}

        <Icon size={18} strokeWidth={1.8} />
        <span>{item.label}</span>

        {selected && <ChevronRight size={13} />}
      </motion.button>
    );
  }

  return (
    <nav
      className="qfp-navigation"
      aria-label="Navegação financeira"
    >
      <div className="qfp-nav-label">FINANCEIRO</div>

      {pages.slice(0,4).map(renderItem)}

      <div className="qfp-nav-label qfp-nav-space">
        GESTÃO
      </div>

      {pages.slice(4).map(renderItem)}

      <div className="qfp-nav-label qfp-nav-space">
        ACESSOS RECENTES
      </div>

      <div ref={recentRef} className="qfp-recents">
        {recent.map(id => {
          const item = pages.find(p=>p.id===id);

          if (!item) return null;

          return (
            <button
              type="button"
              key={id}
              disabled={!ready}
              onClick={()=>navigate(id)}
            >
              <Clock3 size={13} />
              {item.label}
            </button>
          );
        })}

        {!recent.length && (
          <small>Seus acessos aparecerão aqui.</small>
        )}
      </div>
    </nav>
  );
}

function Workspace() {
  const queryClient = useQueryClient();
  const frameRef = useRef(null);

  const [frame,setFrame] = useState(initialFrame);
  const [recent,setRecent] = useState([]);
  const [palette,setPalette] = useState(false);
  const [drawer,setDrawer] = useState(false);
  const [frameKey,setFrameKey] = useState(0);
  const [authError,setAuthError] = useState("");

  const session = useQuery({
    queryKey:["qf-session"],
    queryFn:async () => {
      try {
        return await auth("session");
      } catch(error) {
        if(error.status===401) return null;
        throw error;
      }
    },
    retry:false,
    staleTime:30000,
    refetchOnWindowFocus:false
  });

  const user = session.data?.user;

  const login = useMutation({
    mutationFn:data=>auth("login","POST",data),
    onSuccess:data=>{
      queryClient.setQueryData(["qf-session"],data);
      setAuthError("");
      toast.success("Acesso financeiro autorizado.");
    },
    onError:error=>{
      setAuthError(error.message);
    }
  });

  const logout = useMutation({
    mutationFn:()=>auth("logout","POST"),
    onSuccess:()=>{
      queryClient.setQueryData(["qf-session"],null);
      setFrame(initialFrame);
      setRecent([]);
      setPalette(false);
      setDrawer(false);
      setAuthError("");
    },
    onError:error=>toast.error(error.message)
  });

  const send = useCallback((type,value)=>{
    frameRef.current?.contentWindow?.postMessage(
      {
        channel:"qualibra-finance-v2",
        type,
        value
      },
      window.location.origin
    );
  },[]);

  useEffect(()=>{
    function receive(event) {
      if (
        event.origin!==window.location.origin ||
        event.source!==frameRef.current?.contentWindow ||
        event.data?.channel!=="qualibra-finance-v2"
      ) return;

      const data=event.data;

      if(data.type==="state") {
        const validPage=pages.some(p=>p.id===data.page);

        setFrame({
          ready:Boolean(data.ready),
          page:validPage ? data.page : "overview",
          mode:String(data.mode || ""),
          theme:data.theme==="dark" ? "dark" : "light",
          dialog:Boolean(data.dialog)
        });

        if(validPage && data.ready) {
          setRecent(old=>[
            data.page,
            ...old.filter(id=>id!==data.page)
          ].slice(0,3));
        }
      }

      if(data.type==="command") {
        setPalette(true);
      }

      if(data.type==="blocked") {
        toast.info("Conclua ou feche a janela financeira atual.");
      }
    }

    window.addEventListener("message",receive);

    return ()=>{
      window.removeEventListener("message",receive);
    };
  },[]);

  useEffect(()=>{
    function shortcut(event) {
      if(
        user &&
        !frame.dialog &&
        (event.ctrlKey || event.metaKey) &&
        event.key.toLowerCase()==="k"
      ) {
        event.preventDefault();
        setPalette(value=>!value);
      }
    }

    window.addEventListener("keydown",shortcut);

    return ()=>{
      window.removeEventListener("keydown",shortcut);
    };
  },[user,frame.dialog]);

  function canNavigate() {
    if(frame.dialog) {
      toast.info("Conclua ou feche a janela financeira atual.");
      return false;
    }

    if(!frame.ready) {
      toast.info("O ambiente financeiro ainda está carregando.");
      return false;
    }

    return true;
  }

  function navigate(id) {
    if(!canNavigate()) return;

    send("navigate",id);
    setPalette(false);
    setDrawer(false);
  }

  function toggleTheme() {
    if(!canNavigate()) return;
    send("theme");
    setPalette(false);
    setDrawer(false);
  }

  function reload() {
    if(frame.dialog) {
      toast.info("Feche o formulário antes de atualizar.");
      return;
    }

    setFrame(initialFrame);
    setFrameKey(value=>value+1);
  }

  function signOut() {
    if(frame.dialog) {
      toast.info("Feche o formulário antes de sair.");
      return;
    }

    logout.mutate();
  }

  const navProps={
    active:frame.page,
    navigate,
    recent,
    ready:frame.ready
  };

  if(session.isPending) {
    return (
      <div className="qfp-root qfp-loading">
        <motion.img
          src="/logo.png"
          alt="Qualibra"
          animate={{rotateY:[0,360]}}
          transition={{
            duration:1.8,
            repeat:Infinity,
            ease:"easeInOut"
          }}
        />
        <p>Conectando ao Portal Qualibra...</p>
      </div>
    );
  }

  if(!user) {
    return (
      <div className="qfp-root">
        <LoginScreen
          busy={login.isPending}
          error={authError || session.error?.message}
          onLogin={data=>{
            setAuthError("");
            login.mutate(data);
          }}
        />
        <Toaster position="bottom-right" richColors />
      </div>
    );
  }

  return (
    <motion.section
      className="qfp-root"
      data-theme={frame.theme}
      initial={{opacity:0}}
      animate={{opacity:1}}
      transition={{duration:0.35}}
    >
      <div className="qfp-app">

        <aside className="qfp-sidebar">
          <div className="qfp-brand">
            <img src="/logo.png" alt="Qualibra" />

            <div>
              <strong>QualiFynance</strong>
              <small>GRUPO QUALIBRA</small>
            </div>
          </div>

          <button
            type="button"
            className="qfp-search"
            disabled={frame.dialog}
            onClick={()=>setPalette(true)}
          >
            <Search size={17} />
            <span>Buscar módulos</span>
            <kbd>Ctrl K</kbd>
          </button>

          <Navigation {...navProps} />

          <div className="qfp-sidebar-bottom">
            <button
              type="button"
              className="qfp-theme-button"
              onClick={toggleTheme}
            >
              {frame.theme==="dark"
                ? <Sun size={17}/>
                : <Moon size={17}/>}
              {frame.theme==="dark"
                ? "Modo claro"
                : "Modo escuro"}
            </button>

            <div className="qfp-profile">
              <div className="qfp-avatar">Q</div>

              <div>
                <strong>Grupo Qualibra</strong>
                <small>Financeiro interno</small>
              </div>

              <ShieldCheck size={15} />
            </div>

            <Link to="/" className="qfp-return">
              <ArrowLeft size={15} />
              Voltar ao Portal
            </Link>
          </div>
        </aside>

        <div className="qfp-workspace">
          <header className="qfp-topbar">

            <div className="qfp-breadcrumb">
              <button
                type="button"
                className="qfp-mobile-menu qfp-icon-button"
                aria-label="Abrir menu"
                onClick={()=>setDrawer(true)}
              >
                <Menu size={19}/>
              </button>

              <Link to="/">Portal Qualibra</Link>
              <ChevronRight size={13}/>
              <strong>Financeiro</strong>
            </div>

            <div className="qfp-top-actions">

              <span className="qfp-session">
                <span />
                Sessão autenticada
              </span>

              <button
                type="button"
                className="qfp-icon-button"
                aria-label="Buscar módulos"
                title="Buscar módulos"
                disabled={frame.dialog}
                onClick={()=>setPalette(true)}
              >
                <Search size={17}/>
              </button>

              <button
                type="button"
                className="qfp-icon-button"
                aria-label="Atualizar ambiente"
                title="Atualizar ambiente"
                onClick={reload}
              >
                <RefreshCw size={17}/>
              </button>

              <button
                type="button"
                className="qfp-icon-button"
                disabled={logout.isPending}
                onClick={signOut}
              >
                <LogOut size={17}/>
                <span>Sair</span>
              </button>

            </div>
          </header>

          <div className="qfp-frame-container">

            <AnimatePresence>
              {!frame.ready && (
                <motion.div
                  className="qfp-frame-loading"
                  initial={{opacity:0}}
                  animate={{opacity:1}}
                  exit={{opacity:0}}
                >
                  <Wallet size={15}/>
                  Conectando ao painel financeiro
                </motion.div>
              )}
            </AnimatePresence>

            <iframe
              ref={frameRef}
              key={frameKey}
              title="Ambiente financeiro QualiFynance"
              src="/finance/index.html"
              className="qfp-frame"
              onLoad={()=>send("connect")}
            />

          </div>
        </div>
      </div>

      <Command.Dialog
        open={palette}
        onOpenChange={setPalette}
        label="Central de comandos financeiros"
        className="qfp-command-dialog"
        overlayClassName="qfp-command-overlay"
      >
        <div className="qfp-command-heading">
          <Search size={20} />
          <Command.Input placeholder="O que deseja acessar?" />
          <kbd>ESC</kbd>
        </div>

        <Command.List>
          <Command.Empty>
            Nenhum módulo encontrado.
          </Command.Empty>

          <Command.Group heading="Ambientes financeiros">
            {pages.map(item=>(
              <Command.Item
                key={item.id}
                value={item.label+" "+item.description}
                onSelect={()=>navigate(item.id)}
              >
                <item.Icon size={19} />

                <div>
                  <strong>{item.label}</strong>
                  <small>{item.description}</small>
                </div>

                <ArrowUpRight size={14}/>
              </Command.Item>
            ))}
          </Command.Group>

          <Command.Group heading="Preferências">
            <Command.Item
              onSelect={toggleTheme}
              value="Alternar tema claro escuro"
            >
              <Moon size={18}/>
              Alternar aparência
            </Command.Item>
          </Command.Group>
        </Command.List>

        <div className="qfp-command-footer">
          <span>↑ ↓ Navegar</span>
          <span>Enter para abrir</span>
        </div>
      </Command.Dialog>

      <Drawer.Root
        open={drawer}
        onOpenChange={setDrawer}
        direction="left"
        repositionInputs={false}
      >
        <Drawer.Portal>
          <Drawer.Overlay className="qfp-drawer-overlay"/>

          <Drawer.Content className="qfp-drawer">

            <Drawer.Title>
              QualiFynance
            </Drawer.Title>

            <Drawer.Description>
              Ambientes financeiros do Portal Qualibra.
            </Drawer.Description>

            <Navigation {...navProps} mobile />

            <button
              type="button"
              className="qfp-theme-button"
              onClick={toggleTheme}
            >
              <Moon size={17}/>
              Alternar aparência
            </button>

            <Drawer.Close className="qfp-drawer-close">
              Fechar menu
            </Drawer.Close>
          </Drawer.Content>
        </Drawer.Portal>
      </Drawer.Root>

      <Toaster position="bottom-right" richColors />
    </motion.section>
  );
}

export function QualiFynancePage() {
  const [client] = useState(
    ()=>new QueryClient()
  );

  return (
    <QueryClientProvider client={client}>
      <MotionConfig reducedMotion="user">
        <Workspace />
      </MotionConfig>
    </QueryClientProvider>
  );
}

export default QualiFynancePage;