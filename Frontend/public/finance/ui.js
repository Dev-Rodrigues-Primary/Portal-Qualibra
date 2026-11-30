import { monthAt, monthLabel, money, sumPaid, units, status, today, dateLabel } from './model.js';
const paths = {
 contrast:'<circle cx="12" cy="12" r="9"/><path d="M12 3v18a9 9 0 0 0 0-18" fill="currentColor"/>',
 home:'<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
 ledger:'<path d="M9 6h12M9 12h12M9 18h12M3 6h.01M3 12h.01M3 18h.01"/>',
 bank:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 10h18m-14 5h3"/>',
 agenda:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4m-5 3h18m-11 5 2 2 4-4"/>',
 people:'<path d="M16 21v-2a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v2m19 0v-2a4 4 0 0 0-3-4m-3-11a4 4 0 0 1 0 8"/><circle cx="9.5" cy="8" r="4"/>',
 price:'<rect x="5" y="2" width="14" height="20" rx="2"/><path d="M8 6h8m-8 5h1m3 0h1m3 0h.01M8 15h1m3 0h1m3 0h.01M8 19h1m3 0h1m3 0h.01"/>',
 settings:'<circle cx="12" cy="12" r="3"/><path d="m9 3-.6 2.4-2 .9L4 5.5 2.7 8l1.8 1.5v3L2.7 14 4 16.5l2.4-.8 2 .9.6 2.4h3l.6-2.4 2-.9 2.4.8 1.3-2.5-1.8-1.5v-3L18.3 8 17 5.5l-2.4.8-2-.9L12 3z" transform="translate(1.5 1)"/>',
 plus:'<path d="M12 5v14M5 12h14"/>', right:'<path d="m9 6 6 6-6 6"/>', x:'<path d="m6 6 12 12M18 6 6 18"/>',
 down:'<path d="M12 3v15m-5-5 5 5 5-5M4 21h16"/>', wallet:'<path d="M20 8V6a2 2 0 0 0-2-2H6a3 3 0 0 0 0 6h14v10H6a3 3 0 0 1-3-3V7m17 6h-4a1 1 0 0 0 0 4h4"/>',
 in:'<path d="M5 5l13 13m-9 0h9V9"/>', out:'<path d="M5 19 18 6m-9 0h9v9"/>',
 alert:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5m0 4h.01"/>',
 menu:'<path d="M4 6h16M4 12h16M4 18h16"/>', check:'<path d="m5 12 4 4L19 6"/>',
 edit:'<path d="m13.5 6.5 4 4M4 20l4.3-1 11-11a2.8 2.8 0 0 0-4-4l-11 11L4 20z"/>',
 clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
 plusfile:'<path d="M12 22H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8l6 6v4m-6-10v6h6m-2 7v7m-3.5-3.5h7"/>',
 copy:'<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>',
 sync:'<path d="M20 6v5h-5M4 18v-5h5m11-2a8 8 0 0 0-14-4m-2 6a8 8 0 0 0 14 4"/>',
};
export const icon = key => '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (paths[key] || paths.ledger) + '</svg>';
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
export const button = (label, action, glyph = '', style = '', attrs = '') => '<button type="button" class="button '+style+'" data-act="'+action+'" '+attrs+'>'+ (glyph ? icon(glyph) : '') + esc(label) + '</button>';
export const action = (label, act, id, glyph = '', style = 'small') => button(label, act, glyph, style, 'data-id="'+esc(id)+'"');
export const emptyBlock = (label, glyph = 'ledger') => '<div class="empty">'+icon(glyph)+esc(label)+'</div>';
export const tag = (text, tone = '') => '<span class="pill '+tone+'">'+esc(text)+'</span>';
export const statusTag = e => tag(status(e), e.paid ? 'green' : e.importReview==='cancelled' ? 'gray' : status(e)==='Vencido' ? 'red' : 'amber');
export const unitTag = unit => tag(units[unit] || '—', unit === 'tax' ? 'blue' : unit === 'core' ? 'gray' : 'green');
export const field = (label, input, cls = '', note = '') => '<label class="field '+cls+'"><span>'+esc(label)+'</span>'+input+(note?'<small>'+esc(note)+'</small>':'')+'</label>';
export const input = (name, val = '', type = 'text', opts = '') => '<input name="'+name+'" type="'+type+'" value="'+esc(val)+'" '+opts+'>';
export const number = (name, val = '', opts = '') => input(name,val,'number','min="0" step="0.01" '+opts);
export const select = (name, options, val = '', opts = '') => '<select name="'+name+'" '+opts+'>'+options.map(([key,label])=>'<option value="'+esc(key)+'" '+(String(val)===String(key)?'selected':'')+'>'+esc(label)+'</option>').join('')+'</select>';
export const textArea = (name, val = '', opts = '') => '<textarea name="'+name+'" '+opts+'>'+esc(val)+'</textarea>';
export const unitOptions = Object.entries(units);
export const fmtPct = x => new Intl.NumberFormat('pt-BR',{maximumFractionDigits:2,minimumFractionDigits:0}).format(x) + '%';
export const metric = (label, val, foot, glyph, tone = '') => '<div class="metric"><div class="metric-top"><div class="tile '+tone+'">'+icon(glyph)+'</div>'+esc(label)+'</div><strong>'+esc(val)+'</strong><small>'+esc(foot)+'</small></div>';
export const table = (heads, rows, emptyLabel) => rows.length ? '<div class="table-wrap"><table class="table"><thead><tr>'+heads.map(h=>'<th scope="col">'+esc(h)+'</th>').join('')+'</tr></thead><tbody>'+rows.map(row=>'<tr>'+row.map(c=>'<td>'+c+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>' : emptyBlock(emptyLabel);
export const headline = (title, desc, controls = '') => '<div class="page-title"><div><h1>'+esc(title)+'</h1><p>'+esc(desc)+'</p></div><div class="actions">'+controls+'</div></div>';
export const panelHead = (title, desc = '', control = '') => '<div class="panel-head"><div><h2>'+esc(title)+'</h2>'+(desc?'<p>'+esc(desc)+'</p>':'')+'</div>'+control+'</div>';
export const notice = (message, tone = '') => '<div class="notice '+tone+'">'+esc(message)+'</div>';

export function chart(data, month) {
  const periods = Array.from({length:6}, (_,i)=>monthAt(month,i-5)).map(per=>{
    const entries = data.filter(e=>e.paid?.startsWith(per));
    return {per, incomes:sumPaid(entries.filter(e=>e.type==='in')), expenses:sumPaid(entries.filter(e=>e.type==='out'))};
  });
  const raw = Math.max(200000, ...periods.flatMap(d=>[d.incomes,d.expenses]));
  const pow = 10**Math.floor(Math.log10(raw/4));
  const scale = Math.ceil(raw/4/pow)*pow*4;
  const baseline = 174;
  const plotHeight = 137;
  const axis = Array.from({length:5},(_,i)=>{
    const y = baseline-i*plotHeight/4;
    const v = scale*i/4/100;
    const label = v>=1000 ? (v/1000).toLocaleString('pt-BR')+' mil' : v.toLocaleString('pt-BR');
    return '<path d="M61 '+y+'H587" class="chart-gridline"/><text x="53" y="'+(y+4)+'" text-anchor="end">'+label+'</text>';
  }).join('');
  const marks = periods.map(({per,incomes,expenses},i)=>{
    const x = 77 + i*86;
    const h1 = plotHeight*incomes/scale;
    const h2 = plotHeight*expenses/scale;
    return '<g><title>'+esc(monthLabel(per)+': entradas '+money(incomes)+', saídas '+money(expenses))+'</title>'+
      '<rect x="'+x+'" y="'+(baseline-h1)+'" width="25" height="'+h1+'" rx="4" class="chart-in"/>'+
      '<rect x="'+(x+28)+'" y="'+(baseline-h2)+'" width="25" height="'+h2+'" rx="4" class="chart-out"/>'+
      '<text x="'+(x+26)+'" y="198" text-anchor="middle">'+esc(monthLabel(per,true))+'</text></g>';
  }).join('');
  return '<svg viewBox="0 16 600 191" class="chart-svg" role="img" aria-label="Entradas e saídas realizadas nos últimos seis meses" font-size="12" font-family="inherit">'+axis+marks+'</svg>'+
    '<div class="legend"><span><i class="swatch"></i>Entradas recebidas</span><span><i class="swatch out"></i>Saídas pagas</span></div>';
}

export function taskItem(t) {
  return '<div class="agenda-item '+(t.due===today()?'due-today':'')+'"><div class="date-tile">'+t.due.slice(-2)+'<small>'+esc(monthLabel(t.due.slice(0,7),true))+'</small></div>'+
    '<div><strong>'+esc(t.name)+'</strong><p>'+esc(units[t.unit]||'Qualibra')+' · '+esc(t.kind)+'</p></div>'+
    (t.amount?'<div class="agenda-amount">'+money(t.amount)+'</div>':'')+'</div>';
}
export const amountCell = e => '<span class="num '+(e.type==='in'?'pos':'neg')+'">'+(e.type==='out'?'− ':'')+money(e.amount)+'</span>'+
  (e.paid && e.actualAmount != null && e.actualAmount !== e.amount?'<small class="sub">Realizado '+money(e.actualAmount)+'</small>':'');
export const dateCell = e => dateLabel(e.due)+(e.paid?'<small class="sub">Baixa em '+dateLabel(e.paid)+'</small>':'');
