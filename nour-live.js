// Live date, daily affirmation, working buttons and saving. No style changes.
(() => {
const now = new Date(), D = window.nourData, q = s => document.querySelector(s);
const fmt = o => now.toLocaleDateString('en', o), short = d => d.toLocaleDateString('en',{month:'short',day:'2-digit'});
const dayNo = Math.round(Date.UTC(now.getFullYear(),now.getMonth(),now.getDate())/864e5);
const esc = s => String(s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const text = (el, t) => { if (el) el.textContent = t; };

// 19 openings x 20 endings = 380 days before one repeats
const A = ['I move through today with calm','I am allowed to grow slowly','My focus is a gift to myself','I choose progress over perfection','I trust the work I am doing','Small steps still carry me forward','I speak to myself with kindness','I have room for joy today','My pace is my own','I can begin again at any moment','I meet challenges with curiosity','I am building a life I love','Rest is part of my ambition','I bring courage to what matters','I am more capable than my doubts','I protect my peace with care','Today I make space for what counts','I learn something from every attempt','I am proud of how far I have come'];
const B = ['and that is enough.','one thoughtful choice at a time.','with an open heart.','without rushing the outcome.','and I celebrate every small win.','because I deserve patience.','and I let the rest wait.','with steady confidence.','and I ask for help when I need it.','knowing effort adds up.','while staying true to myself.','and I welcome what comes next.','with gratitude for this day.','even when the path is new.','and I keep my promises to myself.','with softness and strength.','and I give myself credit.','one breath at a time.','because my goals matter to me.','and I enjoy the process.'];
const quote = `${A[dayNo % A.length]}, ${B[dayNo % B.length]}`;

// ---------- saving ----------
const KEYS = ['waterCount','waterGoal','progress','tasks','bucketList','expenses','bills','savings','events'];
let store = {}; try { store = JSON.parse(localStorage.getItem('nour') || '{}'); } catch (e) {}
const lists = store.lists || {};
if (store.state) Object.assign(state, store.state);
if (store.D) Object.assign(D, store.D, {timer:null, year: now.getFullYear()});
if (store.day && store.day !== dayNo) {
  state.waterCount = 0; D.routines.forEach(r => r[1] = false);
  for (let i = store.day; i < Math.min(dayNo, store.day + 7); i++) { D.mood.shift(); D.mood.push(0); }
}
state.calYear = now.getFullYear(); state.calMonth = now.getMonth();
const root = document.documentElement, FLAGS = ['theme','dark','glass','borders','motion','compact'];
if (store.look) {
  FLAGS.forEach(f => root.setAttribute('data-'+f, store.look[f]));
  if (store.look.accent) root.style.setProperty('--accent', store.look.accent);
  FLAGS.slice(1).forEach(f => q('#toggle'+f[0].toUpperCase()+f.slice(1)).classList.toggle('on', store.look[f] === 'true'));
}
const save = () => { try { localStorage.setItem('nour', JSON.stringify({
  day: dayNo, lists, D: {...D, timer:null},
  state: Object.fromEntries(KEYS.map(k => [k, state[k]])),
  look: {...Object.fromEntries(FLAGS.map(f => [f, root.getAttribute('data-'+f)])), accent: root.style.getPropertyValue('--accent')}
})); } catch (e) {} };
['click','submit','input','change'].forEach(t => document.addEventListener(t, () => setTimeout(save)));
window.addEventListener('beforeunload', save);

Object.entries(state.progress).forEach(([k,v]) => { q('#bar-'+k).style.width = v+'%'; text(q('#pct-'+k), v+'%'); });

// ---------- dates and affirmation ----------
const home = q('#page-home'), h = now.getHours();
text(home.querySelector('p'), fmt({weekday:'long',month:'short',day:'numeric',year:'numeric'}));
q('#page-home h2').innerHTML = `Good ${h<12?'morning':h<18?'afternoon':'evening'},<br/>Beautiful`;
text(q('#page-home blockquote'), `“${quote}”`);
text(q('#page-home blockquote').nextElementSibling.querySelector('span'), '— ' + ['Winter','Spring','Summer','Autumn'][Math.floor(((now.getMonth()+1)%12)/3)] + ' Reflection');
text(q('#taskCountLabel').parentElement.nextElementSibling, short(now));
const month = fmt({month:'long',year:'numeric'});
const events = Object.entries(state.events).filter(([k]) => k.startsWith(`${now.getFullYear()}-${now.getMonth()}-`)).reduce((n,[,v]) => n+v.length, 0);
document.querySelectorAll('.folder-card p').forEach(p => { if (p.textContent.trim() === 'January 2027') { p.textContent = month; if (p.nextElementSibling && /events/.test(p.nextElementSibling.textContent)) p.nextElementSibling.textContent = `${events} scheduled events`; } });
text(q('#eventModalDateLabel'), fmt({month:'long',day:'numeric',year:'numeric'}));
const months = q('#totalBalanceVal').closest('.kd-card').lastElementChild.children;
[...months].forEach((s,i) => text(s, new Date(now.getFullYear(), now.getMonth()-5+i).toLocaleString('en',{month:'short'})));
[[2027,0,13],[2027,1,16],[2027,3,1]].forEach(([y,m,d], i) => {
  const n = Math.round((Date.UTC(y,m,d)/864e5) - dayNo);
  text(q('#page-travels .group:nth-child('+(i+1)+') span'), n > 0 ? `In ${n} days` : n === 0 ? 'Today' : 'Past trip');
});
setInterval(() => { if (new Date().toDateString() !== now.toDateString()) { save(); location.reload(); } }, 60000);

// ---------- list window, same look as the event window ----------
document.body.insertAdjacentHTML('beforeend', `<div id="listModal" class="fixed inset-0 z-50 hidden items-center justify-center p-4 bg-black/50 backdrop-blur-sm"><div class="kd-card w-full max-w-md space-y-4 shadow-2xl" style="background:var(--bg-card-solid);max-height:85vh;overflow:auto">
<div class="flex items-center justify-between"><h3 class="font-serif text-2xl font-semibold"></h3><button type="button" data-close class="px-4 py-2 rounded-xl text-xs font-semibold border" style="border-color:var(--border-color)">Close</button></div>
<ul class="space-y-2"></ul><form class="flex gap-2"><input required class="flex-1 min-w-0 px-3.5 py-2.5 rounded-xl text-sm border focus:outline-none" style="background:var(--bg-subtle);border-color:var(--border-color)" placeholder="Write something..."><button class="px-4 py-2.5 rounded-xl text-xs font-semibold text-white" style="background:var(--accent)">+ Add</button></form></div></div>`);
const modal = q('#listModal'); let current = '';
const paint = () => { modal.querySelector('h3').textContent = current; modal.querySelector('ul').innerHTML = (lists[current] || []).map((x,i) => `<li class="flex items-center gap-3 p-3 rounded-xl text-sm" style="background:var(--bg-subtle)"><input type="checkbox" data-i="${i}" ${x.done?'checked':''}><span class="flex-1 ${x.done?'line-through opacity-55':''}">${esc(x.t)}</span><button type="button" data-del="${i}" class="text-xs font-semibold">Delete</button></li>`).join('') || '<li class="text-sm" style="color:var(--text-muted)">Nothing here yet. Add your first one.</li>'; };
const show = on => { modal.classList.toggle('hidden', !on); modal.classList.toggle('flex', on); };
const open = name => { current = name; paint(); show(true); };
modal.addEventListener('click', e => {
  if (e.target === modal || e.target.hasAttribute('data-close')) return show(false);
  if (e.target.dataset.del) lists[current].splice(e.target.dataset.del, 1);
  else if (e.target.dataset.i) lists[current][e.target.dataset.i].done = e.target.checked;
  else return;
  paint();
});
modal.querySelector('form').addEventListener('submit', e => { e.preventDefault(); const i = e.target.querySelector('input'); if (!i.value.trim()) return; (lists[current] ||= []).push({t:i.value.trim(), done:false}); i.value = ''; paint(); });
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') { show(false); closeEventModal(); closeReceiptModal(); }
  if (e.key.toLowerCase() === 'q' && !/INPUT|TEXTAREA/.test(e.target.tagName)) { e.preventDefault(); q('#globalSearch').focus(); }
});

// ---------- buttons that only showed a message ----------
const loan = () => {
  const d = D.debts[0], pct = Math.round((1 - d.left/d.total)*100);
  const card = q('#page-finances [onclick*="Extra"], #page-finances [data-loan]').closest('.kd-card');
  const spans = card.querySelectorAll('.justify-between span');
  text(spans[0], `$${d.left.toLocaleString()} remaining`); text(spans[1], `${pct}% paid off`);
  card.querySelector('.rounded-full > div').style.width = pct + '%';
};
const payExtra = () => { const n = parseFloat(prompt('Extra payment amount ($)', '150')); if (!(n > 0)) return; D.debts[0].left = Math.max(0, D.debts[0].left - n); loan(); showToast('Extra payment recorded'); };
const actions = {
  'Affirmation saved': () => { (lists.Journal ||= []).push({t:`${short(now)}: ${quote}`, done:false}); showToast('Saved to your Journal'); },
  'Reminders': () => open('Reminders'), 'quick note': () => open('Notes'), 'Focus Timer': () => navigate('focus'),
  'Vision': () => open('Vision board'), 'Journal': () => open('Journal'), 'Habit': () => open('Habits'),
  'Challenges': () => open('My Challenges'), 'Goals': () => open('Goals'), 'Study': () => open('Study overview'),
  'Mood': () => navigate('mood'), 'Lists': () => open('Lists'), 'Inbox': () => open('Inbox'),
  'Positano': () => open('Positano itinerary'), 'New York': () => open('New York itinerary'), 'Rio': () => open('Rio de Janeiro itinerary'),
  'Extra $150': payExtra
};
document.querySelectorAll('[onclick^="showToast"]').forEach(el => {
  const msg = el.getAttribute('onclick');
  const key = msg.includes('Affirmation') ? 'Affirmation saved' : Object.keys(actions).find(k => msg.includes(k));
  if (!key) return;
  if (key === 'Extra $150') el.setAttribute('data-loan', '');
  el.removeAttribute('onclick'); el.addEventListener('click', actions[key]);
});
const rewire = (match, fn) => document.querySelectorAll('[onclick]').forEach(el => { if (match(el)) { el.removeAttribute('onclick'); el.addEventListener('click', fn); } });
rewire(el => el.textContent.trim() === 'Goals' && el.tagName === 'BUTTON', () => open('Goals'));
rewire(el => el.classList.contains('folder-card') && /^Today/.test(el.textContent.trim()), () => navigate('today'));
loan();

// ---------- buttons that added a fixed sample ----------
const ask = label => { const name = (prompt(label + ' name') || '').trim(); if (!name) return; const amount = parseFloat(prompt('Amount ($)')); if (amount > 0) return {name: esc(name), amount}; };
window.addQuickExpense = () => { const x = ask('Expense'); if (!x) return; state.expenses.unshift({title:x.name, cat:'Shopping', date:short(now), amount:x.amount, color:'#C48B9F'}); renderFinances(); nourDraw(); showToast('Expense added'); };
window.addBill = () => { const x = ask('Bill'); if (!x) return; const due = (prompt('Due date', short(new Date(Date.now()+12096e5))) || '').trim(); state.bills.push({title:x.name, due:esc(due), amount:x.amount, paid:false}); renderFinances(); showToast('Bill added'); };
window.simulateOCR = e => { const f = e.target.files[0]; if (!f) return; q('#ocrIdleState').classList.add('hidden'); q('#ocrScanningState').classList.remove('hidden'); q('.ocr-laser').classList.add('hidden'); text(q('#ocrScanningState p'), 'Photo selected'); text(q('#ocrResultText'), `${f.name}: press Save Expense and type the total`); };
window.saveScannedExpense = () => { closeReceiptModal(); addQuickExpense(); };

const search = handleQuickSearch;
window.handleQuickSearch = v => {
  const s = v.trim().toLowerCase(); if (!s) return;
  const hit = [...document.querySelectorAll('.nav-btn')].find(b => b.textContent.trim().toLowerCase().includes(s));
  hit ? navigate(hit.dataset.nav) : search(v);
};
})();
