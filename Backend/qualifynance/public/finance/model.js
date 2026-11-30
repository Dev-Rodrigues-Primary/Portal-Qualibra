import { documentRoutines, documentTypes, payrollRoutine } from './catalog.js';

export const units = { tax: 'Qualibra Tax', accounting: 'Contabilidade', core: 'Administrativo' };
export const depts = ['Fiscal', 'DP e RH', 'Contábil', 'Atendimento'];
const isoFormatter = new Intl.DateTimeFormat('sv-SE', { timeZone: 'America/Sao_Paulo' });
export const today = () => isoFormatter.format(new Date());
const asDate = date => new Date(date + 'T12:00:00Z');
const iso = date => date.toISOString().slice(0, 10);
export const addDays = (date, n) => {
  const d = asDate(date);
  d.setUTCDate(d.getUTCDate() + n);
  return iso(d);
};
const fixedHolidays = {
  '01-01':'Confraternização Universal', '04-21':'Tiradentes', '05-01':'Dia do Trabalho',
  '09-07':'Independência do Brasil', '10-12':'Nossa Senhora Aparecida', '11-02':'Finados',
  '11-15':'Proclamação da República', '11-20':'Consciência Negra', '12-25':'Natal',
};
const goodFridays = new Map();
function goodFriday(year) {
  if (goodFridays.has(year)) return goodFridays.get(year);
  const lunarCycle = year % 19;
  const century = Math.floor(year / 100);
  const yearOfCentury = year % 100;
  const leapCenturies = Math.floor(century / 4);
  const solarCorrection = Math.floor((century + 8) / 25);
  const lunarCorrection = Math.floor((century - solarCorrection + 1) / 3);
  const fullMoon = (19 * lunarCycle + century - leapCenturies - lunarCorrection + 15) % 30;
  const weekdayAdjustment = (32 + 2 * (century % 4) + 2 * Math.floor(yearOfCentury / 4) - fullMoon - yearOfCentury % 4) % 7;
  const lateEaster = Math.floor((lunarCycle + 11 * fullMoon + 22 * weekdayAdjustment) / 451);
  const marchOffset = fullMoon + weekdayAdjustment - 7 * lateEaster + 114;
  const easter = new Date(Date.UTC(year, Math.floor(marchOffset / 31) - 1, marchOffset % 31 + 1));
  easter.setUTCDate(easter.getUTCDate() - 2);
  const date = iso(easter);
  goodFridays.set(year, date);
  return date;
}
export function isValidDate(value) {
  return /^\d{4}-\d{2}-\d{2}$/.test(value || '') && !Number.isNaN(Date.parse(value)) && iso(asDate(value)) === value;
}
export function holidayName(date, settings = {}) {
  const extra = settings.holidays?.find(holiday => holiday.date === date);
  if (extra) return extra.name;
  if (settings.nationalHolidays === false) return '';
  const suffix = date.slice(5);
  return fixedHolidays[suffix] || (goodFriday(Number(date.slice(0,4))) === date ? 'Paixão de Cristo' : '');
}
export function isBusinessDay(date, settings) {
  const day = asDate(date).getUTCDay();
  return day >= 1 && day <= 5 && !holidayName(date, settings);
}
export function businessDay(date, settings, direction = 1) {
  while (!isBusinessDay(date, settings)) date = addDays(date, direction);
  return date;
}
export function businessDaysAfter(date, days, settings) {
  const count = Math.max(0, Math.trunc(Number(days) || 0));
  if (!count) return businessDay(date, settings);
  for (let i = 0; i < count; i++) date = businessDay(addDays(date, 1), settings);
  return date;
}
export function agendaDate(row, settings) {
  if (!row.due) return '';
  if (!row.done && row.receivedOn) return businessDaysAfter(row.receivedOn, row.lagDays, settings);
  return businessDay(row.due, settings, row.type === 'out' ? -1 : 1);
}
export const monthAt = (month, offset) => {
  const d = asDate(month + '-01');
  d.setUTCMonth(d.getUTCMonth() + offset);
  return iso(d).slice(0, 7);
};
export const dueOn = (month, day) => {
  const d = asDate(monthAt(month, 1) + '-01');
  d.setUTCDate(0);
  return month + '-' + String(Math.min(day, d.getUTCDate())).padStart(2, '0');
};
export const uid = () => crypto.randomUUID();
export const cents = value => Math.round((Number(value) || 0) * 100);
export const money = value => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format((value || 0) / 100);
export const plain = value => ((value || 0) / 100).toFixed(2);
export const dateLabel = date => date ? asDate(date).toLocaleDateString('pt-BR', { timeZone: 'UTC' }) : '—';
export const monthLabel = (month, short = false) => asDate(month + '-01').toLocaleDateString('pt-BR', { month: short ? 'short' : 'long', ...(short ? {} : { year: 'numeric' }), timeZone: 'UTC' }).replace('.', '');
export const sum = (list, field = 'amount') => list.reduce((acc, row) => acc + row[field], 0);
export const sumPaid = list => list.reduce((total, row) => row.paid ? total + (row.actualAmount ?? row.amount) : total, 0);
export const importStatus = { cancelled:'Cancelado', agreement:'Acordo a conciliar', settlement:'Baixa a conferir' };
export const status = x => x.paid ? (x.type === 'out' ? 'Pago' : 'Recebido') : x.taxInactive ? 'Retirada pelo Tax Hub' : x.taxReview ? 'Conferir Tax Hub' :
  importStatus[x.importReview] || (!x.due ? 'Sem vencimento' : x.due < today() ? 'Vencido' : 'Em aberto');
