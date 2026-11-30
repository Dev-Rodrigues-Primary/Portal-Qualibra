import catalog, { documentRoutines, documentTypes, payrollRoutine } from './catalog.js';
import { defaultIssuer } from './invoice-settings.js';
import { units, depts, today, monthAt, dueOn, uid, cents, money, plain, dateLabel, monthLabel, sum, sumPaid, status, actionable, empty, sample, billableContracts, generateMonthly, markEntry, completeTask, priceQuote, agendaDate, holidayName, isBusinessDay, isValidDate } from './model.js';
import { icon, esc, button, action, emptyBlock, tag, statusTag, unitTag, field, input, number, select, textArea, unitOptions, fmtPct, metric, table, headline, panelHead, notice, chart, taskItem, amountCell, dateCell } from './ui.js';

const shell = document.getElementById('shell');
const dialog = document.getElementById('dialog');
const themeLabel = () => document.documentElement.dataset.theme === 'dark' ? 'Tema claro' : 'Tema escuro';

function toggleTheme() {
  const theme = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
  document.documentElement.dataset.theme = theme;
  document.querySelector('meta[name="theme-color"]').content = theme === 'dark' ? '#141e2a' : '#f5f7fa';
  document.getElementById('theme-label').textContent = themeLabel();
  try { localStorage.setItem('qualifinance-theme', theme); } catch { /* O tema permanece ativo nesta página. */ }
}


const billingMethods = [['boleto','Boleto'],['pix','Pix'],['transfer','Transferência'],['other','Outro']];
const taxRegimes = ['Simples Nacional','Lucro Presumido','Lucro Real','MEI','Outro'].map(value=>[value,value]);
const quoteServices = [
  ['full','Contabilidade completa'],['fiscal','Escrituração fiscal'],['accounting','Escrituração contábil'],
  ['payroll','Departamento Pessoal'],['consulting','Consultoria'],['one-off','Serviço avulso'],
  ['tax','Recuperação tributária'],['other','Outro serviço'],
];
const newQuoteClient = '__prospect__';
const startMonth = today().slice(0,7);
const linkParams = new URLSearchParams(location.search);
const opensTaxHub = linkParams.get('origem') === 'tax-hub';
let billingFocus = opensTaxHub ? linkParams.get('cobranca') || '' : '';
let page = opensTaxHub?'billing':'overview';
let demo = false;
let example = sample();
let state = empty();
let revision = 0;
let availability = 'loading';
let provider = null;
let boletos = [];
let writing = false;
let syncingTax = false;
let mobileMenu = false;
let toastTimer;
let filters = { month:opensTaxHub?'':startMonth, unit:'', status:'', q:'', day:'', origin:opensTaxHub?'taxHub':'' };
let clientView = 'active';
let picked = new Set();
const pages = {
  overview:['Visão geral','home'], ledger:['Fluxo de caixa','ledger'], billing:['Cobranças e boletos','bank'],
  agenda:['Agenda financeira','agenda'], clients:['Clientes e contratos','people'], price:['Price e orçamentos','price'], settings:['Configurações','settings'],
};
const data = () => demo ? example : state;
const clientName = id => data().clients.find(c=>c.id===id)?.name || '—';
const quoteClientName = q => q.prospect?.name || clientName(q.client);
const quoteServiceName = q => quoteServices.find(([key])=>key===q.service)?.[1] || '';
const recurringQuote = q => q.unit==='accounting' && q.service!=='one-off';
const asOptions = (current = '') => [['','Selecione o cliente'],...data().clients
  .filter(c=>!c.archivedAt || c.id===current)
  .map(c=>[c.id,c.name+(c.archivedAt?' · Arquivado':'')])];
const onUnit = row => !filters.unit || row.unit === filters.unit;
const allDates = row => !filters.month || (row.month || row.due?.slice(0,7)) === filters.month;
const byDue = (a,b) => (a.due || '9999-12-31').localeCompare(b.due || '9999-12-31');
const collectionStatuses = [['Em aberto','Em aberto'],['Vencido','Vencidos'],['Sem vencimento','Sem vencimento'],['Baixa a conferir','Baixa a conferir'],['Acordo a conciliar','Acordos a conciliar'],['Cancelado','Cancelados'],['Conferir Tax Hub','Conferir Tax Hub'],['Retirada pelo Tax Hub','Retirada pelo Tax Hub']];
const upperFirst = value => value.charAt(0).toUpperCase()+value.slice(1);
const asVal = (form, key) => String(form.get(key) ?? '').trim();
const asNum = (form, key) => Number(asVal(form,key));
const nameCell = (primary, secondary) => '<strong>'+esc(primary)+'</strong>'+(secondary?'<small class="sub">'+esc(secondary)+'</small>':'');
const pState = id => demo ? null : boletos.find(row=>row.entry===id && ['production','external'].includes(row.mode)) ??
  boletos.find(row=>row.entry===id && row.mode===(provider||'sandbox')) ?? null;

async function api(path, options) {
  const response = await fetch('/api/finance'+path, { ...options, cache:'no-store', headers: { 'Content-Type':'application/json' } });
  const payload = await response.json().catch(()=>({}));
  if (!response.ok) throw Object.assign(new Error(payload.error || 'Serviço financeiro indisponível.'), {status:response.status});
  return payload;
}
function toast(message) {
  const t = document.getElementById('toast');
  t.textContent = message;
  t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(()=>t.classList.remove('show'),4600);
}
async function persist(change) {
  if (writing) throw new Error('Aguarde a gravação anterior.');
  const next = structuredClone(data());
  const result = change(next);
  if (demo) { example = next; return result; }
  if (availability!=='ready') throw new Error('Entre com sua conta para salvar a carteira.');
  writing = true;
  try {
    const { importSummary, ...delta } = next;
    for (const collection of ['entries','clients']) {
      const previous = new Map(state[collection].map(row=>[row.id,JSON.stringify(row)]));
      delta[collection] = next[collection].filter(row=>previous.get(row.id)!==JSON.stringify(row));
    }
    const saved = await api('', { method:'PUT',body:JSON.stringify({revision,state:delta,partial:true}) });
    revision = saved.revision;
    state = next;
    return result;
  } finally { writing = false; }
}
const filtersBar = (extra = '', months = true, all = true) =>
  '<div class="filters">'+(months ? field('Competência',input('month',filters.month,'month','data-filter')) : '')+
  field('Unidade',select('unit',[['','Todas as unidades'],...unitOptions],filters.unit,'data-filter'))+extra+
  (months&&all&&filters.month?button('Todos os meses','all-months','','small'):'')+'</div>';

const heroGraphic = '<svg class="hero-graphic" viewBox="0 0 520 158" aria-hidden="true"><path d="M27 155 128 104 199 117 275 66 334 88 432 31 519 51" fill="none" stroke="currentColor" stroke-opacity=".36" stroke-width="2"/><path d="M27 155 128 104 199 117 275 66 334 88 432 31 519 51V158H27Z" fill="currentColor" opacity=".13"/><g fill="none" stroke="currentColor" opacity=".38"><circle cx="430" cy="69" r="86"/><circle cx="430" cy="69" r="109"/><circle cx="430" cy="69" r="130"/></g><g fill="currentColor" opacity=".8"><circle cx="128" cy="104" r="3"/><circle cx="275" cy="66" r="4"/><circle cx="432" cy="31" r="4"/></g></svg>';

