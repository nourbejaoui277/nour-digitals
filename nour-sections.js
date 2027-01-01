// Nour Digitals add-on: sidebar groups + new pages. Load it just before </body>.
(() => {
const NOW = new Date(); // real date
const short = d => d.toLocaleDateString('en',{month:'short',day:'2-digit'});
const key = d => `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
const esc = s => String(s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const sum = a => a.reduce((n, x) => n + x.amount, 0);
const D = {
  filter: 'All', year: NOW.getFullYear(), q: '', left: 1500, timer: null, mood: [3,4,4,2,5,4,0],
  income: [{title:'Salary', amount:1800}, {title:'Freelance design', amount:250}],
  limits: {'Food & Dining':300, Wellness:150, Shopping:150, Travel:500},
  debts: [{name:'Student Studio Loan', left:4200, total:12000}],
  routines: [['Morning: water and stretch',false],['Morning: plan the day',false],['Evening: read 20 pages',false]],
  workouts: ['Pilates, 45 min'], meals: {}
};
const GROUPS = {
  'My Headquarters': [['home','Home'],['today','Today'],['weekly','Weekly planner'],['calendar','Monthly calendar'],['year','Year overview'],['tasks','Tasks'],['focus','Focus timer'],['workspaces','Workspaces']],
  'My Finances': [['finances','Money overview'],['income','Income and payments'],['budget','Budget'],['transactions','Transactions'],['savings','Savings'],['debt','Debt'],['bills','Bills and subscriptions']],
  'Wellness': [['mood','Mood and wellness'],['routines','Routines'],['workouts','Workouts'],['meals','Meal planner']]
};

const card = (h, body) => `<div class="kd-card space-y-3"><h3 class="font-serif text-2xl font-semibold">${h}</h3>${body}</div>`;
const row = (left, right = '') => `<div class="flex items-center justify-between gap-3 p-3 rounded-xl text-sm" style="background:var(--bg-subtle)"><span class="min-w-0">${left}</span><span class="flex gap-2 items-center shrink-0">${right}</span></div>`;
const btn = (label, act, arg = '', on) => `<button data-x="${act}" data-v="${arg}" class="px-3 py-1.5 rounded-lg text-xs font-semibold border" style="border-color:var(--border-color);${on ? 'background:var(--accent);color:#fff' : ''}">${label}</button>`;
const field = 'class="px-3 py-2 rounded-xl text-sm border min-w-0 flex-1" style="background:var(--bg-subtle);border-color:var(--border-color)"';
const form = (id, a, b) => `<form data-f="${id}" class="flex flex-wrap gap-2"><input name="a" required placeholder="${a}" ${field}>${b ? `<input name="b" required type="number" min="0.01" step="0.01" placeholder="${b}" ${field}>` : ''}<button class="px-4 py-2 rounded-xl text-xs font-semibold text-white" style="background:var(--accent)">+ Add</button></form>`;
const bar = p => `<div class="h-2.5 rounded-full overflow-hidden" style="background:var(--bg-subtle)"><div class="kd-progress-fill h-full" style="width:${Math.min(100,p)}%;background:var(--accent)"></div></div>`;
const none = '<p class="text-sm" style="color:var(--text-muted)">Nothing yet.</p>';
const tasks = () => state.tasks.map((t, i) => (D.filter === 'All' || t.done === (D.filter === 'Done')) ? row(`<label class="flex gap-2"><input type="checkbox" data-x="task" data-v="${i}" ${t.done?'checked':''}><span class="${t.done?'line-through opacity-55':''}">${esc(t.text)}</span></label>`, btn('Delete','deltask',i)) : '').join('') || none;
const events = d => (state.events[key(d)] || []).map(e => `<div class="text-xs font-semibold px-2 py-1 rounded-md text-white mb-1" style="background:${e.color}">${esc(e.title)}</div>`).join('');
const expenses = () => state.expenses.filter(e => (e.title + e.cat).toLowerCase().includes(D.q.toLowerCase())).map(e => row(`${esc(e.title)} <small>${esc(e.cat)}, ${e.date}</small>`, `−$${e.amount.toFixed(2)}`)).join('') || none;
const clock = () => `${String(D.left/60|0).padStart(2,'0')}:${String(D.left%60).padStart(2,'0')}`;

const V = {
  today: () => card('Schedule', events(NOW) || none) + card('Priorities', tasks()) + card('Bills to pay', state.bills.filter(b => !b.paid).map(b => row(esc(b.title), `${b.due}, $${b.amount}`)).join('') || none),
  weekly: () => `<div class="grid grid-cols-1 sm:grid-cols-4 lg:grid-cols-7 gap-3">${[0,1,2,3,4,5,6].map(i => { const d = new Date(NOW.getFullYear(),NOW.getMonth(),NOW.getDate()-(NOW.getDay()+6)%7+i); return `<button data-x="day" data-v="${key(d)}" class="kd-card kd-card-hover text-left min-h-[160px]" style="padding:.75rem"><p class="font-serif text-xl mb-2">${d.toLocaleDateString('en',{weekday:'short',day:'numeric'})}</p>${events(d)}</button>`; }).join('')}</div>`,
  year: () => `<div class="flex gap-2 items-center">${btn('‹','year',-1)}<b>${D.year}</b>${btn('›','year',1)}</div><div class="grid grid-cols-2 md:grid-cols-4 gap-4">${Array.from({length:12},(_,m) => `<button data-x="month" data-v="${m}" class="kd-card kd-card-hover text-left"><p class="font-serif text-2xl">${new Date(D.year,m).toLocaleString('en',{month:'long'})}</p><p class="text-xs">${Object.entries(state.events).filter(([k]) => k.startsWith(`${D.year}-${m}-`)).reduce((n,[,v]) => n+v.length,0)} events</p></button>`).join('')}</div>`,
  tasks: () => card('All tasks', `<div class="flex gap-2">${['All','Open','Done'].map(f => btn(f,'filter',f,D.filter===f)).join('')}</div>${tasks()}${form('task','New task')}`),
  focus: () => card('Focus session', `<p id="xClock" class="font-serif text-7xl text-center">${clock()}</p><div class="flex flex-wrap justify-center gap-2">${btn(D.timer?'Pause':'Start','timer','',true)}${[25,50,5].map(n => btn(n+' min','mins',n)).join('')}</div>`),
  income: () => card(`Income: $${sum(D.income)}`, D.income.map(i => row(esc(i.title), `+$${i.amount}`)).join('') + form('income','Source','Amount')) + card('Payments made', state.bills.filter(b => b.paid).map(b => row(esc(b.title), '$'+b.amount)).join('') || none),
  budget: () => card('Budget by category', Object.entries(D.limits).map(([c,l]) => { const s = sum(state.expenses.filter(e => e.cat === c)); return row(`${c}: $${s.toFixed(2)} spent`, `<input type="number" min="1" data-limit="${c}" value="${l}" aria-label="${c} limit" ${field}>`) + bar(s/l*100); }).join('')),
  transactions: () => card('Transactions', `<input id="xSearch" placeholder="Search transactions" value="${esc(D.q)}" ${field}><div id="xTx" class="space-y-2">${expenses()}</div>${form('expense','What did you buy?','Amount')}`),
  savings: () => card('Savings goals', state.savings.map((s,i) => row(`${esc(s.name)}: $${s.current} of $${s.goal}`, btn('+ $100','save',i)) + bar(s.current/s.goal*100)).join('') + form('saving','Saving for','Target')),
  debt: () => card('Debt payoff', D.debts.map((d,i) => row(`${esc(d.name)}: $${d.left} left`, btn('Pay $100','pay',i)) + bar((1-d.left/d.total)*100)).join('') + form('debt','Debt name','Amount owed')),
  bills: () => card('Bills and subscriptions', state.bills.map((b,i) => row(`${esc(b.title)} <small>due ${b.due}, $${b.amount}</small>`, btn(b.paid?'Paid':'Mark paid','bill',i,b.paid))).join('') + form('bill','Bill name','Amount')),
  mood: () => card('How are you today?', `<div class="flex gap-2">${['😞','😕','😐','🙂','😄'].map((f,i) => btn(f,'mood',i+1,D.mood[6]===i+1)).join('')}</div><p class="text-xs">Last 7 days</p><div class="flex items-end gap-2 h-32">${D.mood.map(m => `<div class="flex-1 rounded-t-lg" style="height:${m*20}%;background:var(--accent)"></div>`).join('')}</div>`),
  routines: () => card('Daily routines', D.routines.map((r,i) => row(`<label class="flex gap-2"><input type="checkbox" data-x="routine" data-v="${i}" ${r[1]?'checked':''}>${esc(r[0])}</label>`)).join('') + form('routine','New routine step')),
  workouts: () => card('Workout log', D.workouts.map((w,i) => row(esc(w), btn('Delete','delwork',i))).join('') + form('workout','e.g. Running, 30 min')),
  meals: () => card('Meal planner', ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'].map(d => `<p class="font-semibold text-sm">${d}</p><div class="grid grid-cols-1 sm:grid-cols-3 gap-2">${['Breakfast','Lunch','Dinner'].map(m => `<input data-meal="${d}${m}" aria-label="${d} ${m}" placeholder="${m}" value="${esc(D.meals[d+m]||'')}" ${field}>`).join('')}</div>`).join(''))
};

// Sidebar: swap the old Headquarters and Finances groups for the three new ones
const nav = document.querySelector('#sidebar nav'), old = [...nav.children];
const icon = old[0].querySelector('svg').outerHTML;
const html = Object.entries(GROUPS).map(([name, items]) => `<div><p class="text-[10px] uppercase tracking-[0.16em] font-semibold px-3 mb-2" style="color:var(--sidebar-muted)">${name}</p>${items.map(([id,label]) => `<button data-nav="${id}" onclick="navigate('${id}')" class="nav-btn flex items-center gap-3 px-3 py-2 rounded-xl font-medium hover:bg-white/10 text-left w-full">${icon}${label}</button>`).join('')}</div>`).join('');
old[0].remove(); old[1].remove(); nav.insertAdjacentHTML('afterbegin', html);

const main = document.querySelector('main');
const title = id => Object.values(GROUPS).flat().find(p => p[0] === id)[1];
const draw = id => { if (V[id]) document.getElementById('page-'+id).innerHTML = `<h2 class="font-serif italic text-4xl sm:text-5xl">${title(id)}</h2>${V[id]()}`; };
Object.keys(V).forEach(id => main.insertAdjacentHTML('beforeend', `<section id="page-${id}" class="page-view space-y-5"></section>`));

window.nourData = D; window.nourDraw = () => draw(state.currentPage);
const go = navigate; navigate = id => { draw(id); go(id); };
const saveEvent = saveCalendarEvent; saveCalendarEvent = () => { saveEvent(); draw(state.currentPage); };
const refresh = () => { renderTasks(); renderFinances(); draw(state.currentPage); };
const stop = () => { clearInterval(D.timer); D.timer = null; };

main.addEventListener('click', e => {
  const el = e.target.closest('[data-x]'); if (!el) return;
  const a = el.dataset.x, v = el.dataset.v;
  if (a === 'task') state.tasks[v].done = el.checked;
  if (a === 'deltask') state.tasks.splice(v,1);
  if (a === 'filter') D.filter = v;
  if (a === 'year') D.year += +v;
  if (a === 'month') { state.calYear = D.year; state.calMonth = +v; renderCalendar(); return navigate('calendar'); }
  if (a === 'day') { const [y,m,d] = v.split('-').map(Number); state.calYear = y; state.calMonth = m; renderCalendar(); return openEventModal(d); }
  if (a === 'mins') { stop(); D.left = v*60; }
  if (a === 'timer') {
    if (D.timer) stop();
    else { const end = Date.now() + D.left*1000; D.timer = setInterval(() => {
      D.left = Math.max(0, Math.round((end-Date.now())/1000));
      const c = document.getElementById('xClock'); if (c) c.textContent = clock();
      if (!D.left) { stop(); D.left = 1500; showToast('Focus session complete'); draw('focus'); }
    }, 500); }
  }
  if (a === 'save') state.savings[v].current += 100;
  if (a === 'pay') D.debts[v].left = Math.max(0, D.debts[v].left - 100);
  if (a === 'bill') state.bills[v].paid = !state.bills[v].paid;
  if (a === 'mood') D.mood[6] = +v;
  if (a === 'routine') D.routines[v][1] = el.checked;
  if (a === 'delwork') D.workouts.splice(v,1);
  refresh();
});
main.addEventListener('submit', e => {
  const id = e.target.dataset.f; if (!id) return; // leave your own forms alone
  e.preventDefault();
  const a = e.target.a.value.trim(), n = parseFloat(e.target.b?.value); if (!a) return;
  if (id === 'task') state.tasks.push({id:Date.now(), text:a, done:false});
  if (id === 'income') D.income.push({title:a, amount:n});
  if (id === 'expense') state.expenses.unshift({title:a, cat:'Shopping', date:short(NOW), amount:n, color:'#C48B9F'});
  if (id === 'saving') state.savings.push({name:a, current:0, goal:n, color:'#6B1D34'});
  if (id === 'debt') D.debts.push({name:a, left:n, total:n});
  if (id === 'bill') state.bills.push({title:a, due:short(new Date(NOW.getFullYear(),NOW.getMonth(),NOW.getDate()+14)), amount:n, paid:false});
  if (id === 'routine') D.routines.push([a,false]);
  if (id === 'workout') D.workouts.push(a);
  refresh();
});
main.addEventListener('input', e => {
  if (e.target.id === 'xSearch') { D.q = e.target.value; document.getElementById('xTx').innerHTML = expenses(); }
  if (e.target.dataset.meal) D.meals[e.target.dataset.meal] = e.target.value;
});
main.addEventListener('change', e => { const c = e.target.dataset.limit; if (c && +e.target.value > 0) { D.limits[c] = +e.target.value; draw('budget'); } });
})();