export const actionable = row => !row.paid && !row.importReview && !row.taxInactive && !row.taxReview;
export const empty = () => ({ clients: [], entries: [], contracts: [], tasks: [], quotes: [], settings: {
  margin: 30, reserve: 15, taxes: '', salary: '', payroll: 30, auto: false, rates: {}, holidays: [], nationalHolidays: true,
} });

export function billableContracts(data) {
  const archived = new Set(data.clients.filter(client => client.archivedAt).map(client => client.id));
  return data.contracts.filter(contract => contract.active && !archived.has(contract.client));
}

export function generateMonthly(data, through, start = through) {
  if (start > through) return 0;
  let count = 0;
  const known = new Set(data.entries.filter(e => e.contract).map(e => e.contract + '/' + e.month));
  for (const c of billableContracts(data)) {
    for (let per = start < c.start ? c.start : start; per <= through && (!c.end || per <= c.end); per = monthAt(per, 1)) {
      if (known.has(c.id + '/' + per)) continue;
      count++;
      data.entries.push({
        id: uid(), name: c.name, client: c.client, unit: c.unit, type: 'in', category: 'Mensalidade',
        due: dueOn(per, c.day), amount: c.amount, month: per, contract: c.id, method: c.method ?? 'boleto',
      });
      known.add(c.id + '/' + per);
    }
  }
  return count;
}

export function markEntry(data, id, paid, actualAmount) {
  const entry = data.entries.find(e => e.id === id);
  if (!entry || entry.paid || entry.importReview === 'cancelled' || entry.taxInactive || entry.taxReview) return;
  entry.paid = paid;
  if (actualAmount && actualAmount !== entry.amount) entry.actualAmount = actualAmount;
  delete entry.importReview;
  if (entry.type === 'in' && entry.partner && entry.percent > 0) {
    const amount = Math.round((entry.actualAmount ?? entry.amount) * entry.percent / 100);
    if (!amount || data.tasks.some(task => task.source === entry.id)) return;
    const lagDays = entry.lag || 0;
    const due = businessDaysAfter(paid, lagDays, data.settings);
    data.tasks.push({ id: uid(), name: 'Repasse · ' + entry.partner, amount, due, unit: entry.unit, kind: 'Repasse',
      owner: entry.owner, client: entry.client, source: id, note: entry.name, done: '', receivedOn: paid, lagDays });
  }
}