function overview() {
  const period = filters.month || startMonth;
  const all = data().entries.filter(onUnit);
  const paid = all.filter(e=>e.paid?.startsWith(period));
  const inPeriod = all.filter(e=>(e.due?.slice(0,7)||e.month)===period && actionable(e) && e.type==='in');
  const inc = sumPaid(paid.filter(e=>e.type==='in'));
  const out = sumPaid(paid.filter(e=>e.type==='out'));
  const due = sum(inPeriod);
  const expired = inPeriod.filter(e=>e.due && e.due<today());
  const tasks = data().tasks.filter(t=>!t.done && onUnit(t)).map(t=>({...t,due:agendaDate(t,data().settings)})).sort(byDue).slice(0,4);
  const recent = all.filter(e=>e.month===period || e.due?.startsWith(period) || e.paid?.startsWith(period)).sort((a,b)=>(b.paid||b.due||b.issuedOn||'').localeCompare(a.paid||a.due||a.issuedOn||'')).slice(0,5);
  return headline('Visão geral','Acompanhe o caixa e as pendências financeiras da Qualibra.',
    field('Mês de referência',input('month',period,'month','data-filter'))+button('Exportar CSV','export','down')+button('Novo lançamento','entry','plus','primary'))+
    '<section class="hero">'+heroGraphic+'<div class="hero-copy"><h2>Financeiro Qualibra</h2><p>Honorários da Tax, mensalidades da Contabilidade e repasses em um só lugar.</p></div><div class="hero-actions">'+button('Criar orçamento','quote','price')+'</div></section>'+
    (filters.unit?'<div class="notice">Exibindo '+esc(units[filters.unit])+'. '+button('Ver todas as unidades','all-units','','plain')+'</div>':'')+
    '<div class="metrics">'+metric('Resultado de caixa',money(inc-out),'Entradas menos saídas realizadas','wallet')+
      metric('Recebimentos',money(inc),'Entradas realizadas no mês','in','green')+
      metric('A receber',money(due),'Cobranças em aberto no mês','clock','orange')+
      metric('Inadimplência',money(sum(expired)),expired.length+' cobrança(s) vencida(s) no mês','alert','red')+'</div>'+
    '<div class="grid-two"><section class="panel chart-panel">'+panelHead('Fluxo de caixa','Realizado nos últimos 6 meses',
      button('Ver fluxo','nav','','plain','data-id="ledger"'))+chart(all,period)+'</section>'+
    '<section class="panel panel-padding">'+panelHead('Próximas pendências','Repasses e tarefas em aberto',button('Abrir agenda','nav','','plain','data-id="agenda"'))+
      '<div class="agenda-list">'+(tasks.length?tasks.map(taskItem).join(''):emptyBlock('Nenhuma pendência em aberto.','agenda'))+'</div></section></div>'+
    '<section class="panel table-panel">'+panelHead('Movimentações do mês','',button('Ver lançamentos','nav','','plain','data-id="ledger"'))+
      table(['Lançamento','Unidade','Vencimento','Valor','Status'],recent.map(e=>[nameCell(e.name,clientName(e.client)==='—'?e.category:clientName(e.client)),unitTag(e.unit),dateLabel(e.due),amountCell(e),statusTag(e)]),'Nenhuma movimentação na competência.')+'</section>';
}
function ledgerRows() {
  const search = filters.q.trim().toLocaleLowerCase('pt-BR');
  return data().entries.filter(e=>onUnit(e) && allDates(e) && (!filters.status || status(e)===filters.status || e.type===filters.status) &&
    (!search || [e.name,e.category,clientName(e.client),e.reference,e.bank].join(' ').toLocaleLowerCase('pt-BR').includes(search))).sort(byDue);
}
function ledger() {
  const entries = ledgerRows();
  const sumType = type => sum(entries.filter(e=>e.type===type && (e.paid || actionable(e))));
  const receipts = sumPaid(entries.filter(e=>e.type==='in'));
  const expenditures = sumPaid(entries.filter(e=>e.type==='out'));
  const states = [['','Todos'],['in','Contas a receber'],['out','Contas a pagar'],...collectionStatuses,['Recebido','Recebidos'],['Pago','Pagos']];
  const controls = button('Exportar CSV','export','down')+button('Novo lançamento','entry','plus','primary');
  const row = e => [nameCell(e.name,[e.category,clientName(e.client)].filter(x=>x!=='—').join(' · ')),unitTag(e.unit),dateCell(e),amountCell(e),statusTag(e),
    (e.paid||e.taxInactive||e.taxReview||e.importReview==='cancelled'?'':action(e.importReview?'Conciliar':e.type==='in'?'Receber':'Pagar','settle',e.id,'check'))+' '+(!e.task?action(e.paid||e.origin==='taxHub'?'Detalhes':'Editar','entry',e.id,'edit'):'')];
  return headline('Fluxo de caixa','Controle de receitas, despesas e baixas por unidade e competência.',controls)+
    filtersBar(field('Situação',select('status',states,filters.status,'data-filter'))+field('Buscar',input('q',filters.q,'search','data-filter placeholder="Cliente ou lançamento"'),'grow'))+
    '<div class="metrics">'+metric('Entradas previstas',money(sumType('in')),'Total dos lançamentos filtrados','in','green')+
      metric('Saídas previstas',money(sumType('out')),'Total das despesas filtradas','out','orange')+
      metric('Realizado',money(receipts-expenditures),'Recebimentos menos pagamentos','wallet')+
      metric('Saldo a receber',money(sum(entries.filter(e=>e.type==='in'&&actionable(e)))),'Saldo das receitas filtradas','clock','orange')+'</div>'+
    '<section class="panel table-panel">'+table(['Lançamento','Unidade','Vencimento e baixa','Valor','Situação','Ações'],entries.map(row),'Nenhum lançamento encontrado.')+'</section>';
}
const boletoStatus = (e,b) => {
  if (b?.mode==='external') return tag(e.taxReview?'Conferir com Tax Hub':'Boleto registrado','blue');
  if (e.source) return tag(e.method==='boleto'?'Boleto da planilha':'Registro importado','gray');
  if (e.method!=='boleto') return tag('Outra forma','gray');
  if (e.taxInactive) return tag('Retirada da fila','gray');
  if (e.taxReview) return tag('Conferir com Tax Hub','amber');
  if (!b) return tag('A emitir','gray');
  if (b.status!=='issued') return tag(b.status==='review'?'Em revisão':'Processando','amber');
  if (['RECEIVED','RECEIVED_IN_CASH'].includes(b.payment_status)) return tag('Recebido no provedor','green');
  if (b.payment_status==='CONFIRMED') return tag('Pagamento confirmado','green');
  if (['REFUNDED','REFUND_REQUESTED','CHARGEBACK_REQUESTED','CHARGEBACK_DISPUTE','DUNNING_REQUESTED'].includes(b.payment_status)) return tag('Revisar no provedor','amber');
  return tag('Emitido','blue');
};
function billing() {
  const entries = ledgerRows().filter(e=>e.type==='in'&&(!filters.origin||e.origin===filters.origin)&&(!billingFocus||billingFocus===e.id));
  const connection = demo ? 'Os registros de demonstração ficam disponíveis para teste da carteira. A emissão bancária utiliza a carteira de trabalho.' :
    !provider ? 'Provedor bancário desconectado. Você pode registrar um boleto já emitido pelo seu banco e baixar a fatura vinculada.' :
    'Asaas conectado em '+(provider==='sandbox'?'homologação. Os boletos são de teste.':'produção. A emissão registra uma cobrança real.');
  return headline('Cobranças e boletos','Acompanhe mensalidades, honorários e as faturas de serviços vinculadas aos boletos.',
    button('Atualizar carteira','refresh-finance','sync')+button('Gerar mensalidades','generate','sync')+button('Nova cobrança','charge','plus','primary'))+
    notice(connection,provider&&!demo?'':'amber')+
    filtersBar(field('Situação',select('status',[['','Todas'],...collectionStatuses,['Recebido','Recebidas']],filters.status,'data-filter'))+
      field('Origem',select('origin',[['','Todas as origens'],['taxHub','Tax Hub']],filters.origin,'data-filter'))+
      field('Buscar',input('q',filters.q,'search','data-filter placeholder="Cliente ou PER/DCOMP"'),'grow')+
      (billingFocus?button('Ver toda a fila','clear-billing-focus','','small'):''))+
    '<section class="panel table-panel">'+panelHead('Carteira de cobrança',picked.size+' selecionada(s)',
      '<div class="actions">'+button('Consultar provedor','sync-boleto','sync','small',!provider||demo||!picked.size?'disabled':'')+
      button('Emitir selecionados','emit-boleto','bank','primary small',!provider||demo||!picked.size?'disabled':'')+'</div>')+
    table(['Seleção','Cobrança','Vencimento','Valor','Financeiro','Boleto','Ações'],entries.map(e=>{
      const b = pState(e.id);
      const links = b?.url?'<a class="button small" href="'+esc(b.url)+'" rel="noopener noreferrer" target="_blank">Abrir boleto</a> ':'';
      const tax=e.origin==='taxHub';
      const cnpj=data().clients.find(c=>c.id===e.client)?.doc;
      const feedback = [b?.detail,e.taxReview,tax&&!cnpj?'Cadastre o CNPJ do pagador.':''].filter(Boolean).map(note=>'<small class="sub">'+esc(note)+'</small>').join('');
      const available=provider&&!demo&&!e.source&&e.method==='boleto'&&!e.paid&&!e.taxReview&&!e.taxInactive&&!b&&e.due>=today()&&cnpj;
      const taxActions=!tax?'':action('Detalhes','entry',e.id,'edit')+' '+action('Copiar descrição','copy-description',e.id,'copy')+' '+
        (available?action('Emitir boleto','emit-one',e.id,'bank','primary small'):'');
      const eligible=e.method==='boleto'&&e.due&&e.client&&!e.taxInactive&&!e.taxReview&&e.importReview!=='cancelled';
      const invoiceActions=demo?'':(b?.status==='issued'?invoiceLink(e.id,b.mode):eligible?invoiceLink(e.id,'preview'):'')+' '+
        (eligible&&(!b||b.mode==='sandbox')?action('Registrar boleto externo','register-boleto',e.id,'bank'):'');
      return ['<input type="checkbox" aria-label="Selecionar '+esc(e.reference||e.name)+'" data-pick="'+esc(e.id)+'" '+(picked.has(e.id)?'checked ':'')+(e.source||b?.mode==='external'||e.method!=='boleto'||((e.taxInactive||e.taxReview)&&!b)?'disabled':'')+'>',
        nameCell(e.name,clientName(e.client)+' · '+(tax?'Tax Hub · PER/DCOMP '+e.reference:(units[e.unit]||''))),dateCell(e),amountCell(e),statusTag(e),boletoStatus(e,b)+feedback,
        '<div class="actions invoice-actions">'+taxActions+' '+links+invoiceActions+' '+(b?.line?action('Copiar linha','copy-boleto',e.id,'copy')+' ':'')+(e.paid||e.taxInactive||e.taxReview||e.importReview==='cancelled'?'':action(e.importReview?'Conciliar':'Baixar','settle',e.id,'check'))+'</div>'];
    }),'Gere mensalidades ou cadastre a primeira cobrança.')+'</section>';
}
function invoiceLink(id,mode) {
  const path='/api/finance/boletos/fatura?id='+encodeURIComponent(id)+'&amp;mode='+encodeURIComponent(mode);
  return '<a class="button small'+(mode==='preview'?'':' chosen')+'" href="'+path+'" target="_blank" rel="noopener">'+icon('down')+
    (mode==='preview'?'Prévia da fatura':mode==='sandbox'?'Fatura de teste':'Baixar fatura')+'</a>';
}
function agenda() {
  const period = filters.month || startMonth;
  const rules = data().settings;
  const financial = data().entries.filter(e=>actionable(e) && e.due && onUnit(e) && !e.task)
    .map(e=>({ ...e, virtual:true, kind:e.type==='in'?'Cobrança':'Pagamento', owner:'' }));
  const tasks = [...data().tasks.filter(onUnit),...financial].map(t=>({...t, scheduled:agendaDate(t,rules)}))
    .filter(t=>t.scheduled?.startsWith(period)).sort((a,b)=>a.scheduled.localeCompare(b.scheduled)||a.name.localeCompare(b.name,'pt-BR'));
  const weekday = date=>new Date(date+'T12:00:00Z').getUTCDay();
  const dayOne=period+'-01';
  const last = Number(dueOn(period,31).slice(-2));
  const offset = weekday(dayOne)>=1 && weekday(dayOne)<=5 ? weekday(dayOne)-1 : 0;
  const grouped=new Map();
  for (const t of tasks) {
    if (!grouped.has(t.scheduled)) grouped.set(t.scheduled,[]);
    grouped.get(t.scheduled).push(t);
  }
  const label = selected => selected ? 'Pendências de '+dateLabel(selected) : 'Pendências do mês';
  const cells = Array.from({length:last},(_,i)=>i+1).flatMap(day=>{
    const date=dueOn(period,day);
    if (weekday(date)===0||weekday(date)===6) return [];
    const holiday=holidayName(date,rules);
    if (holiday) return '<div aria-label="'+dateLabel(date)+', '+esc(holiday)+'" class="cal-day holiday"><strong>'+day+'</strong><span class="cal-tag">'+esc(holiday)+'</span></div>';
    const list=grouped.get(date)||[];
    return '<button type="button" aria-label="'+dateLabel(date)+', '+list.length+' pendências" data-act="calendar-day" data-id="'+date+'" class="cal-day '+(date===today()?'current':'')+'"><strong>'+day+'</strong>'+
      list.slice(0,2).map(t=>'<span class="cal-tag">'+esc(t.kind==='Repasse'?'Repasse':t.name)+'</span>').join('')+
      (list.length>2?'<span class="cal-tag">+'+(list.length-2)+'</span>':'')+'</button>';
  });
  const blank='<div class="cal-day blank" aria-hidden="true"></div>';
  const cal=blank.repeat(offset)+cells.join('')+blank.repeat((5-(offset+cells.length)%5)%5);
  const displayed = tasks.filter(t=>(!filters.day||filters.day===t.scheduled)&&(!filters.status||(filters.status==='pending'&&!t.done)||(filters.status==='done'&&t.done)));
  return headline('Agenda financeira','Organize pagamentos, cobranças e repasses em dias úteis.',
    button('Feriados','holidays','settings')+button('Novo repasse','repasse','plus')+button('Nova tarefa','task','plus','primary'))+
    filtersBar(field('Situação',select('status',[['','Todas'],['pending','Em aberto'],['done','Concluídas']],filters.status,'data-filter')),true,false)+
    '<div class="stack"><section class="panel panel-padding">'+panelHead(upperFirst(monthLabel(period)),'Segunda a sexta. Feriados ficam indisponíveis.',
      '<div class="actions">'+action('Mês anterior','calendar-month',monthAt(period,-1),'','small')+action('Próximo mês','calendar-month',monthAt(period,1),'','small')+'</div>')+
    '<div class="calendar-grid workweek">'+['Seg','Ter','Qua','Qui','Sex'].map(day=>'<div class="cal-label">'+day+'</div>').join('')+cal+'</div></section>'+
    '<section class="panel table-panel">'+panelHead(label(filters.day),'Pagamentos em datas sem expediente são antecipados. Cobranças e tarefas passam para o próximo dia útil.',
      filters.day?button('Ver mês inteiro','calendar-day','','plain','data-id=""'):'')+
    table(['Data na agenda','Pendência','Unidade','Responsável','Valor','Situação','Ações'],displayed.map(t=>[
      dateLabel(t.scheduled)+(t.scheduled!==t.due?'<small class="sub">Data original '+dateLabel(t.due)+'</small>':''),
      nameCell(t.name,[t.kind,t.virtual?clientName(t.client):''].filter(x=>x&&x!=='—').join(' · ')),unitTag(t.unit),esc(t.owner||'—'),t.amount?money(t.amount):'—',
      t.done?tag('Concluída','green'):t.scheduled<today()?tag('Atrasada','red'):tag('Em aberto','amber'),
      t.done?'—':t.virtual?action('Registrar baixa','settle',t.id,'check'):action(t.kind==='Repasse'?'Registrar repasse':'Concluir','done',t.id,'check')+
        ' '+action('Editar','task',t.id,'edit'),
    ]),'Nenhuma pendência neste recorte.')+'</section></div>';
}
function clientDirectory() {
  const archived=clientView==='archived';
  const query=filters.q.trim().toLocaleLowerCase('pt-BR');
  const searchDoc=/^[\d.\/\s-]+$/.test(query)?query.replace(/\D/g,''):'';
  const rows=data().clients.filter(c=>onUnit(c) && Boolean(c.archivedAt)===archived &&
    (!query || c.name.toLocaleLowerCase('pt-BR').includes(query) ||
      (searchDoc && c.doc?.replace(/\D/g,'').includes(searchDoc))));
  return '<section id="client-directory" class="panel table-panel">'+panelHead(archived?'Clientes arquivados':'Clientes ativos')+
    table(['Cliente','Unidade principal','CPF / CNPJ','E-mail','Ações'],rows.map(c=>[
      nameCell(c.name,[c.regime,c.archivedAt?'Arquivado em '+dateLabel(c.archivedAt):''].filter(Boolean).join(' · ')),
      unitTag(c.unit),esc(c.doc||'—'),esc(c.email||'—'),
      action('Editar','client',c.id,'edit')+' '+(c.archivedAt?action('Restaurar','restore-client',c.id):
        action('Novo contrato','new-contract',c.id)+' '+action('Arquivar','archive-client',c.id,'','small warn')),
    ]),archived?'Nenhum cliente arquivado neste recorte.':'Nenhum cliente ativo neste recorte.')+'</section>';
}
function clients() {
  const contracts=data().contracts.filter(onUnit);
  const archivedClients=new Set(data().clients.filter(c=>c.archivedAt).map(c=>c.id));
  return headline('Clientes e contratos','Gerencie os clientes da carteira e as mensalidades recorrentes.',
    button('Novo contrato','contract','plus')+button('Novo cliente','client','plus','primary'))+
    filtersBar(field('Buscar cliente',input('q',filters.q,'search','data-client-query placeholder="Nome, CPF ou CNPJ"'),'grow')+
      field('Exibir clientes',select('clientView',[['active','Ativos'],['archived','Arquivados']],clientView,'data-client-view')),false)+
    '<div class="stack">'+clientDirectory()+
    '<section class="panel table-panel">'+panelHead('Mensalidades recorrentes','Vencimentos acima do último dia do mês são ajustados ao fim da competência.')+
    table(['Contrato','Unidade','Mensalidade','Vencimento','Vigência','Status','Ação'],contracts.map(c=>[
      nameCell(c.name,clientName(c.client)),unitTag(c.unit),money(c.amount),'Dia '+c.day,esc(c.start)+' a '+esc(c.end||'em aberto'),
      archivedClients.has(c.client)?tag('Cliente arquivado','gray'):c.active?tag('Ativo','green'):tag('Pausado','gray'),
      action('Editar','contract',c.id,'edit'),
    ]),'Nenhum contrato recorrente cadastrado.')+'</section></div>';
}
function price() {
  return headline('Price e orçamentos','Orce novos clientes ou revise serviços de clientes já cadastrados com os parâmetros do Price.',
    button('Novo orçamento','quote','plus','primary'))+
    notice('Modelo incorporado da Precificacao_Qualibra.xlsx. A margem de 30% e a reserva de 15% são pontos de partida editáveis.')+
    filtersBar('',false)+
    '<section class="panel table-panel">'+panelHead('Orçamentos salvos')+
    table(['Proposta','Unidade','Preço mínimo','Valor proposto','Margem','Status','Ações'],data().quotes.filter(onUnit).map(q=>[
      nameCell(q.name,[quoteClientName(q),quoteServiceName(q),q.regime].filter(Boolean).join(' · ')),unitTag(q.unit),money(q.result.target),money(q.result.proposed),
      tag(fmtPct(q.result.actualMargin),q.result.proposed>=q.result.target?'green':'red'),
      tag(q.converted?'Faturamento criado':q.approved?'Aprovado':'Em elaboração',q.converted||q.approved?'green':'gray'),
      action('Abrir','quote',q.id,'edit')+' '+action('Imprimir','print',q.id,'down')+
      (q.converted?'':' '+action(q.approved?'Faturar':'Aprovar',q.approved?'convert':'approve',q.id,'check')),
    ]),'Crie um orçamento a partir das rotinas e custos do Price.')+'</section>';
}
function settings() {
  const s=data().settings;
  const imported=data().importSummary;
  return headline('Configurações','Ajuste os parâmetros de precificação e de faturamento recorrente.')+
    '<div class="stack"><section class="panel panel-padding">'+panelHead('Parâmetros do Price','O custo da hora deve incluir remuneração, encargos e benefícios por hora produtiva.',button('Editar parâmetros','parameters','edit','primary'))+
    table(['Parâmetro','Valor'],[
      ['Margem inicial',fmtPct(s.margin)],['Reserva sobre custo de horas',fmtPct(s.reserve)],['Tributos e taxas',s.taxes===''?'A preencher':fmtPct(s.taxes)],
      ['Salário mínimo de referência',s.salary?money(cents(s.salary)):'A preencher'],['Cobrança de folha por funcionário',fmtPct(s.payroll)],
      ...depts.map(d=>['Custo da hora · '+d,s.rates[d]?money(cents(s.rates[d])):'A preencher']),
    ],'')+'</section><section class="panel panel-padding">'+panelHead('Faturamento recorrente','Contratos ativos geram uma cobrança por competência.',button('Configurar','automation','edit'))+
    '<p class="hint">Geração ao abrir o QualiFynance '+(s.auto?'ativada.':'desativada.')+'</p><p class="hint">Emissão automática ao abrir '+(s.autoBoleto?'ativada.':'desativada.')+'</p></section>'+
    '<section class="panel panel-padding">'+panelHead('Dias úteis da agenda','Segunda a sexta, com feriados e dias de fechamento configuráveis.',button('Configurar feriados','holidays','agenda'))+
    '<p class="hint">Calendário nacional '+(s.nationalHolidays===false?'desativado.':'ativado.')+' '+(s.holidays?.length||0)+' data(s) adicional(is).</p></section>'+
    '<section class="panel panel-padding">'+panelHead('Emitentes das faturas','Confira os dados que aparecem na fatura de serviços.',button('Editar emitentes','invoice-issuer','edit'))+
    table(['Aplicação','Razão social','CNPJ'],[['default','Padrão'],...unitOptions].map(([key,label])=>{
      const item=s.invoiceIssuers?.[key]||s.invoiceIssuers?.default||defaultIssuer;
      return [esc(label),esc(item.name),esc(item.doc)];
    }),'')+'</section>'+
    (imported?'<section class="panel panel-padding">'+panelHead('Planilhas incorporadas','As baixas datadas alimentam o caixa realizado. Os registros em acordo ou sem evidência de baixa ficam disponíveis para conciliação.')+
      table(['Origem','Registros','Baixas datadas','Sem vencimento','A conferir ou em acordo','Cancelados'],Object.entries(imported.entries||{}).map(([source,details])=>[
        esc(source),String(imported.sources[source]),String(details.paid),String(details.unscheduled),String((details.reviews.settlement||0)+(details.reviews.agreement||0)),String(details.reviews.cancelled||0),
      ]),'Nenhuma planilha incorporada.')+'</section>':'')+
    '<section class="panel panel-padding">'+panelHead('Integração bancária',provider?'Asaas · '+(provider==='sandbox'?'homologação':'produção'):'Aguardando definição e conexão do provedor.')+
    '<p class="hint">O adaptador disponível é o Asaas. O acesso é feito por credencial no servidor. A consulta ao provedor e a baixa financeira são operações separadas.</p></section></div>';
}

