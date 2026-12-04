import React from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { 
  Wrench, 
  ArrowLeft, 
  LayoutGrid, 
  HardHat, 
  Clock, 
  Sparkles,
  ShieldCheck
} from 'lucide-react';

export function EmConstrucaoPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const modulo = searchParams.get('modulo') || 'geral';

  const titulos = {
    controladoria: 'Portal de Controladoria & Gestão',
    dp: 'Portal de Departamento Pessoal & Folha',
    geral: 'Módulo em Desenvolvimento'
  };

  const descricoes = {
    controladoria: 'O ambiente de relatórios de DRE, balanços e minutas contratuais está em fase de estruturação técnica pela equipe de TI.',
    dp: 'O ambiente dedicado de rotinas de admissão e fechamento de folha está sendo estruturado com integração às tabelas previdenciárias vigentes.',
    geral: 'Nossa equipe de desenvolvimento está programando este ambiente com o mesmo rigor técnico das nossas calculadoras tributárias.'
  };

  const nomeModulo = titulos[modulo] || titulos.geral;
  const descModulo = descricoes[modulo] || descricoes.geral;

  return (
    <div className="min-h-[75vh] flex flex-col justify-center items-center py-8 px-4 animate-fade-in-up text-center">
      <div className="relative max-w-lg w-full rounded-3xl border border-slate-200 bg-white p-8 lg:p-10 shadow-xl space-y-6 overflow-hidden">
        
        <div className="w-16 h-16 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-600 flex items-center justify-center mx-auto shadow-sm">
          <HardHat className="w-8 h-8 animate-bounce" />
        </div>

        <div className="space-y-2">
          <span className="px-3 py-1 rounded-full text-[10px] font-mono font-bold uppercase tracking-wider bg-amber-50 text-amber-900 border border-amber-300 inline-block">
            Sprint Ativa 2026 • Em Breve
          </span>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">
            {nomeModulo}
          </h1>
          <p className="text-xs text-slate-500 leading-relaxed font-sans max-w-sm mx-auto">
            {descModulo}
          </p>
        </div>

        <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2 text-left font-mono">
          <div className="flex justify-between items-center text-xs">
            <span className="font-bold text-slate-700 flex items-center gap-1.5">
              <Wrench className="w-3.5 h-3.5 text-amber-600" />
              Previsão de Entrega
            </span>
            <span className="font-black text-indigo-700">Sprint 4</span>
          </div>
          <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
            <div className="h-full bg-gradient-to-r from-amber-500 to-indigo-600 rounded-full w-4/5 animate-pulse" />
          </div>
          <span className="text-[10px] text-slate-400 block pt-0.5">
            Os módulos operacionais homologados continuam 100% disponíveis no Painel Geral.
          </span>
        </div>

        <div className="pt-2 flex flex-col sm:flex-row items-center gap-3">
          <button
            onClick={() => navigate('/')}
            className="w-full sm:flex-1 py-3 px-4 bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs rounded-xl border border-slate-300 transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4 text-slate-600" />
            <span>Voltar ao Início</span>
          </button>

          <button
            onClick={() => navigate('/dashboard')}
            className="w-full sm:flex-1 py-3 px-4 bg-slate-900 hover:bg-slate-800 active:scale-95 text-white font-black text-xs rounded-xl shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            <LayoutGrid className="w-4 h-4 text-amber-400" />
            <span>Painel Operacional</span>
          </button>
        </div>

      </div>
    </div>
  );
}

export default EmConstrucaoPage;