export function completeTask(data, id, paid) {
  const task = data.tasks.find(t => t.id === id);
  if (!task || task.done) return;
  const planned = agendaDate(task, data.settings);
  if (task.receivedOn) task.due = planned;
  task.done = paid;
  if (task.kind === 'Repasse' && task.amount > 0) {
    data.entries.push({ id: uid(), name: task.name, type: 'out', unit: task.unit, client: task.client, category: 'Repasse',
      amount: task.amount, due: task.due, paid, task: task.id });
  }
}

export function priceQuote(q) {
  const errors = [];
  const blank = value => value === '' || value == null || !Number.isFinite(Number(value));
  const routines = (q.routines ?? []).filter(row => !q.staff || row.id !== payrollRoutine.id);
  if (q.staff) {
    const count = Number(q.staff.count);
    if (q.staff.enabled && (!Number.isSafeInteger(count) || count < 1)) {
      errors.push('Informe a quantidade de funcionários.');
    }
    if (q.staff.enabled && Number.isSafeInteger(count) && count > 0) {
      routines.push({ ...payrollRoutine, qty:count, minutes:q.staff.minutes,
        cycles:q.staff.cycles, factor:q.staff.factor });
    }
  }
  for (const item of q.documents ?? []) {
    const routine = documentRoutines.find(row => row.id === Number(item.routine));
    const count = Number(item.count);
    const quantity = routine?.unit === 'nota' ? count : Number(item.volume);
    if (!documentTypes.includes(item.type) || !routine ||
        !Number.isSafeInteger(count) || count < 1 ||
        !Number.isSafeInteger(quantity) || quantity < 1) {
      errors.push('Confira o tipo, a rotina e as quantidades mensais dos documentos fiscais.');
      continue;
    }
    if (q.routines?.some(row => row.id === routine.id && row.qty > 0)) {
      errors.push('Remova a rotina adicional “' + routine.name + '” para o volume não ser contado duas vezes.');
      continue;
    }
    routines.push({ ...routine, name:item.type + ' · ' + routine.name, qty:quantity,
      minutes:item.minutes, factor:item.factor });
  }
  const hours = Object.fromEntries(depts.map(dept => [dept, 0]));
  for (const r of routines) {
    if (!(r.qty > 0)) continue;
    if (blank(r.minutes) || Number(r.minutes) <= 0) {
      errors.push('Informe os minutos de “' + r.name + '”.');
      continue;
    }
    hours[r.dept] += Number(r.qty) * Number(r.cycles) * Number(r.minutes) * Number(r.factor) / 720;
  }
  const reserve = 1 + Number(q.reserve || 0) / 100;
  const byDept = {};
  let setupCost = Number(q.setupFixed || 0);
  for (const dept of depts) {
    const rate = q.rates?.[dept];
    const setupHours = Number(q.setupHours?.[dept] || 0);
    if ((hours[dept] || setupHours) && (blank(rate) || Number(rate) <= 0)) {
      errors.push('Informe o custo de hora para ' + dept + '.');
    }
    byDept[dept] = hours[dept] * Number(rate || 0) * reserve;
    setupCost += setupHours * Number(rate || 0) * reserve;
  }
  const margin = Number(q.margin);
  const taxes = Number(q.taxes);
  const denominator = 1 - (margin + taxes) / 100;
  if (blank(q.margin) || blank(q.taxes) || margin < 0 || taxes < 0 || denominator <= 0) {
    errors.push('Informe tributos e margem válidos cuja soma seja menor que 100%.');
  }
  const cost = Object.values(byDept).reduce((a, b) => a + b, 0) + Number(q.fixed || 0) + Number(q.systems || 0);
  if (!cost) errors.push('Informe o esforço ou o custo operacional.');
  const staff = Number(routines.find(r => r.id === payrollRoutine.id)?.qty || 0);
  if (q.unit === 'accounting' && staff && q.payroll > 0 && !(q.salary > 0)) {
    errors.push('Informe o salário mínimo de referência para calcular a cobrança de folha.');
  }
  const payrollFloor = q.unit === 'accounting' ? staff * Number(q.salary || 0) * Number(q.payroll || 0) / 100 : 0;
  const payrollTopUp = Math.max(0, payrollFloor - byDept['DP e RH'] / denominator);
  function roundedPrice(value) { return Math.ceil(Number(value.toFixed(8)) * 100 - 1e-7); }
  const target = errors.length ? 0 : roundedPrice(cost / denominator + payrollTopUp);
  const proposed = q.offered !== '' && q.offered != null ? cents(q.offered) :
    q.unit === 'tax' && q.savings > 0 && q.fee > 0 ? cents(q.savings * q.fee / 100) : target;
  const gain = Math.round(proposed * (1 - taxes / 100) - cost * 100);
  return { hours: Object.values(hours).reduce((a, b) => a + b, 0), cost: cents(cost), payrollFloor: cents(payrollFloor),
    target, proposed, gain, actualMargin: proposed ? gain / proposed * 100 : 0,
    setup: errors.length ? 0 : roundedPrice(setupCost / denominator), errors:[...new Set(errors)] };
}