function render() {
  const nav = ids => '<div class="nav">'+ids.map(id=>'<button type="button" data-act="nav" data-id="'+id+'" class="'+(page===id?'selected':'')+'" '+(page===id?'aria-current="page"':'')+'>'+icon(pages[id][1])+esc(pages[id][0])+'</button>').join('')+'</div>';
  const modeControl = button(demo?'Usar carteira de trabalho':'Ver demonstração','mode','', 'small');
  const titles = {overview:overview,ledger,billing,agenda,clients,price,settings};
  const issue = !demo && availability!=='ready' ? notice('Entre com sua conta do Portal para acessar a carteira.', 'amber') : '';
  shell.innerHTML = '<aside aria-label="Navegação principal" class="sidebar '+(mobileMenu?'open':'')+'"><div class="brand"><img src="./qualibra-logo.jpeg" alt="Logo da Qualibra" width="56" height="56"><div><small>Grupo Qualibra</small><strong>QualiFynance</strong></div></div>'+
    '<div class="nav-title">Financeiro</div>'+nav(['overview','ledger','billing','agenda'])+
    '<div class="nav-title">Gestão</div>'+nav(['clients','price','settings'])+
    '<button type="button" class="button theme-toggle" data-act="theme">'+icon('contrast')+'<span id="theme-label">'+themeLabel()+'</span></button>'+
    '<div class="side-bottom"><div class="avatar" aria-hidden="true">Q</div><div><strong>Grupo Qualibra</strong><small>Financeiro interno</small></div></div></aside>'+
    '<button type="button" aria-label="Fechar menu" data-act="mobile" class="mobile-scrim '+(mobileMenu?'open':'')+'"></button>'+
    '<div class="workspace"><header class="topbar"><div class="trail">'+button('','mobile','menu','icon-only menu-toggle','aria-label="Menu"')+
    '<span class="brand-label">Financeiro</span>'+icon('right')+'<strong>'+esc(pages[page][0])+'</strong></div>'+
    '<div class="header-tools"><span class="mode '+(demo?'':'live')+'">'+(demo?'Demonstração':'Carteira de trabalho')+'</span>'+modeControl+'</div></header>'+
    '<main>'+issue+titles[page]()+'</main></div>';
}

