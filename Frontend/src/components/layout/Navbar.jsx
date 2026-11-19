import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useLiveClock } from '../../hooks/useLiveClock';
import { usePortal } from '../../context/PortalContext';
import { QualibraLogo } from '../common/QualibraLogo';
import {
  Clock, Search, Menu, X, Home,
  Calculator, CheckSquare, CalendarDays, FileText, Printer,
  BarChart3, ExternalLink, BookOpen, Server, Scale, Coins, 
  Phone, ShieldCheck, ChevronRight, LayoutGrid, Users
} from 'lucide-react';

export function Navbar() {
  const location = useLocation();
  const time = useLiveClock();
  const { setIsSearchOpen } = usePortal();
  const [drawerOpen, setDrawerOpen] = useState(false);

  // REGRA DE OURO: A Navbar "esconde" o menu e a busca se estiver na página inicial ou no "estamos aqui"
  const isRotaLivre = location.pathname === '/' || location.pathname === '/estamos-aqui';

  const [latency, setLatency] = useState(null);
  useEffect(() => {
    let active = true;
    const pingServer = async () => {
      const start = performance.now();
      try {
        await fetch('/logo.png', { method: 'HEAD', cache: 'no-store' });
        if (active) setLatency(Math.round(performance.now() - start));
      } catch (e) {
        if (active) setLatency(-1);
      }
    };
    pingServer();
    const interval = setInterval(pingServer, 2000);
    return () => { active = false; clearInterval(interval); };
  }, []);

  const menuSections = [
    {
      title: 'Fiscal & Tributário',
      items: [
        { label: 'Reforma Tributária', path: '/ferramentas/reforma-tributaria', icon: Calculator },
        { label: 'Análise de Fator R', path: '/ferramentas/fator-r', icon: Calculator },
        { label: 'Simples vs Presumido', path: '/ferramentas/simples-presumido', icon: Scale },
        { label: 'Calendário Fiscal', path: '/obrigacoes', icon: CalendarDays },
        { label: 'Diagnóstico Tributário', path: '/diagnosticos', icon: BarChart3 }
      ]
    },
    {
      title: 'Departamento Pessoal',
      items: [
        { label: 'Rescisão CLT (eSocial)', path: '/ferramentas/rescisao', icon: Users },
        { label: 'Pró-Labore x Lucros', path: '/ferramentas/pro-labore', icon: Coins },
        { label: 'Comparador CLT vs PJ', path: '/comparadores/clt-pj', icon: Scale }
      ]
    },
    {
      title: 'Auditoria & Processos',
      items: [
        { label: 'Laudos de Conformidade (POP)', path: '/checklists', icon: CheckSquare },
        { label: 'Gerador de Recibos A4', path: '/geradores', icon: Printer }
      ]
    },
    {
      title: 'Acessos & Documentos',
      items: [
        { label: 'Sistemas Antiphishing', path: '/sistemas', icon: ExternalLink },
        { label: 'Central de Minutas CFC', path: '/documentos', icon: FileText },
        { label: 'Base de Conhecimento', path: '/conhecimento', icon: BookOpen }
      ]
    }
  ];

  return (
    <>
      <header className="sticky top-0 z-40 bg-white/85 backdrop-blur-xl border-b border-slate-200/70 shadow-xs transition-all">
        <div className="h-[2.5px] w-full bg-gradient-to-r from-emerald-500 via-amber-400 via-rose-500 via-purple-600 to-cyan-500 opacity-80"></div>

        <div className="px-4 lg:px-8 py-2.5">
          <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
            
            <div className="flex items-center space-x-3 sm:space-x-4 flex-shrink-0">
              {/* O BOTÃO MENU SÓ APARECE SE NÃO ESTIVER NA ROTA LIVRE */}
              {!isRotaLivre && (
                <button
                  onClick={() => setDrawerOpen(true)}
                  className="p-2 rounded-xl text-slate-700 hover:text-slate-900 bg-slate-50 hover:bg-slate-100 border border-slate-200 hover:border-slate-300 transition-all flex items-center gap-2 cursor-pointer shadow-2xs"
                >
                  <Menu className="w-4 h-4" />
                  <span className="hidden sm:inline text-xs font-bold uppercase tracking-wide">Menu</span>
                </button>
              )}

              <Link to="/" className="group flex items-center transition-transform hover:scale-[1.01]">
                <QualibraLogo size="md" showText={true} />
              </Link>
            </div>

            {/* A BARRA DE BUSCA SÓ APARECE SE NÃO ESTIVER NA ROTA LIVRE */}
            {!isRotaLivre && (
              <div className="hidden md:flex items-center flex-1 max-w-md mx-2">
                <button
                  onClick={() => setIsSearchOpen(true)}
                  className="w-full flex items-center justify-between bg-slate-50/90 hover:bg-slate-100/90 border border-slate-200 hover:border-slate-300 text-slate-400 hover:text-slate-700 px-3.5 py-1.5 rounded-xl text-xs font-medium transition-all shadow-2xs cursor-pointer"
                >
                  <div className="flex items-center gap-2.5">
                    <Search className="w-3.5 h-3.5" />
                    <span>Buscar ferramentas ou rotinas...</span>
                  </div>
                  <kbd className="font-mono text-[10px] font-bold bg-white border border-slate-200 px-1.5 py-0.5 rounded text-slate-500">/</kbd>
                </button>
              </div>
            )}

            <div className="flex items-center space-x-2 sm:space-x-2.5 flex-shrink-0">
              
              <a href="tel:1128974595" className="hidden xl:flex items-center gap-1.5 bg-slate-50 hover:bg-slate-100 border border-slate-200 px-2.5 py-1.5 rounded-xl text-xs font-mono font-bold text-slate-700 transition-all">
                <Phone className="w-3.5 h-3.5 text-amber-500" />
                <span>(11) 2897-4595</span>
              </a>

              <div className="hidden sm:flex items-center gap-1.5 bg-slate-50 border border-slate-200 px-2.5 py-1.5 rounded-xl text-xs font-mono">
                <span className="relative flex h-2 w-2">
                  <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${latency !== null && latency !== -1 && latency < 120 ? 'bg-emerald-400' : 'bg-rose-400'}`} />
                  <span className={`relative inline-flex rounded-full h-2 w-2 ${latency !== null && latency !== -1 && latency < 120 ? 'bg-emerald-500' : latency < 250 ? 'bg-amber-500' : 'bg-rose-500'}`} />
                </span>
                <span className="font-bold text-slate-700">{latency === null ? '-- ms' : latency === -1 ? 'Off' : `${latency}ms`}</span>
              </div>

              {/* Se não estiver na home, mostra botão de Voltar */}
              {!isRotaLivre && (
                <Link to="/" className="flex items-center gap-1.5 bg-slate-900 hover:bg-slate-800 text-white px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all shadow-sm">
                  <Home className="w-3.5 h-3.5 text-amber-400" />
                  <span className="hidden sm:inline">Página Inicial</span>
                </Link>
              )}
            </div>

          </div>
        </div>
      </header>

      {/* SIDEBAR LIMPA, MINIMALISTA E ELEGANTE */}
      {drawerOpen && !isRotaLivre && (
        <div className="fixed inset-0 z-50 flex">
          <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm transition-opacity animate-fade-in" onClick={() => setDrawerOpen(false)} />
          
          <div className="relative w-full max-w-[300px] bg-white h-full shadow-2xl border-r border-slate-200 flex flex-col z-10 animate-slide-in-left">
            
            <div className="p-5 flex items-center justify-between">
              <QualibraLogo size="sm" showText={true} />
              <button onClick={() => setDrawerOpen(false)} className="p-1.5 rounded-lg text-slate-400 hover:text-slate-900 hover:bg-slate-100 transition cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="overflow-y-auto px-3 pb-6 flex-grow space-y-5">
              
              {/* Botão Fixo Dashboard */}
              <Link
                to="/dashboard"
                onClick={() => setDrawerOpen(false)}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl font-bold text-xs transition-all ${
                  location.pathname === '/dashboard' 
                    ? 'bg-amber-50 text-amber-900 border border-amber-200' 
                    : 'text-slate-700 hover:bg-slate-50'
                }`}
              >
                <LayoutGrid className={`w-4 h-4 ${location.pathname === '/dashboard' ? 'text-amber-600' : 'text-slate-400'}`} />
                <span>Hub Operacional Geral</span>
              </Link>

              {menuSections.map((sec, idx) => (
                <div key={idx} className="space-y-1">
                  <h4 className="text-[10px] font-bold uppercase tracking-wider text-slate-400 px-3 pb-1">
                    {sec.title}
                  </h4>
                  
                  {sec.items.map((item, itemIdx) => {
                    const Icon = item.icon;
                    const isActive = location.pathname === item.path;

                    return (
                      <Link
                        key={itemIdx}
                        to={item.path}
                        onClick={() => setDrawerOpen(false)}
                        className={`group flex items-center justify-between px-3 py-2 rounded-xl text-xs transition-all ${
                          isActive
                            ? 'bg-amber-50 text-amber-950 font-bold border border-amber-200/60'
                            : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50 font-medium'
                        }`}
                      >
                        <div className="flex items-center gap-2.5">
                          <Icon className={`w-4 h-4 transition-colors ${isActive ? 'text-amber-600' : 'text-slate-400 group-hover:text-slate-600'}`} />
                          <span>{item.label}</span>
                        </div>
                        {isActive && <ChevronRight className="w-3.5 h-3.5 text-amber-500" />}
                      </Link>
                    );
                  })}
                </div>
              ))}
            </div>

            <div className="p-4 border-t border-slate-100 bg-slate-50 flex items-center justify-between text-[10px] font-mono text-slate-400">
              <span className="flex items-center gap-1.5"><Server className="w-3 h-3"/> T130</span>
              <span className="flex items-center gap-1.5"><ShieldCheck className="w-3 h-3 text-emerald-500"/> Seguro</span>
            </div>

          </div>
        </div>
      )}
    </>
  );
}

export default Navbar;