export function sample() {
  const data = empty();
  const month = today().slice(0, 7);
  const near = delta => addDays(today(), delta);
  const ops = [
    ['Grupo Horizonte','accounting'], ['Vértice Logística','tax'], ['Aurora Comércio','accounting'],
    ['Nexo Serviços','accounting'], ['Alfa Industrial','tax'], ['Estúdio Prisma','accounting'],
    ['Arco Distribuidora','tax'],
  ];
  data.clients = ops.map(([name, unit], i) => ({ id: 'client-' + i, name, unit, doc: '', email: '' }));
  const add = (name, index, amount, due, paid = '', type = 'in', category) => data.entries.push({
    id: 'entry-' + data.entries.length, name, client: index >= 0 ? 'client-' + index : '',
    unit: ops[index]?.[1] ?? 'core', amount: cents(amount), due, paid, type,
    category: category || (ops[index]?.[1] === 'tax' ? 'Honorários de êxito' : 'Mensalidade'), month: due.slice(0, 7), method: 'boleto',
  });
  add('Honorários de êxito', 1, 28750, near(-2), near(-2));
  add('Mensalidade contábil', 0, 5800, near(1));
  add('Honorários de recuperação', 4, 16920, near(4));
  add('Mensalidade contábil', 2, 3450, near(-5));
  add('Mensalidade contábil', 3, 4200, dueOn(month, 4), dueOn(month, 4));
  add('Mensalidade contábil', 5, 2700, dueOn(month, 6), dueOn(month, 6));
  add('Folha e encargos', -1, 11240, dueOn(month, 6), dueOn(month, 6), 'out', 'Pessoal');
  add('Sistemas e licenças', -1, 2200, near(5), '', 'out', 'Sistemas');
  add('Honorários de êxito', 6, 8920, dueOn(month, 8), dueOn(month, 8));
  for (const [i, income, cost] of [[-5,25500,15600],[-4,41180,20380],[-3,32500,17820],[-2,49900,20400],[-1,37750,18880]]) {
    const date = dueOn(monthAt(month,i), 15);
    add('Receita do mês', 1, income, date, date);
    add('Despesas do mês', -1, cost, date, date, 'out', 'Administrativo');
  }
  data.tasks = [
    { id: 'task-1', name: 'Repasse · Parceiro comercial', due: near(0), kind: 'Repasse', unit: 'tax', amount: 345000, owner: 'Financeiro' },
    { id: 'task-2', name: 'Conferir mensalidades do mês', due: near(1), kind: 'Cobrança', unit: 'accounting', owner: 'Contabilidade' },
    { id: 'task-3', name: 'Repasse · Parceiro regional', due: near(3), kind: 'Repasse', unit: 'tax', amount: 168000, owner: 'Financeiro' },
    { id: 'task-4', name: 'Revisar pagamentos de fornecedores', due: near(5), kind: 'Pagamento', unit: 'core', owner: 'Administrativo' },
  ];
  data.contracts = [{ id: 'contract-1', name: 'Mensalidade contábil', client: 'client-0', unit: 'accounting', amount: 580000, day: 20, start: month, active: true, method: 'boleto' }];
  return data;
}
