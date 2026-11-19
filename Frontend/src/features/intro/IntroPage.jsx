import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Calculator, 
  HeartHandshake, 
  Scale, 
  CheckSquare, 
  Server, 
  Users, 
  Sparkles,
  ArrowRight,
  ShieldCheck,
  Zap,
  Layers,
  Compass
} from 'lucide-react';

export function IntroPage() {
  const navigate = useNavigate();
  const [hoveredColor, setHoveredColor] = useState('amarelo');
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });

  // Rastreamento suave do mouse para o efeito Spotlight nos cards
  const handleMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setMousePos({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top
    });
  };

  const facetas = [
    {
      id: 'amarelo',
      corNome: 'Amarelo & Ouro',
      titulo: 'Portal Tributário & Fiscal',
      subtitulo: 'Inteligência e Fórmulas da LC 123 e LC 214',
      desc: 'Simulador da Reforma Tributária (IBS/CBS), Análise do Fator R com GAP e Simples vs Presumido.',
      rota: '/dashboard',
      glowCor: '#f59e0b',
      accentBg: 'from-amber-500/15 via-orange-500/5 to-transparent',
      borderActive: 'border-amber-400 ring-amber-400/30',
      badgeClass: 'bg-amber-100 text-amber-950 border-amber-300',
      icon: Calculator,
      isPronto: true
    },
    {
      id: 'vermelho',
      corNome: 'Ouro Mel & Cuidado',
      titulo: 'Espaço "Estamos Aqui"',
      subtitulo: 'Canal de Escuta, Apoio & Ouvidoria',
      desc: 'Acolhimento da equipe, orientação sobre sobrecarga e diálogo confidencial com a Liderança e RH.',
      rota: '/estamos-aqui',
      glowCor: '#d97706',
      accentBg: 'from-amber-600/15 via-yellow-500/5 to-transparent',
      borderActive: 'border-amber-500 ring-amber-500/30',
      badgeClass: 'bg-amber-100 text-amber-950 border-amber-300',
      icon: HeartHandshake,
      isPronto: true
    },
    {
      id: 'roxo',
      corNome: 'Roxo & Púrpura',
      titulo: 'Processos, POPs & Laudos',
      subtitulo: 'Conformidade Operacional e Protocolos A4',
      desc: 'Emissor de Laudos POP para Abertura, Admissão, Rescisão e Fechamento com assinatura do analista.',
      rota: '/checklists',
      glowCor: '#a855f7',
      accentBg: 'from-purple-500/15 via-indigo-500/5 to-transparent',
      borderActive: 'border-purple-400 ring-purple-400/30',
      badgeClass: 'bg-purple-100 text-purple-900 border-purple-300',
      icon: CheckSquare,
      isPronto: true
    },
    {
      id: 'azul',
      corNome: 'Azul Profundo',
      titulo: 'Controladoria & Gestão',
      subtitulo: 'DRE, Minutas CFC e Modelos Oficiais',
      desc: 'Contratos de prestação de serviços, distratos, declarações de faturamento e relatórios gerenciais.',
      rota: '/em-construcao?modulo=controladoria',
      glowCor: '#2563eb',
      accentBg: 'from-blue-600/15 via-sky-500/5 to-transparent',
      borderActive: 'border-blue-500 ring-blue-500/30',
      badgeClass: 'bg-blue-100 text-blue-900 border-blue-300',
      icon: Scale,
      isPronto: false
    },
    {
      id: 'ciano',
      corNome: 'Ciano & Turquesa',
      titulo: 'Sistemas & Infraestrutura',
      subtitulo: 'Acessos Governamentais Anti-Phishing',
      desc: 'Diretório oficial de acessos protegidos para e-CAC, SEFAZ, Sintegra, eSocial e telemetria do T130.',
      rota: '/sistemas',
      glowCor: '#06b6d4',
      accentBg: 'from-cyan-500/15 via-teal-500/5 to-transparent',
      borderActive: 'border-cyan-400 ring-cyan-400/30',
      badgeCor: 'bg-cyan-100 text-cyan-900 border-cyan-300',
      badgeClass: 'bg-cyan-100 text-cyan-900 border-cyan-300',
      icon: Server,
      isPronto: true
    },
    {
      id: 'verde',
      corNome: 'Verde Esmeralda',
      titulo: 'Departamento Pessoal & Folha',
      subtitulo: 'Gestão de Pessoas e Obrigações Trabalhistas',
      desc: 'Módulo dedicado para fechamento de folha de pagamento e gestão de admissões.',
      rota: '/em-construcao?modulo=dp',
      glowCor: '#10b981',
      accentBg: 'from-emerald-500/15 via-teal-500/5 to-transparent',
      borderActive: 'border-emerald-400 ring-emerald-400/30',
      badgeClass: 'bg-emerald-100 text-emerald-900 border-emerald-300',
      icon: Users,
      isPronto: false
    }
  ];

  const ativa = facetas.find(f => f.id === hoveredColor) || facetas[0];

  return (
    <div 
      onMouseMove={handleMouseMove}
      className="min-h-[88vh] flex flex-col justify-between items-center py-6 relative select-none overflow-hidden"
    >
      
      {/* AURORA DE FUNDO DINÂMICA COM MOVIMENTO */}
      <div 
        className="fixed inset-0 pointer-events-none transition-all duration-1000 ease-out z-0 opacity-25"
        style={{
          background: `radial-gradient(circle at 50% 45%, ${ativa.glowCor} 0%, transparent 65%)`
        }}
      />

      {/* CABEÇALHO ELEGANTE COM MICRO-ANIMAÇÕES */}
      <div className="text-center space-y-3 max-w-2xl relative z-10 mb-4 animate-fade-in-up">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-[11px] font-mono font-bold uppercase tracking-wider bg-slate-900 text-white shadow-lg shadow-slate-900/10 border border-slate-700/60 backdrop-blur-md">
          <Sparkles className="w-3.5 h-3.5 text-amber-400 animate-spin" style={{ animationDuration: '8s' }} />
          <span>Prisma Hexagonal Qualibra • 6 Dimensões</span>
        </div>

        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-slate-900 tracking-tight leading-tight">
          Explore os Portais da Qualibra
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 max-w-lg mx-auto font-sans leading-relaxed">
          Passe o cursor sobre os ambientes para sintonizar a íris óptica central da marca. Cada cor representa uma estação de trabalho especializada.
        </p>
      </div>

      {/* CONTAINER PRINCIPAL DO HUB */}
      <div className="relative z-10 w-full max-w-6xl my-4 flex-grow flex flex-col items-center justify-center">
        
        {/* MARCA D'ÁGUA GIGANTE DA LOGO NO FUNDO */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-[0.035] transition-transform duration-700 hover:scale-105">
          <img 
            src="/logo.png" 
            alt="Qualibra Watermark" 
            className="w-[520px] h-[520px] object-contain" 
          />
        </div>

        {/* GRID DOS 6 CARDS COM EFEITO SPOTLIGHT */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 w-full relative z-10">
          {facetas.map((fac) => {
            const Icon = fac.icon;
            const isHovered = hoveredColor === fac.id;

            return (
              <div
                key={fac.id}
                onMouseEnter={() => setHoveredColor(fac.id)}
                onClick={() => navigate(fac.rota)}
                className={`group rounded-3xl border-2 p-6 bg-white/90 backdrop-blur-md transition-all duration-300 flex flex-col justify-between cursor-pointer relative overflow-hidden ${
                  isHovered 
                    ? `shadow-2xl scale-[1.02] -translate-y-1 z-20 ${fac.borderActive}`
                    : 'border-slate-200/80 hover:border-slate-300/90 shadow-sm'
                }`}
                style={{
                  boxShadow: isHovered ? `0 20px 40px -15px ${fac.glowCor}50` : undefined
                }}
              >
                {/* FEIXE SPOTLIGHT QUE ACOMPANHA O MOUSE */}
                <div 
                  className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"
                  style={{
                    background: `radial-gradient(350px circle at ${mousePos.x}px ${mousePos.y}px, ${fac.glowCor}18, transparent 70%)`
                  }}
                />

                <div className="space-y-3 relative z-10">
                  <div className="flex items-center justify-between">
                    <div 
                      className="w-12 h-12 rounded-2xl flex items-center justify-center text-white shadow-md transition-all duration-500 group-hover:scale-110 group-hover:rotate-3"
                      style={{ backgroundColor: fac.glowCor }}
                    >
                      <Icon className="w-6 h-6" />
                    </div>

                    <div className="flex items-center gap-1.5">
                      {!fac.isPronto && (
                        <span className="text-[9px] font-mono font-bold bg-amber-50 text-amber-800 border border-amber-200 px-2 py-0.5 rounded uppercase tracking-wider">
                          Em Obras
                        </span>
                      )}
                      <span className={`text-[9px] font-mono font-black uppercase px-2.5 py-0.5 rounded-full border ${fac.badgeClass}`}>
                        {fac.corNome}
                      </span>
                    </div>
                  </div>

                  <div>
                    <h3 className="font-black text-slate-900 text-base tracking-tight group-hover:text-slate-950 transition-colors">
                      {fac.titulo}
                    </h3>
                    <span className="text-[10px] font-mono font-bold text-slate-400 block mt-0.5">
                      {fac.subtitulo}
                    </span>
                  </div>

                  <p className="text-xs text-slate-600 font-sans leading-relaxed line-clamp-2">
                    {fac.desc}
                  </p>
                </div>

                <div className="pt-4 border-t border-slate-100 flex items-center justify-between text-xs font-mono font-bold text-slate-700 group-hover:text-slate-950 relative z-10 transition-colors">
                  <span>{fac.isPronto ? 'Acessar Ambiente' : 'Ver Previsão da Obra'}</span>
                  <div className="w-8 h-8 rounded-full bg-slate-50 group-hover:bg-slate-900 group-hover:text-white transition-all flex items-center justify-center shadow-2xs">
                    <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* ============================================================ */}
        {/* NÚCLEO HOLOGRÁFICO COM GIROSCÓPIO DE 3 ANÉIS ÓPTICOS         */}
        {/* ============================================================ */}
        <div className="mt-8 flex flex-col items-center justify-center relative">
          
          {/* AURA DE ONDA DE CHOQUE EXPANSIVA */}
          <div 
            className="absolute w-52 h-52 rounded-full transition-all duration-700 ease-out pointer-events-none"
            style={{
              background: `radial-gradient(circle, ${ativa.glowCor}40 0%, transparent 70%)`,
              transform: hoveredColor ? 'scale(1.5)' : 'scale(1)',
              filter: 'blur(22px)'
            }}
          />

          {/* ANEL 1: Tracejado em rotação horária */}
          <div 
            className="absolute w-44 h-44 rounded-full border-2 border-dashed pointer-events-none transition-colors duration-500 animate-spin"
            style={{
              borderColor: `${ativa.glowCor}70`,
              animationDuration: '14s'
            }}
          />

          {/* ANEL 2: Pontilhado em rotação anti-horária */}
          <div 
            className="absolute w-36 h-36 rounded-full border border-dotted pointer-events-none transition-colors duration-500 animate-spin"
            style={{
              borderColor: `${ativa.glowCor}50`,
              animationDuration: '22s',
              animationDirection: 'reverse'
            }}
          />

          {/* O DISCO CENTRAL DA LOGO COM LENS FLARE */}
          <div 
            onClick={() => navigate('/dashboard')}
            className="relative z-20 w-28 h-28 rounded-3xl p-3.5 bg-white/95 backdrop-blur-2xl shadow-2xl border-2 flex items-center justify-center transition-all duration-500 cursor-pointer group hover:scale-110 active:scale-95"
            style={{ 
              borderColor: ativa.glowCor,
              boxShadow: `0 0 50px ${ativa.glowCor}70, inset 0 0 20px ${ativa.glowCor}20`
            }}
            title="Ir para o Dashboard Operacional"
          >
            <img 
              src="/logo.png" 
              alt="Logo Qualibra" 
              className="w-full h-full object-contain drop-shadow-md transition-transform duration-500 group-hover:scale-105"
            />
          </div>

          {/* VISOR DE TELEMETRIA ÓPTICA */}
          <div className="mt-4 flex items-center gap-2 relative z-10">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full opacity-75" style={{ backgroundColor: ativa.glowCor }} />
              <span className="relative inline-flex rounded-full h-2 w-2" style={{ backgroundColor: ativa.glowCor }} />
            </span>
            <span 
              className="text-[10px] font-mono font-black uppercase tracking-widest px-3 py-1 rounded-full border bg-white/90 shadow-2xs transition-colors duration-300"
              style={{ color: ativa.glowCor, borderColor: `${ativa.glowCor}50` }}
            >
              Íris Ativa: {ativa.corNome}
            </span>
          </div>

        </div>

      </div>

      {/* RODAPÉ */}
      <div className="relative z-10 flex flex-col sm:flex-row items-center justify-between gap-4 w-full max-w-6xl px-4 text-xs font-mono text-slate-400 pt-4 border-t border-slate-200/60">
        <div className="flex items-center gap-3">
          <span className="flex items-center gap-1.5 font-bold text-slate-700">
            <span className="w-2 h-2 rounded-full bg-emerald-500" />
            Servidor T130
          </span>
          <span>•</span>
          <span>Intranet Blindada ZeroTier</span>
          <span>•</span>
          <span>(11) 2897-4595</span>
        </div>

        <button
          onClick={() => navigate('/dashboard')}
          className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-xl shadow-sm transition-all flex items-center gap-2 cursor-pointer active:scale-95"
        >
          <span>Abrir Todas no Dashboard Geral</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

    </div>
  );
}

export default IntroPage;