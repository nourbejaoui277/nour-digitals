// Adhkar, آية اليوم, Hijri date, Islamic planner and collapsible sidebar groups. Uses your existing classes and colors.
(() => {
const D = window.nourData, now = new Date(), q = s => document.querySelector(s);
const day = `${now.getFullYear()}-${now.getMonth()+1}-${now.getDate()}`;
const esc = s => String(s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const I = D.isl ||= {}; I.days ||= {}; I.ram ||= {}; I.juz ||= {};
const today = I.days[day] ||= {};
const R = I.ram[day] ||= {};

// ---------- Hijri date beside the date ----------
const hijri = new Intl.DateTimeFormat('ar-SA-u-ca-islamic-umalqura-nu-latn',{day:'numeric',month:'long',year:'numeric'}).format(now).replace(/\s*هـ/,'');
q('#page-home p').insertAdjacentHTML('beforeend', ` <span dir="rtl" style="letter-spacing:normal;unicode-bidi:isolate">| ${hijri} هـ</span>`);

// ---------- Home: Affirmation, Adhkar, آية اليوم side by side ----------
const DHIKR = [['سُبْحَانَ الله','SubhanAllah',33],['الْحَمْدُ لله','Alhamdulillah',33],['اللهُ أَكْبَرُ','Allahu Akbar',34],['لَا إِلَهَ إِلَّا اللهُ','La ilaha illa Allah',10],['أَسْتَغْفِرُ الله','Astaghfirullah',33],['حَسْبُنَا اللهُ وَنِعْمَ الْوَكِيلُ','Hasbunallah wani’mal wakeel',7],['اللَّهُمَّ أَجِرْنَا مِنَ النَّارِ','Allahumma ajirna minan-naar',7],['اللَّهُمَّ صَلِّ وَسَلِّمْ عَلَى سَيِّدِنَا مُحَمَّدٍ','Allahumma salli ‘ala Muhammad',10]];
const count = today.count ||= DHIKR.map(() => 0);
const head = t => `<div class="flex items-center justify-between"><span class="text-[10px] uppercase tracking-[0.18em] font-semibold text-white/65">${t}</span><span class="w-2 h-2 rounded-full bg-[#E8B8C6]"></span></div>`;
const aff = q('#page-home blockquote').closest('.kd-card'), grid = aff.parentElement;
grid.firstElementChild.classList.replace('lg:col-span-7','lg:col-span-12');
aff.classList.replace('lg:col-span-5','lg:col-span-4');
const homeCard = id => { const c = document.createElement('div'); c.id = id; c.className = 'lg:col-span-4 kd-card flex flex-col gap-3 text-white border-0'; c.style.background = aff.style.background; grid.append(c); return c; };
const adh = homeCard('adhkarCard'), aya = homeCard('ayaCard');
const drawAdhkar = () => { const y = adh.lastElementChild?.scrollTop || 0; adh.innerHTML = head('Adhkar') + `<div class="space-y-2 overflow-y-auto" style="max-height:230px">${DHIKR.map((d,i) => `<button data-i="count:${i}" class="w-full flex justify-between items-center gap-3 px-3 py-2 rounded-xl bg-white/10 text-left"><span><span dir="rtl" class="block text-lg">${d[0]}</span><span class="text-xs text-white/70">${d[1]}</span></span><span class="text-xs font-semibold shrink-0">${count[i] >= d[2] ? '✓ ' : ''}${count[i]}/${d[2]}</span></button>`).join('')}</div>`; adh.lastElementChild.scrollTop = y; };
const all = QURAN.flatMap(([name, v]) => v.map((t, i) => [t, name, i+1]));
const seed = Math.floor(Date.UTC(now.getFullYear(),now.getMonth(),now.getDate())/864e5);
const [text, sura, num] = all[(Math.imul(seed, 2654435761) >>> 0) % all.length];
aya.innerHTML = head('<span dir="rtl" style="letter-spacing:normal">آية اليوم</span>') + `<div class="overflow-y-auto my-auto" style="max-height:200px"><p dir="rtl" lang="ar" class="text-2xl leading-loose text-center">﴿ ${text} ﴾</p></div><p dir="rtl" class="text-xs text-white/70">سورة ${sura}، آية ${num}</p>`;

// ---------- Islamic planner pages ----------
const card = (h, body) => `<div class="kd-card space-y-3"><h3 class="font-serif text-2xl font-semibold" dir="auto">${h}</h3>${body}</div>`;
const check = (store, k, label) => `<label class="flex items-center gap-2 p-3 rounded-xl text-sm" style="background:var(--bg-subtle)"><input type="checkbox" data-i="${store}:${k}" ${({d:today,r:R,j:I.juz})[store][k]?'checked':''}><span dir="auto">${label}</span></label>`;
const field = (k, ph, area) => `<${area?'textarea rows="3"':'input'} data-t="${k}" dir="auto" placeholder="${ph}" aria-label="${ph}" class="w-full px-3 py-2 rounded-xl text-sm border" style="background:var(--bg-subtle);border-color:var(--border-color)" ${area?`>${esc(R[k]||'')}</textarea>`:`value="${esc(R[k]||'')}">`}`;
const PRAYERS = ['الفجر','الظهر','العصر','المغرب','العشاء'];
const full = (s, a) => QURAN[s-1][1][a-1], surah = s => QURAN[s-1][1].join(' ۝ ');
const common = [['آية الكرسي', full(2,255)],['الإخلاص (3 مرات)', surah(112)],['الفلق (3 مرات)', surah(113)],['الناس (3 مرات)', surah(114)],['سيد الاستغفار','اللَّهُمَّ أَنْتَ رَبِّي لَا إِلَهَ إِلَّا أَنْتَ، خَلَقْتَنِي وَأَنَا عَبْدُكَ، وَأَنَا عَلَى عَهْدِكَ وَوَعْدِكَ مَا اسْتَطَعْتُ، أَعُوذُ بِكَ مِنْ شَرِّ مَا صَنَعْتُ، أَبُوءُ لَكَ بِنِعْمَتِكَ عَلَيَّ، وَأَبُوءُ بِذَنْبِي فَاغْفِرْ لِي، فَإِنَّهُ لَا يَغْفِرُ الذُّنُوبَ إِلَّا أَنْتَ'],['3 مرات','بِسْمِ اللهِ الَّذِي لَا يَضُرُّ مَعَ اسْمِهِ شَيْءٌ فِي الْأَرْضِ وَلَا فِي السَّمَاءِ وَهُوَ السَّمِيعُ الْعَلِيمُ'],['100 مرة','سُبْحَانَ اللهِ وَبِحَمْدِهِ']];
const athkar = title => `<details class="p-3 rounded-xl" style="background:var(--bg-subtle)"><summary class="cursor-pointer text-sm font-semibold" dir="rtl">${title}</summary>${common.map(([h,t]) => `<div dir="rtl" class="mt-3"><p class="text-xs font-semibold" style="color:var(--accent)">${h}</p><p class="text-lg leading-loose">${t}</p></div>`).join('')}</details>`;
const prayers = s => `<div class="grid grid-cols-2 sm:grid-cols-5 gap-2" dir="rtl">${PRAYERS.map((p,i) => check(s,'p'+i,p)).join('')}</div>`;
const adhkarChecks = s => check(s,'am','أذكار الصباح') + athkar('قراءة أذكار الصباح') + check(s,'pm','أذكار المساء') + athkar('قراءة أذكار المساء');
const V = {
  ideen: ['Daily plan', () => card('الصلوات الخمس', prayers('d')) + card('أذكار الصباح والمساء', adhkarChecks('d'))],
  ramadan: ['Ramadan planner', () => { const n = Object.values(I.juz).filter(Boolean).length; return `<div class="grid grid-cols-1 sm:grid-cols-2 gap-4">${card('Suhoor time', field('st','Time'))}${card('Iftar time', field('it','Time'))}</div>`
    + card('الصلوات', prayers('r')) + card(`الختمة: ${n}/30`, `<div class="h-2.5 rounded-full overflow-hidden" style="background:var(--bg-subtle)"><div class="kd-progress-fill h-full" style="width:${n/30*100}%;background:var(--accent)"></div></div><div class="grid grid-cols-3 sm:grid-cols-6 gap-2">${Array.from({length:30},(_,i) => check('j',i,'Juz '+(i+1))).join('')}</div>`)
    + card('الأذكار', adhkarChecks('r')) + card('قيام الليل', check('r','qiyam','قيام الليل') + check('r','witr','الوتر'))
    + `<div class="grid grid-cols-1 sm:grid-cols-2 gap-4">${card('Today’s goals', field('goals','Goals',true))}${card('Dua of the day', field('dua','Dua',true))}${card('Meal planner', field('ms','Suhoor')+field('mi','Iftar'))}${card('To-do list', field('todo','To do',true))}</div>` + card('Daily reflections', field('ref','Reflections',true)); }]
};
const main = q('main');
Object.keys(V).forEach(id => main.insertAdjacentHTML('beforeend', `<section id="page-${id}" class="page-view space-y-5"></section>`));
const draw = id => { if (V[id]) q('#page-'+id).innerHTML = `<h2 class="font-serif italic text-4xl sm:text-5xl">${V[id][0]}</h2>${V[id][1]()}`; };

main.addEventListener('click', e => {
  const el = e.target.closest('[data-i*=":"]'); if (!el) return;
  const [s, k] = el.dataset.i.split(':');
  if (s === 'count') { count[k] = count[k] >= DHIKR[k][2] ? 0 : count[k] + 1; return drawAdhkar(); }
  ({d:today,r:R,j:I.juz})[s][k] = el.checked;
  if (s === 'j') draw('ramadan');
});
main.addEventListener('input', e => { if (e.target.dataset.t) R[e.target.dataset.t] = e.target.value; });

// ---------- sidebar: add Islamic planner, click a group title to open it ----------
const nav = q('#sidebar nav'), groups = [...nav.children];
const g = groups[2].cloneNode(true);
g.firstElementChild.textContent = 'Islamic planner';
const sample = g.querySelector('button'); g.querySelectorAll('button').forEach(b => b.remove());
Object.entries(V).forEach(([id,[label]]) => { const b = sample.cloneNode(true); b.dataset.nav = id; b.setAttribute('onclick', `navigate('${id}')`); b.lastChild.textContent = label; g.append(b); });
groups[2].after(g);
[...groups.slice(0,3), g].forEach(group => {
  const title = group.firstElementChild, items = [...group.children].slice(1);
  const set = open => { items.forEach(b => b.classList.toggle('hidden', !open)); title.setAttribute('aria-expanded', open); };
  title.setAttribute('role','button'); title.tabIndex = 0; title.classList.add('cursor-pointer');
  title.onclick = () => set(title.getAttribute('aria-expanded') !== 'true');
  title.onkeydown = e => { if (e.key === 'Enter') title.onclick(); };
  set(false);
});
const go = navigate; navigate = id => { draw(id); go(id); };
drawAdhkar();
})();
