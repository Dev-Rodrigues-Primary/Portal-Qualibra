import React, { useState, useMemo, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Breadcrumbs } from '../../components/navigation/Breadcrumbs';
import { QualibraLogo } from '../../components/common/QualibraLogo';
import { 
  ShieldCheck, 
  CheckCircle2, 
  ArrowRight, 
  Smartphone, 
  Monitor, 
  QrCode, 
  AlertOctagon,
  FileWarning,
  MessageSquare,
  Lock,
  HeartHandshake,
  Coffee,
  Sparkles,
  Zap,
  Check
} from 'lucide-react';

export function EstamosAquiPage() {
  const [mostrarAvisoInicial, setMostrarAvisoInicial] = useState(true);
  const [modalMontado, setModalMontado] = useState(false);
  const [declarouOpcao, setDeclarouOpcao] = useState(false);

  const [step, setStep] = useState('escolha'); // 'escolha' | 'triagem' | 'formulario' | 'revisao' | 'sucesso'
  const [tipoCanal, setTipoCanal] = useState(null); // 'apoio' | 'denuncia'

  // CONFLITOS DE INTERESSE
  const [envolvidos, setEnvolvidos] = useState({ rh: false, gerencia: false, donos: false, nenhum: false, prefiroNaoInformar: false });
  const [destinatario, setDestinatario] = useState('');

  // RISCO IMEDIATO
  const [riscoImediato, setRiscoImediato] = useState('');

  // CAMPOS
  const [assuntosDenuncia, setAssuntosDenuncia] = useState([]);
  const [descricaoDenuncia, setDescricaoDenuncia] = useState('');
  const [dataPeriodo, setDataPeriodo] = useState('');
  const [localSetor, setLocalSetor] = useState('');
  const [envolvidosIniciais, setEnvolvidosIniciais] = useState('');

  const [assuntosApoio, setAssuntosApoio] = useState([]);
  const [explicacaoApoio, setExplicacaoApoio] = useState('');
  const [ajudaEsperada, setAjudaEsperada] = useState('');
  const [impactoBemEstar, setImpactoBemEstar] = useState('');

  const [enviando, setEnviando] = useState(false);

  useEffect(() => {
    setModalMontado(true);
    if (mostrarAvisoInicial) {
      document.body.style.overflow = 'hidden';
    }
    return () => { document.body.style.overflow = 'auto'; };
  }, [mostrarAvisoInicial]);

  const fecharModalContinuarPC = () => {
    setMostrarAvisoInicial(false);
    document.body.style.overflow = 'auto';
  };

  const urlAtualDoCanal = useMemo(() => {
    if (typeof window !== 'undefined') {
      return `${window.location.origin}/estamos-aqui`;
    }
    return 'http://portalqualibra.local/estamos-aqui';
  }, []);

  const qrCodeUrl = useMemo(() => {
    return `https://api.qrserver.com/v1/create-qr-code/?size=240x240&margin=10&data=${encodeURIComponent(urlAtualDoCanal)}`;
  }, [urlAtualDoCanal]);

  const listaAssuntosApoio = [
    'Sobrecarga de trabalho ou rotina acelerada',
    'Dificuldades de relacionamento e clima na equipe',
    'Orientação sobre como agir em uma situação específica',
    'Dúvidas sobre procedimentos internos ou conduta',
    'Outro assunto / Gostaria de relatar'
  ];

  const listaAssuntosDenuncia = [
    'Assédio moral, constrangimento ou humilhação',
    'Assédio sexual ou conduta inadequada',
    'Discriminação ou preconceito',
    'Ameaças, agressões verbais ou violência',
    'Retaliação por apontar problemas',
    'Desvios de conduta, fraudes ou irregularidades',
    'Riscos à segurança ou saúde no trabalho',
    'Outro assunto / Prefiro descrever'
  ];

  const toggleAssunto = (item, lista, setter) => {
    setter(lista.includes(item) ? lista.filter(i => i !== item) : [...lista, item]);
  };

  const handleEnvolvidosChange = (key) => {
    if (key === 'nenhum' || key === 'prefiroNaoInformar') {
      setEnvolvidos({ rh: false, gerencia: false, donos: false, nenhum: key === 'nenhum', prefiroNaoInformar: key === 'prefiroNaoInformar' });
    } else {
      setEnvolvidos(prev => ({ ...prev, [key]: !prev[key], nenhum: false, prefiroNaoInformar: false }));
    }
    setDestinatario('');
  };

  const rhBloqueado = envolvidos.rh;
  const gerenciaBloqueada = envolvidos.gerencia;
  const donosBloqueados = envolvidos.donos;
  const todosBloqueados = rhBloqueado && gerenciaBloqueada && donosBloqueados;

  const handleSimularEnvio = () => {
    setEnviando(true);
    setTimeout(() => {
      setEnviando(false);
      setStep('sucesso');
    }, 1800);
  };

  return (
    <div className="space-y-6 pb-20 animate-fade-in-up">
      
      {/* BREADCRUMBS */}
      <div className="no-print">
        <Breadcrumbs items={[{ label: 'Gente & Cultura' }, { label: 'Canal Estamos Aqui' }]} />
      </div>

      {/* ============================================================ */}
      {/* MODAL COM SCANNER LASER BIOMÉTRICO (ESTILO APPLE / TESLA)    */}
      {/* ============================================================ */}
      {mostrarAvisoInicial && modalMontado && createPortal(
        <div className="fixed inset-0 z-[99999] flex items-center justify-center p-4 sm:p-6 bg-slate-950/80 backdrop-blur-md animate-fade-in">
          
          <div className="relative bg-white rounded-3xl shadow-2xl max-w-xl w-full flex flex-col max-h-[95vh] overflow-hidden border border-amber-200/90 animate-fade-in-up">
            
            {/* TOPO COM LOGO E BADGE DOURADA */}
            <div className="p-6 border-b border-stone-100 flex items-center justify-between flex-shrink-0 bg-gradient-to-r from-amber-50/70 via-stone-50 to-white">
              <QualibraLogo size="md" showText={true} />
              
              <div className="px-3.5 py-1 rounded-full border border-amber-300 bg-amber-100/70 text-amber-950 font-mono font-bold text-[10px] tracking-wider uppercase flex items-center gap-1.5 shadow-2xs">
                <ShieldCheck className="w-3.5 h-3.5 text-amber-700" />
                <span>ACESSO SEGURO & CONFIDENCIAL</span>
              </div>
            </div>

            {/* CORPO DO AVISO COM SCANNER LASER */}
            <div className="p-6 lg:p-8 overflow-y-auto space-y-5 text-xs font-sans leading-relaxed text-stone-600">
              
              <div className="text-center space-y-1.5">
                <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
                  Estamos Aqui — Um espaço para te ouvir
                </h2>
                <p className="text-xs text-stone-500 font-medium max-w-sm mx-auto">
                  Ambiente acolhedor, seguro e confidencial criado para você dialogar com a liderança e RH.
                </p>
              </div>

              {/* CARD 1: RECOMENDAÇÃO AMIGÁVEL DO CELULAR */}
              <div className="p-4 rounded-2xl bg-amber-50/70 border border-amber-200 text-amber-950 space-y-1 text-left">
                <b className="text-amber-900 block font-extrabold flex items-center gap-1.5 text-xs">
                  <Smartphone className="w-4 h-4 text-amber-700" />
                  1. Uma recomendação para o seu conforto: Use o celular pessoal
                </b>
                <p className="text-[11px] text-amber-900/90 leading-relaxed font-sans">
                  Para que você tenha total tranquilidade e privacidade — sem receio de que colegas visualizem sua tela no escritório —, <b>recomendamos que utilize o seu smartphone pessoal</b>.
                </p>
              </div>

              {/* CARD 2: O PEDESTAL DO QR CODE COM LINHA DE LASER ANIMADA */}
              <div className="p-5 rounded-3xl bg-slate-900 text-white text-center space-y-3 relative overflow-hidden shadow-xl border border-slate-800">
                
                <span className="text-[10px] font-mono font-bold text-amber-400 uppercase tracking-widest block">
                  Aponte a Câmera do seu Smartphone
                </span>

                {/* Pedestal Branco do QR Code com Linha Laser Animada */}
                <div className="relative inline-block mx-auto bg-white p-3 rounded-2xl shadow-2xl border-4 border-amber-400/40">
                  <img 
                    src={qrCodeUrl} 
                    alt="QR Code do Canal Estamos Aqui" 
                    className="w-40 h-40 object-contain mx-auto"
                  />

                  {/* FEIXE DE LASER DOURADO QUE SOBE E DESCE NA ESTAMPA */}
                  <div 
                    className="absolute left-2 right-2 h-[3px] bg-gradient-to-r from-transparent via-amber-500 to-transparent shadow-[0_0_12px_#f59e0b] pointer-events-none animate-pulse"
                    style={{
                      top: '48%',
                      boxShadow: '0 0 15px #f59e0b, 0 0 5px #d97706'
                    }}
                  />
                </div>

                <p className="text-[10px] text-slate-400 font-mono">
                  * Basta seu smartphone estar no Wi-Fi da Qualibra ou conectado à VPN ZeroTier.
                </p>
              </div>

              {/* CARD 3: SIGILO E PRIVACIDADE */}
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 text-slate-700 flex items-start gap-2.5 text-[11px] text-left">
                <Lock className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" />
                <p>
                  <b>Proteção Absoluta:</b> Você não precisa se identificar e nenhum rastro do que você digitar permanece gravado neste computador corporativo.
                </p>
              </div>

              {/* CHECKBOX DE CIÊNCIA */}
              <div className="p-3.5 rounded-2xl bg-stone-50 border border-stone-200 text-left">
                <label className="flex items-start gap-3 cursor-pointer">
                  <input 
                    type="checkbox"
                    checked={declarouOpcao}
                    onChange={e => setDeclarouOpcao(e.target.checked)}
                    className="mt-0.5 w-4 h-4 rounded text-slate-900 border-slate-300 focus:ring-slate-900 cursor-pointer"
                  />
                  <span className="text-[11px] font-bold text-slate-800 leading-snug">
                    Estou ciente das recomendações e desejo continuar por este computador corporativo.
                  </span>
                </label>
              </div>

            </div>

            {/* RODAPÉ DO MODAL */}
            <div className="p-5 sm:p-6 border-t border-stone-100 bg-stone-50/70 flex flex-col sm:flex-row items-center justify-between gap-3 flex-shrink-0">
              <button
                type="button"
                onClick={() => window.location.href = '/'}
                className="w-full sm:w-auto px-5 py-3 bg-white hover:bg-stone-100 text-stone-600 font-bold text-xs rounded-xl border border-stone-200 transition-all cursor-pointer"
              >
                Voltar à Página Inicial
              </button>

              <button
                type="button"
                onClick={fecharModalContinuarPC}
                disabled={!declarouOpcao}
                className={`w-full sm:flex-1 py-3.5 px-6 rounded-2xl font-black text-xs sm:text-sm text-white shadow-xl flex items-center justify-center gap-2 transition-all cursor-pointer ${
                  declarouOpcao 
                    ? 'bg-slate-900 hover:bg-slate-800 active:scale-95' 
                    : 'bg-slate-900/60 opacity-50 cursor-not-allowed'
                }`}
              >
                <Monitor className="w-4 h-4 text-amber-400" />
                <span>Continuar por este Computador</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

          </div>
        </div>,
        document.body
      )}

      {/* HEADER BANNER QUENTE E EXECUTIVO */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-950 via-slate-900 to-amber-950/80 p-6 lg:p-8 text-white shadow-xl border border-amber-900/40">
        <div className="space-y-2 max-w-2xl">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-mono font-bold uppercase tracking-wider bg-amber-500/20 text-amber-300 border border-amber-400/30">
              <ShieldCheck className="w-3.5 h-3.5 text-amber-400" />
              Canal de Proteção & Escuta Ativa
            </span>
            <span className="text-[10px] font-mono text-slate-400">
              Sem identificação obrigatória • Sigilo absoluto
            </span>
          </div>

          <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
            Estamos Aqui — Diálogo & Ouvidoria Qualibra
          </h1>
          <p className="text-xs sm:text-sm text-stone-300 leading-relaxed font-sans">
            Um ambiente seguro e confortável construído para apoiar nossos colaboradores. Seja para alinhar rotinas ou comunicar situações com total discrição.
          </p>
        </div>
      </div>

      {/* CONTAINER DAS FERRAMENTAS DO CANAL */}
      <div className="rounded-3xl border border-amber-200/80 bg-white p-6 lg:p-10 shadow-sm space-y-6 max-w-4xl mx-auto">
        
        {/* ============================================================ */}
        {/* PASSO 1: ESCOLHA ENTRE PEDIR APOIO OU RELATO DE CONDUTA      */}
        {/* ============================================================ */}
        {step === 'escolha' && (
          <div className="space-y-6 py-2">
            <div className="text-center space-y-1.5 max-w-md mx-auto">
              <span className="text-xs font-mono font-bold text-amber-700 uppercase tracking-widest block">
                Selecione o Atendimento
              </span>
              <h2 className="text-xl sm:text-2xl font-black text-slate-900">
                Em que podemos te ajudar?
              </h2>
              <p className="text-xs text-slate-500">
                Escolha o canal adequado para que possamos prestar a melhor orientação técnica.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
              
              {/* PEDIR APOIO (COM ACONCHEGO) */}
              <button
                onClick={() => { setTipoCanal('apoio'); setStep('triagem'); }}
                className="p-6 rounded-3xl border-2 border-amber-200/90 bg-amber-50/40 hover:bg-amber-100/50 hover:border-amber-400 transition-all text-left space-y-3 cursor-pointer group shadow-2xs hover:shadow-md active:scale-98"
              >
                <div className="w-12 h-12 rounded-2xl bg-amber-100 text-amber-800 flex items-center justify-center group-hover:scale-105 transition-transform shadow-2xs">
                  <HeartHandshake className="w-6 h-6 text-amber-700" />
                </div>
                <div>
                  <h3 className="font-black text-base text-slate-900 group-hover:text-amber-950">
                    Solicitar Apoio & Orientação
                  </h3>
                  <p className="text-xs text-slate-600 mt-1 leading-relaxed font-sans">
                    Para conversar com tranquilidade sobre sobrecarga na rotina, momentos difíceis, alinhamento com colegas ou tirar dúvidas.
                  </p>
                </div>
                <div className="pt-1 flex items-center gap-1.5 text-xs font-bold text-amber-800 font-mono">
                  <span>Solicitar apoio</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                </div>
              </button>

              {/* RELATO DE CONDUTA */}
              <button
                onClick={() => { setTipoCanal('denuncia'); setStep('triagem'); }}
                className="p-6 rounded-3xl border-2 border-slate-200 bg-slate-50/60 hover:bg-slate-100 hover:border-slate-400 transition-all text-left space-y-3 cursor-pointer group shadow-2xs hover:shadow-md active:scale-98"
              >
                <div className="w-12 h-12 rounded-2xl bg-slate-900 text-white flex items-center justify-center group-hover:scale-105 transition-transform shadow-2xs">
                  <ShieldCheck className="w-6 h-6 text-emerald-400" />
                </div>
                <div>
                  <h3 className="font-black text-base text-slate-900 group-hover:text-slate-950">
                    Relatar uma Conduta ou Situação
                  </h3>
                  <p className="text-xs text-slate-600 mt-1 leading-relaxed font-sans">
                    Para comunicar de forma segura e sigilosa atitudes inadequadas, assédio, discriminação, fraudes ou riscos no trabalho.
                  </p>
                </div>
                <div className="pt-1 flex items-center gap-1.5 text-xs font-bold text-slate-800 font-mono">
                  <span>Fazer relato seguro</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                </div>
              </button>

            </div>

            <div className="p-3.5 rounded-2xl bg-amber-50/60 border border-amber-200 text-[11px] text-amber-950 flex items-start gap-2.5 font-sans">
              <Coffee className="w-4 h-4 text-amber-700 flex-shrink-0 mt-0.5" />
              <span>
                <b>Espaço Confortável:</b> Este canal foi criado para acolher e melhorar nosso dia a dia com segurança. Se houver alguma emergência física ou médica grave, acione socorro público imediato (190 / 192).
              </span>
            </div>
          </div>
        )}

        {/* ============================================================ */}
        {/* PASSO 2: TRIAGEM DE CONFLITOS DE INTERESSE                   */}
        {/* ============================================================ */}
        {step === 'triagem' && (
          <div className="space-y-6 animate-fade-in">
            <div className="border-b border-slate-100 pb-3">
              <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-amber-800 block mb-0.5">
                Etapa 1 de 3 • Cuidado com o Destino
              </span>
              <h2 className="text-lg font-black text-slate-900">
                A situação envolve RH, Gerência ou um dos Donos?
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Para que o relato não seja direcionado a quem participou da situação, selecione:
              </p>
            </div>

            <div className="space-y-2">
              {[
                { key: 'rh', label: 'Envolve alguém do Recursos Humanos (RH)' },
                { key: 'gerencia', label: 'Envolve alguém da Gerência' },
                { key: 'donos', label: 'Envolve um dos Donos / Sócios da empresa' },
                { key: 'nenhum', label: 'Nenhum desses (Situação cotidiana ou entre colegas)' },
                { key: 'prefiroNaoInformar', label: 'Prefiro não informar quem está envolvido' }
              ].map(opt => (
                <label 
                  key={opt.key}
                  className={`flex items-center gap-3 p-3.5 rounded-2xl border transition-all cursor-pointer ${
                    envolvidos[opt.key] 
                      ? 'border-amber-500 bg-amber-50 text-amber-950 font-bold' 
                      : 'border-slate-200 bg-slate-50/50 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <input 
                    type="checkbox"
                    checked={envolvidos[opt.key]}
                    onChange={() => handleEnvolvidosChange(opt.key)}
                    className="w-4 h-4 rounded text-amber-600 border-slate-300 focus:ring-amber-500 cursor-pointer"
                  />
                  <span className="text-xs">{opt.label}</span>
                </label>
              ))}
            </div>

            <div className="pt-3 border-t border-slate-100 space-y-3">
              <label className="block text-xs font-bold text-slate-800 uppercase tracking-wider">
                Selecione o destinatário do seu relato:
              </label>

              {todosBloqueados ? (
                <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 text-xs leading-relaxed">
                  <b>Todos os destinatários internos foram indicados.</b>
                  <p className="mt-1">Neste caso, a empresa orienta buscar auxílio externo independente ou órgãos de fiscalização do trabalho.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {[
                    { id: 'rh', label: 'Recursos Humanos (RH)', bloqueado: rhBloqueado, sub: 'Recebido pela equipe de RH.' },
                    { id: 'gerencia', label: 'Gerência Operacional', bloqueado: gerenciaBloqueada, sub: 'Recebido pela liderança da área.' },
                    { id: 'donos', label: 'Donos / Sócios', bloqueado: donosBloqueados, sub: 'Acesso reservado aos sócios.' },
                    { id: 'nao_sei', label: 'Não sei para quem enviar', bloqueado: rhBloqueado, sub: 'Direciona ao RH para triagem.' }
                  ].map(d => (
                    <label 
                      key={d.id}
                      className={`p-3.5 rounded-2xl border transition-all ${
                        d.bloqueado 
                          ? 'border-slate-200 bg-slate-100 opacity-50 cursor-not-allowed' 
                          : destinatario === d.id
                            ? 'border-amber-500 bg-amber-50/80 text-amber-950 shadow-sm font-bold'
                            : 'border-slate-200 bg-white hover:bg-slate-50 cursor-pointer'
                      }`}
                    >
                      <input 
                        type="radio" 
                        name="destinatario_page_clean"
                        disabled={d.bloqueado}
                        checked={destinatario === d.id}
                        onChange={() => setDestinatario(d.id)}
                        className="sr-only"
                      />
                      <span className={`text-xs block ${d.bloqueado ? 'line-through text-slate-400' : 'font-bold'}`}>
                        {d.label}
                      </span>
                      <span className="text-[10px] text-slate-500 block mt-0.5">
                        {d.bloqueado ? 'Bloqueado por conflito indicado' : d.sub}
                      </span>
                    </label>
                  ))}
                </div>
              )}
            </div>

            <div className="pt-3 flex items-center justify-between border-t border-slate-100">
              <button
                onClick={() => setStep('escolha')}
                className="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 text-xs font-bold"
              >
                Voltar
              </button>
              <button
                disabled={!destinatario || todosBloqueados}
                onClick={() => setStep('formulario')}
                className="px-6 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:opacity-40 text-white font-bold text-xs flex items-center gap-1.5 transition-all cursor-pointer"
              >
                <span>Continuar</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}

        {/* ============================================================ */}
        {/* PASSO 3: FORMULÁRIO DO RELATO                                */}
        {/* ============================================================ */}
        {step === 'formulario' && (
          <div className="space-y-5 animate-fade-in">
            <div className="border-b border-slate-100 pb-3">
              <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-amber-800 block mb-0.5">
                Etapa 2 de 3 • Mensagem
              </span>
              <h2 className="text-lg font-black text-slate-900">
                {tipoCanal === 'apoio' ? 'Em que podemos apoiar você?' : 'Descreva a situação com tranquilidade'}
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Não é necessário colocar seu nome.
              </p>
            </div>

            {/* RISCO IMEDIATO */}
            <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
              <label className="block text-xs font-bold text-slate-800">
                Existe alguma situação de perigo imediato para você ou outra pessoa? *
              </label>
              <div className="flex gap-2">
                {[
                  { id: 'nao', label: 'Não' },
                  { id: 'sim', label: 'Sim' },
                  { id: 'nao_sei', label: 'Não sei avaliar' }
                ].map(r => (
                  <button
                    type="button"
                    key={r.id}
                    onClick={() => setRiscoImediato(r.id)}
                    className={`px-3 py-1.5 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
                      riscoImediato === r.id 
                        ? 'border-amber-500 bg-amber-50 text-amber-900 font-bold' 
                        : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    {r.label}
                  </button>
                ))}
              </div>

              {(riscoImediato === 'sim' || riscoImediato === 'nao_sei') && (
                <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs leading-relaxed">
                  <b>Aviso importante:</b> Este canal não possui atendimento imediato. Em emergências graves, procure auxílio policial (190) ou médico (192). O relato será marcado como prioritário internamente.
                </div>
              )}
            </div>

            {/* ASSUNTOS */}
            <div>
              <label className="block text-xs font-bold text-slate-800 mb-1.5">
                Qual é o assunto principal? *
              </label>
              <div className="flex flex-wrap gap-1.5">
                {(tipoCanal === 'apoio' ? listaAssuntosApoio : listaAssuntosDenuncia).map(item => {
                  const ativo = tipoCanal === 'apoio' 
                    ? assuntosApoio.includes(item) 
                    : assuntosDenuncia.includes(item);

                  return (
                    <button
                      type="button"
                      key={item}
                      onClick={() => {
                        if (tipoCanal === 'apoio') toggleAssunto(item, assuntosApoio, setAssuntosApoio);
                        else toggleAssunto(item, assuntosDenuncia, setAssuntosDenuncia);
                      }}
                      className={`px-3 py-1.5 rounded-xl text-xs font-medium border transition-all text-left cursor-pointer ${
                        ativo 
                          ? 'border-amber-500 bg-amber-50 text-amber-950 font-bold' 
                          : 'border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100'
                      }`}
                    >
                      {item}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* TEXTO PRINCIPAL */}
            <div>
              <label className="block text-xs font-bold text-slate-800 mb-1">
                {tipoCanal === 'apoio' ? 'Explique sua necessidade de apoio: *' : 'Descreva os fatos: *'}
              </label>
              <textarea 
                rows="4"
                value={tipoCanal === 'apoio' ? explicacaoApoio : descricaoDenuncia}
                onChange={e => {
                  if (tipoCanal === 'apoio') setExplicacaoApoio(e.target.value);
                  else setDescricaoDenuncia(e.target.value);
                }}
                placeholder={tipoCanal === 'apoio' 
                  ? "Conte o que tem enfrentado e como podemos apoiar você..." 
                  : "Descreva a situação. Se for citar colegas ou líderes, use apenas iniciais, cargo ou setor..."}
                className="w-full p-3.5 rounded-2xl border border-slate-300 bg-white text-slate-800 text-xs shadow-inner focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 resize-none leading-relaxed"
              />
            </div>

            {/* CAMPOS OPCIONAIS */}
            {tipoCanal === 'apoio' && (
              <div className="space-y-3 pt-2 border-t border-slate-100">
                <span className="text-[10px] font-mono font-bold uppercase text-slate-400 block">
                  Informações Opcionais
                </span>

                <div>
                  <label className="block text-[10px] text-slate-500 mb-0.5">Que ajuda ou orientação espera receber?</label>
                  <input 
                    type="text" 
                    value={ajudaEsperada} 
                    onChange={e => setAjudaEsperada(e.target.value)} 
                    placeholder="Ex: Alinhamento de rotina com o gestor..." 
                    className="w-full p-2.5 rounded-xl border border-slate-200 bg-slate-50 text-xs text-slate-800"
                  />
                </div>
              </div>
            )}

            {tipoCanal === 'denuncia' && (
              <div className="space-y-3 pt-2 border-t border-slate-100">
                <span className="text-[10px] font-mono font-bold uppercase text-slate-400 block">
                  Informações Opcionais
                </span>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] text-slate-500 mb-0.5">Quando aconteceu ou período?</label>
                    <input 
                      type="text" 
                      value={dataPeriodo} 
                      onChange={e => setDataPeriodo(e.target.value)} 
                      placeholder="Ex: Último mês" 
                      className="w-full p-2.5 rounded-xl border border-slate-200 bg-slate-50 text-xs text-slate-800"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] text-slate-500 mb-0.5">Pessoas envolvidas (Apenas iniciais ou cargo)</label>
                    <input 
                      type="text" 
                      value={envolvidosIniciais} 
                      onChange={e => setEnvolvidosIniciais(e.target.value)} 
                      placeholder="Ex: C.S., Analista Fiscal" 
                      className="w-full p-2.5 rounded-xl border border-slate-200 bg-slate-50 text-xs text-slate-800"
                    />
                  </div>
                </div>
              </div>
            )}

            <div className="pt-3 flex items-center justify-between border-t border-slate-100">
              <button
                onClick={() => setStep('triagem')}
                className="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 text-xs font-bold"
              >
                Voltar
              </button>
              <button
                disabled={
                  !riscoImediato || 
                  (tipoCanal === 'apoio' ? (!explicacaoApoio.trim() || assuntosApoio.length === 0) : (!descricaoDenuncia.trim() || assuntosDenuncia.length === 0))
                }
                onClick={() => setStep('revisao')}
                className="px-6 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:opacity-40 text-white font-bold text-xs flex items-center gap-1.5 transition-all cursor-pointer"
              >
                <span>Revisar Respostas</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}

        {/* ============================================================ */}
        {/* PASSO 4: REVISÃO                                             */}
        {/* ============================================================ */}
        {step === 'revisao' && (
          <div className="space-y-5 animate-fade-in">
            <div className="border-b border-slate-100 pb-3">
              <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-amber-800 block mb-0.5">
                Etapa 3 de 3 • Confirmação
              </span>
              <h2 className="text-lg font-black text-slate-900">
                Revise suas informações
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Confira o conteúdo antes do envio confidencial.
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 space-y-3 font-mono text-xs">
              <div>
                <span className="text-slate-400 uppercase block font-bold text-[10px]">Tipo:</span>
                <span className="text-slate-900 font-bold uppercase">
                  {tipoCanal === 'apoio' ? 'Pedido de Apoio & Orientação' : 'Relato de Conduta'}
                </span>
              </div>

              <div>
                <span className="text-slate-400 uppercase block font-bold text-[10px]">Destinatário:</span>
                <span className="text-slate-900 font-bold">
                  {destinatario === 'rh' && 'Recursos Humanos (RH)'}
                  {destinatario === 'gerencia' && 'Gerência Operacional'}
                  {destinatario === 'donos' && 'Donos / Sócios'}
                  {destinatario === 'nao_sei' && 'Recursos Humanos (Triagem)'}
                </span>
              </div>

              <div>
                <span className="text-slate-400 uppercase block font-bold text-[10px]">Assunto(s):</span>
                <span className="text-slate-800 font-sans">
                  {(tipoCanal === 'apoio' ? assuntosApoio : assuntosDenuncia).join(' • ')}
                </span>
              </div>

              <div>
                <span className="text-slate-400 uppercase block font-bold text-[10px]">Descrição:</span>
                <p className="text-slate-700 font-sans whitespace-pre-wrap leading-relaxed mt-1 bg-white p-3 rounded-xl border border-slate-200">
                  {tipoCanal === 'apoio' ? explicacaoApoio : descricaoDenuncia}
                </p>
              </div>
            </div>

            <div className="pt-3 flex items-center justify-between border-t border-slate-100">
              <button
                disabled={enviando}
                onClick={() => setStep('formulario')}
                className="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 text-xs font-bold"
              >
                Ajustar Texto
              </button>

              <button
                disabled={enviando}
                onClick={handleSimularEnvio}
                className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs flex items-center gap-2 cursor-pointer shadow transition-all"
              >
                {enviando ? (
                  <span>Transmitindo com segurança...</span>
                ) : (
                  <span>Confirmar e Enviar</span>
                )}
              </button>
            </div>
          </div>
        )}

        {/* ============================================================ */}
        {/* PASSO 5: SUCESSO                                             */}
        {/* ============================================================ */}
        {step === 'sucesso' && (
          <div className="py-10 text-center space-y-4 animate-fade-in max-w-md mx-auto">
            <div className="w-14 h-14 rounded-full bg-emerald-100 border-2 border-emerald-500 text-emerald-700 flex items-center justify-center mx-auto shadow-md">
              <CheckCircle2 className="w-8 h-8" />
            </div>

            <div className="space-y-1">
              <h3 className="text-xl font-black text-slate-900">
                Relato Transmitido com Confirmação
              </h3>
              <p className="text-xs text-slate-500 leading-relaxed font-sans">
                Suas informações foram entregues ao destino selecionado e serão processadas com estrito sigilo.
              </p>
            </div>

            <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 text-[11px] font-mono text-slate-500 text-left space-y-1">
              <span className="text-slate-800 font-bold block">Orientações:</span>
              <p>• Não há necessidade de guardar comprovantes.</p>
              <p>• Você pode fechar esta tela a qualquer momento.</p>
            </div>

            <button
              onClick={() => window.location.href = '/'}
              className="px-6 py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-xl transition-all cursor-pointer"
            >
              Voltar à Página Inicial
            </button>
          </div>
        )}

      </div>

      {/* NOTA DE AUDITORIA */}
      <div className="text-center text-[10px] font-mono text-slate-400 space-y-0.5 pt-2">
        <p>Programa de Integridade e Acolhimento • Grupo Qualibra Contabilidade</p>
        <p>© 2026 GRUPO QUALIBRA CONTABILIDADE</p>
      </div>

    </div>
  );
}

export default EstamosAquiPage;