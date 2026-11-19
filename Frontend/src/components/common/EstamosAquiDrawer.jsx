import React, { useState } from 'react';
import { usePortal } from '../../context/PortalContext';
import { 
  X, 
  HeartHandshake, 
  FileWarning, 
  ShieldCheck, 
  AlertOctagon, 
  ArrowRight, 
  ArrowLeft, 
  CheckCircle2, 
  Lock,
  UserX,
  AlertTriangle
} from 'lucide-react';

export function EstamosAquiDrawer() {
  const { isEstamosAquiOpen, setIsEstamosAquiOpen } = usePortal();
  
  const [step, setStep] = useState('escolha'); // 'escolha' | 'triagem' | 'formulario' | 'revisao' | 'sucesso'
  const [tipoCanal, setTipoCanal] = useState(null); // 'denuncia' | 'apoio'

  // CONFLITOS DE INTERESSE
  const [envolvidos, setEnvolvidos] = useState({ rh: false, gerencia: false, donos: false, nenhum: false, prefiroNaoInformar: false });
  const [destinatario, setDestinatario] = useState('');

  // RISCO IMEDIATO
  const [riscoImediato, setRiscoImediato] = useState(''); // 'sim' | 'nao' | 'nao_sei'

  // CAMPOS DE DENÚNCIA
  const [assuntosDenuncia, setAssuntosDenuncia] = useState([]);
  const [descricaoDenuncia, setDescricaoDenuncia] = useState('');
  const [dataPeriodo, setDataPeriodo] = useState('');
  const [localSetor, setLocalSetor] = useState('');
  const [frequencia, setFrequencia] = useState('');
  const [continuaAcontecendo, setContinuaAcontecendo] = useState('');
  const [relacaoFato, setRelacaoFato] = useState('');
  const [temTestemunhas, setTemTestemunhas] = useState('');
  const [envolvidosIniciais, setEnvolvidosIniciais] = useState('');

  // CAMPOS DE APOIO
  const [assuntosApoio, setAssuntosApoio] = useState([]);
  const [explicacaoApoio, setExplicacaoApoio] = useState('');
  const [ajudaEsperada, setAjudaEsperada] = useState('');
  const [impactoBemEstar, setImpactoBemEstar] = useState('');
  const [tempoAcontece, setTempoAcontece] = useState('');
  const [apoioContinua, setApoioContinua] = useState('');
  const [jaBuscouAjuda, setJaBuscouAjuda] = useState('');

  const [enviando, setEnviando] = useState(false);

  if (!isEstamosAquiOpen) return null;

  const fecharTudo = () => {
    setIsEstamosAquiOpen(false);
    // Reseta o fluxo após fechar
    setTimeout(() => {
      setStep('escolha');
      setTipoCanal(null);
      setDestinatario('');
      setRiscoImediato('');
      setDescricaoDenuncia('');
      setExplicacaoApoio('');
    }, 300);
  };

  const listaAssuntosDenuncia = [
    'Assédio moral, humilhação ou constrangimento',
    'Assédio sexual',
    'Discriminação ou preconceito',
    'Ameaças, agressões ou violência',
    'Retaliação por relatar uma situação',
    'Fraudes, irregularidades ou desvios de conduta',
    'Riscos à saúde ou à segurança no trabalho',
    'Outro assunto / Prefiro descrever'
  ];

  const listaAssuntosApoio = [
    'Conflitos e relacionamentos no trabalho',
    'Sobrecarga ou dificuldades na rotina de trabalho',
    'Sofrimento emocional',
    'Orientação sobre como agir em uma situação',
    'Direitos, procedimentos ou dúvidas internas',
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

  const handleTransmitirRelato = () => {
    setEnviando(true);
    // Simula a confirmação real do serviço protegido (sem salvar em localStorage)
    setTimeout(() => {
      setEnviando(false);
      setStep('sucesso');
    }, 1500);
  };

  return (
    <div className="fixed inset-0 z-[100] flex justify-end animate-fade-in">
      {/* Backdrop de Foco */}
      <div 
        className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs transition-opacity"
        onClick={fecharTudo}
      />

      {/* Painel Lateral Deslizante (Slide-Over) */}
      <div className="relative w-full max-w-xl bg-slate-900 text-slate-100 h-full shadow-2xl flex flex-col z-10 border-l border-slate-800 animate-slide-in-right overflow-hidden">
        
        {/* CABEÇALHO DO PAINEL */}
        <div className="p-5 border-b border-slate-800 bg-slate-950/80 flex items-center justify-between flex-shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-slate-800 border border-slate-700 flex items-center justify-center text-rose-400">
              <ShieldCheck className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm font-black text-white tracking-tight">Estamos Aqui</h2>
              <span className="text-[10px] font-mono text-slate-400 block leading-tight">Canal de Denúncias & Apoio Qualibra</span>
            </div>
          </div>

          <button 
            onClick={fecharTudo}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition cursor-pointer"
            title="Fechar Painel (Esc)"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* CORPO DO FLUXO COM SCROLL */}
        <div className="p-6 overflow-y-auto flex-grow space-y-6 text-xs font-sans leading-relaxed">
          
          {/* ============================================================ */}
          {/* PASSO 1: ESCOLHA ENTRE DENÚNCIA OU APOIO                     */}
          {/* ============================================================ */}
          {step === 'escolha' && (
            <div className="space-y-6 py-2">
              <div className="space-y-1.5">
                <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-rose-400 block">
                  Espaço Seguro & Acolhedor
                </span>
                <h3 className="text-lg font-black text-white">
                  Um espaço para pedir apoio ou relatar uma situação no trabalho.
                </h3>
                <p className="text-slate-400 leading-relaxed text-xs">
                  Este canal não oferece atendimento imediato. Evite incluir seu nome ou dados pessoais desnecessários.
                </p>
              </div>

              <div className="space-y-3 pt-2">
                <button
                  onClick={() => { setTipoCanal('denuncia'); setStep('triagem'); }}
                  className="w-full p-4 rounded-2xl border border-slate-800 bg-slate-950/60 hover:bg-slate-800/80 hover:border-slate-700 transition-all text-left flex items-start gap-3.5 cursor-pointer group"
                >
                  <div className="w-10 h-10 rounded-xl bg-rose-950/60 border border-rose-800/40 flex items-center justify-center text-rose-400 flex-shrink-0 group-hover:scale-105 transition-transform">
                    <FileWarning className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="font-bold text-sm text-white group-hover:text-rose-300 transition-colors">
                      Fazer uma Denúncia
                    </h4>
                    <p className="text-[11px] text-slate-400 mt-0.5 leading-relaxed">
                      Relatar assédio moral, assédio sexual, discriminação, irregularidades, violência ou outras situações.
                    </p>
                  </div>
                </button>

                <button
                  onClick={() => { setTipoCanal('apoio'); setStep('triagem'); }}
                  className="w-full p-4 rounded-2xl border border-slate-800 bg-slate-950/60 hover:bg-slate-800/80 hover:border-slate-700 transition-all text-left flex items-start gap-3.5 cursor-pointer group"
                >
                  <div className="w-10 h-10 rounded-xl bg-indigo-950/60 border border-indigo-800/40 flex items-center justify-center text-indigo-400 flex-shrink-0 group-hover:scale-105 transition-transform">
                    <HeartHandshake className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="font-bold text-sm text-white group-hover:text-indigo-300 transition-colors">
                      Pedir Apoio
                    </h4>
                    <p className="text-[11px] text-slate-400 mt-0.5 leading-relaxed">
                      Solicitar orientação sobre conflitos, sobrecarga, dificuldades emocionais ou dúvidas internas.
                    </p>
                  </div>
                </button>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-950/80 border border-slate-800 text-[11px] text-slate-400 flex items-start gap-2.5 font-mono">
                <AlertOctagon className="w-4 h-4 text-amber-500 flex-shrink-0 mt-0.5" />
                <span>
                  Em situações com risco imediato à vida, acione diretamente os serviços públicos de emergência (190 / 192).
                </span>
              </div>
            </div>
          )}

          {/* ============================================================ */}
          {/* PASSO 2: TRIAGEM DE CONFLITO DE INTERESSES                   */}
          {/* ============================================================ */}
          {step === 'triagem' && (
            <div className="space-y-5 animate-fade-in">
              <div className="border-b border-slate-800 pb-3">
                <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-rose-400 block mb-0.5">
                  Etapa 1 de 3 • Triagem de Destino
                </span>
                <h3 className="text-base font-black text-white">
                  A situação envolve RH, Gerência ou um dos Donos?
                </h3>
                <p className="text-slate-400 text-xs mt-0.5">
                  Isso define quais destinatários estarão disponíveis para receber seu relato sem conflitos.
                </p>
              </div>

              {/* OPÇÕES DE ENVOLVIDOS */}
              <div className="space-y-2">
                {[
                  { key: 'rh', label: 'Envolve alguém do Recursos Humanos (RH)' },
                  { key: 'gerencia', label: 'Envolve alguém da Gerência' },
                  { key: 'donos', label: 'Envolve um dos Donos / Sócios da empresa' },
                  { key: 'nenhum', label: 'Nenhum desses' },
                  { key: 'prefiroNaoInformar', label: 'Prefiro não informar' }
                ].map(opt => (
                  <label 
                    key={opt.key}
                    className={`flex items-center gap-3 p-3 rounded-xl border transition-all cursor-pointer ${
                      envolvidos[opt.key] 
                        ? 'border-indigo-500 bg-indigo-950/40 text-white' 
                        : 'border-slate-800 bg-slate-950/40 text-slate-300 hover:border-slate-700'
                    }`}
                  >
                    <input 
                      type="checkbox"
                      checked={envolvidos[opt.key]}
                      onChange={() => handleEnvolvidosChange(opt.key)}
                      className="w-4 h-4 rounded text-indigo-600 border-slate-700 bg-slate-900 focus:ring-indigo-500 cursor-pointer"
                    />
                    <span className="text-xs font-medium">{opt.label}</span>
                  </label>
                ))}
              </div>

              {/* SELEÇÃO DO DESTINATÁRIO */}
              <div className="pt-3 border-t border-slate-800 space-y-2.5">
                <label className="block text-xs font-bold text-slate-200 uppercase tracking-wider">
                  Selecione o destinatário do relato:
                </label>

                {todosBloqueados ? (
                  <div className="p-3.5 rounded-xl bg-rose-950/60 border border-rose-800 text-rose-200 text-xs">
                    <b>Todos os destinatários internos estão envolvidos.</b>
                    <p className="mt-1">A empresa orienta que você busque um canal alternativo externo ou entidades competentes de fiscalização.</p>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {[
                      { id: 'rh', label: 'RH (Recursos Humanos)', bloqueado: rhBloqueado, sub: 'Recebido pela equipe de RH.' },
                      { id: 'gerencia', label: 'Gerência Geral', bloqueado: gerenciaBloqueada, sub: 'Recebido pela liderança operacional.' },
                      { id: 'donos', label: 'Donos / Sócios', bloqueado: donosBloqueados, sub: 'Ambos os donos terão acesso ao relato.' },
                      { id: 'nao_sei', label: 'Não sei para quem enviar', bloqueado: rhBloqueado, sub: 'Direciona automaticamente ao RH.' }
                    ].map(d => (
                      <label 
                        key={d.id}
                        className={`flex items-start gap-3 p-3 rounded-xl border transition-all ${
                          d.bloqueado 
                            ? 'border-slate-800 bg-slate-950/20 opacity-40 cursor-not-allowed' 
                            : destinatario === d.id
                              ? 'border-indigo-500 bg-indigo-950/50 text-white shadow-sm'
                              : 'border-slate-800 bg-slate-950/40 hover:border-slate-700 cursor-pointer'
                        }`}
                      >
                        <input 
                          type="radio" 
                          name="destinatario_drawer"
                          disabled={d.bloqueado}
                          checked={destinatario === d.id}
                          onChange={() => setDestinatario(d.id)}
                          className="mt-0.5 text-indigo-600 focus:ring-indigo-500"
                        />
                        <div>
                          <span className={`font-bold text-xs block ${d.bloqueado ? 'line-through text-slate-500' : ''}`}>
                            {d.label}
                          </span>
                          <span className="text-[10px] text-slate-400 block mt-0.5">
                            {d.bloqueado ? 'Bloqueado por envolvimento declarado' : d.sub}
                          </span>
                        </div>
                      </label>
                    ))}
                  </div>
                )}
              </div>

              <div className="pt-3 flex items-center justify-between border-t border-slate-800">
                <button
                  onClick={() => setStep('escolha')}
                  className="px-3.5 py-2 rounded-xl border border-slate-800 text-slate-400 hover:text-white text-xs font-bold"
                >
                  Voltar
                </button>
                <button
                  disabled={!destinatario || todosBloqueados}
                  onClick={() => setStep('formulario')}
                  className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 text-white font-bold text-xs flex items-center gap-1.5 transition-all cursor-pointer"
                >
                  <span>Preencher Relato</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}

          {/* ============================================================ */}
          {/* PASSO 3: FORMULÁRIO ESPECÍFICO                               */}
          {/* ============================================================ */}
          {step === 'formulario' && (
            <div className="space-y-5 animate-fade-in">
              <div className="border-b border-slate-800 pb-3">
                <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-rose-400 block mb-0.5">
                  Etapa 2 de 3 • Preenchimento
                </span>
                <h3 className="text-base font-black text-white">
                  {tipoCanal === 'denuncia' ? 'Relato de Denúncia' : 'Solicitação de Apoio'}
                </h3>
              </div>

              {/* RISCO IMEDIATO */}
              <div className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800 space-y-2">
                <label className="block text-xs font-bold text-slate-200">
                  Há risco imediato à sua segurança física ou de terceiros? *
                </label>
                <div className="flex gap-2">
                  {[
                    { id: 'sim', label: 'Sim' },
                    { id: 'nao', label: 'Não' },
                    { id: 'nao_sei', label: 'Não sei avaliar' }
                  ].map(r => (
                    <button
                      type="button"
                      key={r.id}
                      onClick={() => setRiscoImediato(r.id)}
                      className={`px-3 py-1.5 rounded-lg border text-xs font-bold transition-all cursor-pointer ${
                        riscoImediato === r.id 
                          ? 'border-rose-500 bg-rose-950 text-white' 
                          : 'border-slate-800 bg-slate-900 text-slate-400 hover:text-white'
                      }`}
                    >
                      {r.label}
                    </button>
                  ))}
                </div>

                {(riscoImediato === 'sim' || riscoImediato === 'nao_sei') && (
                  <div className="p-3 rounded-lg bg-rose-950/80 border border-rose-800 text-rose-200 text-[11px] leading-relaxed">
                    <b>Atenção:</b> Este canal não possui atendimento imediato. Se houver perigo iminente, busque ajuda policial (190) ou médica (192). O relato será marcado como prioritário, mas o canal não é emergencial.
                  </div>
                )}
              </div>

              {/* ASSUNTOS MÚLTIPLOS */}
              <div>
                <label className="block text-xs font-bold text-slate-200 mb-1.5">
                  Assunto (Permite mais de uma opção) *
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {(tipoCanal === 'denuncia' ? listaAssuntosDenuncia : listaAssuntosApoio).map(item => {
                    const ativo = tipoCanal === 'denuncia' 
                      ? assuntosDenuncia.includes(item) 
                      : assuntosApoio.includes(item);

                    return (
                      <button
                        type="button"
                        key={item}
                        onClick={() => {
                          if (tipoCanal === 'denuncia') toggleAssunto(item, assuntosDenuncia, setAssuntosDenuncia);
                          else toggleAssunto(item, assuntosApoio, setAssuntosApoio);
                        }}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-medium border transition-all text-left cursor-pointer ${
                          ativo 
                            ? 'border-indigo-500 bg-indigo-950 text-indigo-200 font-bold' 
                            : 'border-slate-800 bg-slate-950/60 text-slate-400 hover:border-slate-700'
                        }`}
                      >
                        {item}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* DESCRITIVO OBRIGATÓRIO */}
              <div>
                <label className="block text-xs font-bold text-slate-200 mb-1">
                  {tipoCanal === 'denuncia' ? 'Descreva o que aconteceu *' : 'Explique em que você precisa de apoio *'}
                </label>
                <textarea 
                  rows="4"
                  value={tipoCanal === 'denuncia' ? descricaoDenuncia : explicacaoApoio}
                  onChange={e => {
                    if (tipoCanal === 'denuncia') setDescricaoDenuncia(e.target.value);
                    else setExplicacaoApoio(e.target.value);
                  }}
                  placeholder={tipoCanal === 'denuncia' 
                    ? "Descreva os fatos com clareza. Não use nomes completos, apenas iniciais, cargo ou setor..." 
                    : "Conte o que está acontecendo e como podemos te orientar ou apoiar..."}
                  className="w-full p-3 rounded-xl border border-slate-800 bg-slate-950 text-slate-200 text-xs shadow-inner focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 resize-none leading-relaxed"
                />
              </div>

              {/* CAMPOS OPCIONAIS DE DENÚNCIA */}
              {tipoCanal === 'denuncia' && (
                <div className="space-y-3 pt-2 border-t border-slate-800">
                  <span className="text-[10px] font-mono font-bold uppercase text-slate-400 block">
                    Detalhes Opcionais
                  </span>

                  <div className="grid grid-cols-2 gap-2.5">
                    <div>
                      <label className="block text-[10px] text-slate-400 mb-0.5">Data ou período</label>
                      <input 
                        type="text" 
                        value={dataPeriodo} 
                        onChange={e => setDataPeriodo(e.target.value)} 
                        placeholder="Ex: Último mês" 
                        className="w-full p-2 rounded-lg border border-slate-800 bg-slate-950 text-xs text-slate-200"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] text-slate-400 mb-0.5">Local ou setor</label>
                      <input 
                        type="text" 
                        value={localSetor} 
                        onChange={e => setLocalSetor(e.target.value)} 
                        placeholder="Ex: Sala Fiscal" 
                        className="w-full p-2 rounded-lg border border-slate-800 bg-slate-950 text-xs text-slate-200"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] text-slate-400 mb-0.5">
                      Pessoas envolvidas (Apenas iniciais, cargo ou setor — sem nomes completos)
                    </label>
                    <input 
                      type="text" 
                      value={envolvidosIniciais} 
                      onChange={e => setEnvolvidosIniciais(e.target.value)} 
                      placeholder="Ex: J.S., Supervisor de Operações" 
                      className="w-full p-2 rounded-lg border border-slate-800 bg-slate-950 text-xs text-slate-200"
                    />
                  </div>
                </div>
              )}

              {/* CAMPOS OPCIONAIS DE APOIO */}
              {tipoCanal === 'apoio' && (
                <div className="space-y-3 pt-2 border-t border-slate-800">
                  <span className="text-[10px] font-mono font-bold uppercase text-slate-400 block">
                    Informações Adicionais (Opcionais)
                  </span>

                  <div>
                    <label className="block text-[10px] text-slate-400 mb-0.5">Que ajuda ou orientação espera receber?</label>
                    <input 
                      type="text" 
                      value={ajudaEsperada} 
                      onChange={e => setAjudaEsperada(e.target.value)} 
                      placeholder="Ex: Alinhamento de rotina, mediação..." 
                      className="w-full p-2 rounded-lg border border-slate-800 bg-slate-950 text-xs text-slate-200"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] text-slate-400 mb-0.5">Como a situação afeta seu trabalho ou bem-estar?</label>
                    <input 
                      type="text" 
                      value={impactoBemEstar} 
                      onChange={e => setImpactoBemEstar(e.target.value)} 
                      placeholder="Ex: Cansaço excessivo, ansiedade..." 
                      className="w-full p-2 rounded-lg border border-slate-800 bg-slate-950 text-xs text-slate-200"
                    />
                  </div>
                </div>
              )}

              <div className="pt-3 flex items-center justify-between border-t border-slate-800">
                <button
                  onClick={() => setStep('triagem')}
                  className="px-3.5 py-2 rounded-xl border border-slate-800 text-slate-400 hover:text-white text-xs font-bold"
                >
                  Voltar
                </button>
                <button
                  disabled={
                    !riscoImediato || 
                    (tipoCanal === 'denuncia' ? (!descricaoDenuncia.trim() || assuntosDenuncia.length === 0) : (!explicacaoApoio.trim() || assuntosApoio.length === 0))
                  }
                  onClick={() => setStep('revisao')}
                  className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 text-white font-bold text-xs flex items-center gap-1.5 transition-all cursor-pointer"
                >
                  <span>Revisar Respostas</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}

          {/* ============================================================ */}
          {/* PASSO 4: REVISÃO ANTES DO ENVIO                              */}
          {/* ============================================================ */}
          {step === 'revisao' && (
            <div className="space-y-5 animate-fade-in">
              <div className="border-b border-slate-800 pb-3">
                <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-rose-400 block mb-0.5">
                  Etapa 3 de 3 • Revisão Final
                </span>
                <h3 className="text-base font-black text-white">
                  Revise seu relato antes de confirmar
                </h3>
                <p className="text-slate-400 text-xs mt-0.5">
                  Nesta fase inicial, não há emissão de protocolo ou resposta individual pelo sistema.
                </p>
              </div>

              <div className="rounded-xl border border-slate-800 bg-slate-950 p-4 space-y-3 font-mono text-[11px]">
                <div>
                  <span className="text-slate-500 uppercase block font-bold">Tipo:</span>
                  <span className="text-indigo-400 font-bold uppercase">
                    {tipoCanal === 'denuncia' ? 'Denúncia Formal' : 'Pedido de Apoio'}
                  </span>
                </div>

                <div>
                  <span className="text-slate-500 uppercase block font-bold">Destinatário Autorizado:</span>
                  <span className="text-slate-200 font-bold">
                    {destinatario === 'rh' && 'Recursos Humanos (RH)'}
                    {destinatario === 'gerencia' && 'Gerência Geral'}
                    {destinatario === 'donos' && 'Donos / Sócios'}
                    {destinatario === 'nao_sei' && 'Recursos Humanos (Direcionamento Padrão)'}
                  </span>
                </div>

                <div>
                  <span className="text-slate-500 uppercase block font-bold">Assunto(s):</span>
                  <span className="text-slate-300">
                    {(tipoCanal === 'denuncia' ? assuntosDenuncia : assuntosApoio).join(' • ')}
                  </span>
                </div>

                <div>
                  <span className="text-slate-500 uppercase block font-bold">Conteúdo:</span>
                  <p className="text-slate-300 font-sans whitespace-pre-wrap leading-relaxed mt-0.5 bg-slate-900 p-2.5 rounded-lg border border-slate-800">
                    {tipoCanal === 'denuncia' ? descricaoDenuncia : explicacaoApoio}
                  </p>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 text-[11px] text-slate-400">
                O relato será transmitido ao destino definido com garantia de sigilo e sem retenção do texto no seu navegador.
              </div>

              <div className="pt-3 flex items-center justify-between border-t border-slate-800">
                <button
                  disabled={enviando}
                  onClick={() => setStep('formulario')}
                  className="px-3.5 py-2 rounded-xl border border-slate-800 text-slate-400 hover:text-white text-xs font-bold"
                >
                  Corrigir
                </button>

                <button
                  disabled={enviando}
                  onClick={handleTransmitirRelato}
                  className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs flex items-center gap-2 cursor-pointer shadow transition-all"
                >
                  {enviando ? (
                    <span>Transmitindo relato...</span>
                  ) : (
                    <span>Confirmar e Enviar</span>
                  )}
                </button>
              </div>
            </div>
          )}

          {/* ============================================================ */}
          {/* PASSO 5: SUCESSO & ORIENTAÇÃO FINAL                          */}
          {/* ============================================================ */}
          {step === 'sucesso' && (
            <div className="py-8 text-center space-y-4 animate-fade-in max-w-sm mx-auto">
              <div className="w-12 h-12 rounded-full bg-emerald-950 border border-emerald-500 text-emerald-400 flex items-center justify-center mx-auto shadow-md">
                <CheckCircle2 className="w-6 h-6" />
              </div>

              <div className="space-y-1">
                <h4 className="text-base font-black text-white">
                  Relato Enviado com Confirmação
                </h4>
                <p className="text-xs text-slate-400 leading-relaxed font-sans">
                  Seu relato foi recebido pelo destino selecionado e será tratado sob sigilo pelas pessoas autorizadas.
                </p>
              </div>

              <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 text-[10px] font-mono text-slate-400 text-left space-y-0.5">
                <span className="text-slate-300 font-bold block">Importante:</span>
                <p>• Não há necessidade de guardar comprovantes.</p>
                <p>• O painel pode ser fechado a qualquer momento.</p>
              </div>

              <button
                onClick={fecharTudo}
                className="px-6 py-2.5 bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs rounded-xl transition-all cursor-pointer"
              >
                Concluir e Fechar Painel
              </button>
            </div>
          )}

        </div>

        {/* RODAPÉ DO PAINEL */}
        <div className="p-4 border-t border-slate-800 bg-slate-950 text-[10px] font-mono text-slate-500 flex justify-between items-center flex-shrink-0">
          <span>Canal de Apoio Qualibra</span>
          <span>Lei nº 14.457/2022</span>
        </div>

      </div>
    </div>
  );
}

export default EstamosAquiDrawer;