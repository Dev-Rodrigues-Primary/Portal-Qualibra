import React,{useEffect,useState} from "react";
import {Link} from "react-router-dom";

import {
  ArrowLeft,
  ShieldCheck,
  LogOut,
  Wallet,
  RefreshCw
} from "lucide-react";

import "./qualifynance.css";

const api=async(path,method="GET",body)=>{
  const response=await fetch(
    "/api/finance/auth/"+path,
    {
      method,
      credentials:"same-origin",
      cache:"no-store",
      headers:{
        "Content-Type":"application/json"
      },
      ...(body?{body:JSON.stringify(body)}:{})
    }
  );

  let data;

  try {
    data=await response.json();
  } catch {
    throw new Error(
      "Backend financeiro indisponível."
    );
  }

  if(!response.ok) {
    throw Object.assign(
      new Error(data.error || "Serviço indisponível."),
      {status:response.status}
    );
  }

  return data;
};

export function QualiFynancePage() {
  const [user,setUser]=useState(null);
  const [loading,setLoading]=useState(true);
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState("");
  const [email,setEmail]=useState("");
  const [password,setPassword]=useState("");
  const [frameKey,setFrameKey]=useState(0);

  useEffect(()=>{
    let alive=true;

    api("session")
      .then(r=>{
        if(alive) setUser(r.user);
      })
      .catch(e=>{
        if(alive && e.status!==401) {
          setError(e.message);
        }
      })
      .finally(()=>{
        if(alive) setLoading(false);
      });

    return ()=>{alive=false};
  },[]);

  async function login(e) {
    e.preventDefault();
    setBusy(true);
    setError("");

    try {
      const result=await api(
        "login","POST",{email,password}
      );

      setUser(result.user);
      setPassword("");

    } catch(e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }

  async function logout() {
    setBusy(true);

    try {
      await api("logout","POST");
      setUser(null);
      setError("");

    } catch(e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="qf-portal-screen">
      <header className="qf-portal-bar">

        <Link to="/" className="qf-portal-back">
          <ArrowLeft size={17}/>
          Portal Qualibra
        </Link>

        <div className="qf-portal-brand">
          <Wallet size={19}/>
          QualiFynance
          <span>Financeiro</span>
        </div>

        {user ? (
          <div className="qf-portal-actions">

            <button
              title="Atualizar ambiente"
              aria-label="Atualizar ambiente"
              onClick={()=>setFrameKey(k=>k+1)}
            >
              <RefreshCw size={16}/>
            </button>

            <button
              onClick={logout}
              disabled={busy}
            >
              <LogOut size={16}/>
              Sair
            </button>

          </div>
        ) : <span/>}

      </header>

      {loading ? (
        <div className="qf-portal-loading">
          Conectando ao ambiente financeiro...
        </div>
      ) : user ? (
        <>
          <iframe
            key={frameKey}
            title="QualiFynance"
            src="/finance/index.html"
            className="qf-portal-frame"
          />

          {error && (
            <p role="alert" className="qf-portal-error">
              {error}
            </p>
          )}
        </>
      ) : (
        <div className="qf-portal-login">

          <div className="qf-login-glow qf-glow-one"/>
          <div className="qf-login-glow qf-glow-two"/>

          <form onSubmit={login}>

            <div className="qf-portal-emblem">
              <img
                src="/logo.png"
                alt="Grupo Qualibra"
              />
            </div>

            <span className="qf-portal-kicker">
              GRUPO QUALIBRA / ACESSO RESTRITO
            </span>

            <h1>QualiFynance</h1>

            <p>
              Gestão financeira integrada.
            </p>

            <label>
              E-mail

              <input
                type="email"
                required
                autoComplete="username"
                value={email}
                onChange={e=>setEmail(e.target.value)}
              />
            </label>

            <label>
              Senha

              <input
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={e=>setPassword(e.target.value)}
              />
            </label>

            {error && (
              <p role="alert" className="qf-portal-error">
                {error}
              </p>
            )}

            <button type="submit" disabled={busy}>
              {busy
                ? "Autenticando..."
                : "Acessar ambiente financeiro"}
            </button>

            <small>
              <ShieldCheck size={15}/>
              Acesso autenticado
            </small>

          </form>
        </div>
      )}
    </section>
  );
}

export default QualiFynancePage;