function modal(title, content, handler, submit = 'Salvar', wide = false) {
  dialog.classList.toggle('wide',wide);
  dialog.innerHTML = '<form id="dialog-form"><div class="dialog-header"><h2>'+esc(title)+'</h2>'+button('','close','x','icon-only','aria-label="Fechar"')+'</div>'+
    '<div class="dialog-body">'+content+'<p class="form-error" role="alert" hidden></p></div>'+
    '<div class="dialog-footer">'+button(handler?'Cancelar':'Fechar','close')+
    (handler?'<button class="button primary" type="submit">'+esc(submit)+'</button>':'')+'</div></form>';
  if (!dialog.open) dialog.showModal();
  const f=dialog.querySelector('form');
  f.addEventListener('submit',async event=>{
    event.preventDefault();
    if (!handler || f.dataset.saving) return;
    const err=f.querySelector('.form-error');
    err.hidden=true;
    f.dataset.saving='1';
    f.querySelector('button[type="submit"]').disabled=true;
    try {
      const note=await handler(new FormData(f),f);
      dialog.close();
      render();
      if (note) toast(note);
    } catch (error) {
      err.textContent=error.message;
      err.hidden=false;
      err.scrollIntoView({block:'nearest'});
    } finally {
      delete f.dataset.saving;
      f.querySelector('button[type="submit"]').disabled=false;
    }
  });
  return f;
}
const grid = (items, three = false) => '<div class="form-grid '+(three?'three':'')+'">'+items.join('')+'</div>';
function upsert(arr,item) {
  const index=arr.findIndex(x=>x.id===item.id);
  if (index<0) arr.push(item); else arr[index]=item;
}
const lineTitle = title => '<h3 class="subsection">'+esc(title)+'</h3>';
function entryForm(id, incoming = false) {
  const e=data().entries.find(row=>row.id===id);
  if (e?.origin==='taxHub') return taxEntryForm(e);
  if (e?.task) return toast('Este lançamento está vinculado à agenda.');
  const b = e ? pState(e.id) : null;
  const locked = Boolean(e?.paid || b || e?.importReview==='cancelled');
  const readonly = locked?'disabled':'';
  const x=e||{type:'in',unit:'accounting',method:incoming?'boleto':'pix',due:today(),month:startMonth};
  const categories = ['Mensalidade','Honorários de êxito','13º honorário','Implantação','Serviço avulso','Outras receitas','Pessoal','Fornecedores','Sistemas','Tributos','Repasse','Administrativo','Outras despesas'];
  if (x.category && !categories.includes(x.category)) categories.unshift(x.category);
  const options = [['','Selecione a categoria'],...categories.map(y=>[y,y])];
  const provenance = x.source ? notice([x.source, x.sourceSheet+' · linha '+x.sourceRow, x.reference?'Documento '+x.reference:'',
    x.issuedOn?'Emissão '+dateLabel(x.issuedOn):'',x.bank?'Banco ou centro de custo '+x.bank:'',
    x.sourcePaid?'Pagamento informado na origem '+(isValidDate(x.sourcePaid)?dateLabel(x.sourcePaid):x.sourcePaid):'',
    x.sourceNet?'Valor líquido informado '+money(x.sourceNet):'',x.actualAmount?'Valor realizado '+money(x.actualAmount):'',
  ].filter(Boolean).join(' · ')) : '';
  modal(e?'Detalhes do lançamento':incoming?'Nova cobrança':'Novo lançamento',
    provenance+(locked?notice('Situação do lançamento: '+status(e)+'.','amber'):'')+
    grid([
      field('Descrição',input('name',x.name,'text','required maxlength="140" '+readonly),'whole'),
      field('Movimento',select('type',incoming?[['in','Entrada']]:[['in','Entrada'],['out','Saída']],x.type,readonly)),
      field('Unidade',select('unit',unitOptions,x.unit,readonly)),
      field('Cliente',select('client',[['','Sem cliente'],...asOptions(x.client).slice(1)],x.client,readonly)),
      field('Categoria',select('category',options,x.category,'required '+readonly)),
      field('Valor (R$)',number('amount',x.amount?plain(x.amount):'','required '+readonly)),
      field('Vencimento',input('due',x.due,'date',(x.source?'':'required ')+readonly)),
      field('Competência',input('month',x.month,'month','required '+readonly)),
      field('Forma de pagamento',select('method',billingMethods,x.method,readonly)),
      field('Observações',textArea('note',x.note,readonly+' maxlength="800"'),'whole'),
      ...(x.type==='out'?[]:[field('Observações exibidas na fatura',textArea('invoiceNote',x.invoiceNote,readonly+' maxlength="650"'),'whole')]),
    ])+
    lineTitle('Repasse sobre recebimento')+
    grid([
      field('Favorecido',input('partner',x.partner,'text','maxlength="100" '+readonly)),
      field('Percentual sobre o recebido',number('percent',x.percent,'max="100" '+readonly)),
      field('Prazo após receber (dias úteis)',input('lag',x.lag??1,'number','min="0" max="365" '+readonly)),
      field('Responsável pelo repasse',input('owner',x.owner,'text','maxlength="80" '+readonly)),
    ])+'<p class="hint">Preencha o favorecido e o percentual quando houver repasse vinculado à receita.</p>',
    locked?null:async f=>{
      const amount=cents(asVal(f,'amount'));
      const percent=asNum(f,'percent');
      const type=asVal(f,'type');
      const partner=asVal(f,'partner');
      const client=asVal(f,'client');
      if (amount<=0) throw new Error('Informe um valor maior que zero.');
      if (incoming && !client) throw new Error('Selecione o cliente para faturamento.');
      if ((partner || percent) && (!partner||!percent||type!=='in')) throw new Error('O repasse exige uma receita, o favorecido e o percentual.');
      await persist(d=>upsert(d.entries,{
        ...x,id:e?.id||uid(), name:asVal(f,'name'),unit:asVal(f,'unit'),type,
        category:asVal(f,'category'),client,amount,due:asVal(f,'due')||null,month:asVal(f,'month'),
        method:asVal(f,'method'),note:asVal(f,'note'),invoiceNote:asVal(f,'invoiceNote'),partner,percent,lag:asNum(f,'lag'),owner:asVal(f,'owner'),
      }));
      return e?'Lançamento atualizado.':'Lançamento cadastrado.';
    });
}
function taxEntryForm(e) {
  const client=data().clients.find(c=>c.id===e.client);
  const locked=e.paid||e.taxInactive||e.taxReview||pState(e.id);
  modal('Cobrança do Tax Hub',
    notice(clientName(e.client)+' · '+status(e))+
    (e.taxReview?notice(e.taxReview,'amber'):'')+
    (!client?.doc?notice('Cadastre o CNPJ do pagador em Clientes e contratos para emitir o boleto.','amber'):'')+
    field('Descrição do boleto',textArea('description',e.description,'readonly rows="4"'),'whole')+
    '<div class="actions">'+action('Copiar descrição','copy-description',e.id,'copy')+(!demo?invoiceLink(e.id,pState(e.id)?.status==='issued'?pState(e.id).mode:'preview'):'')+'</div>'+
    grid([
      field('Vencimento do boleto',input('due',e.due,'date','required '+(locked?'disabled':''))),
      field('Honorários',input('amount',money(e.amount),'text','readonly')),
      field('Observações exibidas na fatura',textArea('invoiceNote',e.invoiceNote,'maxlength="650" '+(locked?'disabled':'')),'whole'),
    ]),locked?null:async f=>{
      await persist(d=>{
        const entry=d.entries.find(row=>row.id===e.id);
        entry.due=asVal(f,'due');
        entry.taxDueOverride=entry.due;
        entry.invoiceNote=asVal(f,'invoiceNote');
      });
      return 'Vencimento atualizado.';
    },'Salvar vencimento');
}
function clientForm(id) {
  const c=data().clients.find(row=>row.id===id)||{};
  modal(c.id?'Editar cliente':'Novo cliente',grid([
    field('Nome ou razão social',input('name',c.name,'text','required maxlength="140"'),'whole'),
    field('CPF ou CNPJ',input('doc',c.doc,'text','inputmode="numeric" maxlength="25"')),
    field('E-mail financeiro',input('email',c.email,'email','maxlength="140"')),
    field('Endereço na fatura',input('address',c.address,'text','maxlength="220"'),'whole'),
    field('Unidade principal',select('unit',unitOptions,c.unit||'accounting')),
    field('Regime tributário',select('regime',[['','Selecione'],...taxRegimes],c.regime)),
  ]),async f=>{
    const doc=asVal(f,'doc').replace(/\D/g,'');
    if (doc && ![11,14].includes(doc.length)) throw new Error('Informe CPF com 11 dígitos ou CNPJ com 14 dígitos.');
    const duplicate=doc?data().clients.find(row=>row.id!==c.id && row.doc?.replace(/\D/g,'')===doc):null;
    if (duplicate) throw new Error(duplicate.archivedAt
      ? 'Já existe um cliente arquivado com este documento. Restaure o cadastro em Clientes e contratos.'
      : 'Já existe um cliente com este documento.');
    await persist(d=>upsert(d.clients,{...c,id:c.id||uid(), name:asVal(f,'name'),unit:asVal(f,'unit'),doc,email:asVal(f,'email'),regime:asVal(f,'regime'),address:asVal(f,'address')}));
    if (!c.id && page==='clients') {
      clientView='active';
      filters.q='';
    }
    return 'Cliente salvo.';
  });
}
function changeClientArchive(id, archived) {
  const client=data().clients.find(row=>row.id===id);
  if (!client || Boolean(client.archivedAt)===archived) return;
  const action=archived?'Arquivar':'Restaurar';
  const hasActiveContract=data().contracts.some(contract=>contract.client===id && contract.active);
  const explanation=archived
    ? 'O cliente sai da lista ativa. Lançamentos, boletos e contratos continuam disponíveis no histórico.'
    : 'O cliente volta para a lista ativa e pode ser selecionado em novos registros.';
  const billingNote=hasActiveContract
    ? archived?'A geração de novas mensalidades fica suspensa enquanto o cliente estiver arquivado.'
      :'A geração de mensalidades volta a seguir os contratos ativos deste cliente.'
    : '';
  modal(action+' cliente',notice(client.name)+'<p class="hint">'+explanation+'</p>'+
    (billingNote?'<p class="hint">'+billingNote+'</p>':''),async ()=>{
      await persist(d=>{
        const row=d.clients.find(item=>item.id===id);
        if (!row) throw new Error('Cliente indisponível. Atualize a carteira.');
        if (archived) row.archivedAt=today();
        else delete row.archivedAt;
      });
      return archived?'Cliente arquivado.':'Cliente restaurado.';
    },action+' cliente');
}
function contractForm(id, client = '') {
  const c=data().contracts.find(row=>row.id===id)||{client,unit:'accounting',name:'Mensalidade contábil',day:10,start:startMonth,active:true,method:'boleto'};
  if (!data().clients.length) return clientForm();
  if (!c.id && !data().clients.some(row=>!row.archivedAt)) return toast('Cadastre ou restaure um cliente para criar um contrato.');
  if (!c.id && client && data().clients.some(row=>row.id===client && row.archivedAt)) return toast('Restaure o cliente para criar um contrato.');
  modal(c.id?'Editar contrato recorrente':'Novo contrato recorrente',grid([
    field('Cliente',select('client',asOptions(c.id?c.client:''),c.client,'required'),'whole'),
    field('Descrição da mensalidade',input('name',c.name,'text','required maxlength="140"'),'whole'),
    field('Unidade',select('unit',unitOptions,c.unit)),
    field('Mensalidade (R$)',number('amount',c.amount?plain(c.amount):'','required')),
    field('Dia de vencimento',input('day',c.day,'number','min="1" max="31" required')),
    field('Forma de pagamento',select('method',billingMethods,c.method)),
    field('Primeira competência',input('start',c.start,'month','required')),
    field('Última competência',input('end',c.end,'month')),
    field('Situação',select('active',[['yes','Ativo'],['no','Pausado']],c.active?'yes':'no')),
  ])+'<p class="hint">Alterações valem para as próximas cobranças geradas.</p>',async f=>{
    const begin=asVal(f,'start');const end=asVal(f,'end');const amount=cents(asVal(f,'amount'));
    if (end&&end<begin) throw new Error('A última competência deve ser posterior ou igual à primeira.');
    if (amount<=0) throw new Error('Informe a mensalidade.');
    await persist(d=>upsert(d.contracts,{...c,id:c.id||uid(),name:asVal(f,'name'),client:asVal(f,'client'),unit:asVal(f,'unit'),start:begin,end,
      amount,day:asNum(f,'day'),method:asVal(f,'method'),active:asVal(f,'active')==='yes'}));
    return 'Contrato salvo.';
  });
}
function taskForm(id, repasse = false) {
  const t=data().tasks.find(row=>row.id===id)||{kind:repasse?'Repasse':'Conferência',unit:repasse?'tax':'core',due:filters.day||today()};
  const planned = agendaDate(t,data().settings);
  modal(t.id?'Editar pendência':repasse?'Novo repasse':'Nova tarefa',grid([
    field('Descrição',input('name',t.name,'text','required maxlength="140"'),'whole'),
    field('Tipo',select('kind',['Repasse','Cobrança','Pagamento','Conferência','Outro'].map(x=>[x,x]),t.kind,t.source?'disabled':'')),
    field('Unidade',select('unit',unitOptions,t.unit,t.source?'disabled':'')),
    field('Data de referência',input('due',t.receivedOn?planned:t.due,'date','required'),'',
      'A agenda sugere o próximo dia útil quando a data cai fora do expediente.'),
    field('Valor (R$)',number('amount',t.amount?plain(t.amount):'',t.source?'disabled':'')),
    field('Responsável',input('owner',t.owner,'text','maxlength="80"')),
    field('Cliente',select('client',[['','Sem cliente'],...asOptions(t.client).slice(1)],t.client,t.source?'disabled':'')),
    field('Observações',textArea('note',t.note,'maxlength="800"'),'whole'),
  ]),async f=>{
    const kind=t.source?t.kind:asVal(f,'kind');
    const amount=t.source?t.amount:cents(asVal(f,'amount'));
    if (kind==='Repasse'&&amount<=0) throw new Error('Informe o valor do repasse.');
    const date=asVal(f,'due');
    const definition={...t,id:t.id||uid(),name:asVal(f,'name'),kind,amount,due:date,
      unit:t.source?t.unit:asVal(f,'unit'),client:t.source?t.client:asVal(f,'client'),note:asVal(f,'note'),owner:asVal(f,'owner')};
    if (t.receivedOn&&date!==planned) { delete definition.receivedOn; delete definition.lagDays; }
    await persist(d=>upsert(d.tasks,definition));
    return 'Pendência salva.';
  });
}
function settleForm(id, task = false) {
  const x=data()[task?'tasks':'entries'].find(row=>row.id===id);
  if (!x || x.importReview==='cancelled' || x.taxInactive || x.taxReview) return;
  const isRepasse=task&&x.kind==='Repasse';
  const title=task?(isRepasse?'Registrar repasse':'Concluir tarefa'):(x.type==='in'?'Registrar recebimento':'Registrar pagamento');
  modal(title,notice(x.name+(x.amount?' · '+money(x.amount):''))+
    field(isRepasse?'Data do repasse':'Data da baixa',input('paid',today(),'date','required max="'+today()+'"'))+
    (!task?field('Valor realizado (R$)',number('actualAmount',plain(x.sourceNet??x.amount),'required')):'')+
    (isRepasse?'<p class="hint">A confirmação registra uma saída no fluxo de caixa.</p>':x.partner?'<p class="hint">O repasse ao favorecido será incluído na agenda.</p>':''),
  async f=>{
    const date=asVal(f,'paid');
    const actual=task?0:cents(asVal(f,'actualAmount'));
    if (!task&&actual<=0) throw new Error('Informe o valor realizado da baixa.');
    await persist(d=>task?completeTask(d,id,date):markEntry(d,id,date,actual));
    return 'Baixa registrada.';
  },'Confirmar');
}
function generateForm() {
  if (!data().contracts.some(c=>c.active)) return contractForm();
  if (!billableContracts(data()).length) return toast('Os contratos ativos pertencem a clientes arquivados.');
  const per=filters.month||startMonth;
  modal('Gerar mensalidades',grid([
    field('Primeira competência',input('from',per,'month','required')),
    field('Última competência',input('to',per,'month','required')),
  ])+'<p class="hint">Uma cobrança em aberto será criada para cada contrato elegível por competência. Cobranças já geradas são preservadas.</p>',async f=>{
    const from=asVal(f,'from'),to=asVal(f,'to');
    if (from>to||monthAt(from,23)<to) throw new Error('Selecione um intervalo válido de até 24 competências.');
    const count=await persist(d=>generateMonthly(d,to,from));
    return count?count+' mensalidade(s) gerada(s).':'Nenhuma mensalidade a gerar para este intervalo.';
  },'Gerar cobranças');
}
function holidaysForm() {
  const settings=data().settings;
  const current=(settings.holidays||[]).map(day=>day.date+' | '+day.name).join('\n');
  modal('Feriados e dias sem expediente',
    '<label class="check"><input type="checkbox" name="national" '+(settings.nationalHolidays===false?'':'checked')+'> Usar feriados nacionais de referência</label>'+
    field('Datas locais ou da Qualibra',textArea('dates',current,'rows="8" maxlength="12000" placeholder="2026-12-24 | Recesso Qualibra"'),'whole',
      'Use uma data (AAAA-MM-DD) por linha. Depois de |, escreva o nome do feriado ou da folga.'),
    async f=>{
      const holidays=asVal(f,'dates').split(/\r?\n/).filter(line=>line.trim()).map(line=>{
        const [rawDate,...description]=line.split('|');
        const date=rawDate.trim(), name=description.join('|').trim()||'Sem expediente';
        if (!isValidDate(date)||name.length>100) throw new Error('Confira a data e o nome da linha: '+line.slice(0,120));
        return {date,name};
      });
      if (new Set(holidays.map(day=>day.date)).size!==holidays.length) throw new Error('Cadastre cada data uma única vez.');
      if (holidays.length>240) throw new Error('Use até 240 datas adicionais.');
      holidays.sort((a,b)=>a.date.localeCompare(b.date));
      await persist(d=>Object.assign(d.settings,{holidays,nationalHolidays:f.has('national')}));
      if (filters.day && !isBusinessDay(filters.day,data().settings)) filters.day='';
      return 'Calendário atualizado.';
    });
}
function invoiceIssuerForm() {
  const profiles=data().settings.invoiceIssuers||{};
  const main=profiles.default||defaultIssuer;
  const form=modal('Emitentes das faturas',grid([
    field('Aplicação',select('scope',[['default','Emitente padrão'],...unitOptions],'default'),'whole'),
    field('Razão social',input('name',main.name,'text','required maxlength="150"'),'whole'),
    field('CNPJ',input('doc',main.doc,'text','required inputmode="numeric" maxlength="18"')),
    field('Telefone',input('phone',main.phone,'text','maxlength="40"')),
    field('Endereço',input('address',main.address,'text','maxlength="220"'),'whole'),
    field('Cidade',input('city',main.city,'text','maxlength="100"')),
    field('Chave Pix opcional',input('pix',main.pix,'text','maxlength="120"')),
  ])+'<p class="hint">A unidade usa o emitente padrão até ter um cadastro próprio.</p>',async f=>{
    const scope=asVal(f,'scope');
    const doc=asVal(f,'doc').replace(/\D/g,'');
    if(doc.length!==14)throw new Error('Informe os 14 dígitos do CNPJ do emitente.');
    const profile={doc,...Object.fromEntries(['name','phone','address','city','pix'].map(key=>[key,asVal(f,key)]))};
    await persist(d=>{d.settings.invoiceIssuers={...d.settings.invoiceIssuers,[scope]:profile};});
    return 'Emitente salvo para as próximas faturas.';
  });
  form.elements.scope.addEventListener('change',()=>{
    const source=profiles[form.elements.scope.value]||main;
    for(const key of ['name','doc','phone','address','city','pix'])form.elements[key].value=source[key]||'';
  });
}
function registerBoletoForm(id) {
  if(demo)return;
  const e=data().entries.find(item=>item.id===id);
  if(!e)return;
  const c=data().clients.find(item=>item.id===e.client);
  const canRegister=[11,14].includes((c?.doc||'').replace(/\D/g,'').length);
  const info=notice(clientName(e.client)+' · '+money(e.amount)+' · Vencimento '+dateLabel(e.due));
  if(!canRegister) {
    return modal('Registrar boleto externo',info+notice('Preencha o CPF ou CNPJ no cadastro do cliente para concluir.','amber')+
      action('Editar cadastro','client',e.client,'edit'),null);
  }
  modal('Registrar boleto externo',info+grid([
    field('Banco ou emissor',input('bank',e.bank,'text','required maxlength="60"')),
    field('Número do título ou nosso número',input('title','','text','required maxlength="70"')),
    field('Data de emissão',input('date',today(),'date','required max="'+today()+'"')),
    field('Linha digitável opcional',input('line','','text','inputmode="numeric" maxlength="70"'),'whole'),
  ])+'<label class="check"><input type="checkbox" name="confirmed" required>Conferi que o título já foi emitido pelo banco com este valor e vencimento.</label>',async f=>{
    const result=await api('/boletos/fatura',{method:'POST',body:JSON.stringify({id,date:asVal(f,'date'),bank:asVal(f,'bank'),title:asVal(f,'title'),line:asVal(f,'line'),confirmed:f.has('confirmed')})});
    boletos=result.boletos;
    picked.delete(id);
    return 'Boleto registrado. A fatura de serviços está disponível.';
  },'Vincular boleto e gerar fatura');
}
function parametersForm(auto = false) {
  const s=data().settings;
  const checked = val=>val?'checked':'';
  if (auto) {
    modal('Faturamento recorrente', '<div class="stack"><label class="check"><input type="checkbox" name="auto" '+checked(s.auto)+
      '>Gerar mensalidades da competência atual ao abrir o QualiFynance</label><label class="check"><input type="checkbox" name="autoBoleto" '+checked(s.autoBoleto)+
      '>Enviar os boletos elegíveis ao provedor ao abrir o QualiFynance</label></div>'+
      '<p class="hint">Para emitir, a carteira de trabalho precisa de provedor conectado, CPF/CNPJ e vencimentos válidos.</p>',async f=>{
      if (f.has('autoBoleto')&&!f.has('auto')) throw new Error('Ative a geração para usar a emissão automática.');
      if (f.has('autoBoleto')&&(!provider||demo)) throw new Error('Ative o provedor bancário na carteira de trabalho para habilitar a emissão.');
      await persist(d=>Object.assign(d.settings,{auto:f.has('auto'),autoBoleto:f.has('autoBoleto')}));
      return 'Automação atualizada.';
    });
    return;
  }
  modal('Parâmetros do Price',grid([
    field('Margem sobre receita (%)',number('margin',s.margin,'required max="99.99"')),
    field('Reserva de horas (%)',number('reserve',s.reserve,'required max="100"')),
    field('Tributos e taxas (%)',number('taxes',s.taxes,'max="99.99"')),
    field('Salário mínimo de referência (R$)',number('salary',s.salary)),
    field('Salário mínimo por funcionário de folha (%)',number('payroll',s.payroll,'required max="100"'),'whole'),
    ...depts.map((d,i)=>field('Custo/hora · '+d,number('rate'+i,s.rates[d]))),
  ]),async f=>{
    if (asNum(f,'margin')+asNum(f,'taxes')>=100) throw new Error('A soma da margem com tributos deve ser menor que 100%.');
    await persist(d=>Object.assign(d.settings,{margin:asNum(f,'margin'),reserve:asNum(f,'reserve'),taxes:asVal(f,'taxes'),salary:asVal(f,'salary'),payroll:asNum(f,'payroll'),
      rates:Object.fromEntries(depts.map((name,i)=>[name,asVal(f,'rate'+i)]))}));
    return 'Parâmetros salvos para novos orçamentos.';
  });
}
function quoteForm(id) {
  const existing=data().quotes.find(q=>q.id===id);
  if (existing?.converted) return printQuote(existing);
  const s=data().settings;
  const q=structuredClone(existing||{unit:'accounting',routines:[],rates:s.rates,setupHours:{},margin:s.margin,
    reserve:s.reserve,taxes:s.taxes,salary:s.salary,payroll:s.payroll});
  const currentClient=data().clients.find(client=>client.id===q.client);
  const prospect=q.prospect ?? {};
  const legacyPayroll=q.routines.find(row=>row.id===payrollRoutine.id);
  const staff={
    enabled:q.staff?.enabled ?? (Number(legacyPayroll?.qty)>0),
    count:q.staff?.count ?? legacyPayroll?.qty,
    minutes:q.staff?.minutes || legacyPayroll?.minutes || payrollRoutine.minutes,
    cycles:q.staff?.cycles || legacyPayroll?.cycles || payrollRoutine.cycles,
    factor:q.staff?.factor || legacyPayroll?.factor || 1,
  };
  q.routines=q.routines.filter(row=>row.id!==payrollRoutine.id);
  q.documents??=[];
  const f=modal(existing?'Editar orçamento':'Novo orçamento',
    grid([
      field('Cliente do orçamento',select('client',[[newQuoteClient,'Novo cliente'],...asOptions(q.client).slice(1)],q.client||newQuoteClient,'required')),
      field('Unidade',select('unit',unitOptions.filter(([unit])=>unit!=='core'),q.unit)),
    ])+
    '<fieldset id="quote-prospect" class="quote-fieldset">'+grid([
      field('Nome ou razão social',input('prospectName',prospect.name,'text','required maxlength="140"'),'whole'),
      field('CPF ou CNPJ',input('prospectDoc',prospect.doc,'text','inputmode="numeric" maxlength="25"')),
      field('E-mail financeiro',input('prospectEmail',prospect.email,'email','maxlength="140"')),
    ])+'</fieldset>'+
    grid([
      field('Classificação do serviço',select('service',[['','Selecione'],...quoteServices],q.service ?? (q.unit==='tax'?'tax':''),'required')),
      field('Regime tributário do cliente',select('regime',[['','Selecione'],...taxRegimes,['A confirmar','A confirmar']],q.regime||currentClient?.regime,'required')),
      field('Nome do orçamento',input('name',q.name,'text','required maxlength="140"'),'whole'),
      field('Escopo para a proposta',textArea('scope',q.scope,'maxlength="2000" placeholder="Atividades incluídas e condições da proposta"'),'whole'),
    ])+
    lineTitle('Documentos fiscais por mês')+
    '<p class="hint">Informe o tipo, o volume e a rotina correspondente no Price. Para processamento em lote, informe também quantos lotes são tratados por mês.</p>'+
    '<div id="quote-documents" class="quote-documents"></div>'+
    '<div class="actions">'+button('Adicionar tipo de documento','add-document','plus','small')+
    '<span id="quote-document-count" class="hint" aria-live="polite"></span></div>'+
    lineTitle('Folha de pagamento')+
    field('Tem funcionários na folha?',select('hasStaff',[['no','Não'],['yes','Sim']],staff.enabled?'yes':'no'))+
    '<fieldset id="quote-staff" class="quote-fieldset">'+grid([
      field('Quantidade de funcionários',input('staffCount',staff.count,'number','min="1" step="1" required')),
      field('Minutos por funcionário',input('staffMinutes',staff.minutes,'number','min="0.01" step="0.01" required')),
      field('Ciclos de folha por ano',input('staffCycles',staff.cycles,'number','min="1" max="365" step="1" required')),
      field('Fator de esforço da folha',input('staffFactor',staff.factor,'number','min="0.01" step="0.01" required')),
    ])+'</fieldset>'+
    lineTitle('Outras rotinas do Price')+
    '<p class="hint">Inclua as apurações, entregas, eventos do DP e rotinas contábeis ou de atendimento aplicáveis ao cliente.</p>'+
    '<div class="filters"><label class="field grow"><span>Selecionar rotina da planilha</span>'+
    select('routine',[['','Procure uma rotina'],...catalog.filter(row=>row.id!==payrollRoutine.id && !documentRoutines.includes(row))
      .map(row=>[row.id,row.dept+' · '+row.name])])+'</label>'+
    button('Adicionar rotina','add-routine','plus','small')+'</div><div id="routine-list"></div>'+
    lineTitle('Custo de hora e implantação')+
    grid(depts.flatMap((dept,i)=>[field('Custo de hora · '+dept,number('rate'+i,q.rates?.[dept])),
      field('Horas de implantação · '+dept,number('setup'+i,q.setupHours?.[dept]))]))+
    lineTitle('Custos diretos e política comercial')+
    grid([
      field('Sistemas exclusivos (R$)',number('systems',q.systems)),
      field('Rateio e outros custos diretos (R$)',number('fixed',q.fixed)),
      field('Outros custos de implantação (R$)',number('setupFixed',q.setupFixed)),
      field('Tributos e taxas da Qualibra (%)',number('taxes',q.taxes,'required max="99.99"')),
      field('Margem sobre receita (%)',number('margin',q.margin,'required max="99.99"')),
      field('Reserva sobre horas (%)',number('reserve',q.reserve,'required max="100"')),
      field('Salário mínimo de referência (R$)',number('salary',q.salary)),
      field('Folha por funcionário (%)',number('payroll',q.payroll,'max="100"')),
      field('Valor proposto (R$)',number('offered',q.offered,'placeholder="Automático"')),
    ],true)+
    '<div id="tax-quote-fields">'+lineTitle('Honorários de êxito da Tax')+grid([
      field('Crédito ou economia que serve de base (R$)',number('savings',q.savings)),
      field('Honorários sobre a base (%)',number('fee',q.fee,'max="100"')),
    ])+'<p class="hint">Preencha a base e o percentual para sugerir honorários de êxito. O valor proposto manual prevalece quando informado.</p></div>'+
    '<div id="quote-summary" class="quote-summary" aria-live="polite"></div>',
    async fd=>{
      const current=readQuote(fd);
      if (current.prospect) {
        const {name,doc}=current.prospect;
        if (!name) throw new Error('Informe o nome do novo cliente.');
        if (doc && ![11,14].includes(doc.length)) throw new Error('Informe CPF com 11 dígitos ou CNPJ com 14 dígitos.');
        const duplicate=doc?data().clients.find(row=>row.doc?.replace(/\D/g,'')===doc):null;
        if (duplicate) throw new Error(duplicate.archivedAt
          ? 'Este documento pertence a um cliente arquivado. Restaure o cadastro em Clientes e contratos.'
          : 'Este CPF ou CNPJ já está cadastrado. Selecione o cliente no orçamento.');
      } else if (!data().clients.some(client=>client.id===current.client)) {
        throw new Error('Selecione o cliente do orçamento.');
      }
      if (!current.service || !current.regime) throw new Error('Classifique o serviço e informe o regime tributário.');
      const result=priceQuote(current);
      if (result.errors.length) throw new Error(result.errors.join(' '));
      if (result.proposed<=0) throw new Error('O valor proposto precisa ser maior que zero.');
      await persist(d=>upsert(d.quotes,{...current,result,id:existing?.id||uid(),approved:'',converted:'',
        created:existing?.created||today()}));
      return 'Orçamento salvo.';
    },'Salvar orçamento',true);

  function readQuote(fd) {
    const selection=asVal(fd,'client');
    const newClient=selection===newQuoteClient;
    return {...q,client:newClient?'':selection,
      prospect:newClient?{name:asVal(fd,'prospectName'),doc:asVal(fd,'prospectDoc').replace(/\D/g,''),email:asVal(fd,'prospectEmail')}:null,
      unit:asVal(fd,'unit'),name:asVal(fd,'name'),scope:asVal(fd,'scope'),service:asVal(fd,'service'),regime:asVal(fd,'regime'),
      staff:{enabled:asVal(fd,'hasStaff')==='yes',count:asVal(fd,'staffCount'),minutes:asVal(fd,'staffMinutes'),
        cycles:asVal(fd,'staffCycles'),factor:asVal(fd,'staffFactor')},
      documents:q.documents.map((item,index)=>Object.fromEntries(
        ['type','routine','count','volume','minutes','factor'].map(key=>[key,asVal(fd,'document-'+index+'-'+key)])
      )),
      ...Object.fromEntries(['systems','fixed','setupFixed','taxes','margin','reserve','salary','payroll','offered','savings','fee'].map(key=>[key,asVal(fd,key)])),
      rates:Object.fromEntries(depts.map((dept,i)=>[dept,asVal(fd,'rate'+i)])),
      setupHours:Object.fromEntries(depts.map((dept,i)=>[dept,asVal(fd,'setup'+i)])),
      routines:q.routines.map(r=>({...r,qty:asVal(fd,'qty'+r.id),cycles:asVal(fd,'cycles'+r.id),minutes:asVal(fd,'mins'+r.id),factor:asVal(fd,'factor'+r.id)})),
    };
  }

  const prospectFields=f.querySelector('#quote-prospect');
  const staffFields=f.querySelector('#quote-staff');
  function showProfileFields() {
    const showProspect=f.elements.client.value===newQuoteClient;
    prospectFields.hidden=prospectFields.disabled=!showProspect;
    const showStaff=f.elements.hasStaff.value==='yes';
    staffFields.hidden=staffFields.disabled=!showStaff;
  }

  function updateDocumentFields(row, resetMinutes=false) {
    const routine=documentRoutines.find(item=>item.id===Number(row.querySelector('[data-document-routine]').value));
    const volumeLabel=row.querySelector('[data-document-volume]');
    const volume=volumeLabel.querySelector('input');
    const requiresVolume=Boolean(routine && routine.unit!=='nota');
    volumeLabel.hidden=volume.disabled=!requiresVolume;
    volumeLabel.querySelector('span').textContent=routine?.unit==='lote'?'Lotes/mês':'Operações/mês';
    const minutes=row.querySelector('[data-document-minutes]');
    row.querySelector('[data-document-time-label]').textContent='Minutos por '+(routine?.unit||'unidade');
    if (resetMinutes) {
      minutes.value=routine?.minutes ?? '';
      volume.value='';
    }
  }

  function showDocuments() {
    const container=f.querySelector('#quote-documents');
    container.innerHTML=q.documents.map((item,i)=>{
      const key='document-'+i+'-';
      return '<fieldset class="quote-document" data-document><legend>Documento '+(i+1)+'</legend>'+
        '<div class="form-grid three">'+
        field('Tipo de documento',select(key+'type',[['','Selecione'],...documentTypes.map(type=>[type,type])],item.type,'required'))+
        field('Rotina no Price',select(key+'routine',[['','Selecione'],...documentRoutines.map(row=>[row.id,row.name])],item.routine,'required data-document-routine'))+
        field('Documentos/mês',input(key+'count',item.count,'number','min="1" step="1" required'))+
        '<label class="field" data-document-volume><span>Unidades/mês</span>'+input(key+'volume',item.volume,'number','min="1" step="1" required')+'</label>'+
        '<label class="field"><span data-document-time-label>Minutos por unidade</span>'+
        input(key+'minutes',item.minutes,'number','min="0.01" step="0.01" required data-document-minutes')+'</label>'+
        field('Fator de esforço',input(key+'factor',item.factor??1,'number','min="0.01" step="0.01" required'))+
        '</div>'+action('Remover documento','remove-document',i,'x','plain')+'</fieldset>';
    }).join('');
    container.querySelectorAll('[data-document]').forEach(row=>updateDocumentFields(row));
  }

  function showRoutines() {
    f.querySelector('#routine-list').innerHTML=q.routines.length?'<div class="routine-row routine-head"><span>Rotina</span><span>Qtd.</span><span>Ciclos/ano</span><span>Minutos</span><span>Fator</span><span></span></div>'+
      q.routines.map(r=>'<div class="routine-row"><label for="qty'+r.id+'">'+esc(r.name)+'<small class="sub">'+esc(r.dept+' · '+r.unit)+'</small></label>'+
        input('qty'+r.id,r.qty,'number','id="qty'+r.id+'" min="0" step="0.01" required aria-label="Quantidade"')+
        input('cycles'+r.id,r.cycles,'number','min="1" max="365" required aria-label="Ciclos por ano"')+
        number('mins'+r.id,r.minutes??'','aria-label="Minutos por unidade"')+
        input('factor'+r.id,r.factor??1,'number','min="0.01" step="0.01" required aria-label="Fator de esforço"')+
        action('','remove-routine',r.id,'x','icon-only')+'</div>').join(''):'<p class="hint">Adicione as rotinas aplicáveis ao orçamento.</p>';
    f.querySelectorAll('[data-act="remove-routine"]').forEach(el=>el.setAttribute('aria-label','Remover rotina'));
  }

  function calculate() {
    showProfileFields();
    const current=readQuote(new FormData(f));
    const r=priceQuote(current);
    const documentCount=current.documents.reduce((total,item)=>total+(Number(item.count)||0),0);
    f.querySelector('#quote-document-count').textContent=documentCount?documentCount.toLocaleString('pt-BR')+' documentos/mês':'';
    f.querySelector('#tax-quote-fields').hidden=current.unit!=='tax';
    f.querySelector('#quote-summary').innerHTML='<div class="row"><div><small>Custo operacional</small><strong>'+money(r.cost)+
      '</strong></div><div><small>Preço mínimo sugerido</small><strong>'+(r.target?money(r.target):'—')+
      '</strong></div><div><small>Valor proposto</small><strong>'+(r.proposed?money(r.proposed):'—')+'</strong></div></div>'+
      '<p class="quote-meta">'+r.hours.toLocaleString('pt-BR',{maximumFractionDigits:2})+' h/mês · Implantação '+money(r.setup)+
      (r.payrollFloor?' · Piso de folha '+money(r.payrollFloor):'')+
      (r.proposed&&!r.errors.length?' · Lucro estimado '+money(r.gain)+' · Margem '+fmtPct(r.actualMargin):'')+'</p>'+
      (r.errors.length?'<p class="form-error">'+esc(r.errors.join(' '))+'</p>':
        r.proposed<r.target?'<p class="form-error">O valor proposto está abaixo do preço mínimo para os parâmetros informados.</p>':'');
  }
  f.addEventListener('input',event=>{
    if (event.target===f.elements.client && f.elements.client.value!==newQuoteClient) {
      f.elements.regime.value=data().clients.find(client=>client.id===f.elements.client.value)?.regime || '';
    }
    if (event.target.hasAttribute('data-document-routine')) {
      updateDocumentFields(event.target.closest('[data-document]'),true);
    }
    calculate();
  });
  f.addEventListener('click',event=>{
    const btn=event.target.closest('[data-act]');
    const act=btn?.dataset.act;
    if (act==='add-document' || act==='remove-document') {
      q.documents=readQuote(new FormData(f)).documents;
      if (act==='add-document') q.documents.push({factor:1});
      else q.documents.splice(Number(btn.dataset.id),1);
      showDocuments();
      calculate();
      if (act==='add-document') f.querySelector('[name="document-'+(q.documents.length-1)+'-type"]').focus();
      else (f.querySelector('[name="document-'+Math.min(Number(btn.dataset.id),q.documents.length-1)+'-type"]') ||
        f.querySelector('[data-act="add-document"]')).focus();
    }
    if (act==='add-routine') {
      const id=Number(f.elements.routine.value);
      const row=catalog.find(r=>r.id===id);
      if (!row) return;
      q.routines=readQuote(new FormData(f)).routines;
      if (q.routines.some(r=>r.id===id)) return toast('Esta rotina já está no orçamento.');
      q.routines.push({...row,qty:1,factor:1});
      f.elements.routine.value='';
      showRoutines();
      calculate();
    }
    if (act==='remove-routine') {
      q.routines=readQuote(new FormData(f)).routines.filter(r=>r.id!==Number(btn.dataset.id));
      showRoutines();
      calculate();
    }
  });
  showDocuments();
  showRoutines();
  calculate();
}
function approveForm(q) {
  const below=q.result.proposed<q.result.target;
  modal('Aprovar orçamento',notice(below?'O valor proposto está abaixo da margem-alvo ou do piso de folha. Registre a justificativa para aprovar.':'Confirme a autorização comercial de '+money(q.result.proposed)+'.',below?'amber':'')+
    field('Observação de aprovação',textArea('note',q.approvalNote,'maxlength="800" '+(below?'required':''))),async f=>{
    const note=asVal(f,'note');
    if (below&&!note) throw new Error('Informe a justificativa para aprovar abaixo do mínimo.');
    await persist(d=>{const row=d.quotes.find(x=>x.id===q.id);row.approved=today();row.approvalNote=note;});
    return 'Orçamento aprovado.';
  },'Aprovar');
}
function convertForm(q) {
  const recurring=recurringQuote(q);
  modal('Criar faturamento',notice('Proposta aprovada: '+money(q.result.proposed)+(recurring?' por mês':'')+(q.result.setup?' · Implantação de '+money(q.result.setup):''))+
    grid([
      field(recurring?'Primeiro vencimento da mensalidade':'Vencimento da cobrança',input('due',today(),'date','required')),
      field('Forma de pagamento',select('method',billingMethods,'boleto')),
      ...(q.result.setup?[field('Vencimento da implantação',input('setup',today(),'date','required'))]:[]),
    ])+(recurring?'<p class="hint">O contrato e a primeira cobrança serão criados. As próximas competências seguem o dia do primeiro vencimento.</p>':'')+
    (q.prospect?'<p class="hint">O cliente será cadastrado ao criar o faturamento.</p>':''),async f=>{
    const due=asVal(f,'due'), setupDue=asVal(f,'setup'),method=asVal(f,'method');
    await persist(d=>{
      const saved=d.quotes.find(row=>row.id===q.id);
      if (!saved.approved||saved.converted) throw new Error('Este orçamento já foi processado ou aguarda aprovação.');
      let client=d.clients.find(row=>row.id===saved.client);
      if (!client && saved.prospect) {
        const {name,doc,email}=saved.prospect;
        client=doc?d.clients.find(row=>row.doc?.replace(/\D/g,'')===doc):null;
        if (!client) {
          client={id:uid(),name,doc,email,unit:saved.unit,regime:saved.regime==='A confirmar'?'':saved.regime};
          d.clients.push(client);
        }
      }
      if (!client) throw new Error('Vincule um cliente ao orçamento antes de faturar.');
      if (client.archivedAt) throw new Error('Restaure o cliente em Clientes e contratos para criar o faturamento.');
      const base={name:saved.name,client:client.id,unit:saved.unit,method};
      const category=recurring?'Mensalidade':saved.unit==='tax'?'Honorários de êxito':'Serviço avulso';
      const firstEntry={...base,id:uid(),type:'in',category,amount:saved.result.proposed,due,month:due.slice(0,7)};
      if (recurring) {
        const c={...base,id:uid(),amount:q.result.proposed,day:Number(due.slice(-2)),start:due.slice(0,7),active:true};
        d.contracts.push(c); firstEntry.contract=c.id;
      }
      d.entries.push(firstEntry);
      if (q.result.setup) d.entries.push({...base,id:uid(),name:'Implantação · '+q.name,type:'in',category:'Implantação',
        amount:q.result.setup,due:setupDue,month:setupDue.slice(0,7)});
      saved.client=client.id;
      saved.converted=today();
    });
    return 'Faturamento criado.';
  },'Criar faturamento');
}
function printQuote(q) {
  if (!q) return;
  const recurring=recurringQuote(q);
  const classification=[quoteServiceName(q),q.regime].filter(Boolean);
  const volumes=(q.documents ?? []).map(item=>{
    const routine=documentRoutines.find(row=>row.id===Number(item.routine));
    return [esc(item.type),esc(routine?.name || '—'),Number(item.count).toLocaleString('pt-BR')];
  });
  const staff=q.staff ? (q.staff.enabled?Number(q.staff.count):0) : Number(q.routines?.find(row=>row.id===payrollRoutine.id)?.qty||0);
  document.getElementById('print-area').innerHTML='<p><strong>QUALIBRA</strong> · '+esc(units[q.unit])+'</p>'+
    '<h1>Proposta de serviços</h1><p><strong>'+esc(quoteClientName(q))+'</strong></p><p>Elaborada em '+dateLabel(q.created)+'</p>'+
    '<h2>'+esc(q.name)+'</h2>'+
    (classification.length?'<p>'+esc(classification.join(' · '))+'</p>':'')+
    '<p style="white-space:pre-line">'+esc(q.scope||'')+'</p>'+
    (q.staff||staff?'<p>Funcionários na folha: '+staff.toLocaleString('pt-BR')+'</p>':'')+
    (volumes.length?table(['Documento','Rotina','Quantidade mensal'],volumes,''):'')+
    '<table><thead><tr><th>Serviço</th><th>Honorários</th></tr></thead><tbody><tr><td>'+
    (recurring?'Mensalidade contábil':'Honorários do projeto')+'</td><td>'+money(q.result.proposed)+'</td></tr>'+
    (q.result.setup?'<tr><td>Implantação</td><td>'+money(q.result.setup)+'</td></tr>':'')+'</tbody></table>';
  window.print();
}
function exportCsv() {
  const entries=page==='ledger'?ledgerRows():data().entries.filter(e=>onUnit(e)&&allDates(e));
  const protect=value=>{
    let cell=String(value??'');
    if (/^\s*[=+@\-]|^[\t\r]/.test(cell)) cell="'"+cell;
    return '"'+cell.replaceAll('"','""')+'"';
  };
  const rows=[['Descrição','Unidade','Cliente','Movimento','Categoria','Competência','Vencimento','Baixa','Valor previsto','Valor realizado','Situação','Banco','Documento','Planilha','Aba','Linha'],
    ...entries.map(e=>[e.name,units[e.unit],clientName(e.client),e.type==='in'?'Entrada':'Saída',e.category,e.month,e.due,e.paid||'',plain(e.amount).replace('.',','),
      e.paid?plain(e.actualAmount??e.amount).replace('.',','):'',status(e),e.bank,e.reference,e.source,e.sourceSheet,e.sourceRow])];
  const url=URL.createObjectURL(new Blob(['\ufeff'+rows.map(row=>row.map(protect).join(';')).join('\r\n')],{type:'text/csv;charset=utf-8'}));
  const link=document.createElement('a');
  link.href=url;link.download='QualiFynance-'+(filters.month||'todas-competencias')+'.csv';link.click();
  setTimeout(()=>URL.revokeObjectURL(url),1000);
}
async function syncBoletos(ids, actionName) {
  const taxRevisions=Object.fromEntries(data().entries.filter(e=>e.origin==='taxHub'&&ids.includes(e.id)).map(e=>[e.id,e.taxRevision]));
  const received=await api('/boletos',{method:'POST',body:JSON.stringify({ids,action:actionName,taxRevisions})});
  boletos=received.boletos;
  return received.errors;
}
function boletoForm(actionName, single = '') {
  const ids=single?[single]:[...picked].slice(0,5);
  if (!ids.length||!provider||demo) return;
  const emit=actionName==='emit';
  modal(emit?'Emitir boletos':'Consultar provedor',notice(ids.length+' cobrança(s) serão processadas. '+
    (emit&&provider==='production'?'Esta ação registra cobranças reais.':emit?'Ambiente de homologação.':'O status será atualizado na carteira.')+
    (!single&&picked.size>5?' O lote é limitado a cinco por vez.':''),emit&&provider==='production'?'amber':'')+
    (single?'<p class="hint">'+esc(data().entries.find(e=>e.id===single)?.description||'')+'</p>':''),
  async ()=>{
    const errors=await syncBoletos(ids,actionName);
    ids.forEach(id=>picked.delete(id));
    return errors.length?errors.join(' '):emit?'Solicitações de emissão processadas.':'Status consultado no provedor.';
  },emit?'Confirmar emissão':'Consultar');
}
async function autoGenerate() {
  if (demo||availability!=='ready'||!state.settings.auto||!billableContracts(state).length) return;
  const preview=structuredClone(state);
  const count=generateMonthly(preview,startMonth);
  if (count) await persist(d=>generateMonthly(d,startMonth));
  if (state.settings.autoBoleto&&provider) {
    const clients=new Map(state.clients.map(client=>[client.id,client]));
    const candidates=state.entries.filter(e=>{
      const client=clients.get(e.client);
      return e.contract && e.month===startMonth && e.method==='boleto' && !e.paid && e.due>=today() && !pState(e.id) &&
        !client?.archivedAt && [11,14].includes(client?.doc?.length);
    }).slice(0,5);
    if (candidates.length) await syncBoletos(candidates.map(e=>e.id),'emit');
  }
  render();
  if(count) toast(count+' mensalidade(s) gerada(s) nesta competência.');
}

