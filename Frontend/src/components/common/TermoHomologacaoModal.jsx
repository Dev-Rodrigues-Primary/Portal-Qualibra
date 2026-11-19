import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { useLocation } from 'react-router-dom';
import { ShieldCheck, ArrowRight } from 'lucide-react';
import { QualibraLogo } from './QualibraLogo';

export function TermoHomologacaoModal() {
  const location = useLocation();
  const [isOpen, setIsOpen] = useState(false);
  const [declarouCiencia, setDeclarouCiencia] = useState(false);
  const [mounted, setMounted] = useState(false);

  // REGRA DE NEGÓCIO: Não aparece no Gateway nem no Estamos Aqui
  const isRotaLivre = location.pathname === '/' || location.pathname === '/estamos-aqui';

  useEffect(() => {
    setMounted(true);
    const accepted = localStorage.getItem('qualibra_termo_aceito_print');
    
    // Se não aceitou E está tentando acessar o portal operacional, TRAVA A TELA!
    if (!accepted && !isRotaLivre) {
      setIsOpen(true);
      document.body.style.overflow = 'hidden';
    } else {
      setIsOpen(false);
      document.body.style.overflow = 'auto';
    }
  }, [location.pathname, isRotaLivre]);

  const handleAccept = () => {
    if (!declarouCiencia) return;
    localStorage.setItem('qualibra_termo_aceito_print', 'true');
    setIsOpen(false);
    document.body.style.overflow = 'auto';
  };

  if (!isOpen || !mounted) return null;

  return createPortal(
    <div className="fixed inset-0 z-[99999] flex items-center justify-center p-4 sm:p-6 bg-slate-950/80 backdrop-blur-md animate-fade-in">
      
      <div className="bg-white rounded-3xl shadow-2xl max-w-2xl w-full flex flex-col max-h-[95vh] overflow-hidden border border-slate-200 animate-fade-in-up">
        
        {/* TOPO: LOGO QUALIBRA + BADGE DE SESSÃO */}
        <div className="p-6 border-b border-slate-100 flex items-center justify-between flex-shrink-0">
          <QualibraLogo size="md" showText={true} />
          
          <div className="px-3.5 py-1 rounded-full border border-amber-300 bg-amber-50/60 text-amber-900 font-mono font-bold text-[10px] tracking-wider uppercase flex items-center gap-1.5 shadow-2xs">
            <span>🔒</span>
            <span>SESSÃO DE HOMOLOGAÇÃO</span>
          </div>
        </div>

        {/* CORPO DE TEXTO COM OS 5 CARDS */}
        <div className="p-6 lg:p-8 overflow-y-auto space-y-4 text-xs font-sans leading-relaxed text-slate-600">
          
          <div className="flex items-center gap-2.5 pb-1">
            <ShieldCheck className="w-6 h-6 text-emerald-600 flex-shrink-0" />
            <h2 className="text-xl font-extrabold text-slate-900 tracking-tight">
              Termo de Ciência, Limitação de Finalidade & Privacidade
            </h2>
          </div>

          <p className="text-slate-600 font-medium">
            Este portal é uma ferramenta interna de apoio operacional do <b>Grupo Qualibra Contabilidade</b>, destinada exclusivamente à realização de simulações preliminares. Sua utilização nesta sessão exige a concordância com as condições abaixo:
          </p>

          <div className="space-y-3 pt-1">
            <div className="p-4 rounded-2xl bg-slate-50/60 border border-slate-200/80">
              <b className="text-slate-900 block mb-1">1. Natureza Auxiliar e Caráter Orientativo:</b>
              Os cálculos, memórias de apuração, projeções tributárias e minutas geradas possuem <b>finalidade estritamente orientativa e preliminar</b>.
            </div>

            <div className="p-4 rounded-2xl bg-slate-50/60 border border-slate-200/80">
              <b className="text-slate-900 block mb-1">2. Dever Obrigatório de Conferência e Validação Profissional:</b>
              O analista deverá obrigatoriamente conferir os dados informados, as premissas adotadas e os resultados apresentados antes de utilizá-los em lançamentos contábeis. É indispensável a validação nos sistemas oficiais pertinentes.
            </div>

            <div className="p-4 rounded-2xl bg-slate-50/60 border border-slate-200/80">
              <b className="text-slate-900 block mb-1">3. Limitações Técnicas e Atualizações Normativas:</b>
              Embora sejam adotados controles de qualidade, as simulações dependem da correção dos dados inseridos e de interpretações normativas que podem divergir de entendimentos fazendários específicos.
            </div>

            <div className="p-4 rounded-2xl bg-amber-50/40 border-2 border-amber-300/80 text-amber-950">
              <b className="text-amber-950 block mb-1 flex items-center gap-1.5">
                <span>⚠️</span> 4. Proibição Expressa de Uso Operacional Direto sem Auditoria:
              </b>
              O usuário <b>não deverá utilizar resultados não validados como fundamento exclusivo para operações com efeitos fiscais, contábeis, trabalhistas ou financeiros definitivos</b>.
            </div>

            <div className="p-4 rounded-2xl bg-blue-50/40 border border-blue-200 text-blue-950">
              <b className="text-blue-950 block mb-1 flex items-center gap-1.5">
                <span>🛡️</span> 5. Transparência de Dados e Armazenamento Local (LGPD - Lei nº 13.709/18):
              </b>
              Este portal utiliza exclusivamente recursos técnicos de <b>armazenamento local no navegador</b> para fins funcionais. <b>Não utilizamos cookies de rastreamento (tracking) e nenhuma informação é compartilhada com terceiros.</b>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 mt-4">
            <label className="flex items-start gap-3 cursor-pointer">
              <input 
                type="checkbox"
                checked={declarouCiencia}
                onChange={e => setDeclarouCiencia(e.target.checked)}
                className="mt-0.5 w-5 h-5 rounded text-blue-600 border-slate-300 focus:ring-blue-500 cursor-pointer"
              />
              <span className="text-xs font-bold text-slate-800 leading-snug">
                Declaro ciência de que este ambiente é de homologação interna, comprometo-me a auditar os cálculos nos sistemas oficiais antes de qualquer uso e estou ciente da política de armazenamento técnico local.
              </span>
            </label>
          </div>
        </div>

        <div className="p-6 border-t border-slate-100 bg-white flex-shrink-0">
          <button
            onClick={handleAccept}
            className={`w-full py-4 px-6 rounded-2xl font-black text-sm text-white shadow-xl flex items-center justify-center gap-2 transition-all cursor-pointer ${
              declarouCiencia ? 'bg-slate-900 hover:bg-slate-800 active:scale-95' : 'bg-slate-900/60 opacity-60 cursor-not-allowed'
            }`}
          >
            <span>Confirmar Ciência para Esta Sessão</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

      </div>
    </div>,
    document.body
  );
}

export default TermoHomologacaoModal;