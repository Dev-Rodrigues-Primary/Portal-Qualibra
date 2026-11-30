import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { useLocation, useNavigate } from 'react-router-dom';
import { ShieldCheck, ArrowRight } from 'lucide-react';
import { QualibraLogo } from './QualibraLogo';

export function TermoHomologacaoModal() {
  const location = useLocation();
  const navigate = useNavigate();

  const [isOpen, setIsOpen] = useState(false);
  const [declarouCiencia, setDeclarouCiencia] = useState(false);
  const [pendingRoute, setPendingRoute] = useState(null);

  const storageKey = 'qualibra_homologacao_session_v3';

  const hasAccepted = () =>
    sessionStorage.getItem(storageKey) === 'true';

  const isRotaLivre =
    location.pathname === '/' ||
    location.pathname === '/estamos-aqui';

  useEffect(() => {
    setPendingRoute(null);
    setDeclarouCiencia(false);
    setIsOpen(!isRotaLivre && !hasAccepted());
  }, [location.pathname, isRotaLivre]);

  useEffect(() => {
    const interceptAccess = (event) => {
      if (location.pathname !== '/') return;

      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.ctrlKey ||
        event.metaKey ||
        event.shiftKey ||
        event.altKey
      ) return;

      const anchor = event.target.closest?.('a[href]');

      if (!anchor || anchor.hasAttribute('download')) return;

      if (anchor.target && anchor.target !== '_self') return;

      const url = new URL(anchor.href, window.location.origin);

      if (url.origin !== window.location.origin) return;

      if (
        url.pathname === '/' ||
        url.pathname === '/estamos-aqui'
      ) return;

      if (hasAccepted()) return;

      event.preventDefault();
      event.stopPropagation();

      setPendingRoute(
        url.pathname + url.search + url.hash
      );

      setDeclarouCiencia(false);
      setIsOpen(true);
    };

    document.addEventListener('click', interceptAccess, true);

    return () => {
      document.removeEventListener('click', interceptAccess, true);
    };
  }, [location.pathname]);

  useEffect(() => {
    if (!isOpen) return;

    const previousOverflow = document.body.style.overflow;
    const previousFocus = document.activeElement;

    document.body.style.overflow = 'hidden';

    const frame = requestAnimationFrame(() => {
      document.getElementById('qp-homologacao-dialog')?.focus();
    });

    return () => {
      cancelAnimationFrame(frame);
      document.body.style.overflow = previousOverflow;

      if (previousFocus?.isConnected) {
        previousFocus.focus();
      }
    };
  }, [isOpen]);

  const handleAccept = () => {
    if (!declarouCiencia) return;

    sessionStorage.setItem(storageKey, 'true');

    const destination = pendingRoute;

    setPendingRoute(null);
    setIsOpen(false);

    if (destination) {
      navigate(destination);
    }
  };

  const handleCancel = () => {
    setPendingRoute(null);
    setDeclarouCiencia(false);
    setIsOpen(false);

    if (!isRotaLivre) {
      navigate('/');
    }
  };

  const handleDialogKeyDown = (event) => {
    if (event.key === 'Escape') {
      event.preventDefault();
      handleCancel();
      return;
    }

    if (event.key !== 'Tab') return;

    const items = Array.from(
      event.currentTarget.querySelectorAll(
        'button:not([disabled]), input:not([disabled]), a[href]'
      )
    ).filter(item => item.getClientRects().length > 0);

    if (!items.length) {
      event.preventDefault();
      return;
    }

    const first = items[0];
    const last = items[items.length - 1];
    const current = document.activeElement;

    if (
      event.shiftKey &&
      (current === first || !items.includes(current))
    ) {
      event.preventDefault();
      last.focus();
    } else if (
      !event.shiftKey &&
      (current === last || !items.includes(current))
    ) {
      event.preventDefault();
      first.focus();
    }
  };

  if (!isOpen) return null;

  return createPortal(
    <div className="qp-homologacao-overlay fixed inset-0 z-[99999] flex items-center justify-center p-4 sm:p-6 bg-slate-950/80 backdrop-blur-md animate-fade-in">
      
      <div
        id="qp-homologacao-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="qp-homologacao-title"
        tabIndex={-1}
        onKeyDown={handleDialogKeyDown}
        className="qp-homologacao-dialog bg-white rounded-3xl shadow-2xl max-w-2xl w-full flex flex-col max-h-[95vh] overflow-hidden border border-slate-200 animate-fade-in-up">
        
        {/* TOPO: LOGO QUALIBRA + BADGE DE SESSÃO */}
        <div className="p-6 border-b border-slate-100 flex items-center justify-between flex-shrink-0">
          <QualibraLogo size="md" showText={true} />
          
          <div className="px-3.5 py-1 rounded-full border border-amber-300 bg-amber-50/60 text-amber-900 font-mono font-bold text-[10px] tracking-wider uppercase flex items-center gap-1.5 shadow-2xs">
            <span>🔒</span>
            <span>SESSÃO DE HOMOLOGAÇÃO</span>
          </div>
        </div>

        {/* CORPO DE TEXTO COM OS 5 CARDS */}
        <div className="qp-homologacao-body p-6 lg:p-8 overflow-y-auto space-y-4 text-xs font-sans leading-relaxed text-slate-600">
          
          <div className="flex items-center gap-2.5 pb-1">
            <ShieldCheck className="w-6 h-6 text-emerald-600 flex-shrink-0" />
            <h2 id="qp-homologacao-title" className="text-xl font-extrabold text-slate-900 tracking-tight">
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

        <div className="qp-homologacao-footer p-6 border-t border-slate-100 bg-white flex-shrink-0">

          <button
            type="button"
            onClick={handleCancel}
            className="qp-homologacao-cancel"
          >
            Voltar
          </button>
          <button
            onClick={handleAccept}
            disabled={!declarouCiencia}
            className={`w-full py-4 px-6 rounded-2xl font-black text-sm text-white shadow-xl flex items-center justify-center gap-2 transition-all cursor-pointer ${
              declarouCiencia ? 'bg-slate-900 hover:bg-slate-800 active:scale-95' : 'bg-slate-900/60 opacity-60 cursor-not-allowed'
            }`}
          >
            <span>Confirmar Ciência e Acessar</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

      </div>
    </div>,
    document.body
  );
}

export default TermoHomologacaoModal;