async function changeMode() {
  if (!demo) { demo=true; picked.clear(); render(); return; }
  if (availability==='loading') return toast('Aguarde a conexão com a carteira de trabalho.');
  if (availability==='auth') {
    window.top.location.href='/qualifynance';
    return;
  }
  if (availability!=='ready') return load();
  demo=false;
  sessionStorage.setItem('qf-work','1');
  picked.clear();
  render();
  void syncTaxHubQueue();
  await autoGenerate();
}
async function syncTaxHubQueue() { /* Integração pelo servidor. */ }
const handlers = {
  nav: id=>{ if(!pages[id])return; page=id; filters.status=''; filters.q=''; filters.day=''; if(id!=='billing')billingFocus=''; picked.clear(); mobileMenu=false; render(); if(id==='billing'&&!demo)load(); },
  mobile: ()=>{mobileMenu=!mobileMenu;render();},
  mode: changeMode,
  theme: toggleTheme,
  close: ()=>dialog.close(),
  export: exportCsv,
  entry: entryForm,
  charge: ()=>entryForm('',true),
  client: clientForm,
  'archive-client': id=>changeClientArchive(id,true),
  'restore-client': id=>changeClientArchive(id,false),
  contract: contractForm,
  'new-contract': id=>contractForm('',id),
  task: taskForm,
  repasse: ()=>taskForm('',true),
  settle: settleForm,
  done: id=>settleForm(id,true),
  generate: generateForm,
  parameters: parametersForm,
  automation: ()=>parametersForm(true),
  holidays: holidaysForm,
  'invoice-issuer': invoiceIssuerForm,
  'register-boleto': registerBoletoForm,
  quote: quoteForm,
  approve: id=>approveForm(data().quotes.find(q=>q.id===id)),
  convert: id=>convertForm(data().quotes.find(q=>q.id===id)),
  print: id=>printQuote(data().quotes.find(q=>q.id===id)),
  'emit-boleto': ()=>boletoForm('emit'),
  'emit-one': id=>boletoForm('emit',id),
  'refresh-finance': ()=>load(),
  'clear-billing-focus': ()=>{billingFocus='';render();},
  'sync-boleto': ()=>boletoForm('sync'),
  'copy-boleto': async id=>{const line=pState(id)?.line;if(line){await navigator.clipboard.writeText(line);toast('Linha digitável copiada.');}},
  'copy-description': async id=>{const description=data().entries.find(e=>e.id===id)?.description;if(description){await navigator.clipboard.writeText(description);toast('Descrição do boleto copiada.');}},
  'calendar-day': id=>{ filters.day=filters.day===id?'':id;render(); },
  'calendar-month': id=>{filters.month=id;filters.day='';render();},
  'all-months': ()=>{filters.month='';filters.day='';render();},
  'all-units': ()=>{filters.unit='';render();},
};
document.addEventListener('click',async event=>{
  const target=event.target.closest('[data-act]');
  if (!target) return;
  const handler=handlers[target.dataset.act];
  if (!handler) return;
  try { await handler(target.dataset.id); }
  catch(error) { toast(error.message); }
});
shell.addEventListener('input',event=>{
  if (!event.target.hasAttribute('data-client-query')) return;
  filters.q=event.target.value;
  shell.querySelector('#client-directory').outerHTML=clientDirectory();
});
shell.addEventListener('change',event=>{
  const target=event.target;
  if (target.hasAttribute('data-client-view')) {
    clientView=target.value;
    shell.querySelector('#client-directory').outerHTML=clientDirectory();
    return;
  }
  if (target.hasAttribute('data-filter')) {
    filters[target.name]=target.value;
    if(page==='billing')billingFocus='';
    if(target.name==='month')filters.day='';
    picked.clear();
    render();
  }
  if (target.hasAttribute('data-pick')) {
    if(target.checked)picked.add(target.dataset.pick);else picked.delete(target.dataset.pick);
    render();
    shell.querySelectorAll('[data-pick]').forEach(el=>{if(el.dataset.pick===target.dataset.pick)el.focus();});
  }
});
async function load(syncTax = true) {
  if (writing) return;
  try {
    const loaded=await api('');
    const defaults=empty();
    state={...defaults,...loaded.state,settings:{...defaults.settings,...loaded.state?.settings}};
    revision=loaded.revision;
    provider=loaded.provider;
    boletos=loaded.boletos;
    availability='ready';
    demo=false;
    render();
    if(syncTax) void syncTaxHubQueue();
  } catch(error) {
    availability=error.status===401?'auth':'failed';
    if(availability==='failed')toast(error.message);
    render();
  }
}
shell.textContent='Conectando ao ambiente financeiro...';
await load();

await autoGenerate().catch(error=>toast(error.message));
